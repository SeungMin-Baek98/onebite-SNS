import { getRandomNickname } from '@/lib/utils';
import supabase from '@/utils/supabase';
import { deleteImagesInPath, uploadImage } from '@/features/image/api/image';
import { convertImageExtentionToWebp } from '@/features/image/lib/convertImageToWebp';
import { getImageFileExtension } from '@/features/image/lib/imageFileExtension';
import { AVATAR_IMAGE_VARIANTS } from '@/features/profile/lib/avatarImage';

function addAvatarUrlVersion(url: string, version: string) {
	const hashIndex = url.indexOf('#');
	const baseUrl = hashIndex === -1 ? url : url.slice(0, hashIndex);
	const hash = hashIndex === -1 ? '' : url.slice(hashIndex);
	const separator = baseUrl.includes('?') ? '&' : '?';

	return `${baseUrl}${separator}v=${version}${hash}`;
}

/** 유저의 프로필 정보를 불러오는 함수 */
export async function fetchProfile(userId: string) {
	const { data, error } = await supabase
		.from('profile')
		.select('*')
		.eq('id', userId)
		.single();
	if (error) throw error;

	return data;
}

export async function createProfile(userId: string) {
	const { data, error } = await supabase
		.from('profile')
		.insert({
			id: userId,
			nickname: getRandomNickname()
		})
		.select()
		.single();

	if (error) throw error;
	return data;
}

export async function updateProfile({
	userId,
	nickname,
	bio,
	avatarImageFile
}: {
	userId: string;
	nickname?: string;
	bio?: string;
	avatarImageFile?: File;
}) {
	// 1. 기존 아바타 이미지 삭제
	if (avatarImageFile) {
		await deleteImagesInPath(`${userId}/avatar`);
	}

	// 2. 새로운 아바타 이미지 업로드
	let newAvatarImageUrl;
	if (avatarImageFile) {
		const avatarUrlVersion = Date.now().toString();
		const uploadedAvatarUrls = await Promise.all(
			Object.values(AVATAR_IMAGE_VARIANTS).map(async variant => {
				const optimizedAvatarImage = await convertImageExtentionToWebp(
					avatarImageFile,
					{
						maxDimension: variant.maxDimension,
						quality: 0.82,
						skipSizeCheck: true
					}
				);
				const fileExtension = getImageFileExtension(optimizedAvatarImage);
				const filePath = `${userId}/avatar/${variant.fileName}.${fileExtension}`;
				const publicUrl = await uploadImage({
					file: optimizedAvatarImage,
					filePath
				});

				return [variant.fileName, publicUrl] as const;
			})
		);

		const originalAvatarUrl =
			Object.fromEntries(uploadedAvatarUrls)[AVATAR_IMAGE_VARIANTS.lg.fileName];
		newAvatarImageUrl = addAvatarUrlVersion(
			originalAvatarUrl,
			avatarUrlVersion
		);
	}
	// 3. 프로필 정보 업데이트
	const { data, error } = await supabase
		.from('profile')
		.update({
			nickname,
			bio,
			avatar_url: newAvatarImageUrl
		})
		.eq('id', userId)
		.select()
		.single();

	if (error) throw error;
	return data;
}

export async function fetchProfilePostStats(userId: string) {
	const { data, error } = await supabase
		.from('post')
		.select('created_at, image_urls')
		.eq('author_id', userId)
		.order('created_at', { ascending: false });

	if (error) throw error;

	return {
		totalPosts: data.length,
		imagePostCount: data.filter(post => (post.image_urls?.length ?? 0) > 0)
			.length,
		latestPostCreatedAt: data[0]?.created_at ?? null
	};
}
