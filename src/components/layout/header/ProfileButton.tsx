import { useProfileData } from '@/features/profile/hooks/queries/useProfileData';
import { useSession } from '@/store/session';
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover';

import defaultAvatar from '@/assets/default-avatar.jpg';
import { PopoverClose } from '@radix-ui/react-popover';
import { Link } from 'react-router';
import { signOut } from '@/features/auth/api/auth';
import { getSizedAvatarUrl } from '@/features/profile/lib/avatarImage';

export default function ProfileButton() {
	const session = useSession();
	const { data: profile } = useProfileData(session?.user.id);

	if (!session) return null;

	return (
		<Popover>
			<PopoverTrigger>
				<img
					src={getSizedAvatarUrl(profile?.avatar_url, 'sm') || defaultAvatar}
					className="h-6 w-6 cursor-pointer rounded-full object-cover"
				/>
			</PopoverTrigger>
			<PopoverContent className="flex w-40 flex-col overflow-hidden p-0">
				<PopoverClose asChild>
					<Link to={`profile/${session.user.id}`}>
						<div className="hover:bg-muted cursor-pointer px-4 py-3 text-sm">
							프로필
						</div>
					</Link>
				</PopoverClose>

				<PopoverClose asChild>
					<div
						onClick={signOut}
						className="hover:bg-muted cursor-pointer px-4 py-3 text-sm">
						로그아웃
					</div>
				</PopoverClose>
			</PopoverContent>
		</Popover>
	);
}
