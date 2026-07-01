export type AvatarImageSize = 'sm' | 'md' | 'lg';

export const AVATAR_IMAGE_VARIANTS = {
	sm: {
		fileName: '128',
		maxDimension: 128
	},
	md: {
		fileName: '256',
		maxDimension: 256
	},
	lg: {
		fileName: 'original',
		maxDimension: 512
	}
} as const;

const AVATAR_FILE_PATTERN =
	/\/avatar\/(original|128|256)\.([^/?#]+)(?=([?#]|$))/;

export function getSizedAvatarUrl(
	avatarUrl: string | null | undefined,
	size: AvatarImageSize
) {
	if (!avatarUrl) return null;

	const variant = AVATAR_IMAGE_VARIANTS[size];
	return avatarUrl.replace(
		AVATAR_FILE_PATTERN,
		`/avatar/${variant.fileName}.$2`
	);
}
