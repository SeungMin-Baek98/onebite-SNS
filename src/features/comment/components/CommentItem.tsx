import { useState } from 'react';
import { Link } from 'react-router';

import { toast } from 'sonner';

import { formatTimeAgo } from '@/lib/time';
import { useSession } from '@/store/session';
import { useDeleteComment } from '@/features/comment/hooks/mutations/useDeleteComment';
import { useOpenAlertModal } from '@/store/alertModal';
import type { NestedComment } from '@/types';

import defaultAvatar from '@/assets/default-avatar.jpg';
import CommentEditor from './CommentEditor';
import { cn } from '@/lib/utils';
import { useRequireAuth } from '@/features/auth/hooks/useRequireAuth';
import { getSizedAvatarUrl } from '@/features/profile/lib/avatarImage';

export default function CommentItem(props: NestedComment) {
	const session = useSession();
	const requireAuth = useRequireAuth();
	const openAlertModal = useOpenAlertModal();
	const { mutate: deleteComment, isPending: isDeleteCommentPending } =
		useDeleteComment({
			onSuccess: () => {},
			onError: error => {
				toast.error('댓글 삭제에 실패했습니다', {
					position: 'top-center'
				});
			}
		});
	const [isEditing, setIsEditing] = useState(false);
	const [isReply, setIsReply] = useState(false);
	const [showReplies, setShowReplies] = useState(false);

	const toggleIsEditing = () => {
		setIsEditing(!isEditing);
	};
	const openReplyEditor = () => {
		if (
			!requireAuth({
				message: '답글은 로그인 후 남길 수 있어요.'
			})
		) {
			return;
		}

		setIsReply(true);
	};
	const closeReplyEditor = () => {
		setIsReply(false);
	};
	const toggleShowReplies = () => {
		setShowReplies(!showReplies);
	};

	const handleDeleteClick = () => {
		openAlertModal({
			title: '댓글 삭제',
			description: '삭제된 댓글은 되돌릴 수 없습니다. 정말 삭제하시겠습니까?',
			onPositive: () => {
				deleteComment(props.id);
			}
		});
	};

	const isMine = session?.user.id === props.author_id;
	const isRootComment = props.parentComment === undefined;
	const isOverTwoLevels = props.parent_comment_id !== props.root_comment_id;

	return (
		<div
			className={cn(
				'flex flex-col gap-8 pb-5',
				isRootComment ? 'border-b' : 'ml-6'
			)}>
			<div className="flex items-start gap-4">
				<Link to={'#'}>
					<div className="flex h-full flex-col">
						<img
							className="h-10 w-10 rounded-full object-cover"
							src={
								getSizedAvatarUrl(props.author.avatar_url, 'sm') ||
								defaultAvatar
							}
						/>
					</div>
				</Link>
				<div className="flex w-full flex-col gap-2">
					<div className="font-bold">{props.author.nickname}</div>
					{isEditing ? (
						<CommentEditor
							type="EDIT"
							commentId={props.id}
							initialContent={props.content}
							onClose={toggleIsEditing}
						/>
					) : (
						<div>
							{isOverTwoLevels && (
								<span className="font-bold text-blue-500">
									@{props.parentComment?.author.nickname}&nbsp;
								</span>
							)}
							{props.content}
						</div>
					)}
					<div className="text-muted-foreground flex justify-between text-sm">
						<div className="flex items-center gap-2">
								<div
									onClick={openReplyEditor}
									className="cursor-pointer hover:underline">
									댓글
								</div>
							{props.children.length > 0 && (
								<>
									<div className="bg-border h-[13px] w-[2px]"></div>
									<div
										onClick={toggleShowReplies}
										className="cursor-pointer hover:underline">
										{showReplies
											? '대댓글 숨기기'
											: `대댓글 보기 (${props.children.length})`}
									</div>
								</>
							)}
							<div className="bg-border h-[13px] w-[2px]"></div>
							<div>{formatTimeAgo(props.created_at)}</div>
						</div>
						<div className="flex items-center gap-2">
							{isMine && (
								<>
									<div
										onClick={toggleIsEditing}
										className="cursor-pointer hover:underline">
										수정
									</div>
									<div className="bg-border h-[13px] w-[2px]"></div>
									<div
										onClick={handleDeleteClick}
										className="cursor-pointer hover:underline">
										삭제
									</div>
								</>
							)}
						</div>
					</div>
				</div>
			</div>
			{isReply && (
					<CommentEditor
						type="REPLY"
						postId={props.post_id}
						parentCommentId={props.id}
						rootCommentId={props.root_comment_id || props.id}
						onClose={closeReplyEditor}
					/>
				)}
			{showReplies &&
				props.children.map(comment => (
					<CommentItem key={comment.id} {...comment} />
				))}
		</div>
	);
}
