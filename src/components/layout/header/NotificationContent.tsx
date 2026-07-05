import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { PopoverContent } from '@/components/ui/popover';
import {
	markAllNotificationsAsRead,
	markNotificationAsRead,
	type NotificationRow
} from '@/features/notification/api/notification';
import {
	useNotificationsData,
	useUnreadNotificationCountData
} from '@/features/notification/hooks/queries/useNotificationsData';
import { fetchLatestWeeklyInsight } from '@/features/insight/api/insight';
import { QUERY_KEYS } from '@/lib/constants';
import { generateErrorMessage } from '@/lib/error';
import { useSession } from '@/store/session';
import { useWeeklyRecapModalActions } from '@/store/weeklyRecapModal';
import supabase from '@/utils/supabase';

type NotificationListItem = NotificationRow & {
	actor?: unknown;
	post?: unknown;
	comment?: unknown;
};

export default function NotificationContent({ close }: { close: () => void }) {
	const session = useSession();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const weeklyRecapModalActions = useWeeklyRecapModalActions();
	const userId = session?.user?.id ?? '';
	const notificationQueryKey = useMemo(
		() => QUERY_KEYS.notification.listByUser(userId),
		[userId]
	);
	const unreadCountQueryKey = useMemo(
		() => QUERY_KEYS.notification.unreadCountByUser(userId),
		[userId]
	);

	const { data: notifications = [] } = useNotificationsData();
	const { data: unreadCount = 0 } = useUnreadNotificationCountData();

	useEffect(() => {
		if (!session?.user.id) return;

		const channel = supabase
			.channel(`notification:${session.user.id}`)
			.on(
				'postgres_changes',
				{
					event: 'INSERT',
					schema: 'public',
					table: 'notification',
					filter: `user_id=eq.${session.user.id}`
				},
				payload => {
					const newNotification = payload.new as NotificationRow;
					const existingNotifications =
						queryClient.getQueryData<NotificationListItem[]>(
							notificationQueryKey
						) ?? [];
					const alreadyExists = existingNotifications.some(
						item => item.id === newNotification.id
					);

					queryClient.setQueryData<NotificationListItem[] | undefined>(
						notificationQueryKey,
						prev => {
							if (!prev) return [newNotification];
							if (alreadyExists) {
								return prev.map(item =>
									item.id === newNotification.id
										? { ...item, ...newNotification }
										: item
								);
							}

							return [newNotification, ...prev].slice(0, 20);
						}
					);
					if (!newNotification.read_at && !alreadyExists) {
						queryClient.setQueryData<number>(
							unreadCountQueryKey,
							prev => (prev ?? 0) + 1
						);
					}
				}
			)
			.subscribe();

		return () => {
			channel.unsubscribe();
		};
	}, [
		notificationQueryKey,
		queryClient,
		session?.user.id,
		unreadCountQueryKey
	]);

	if (!session?.user) return null;

	const handleClickNotification = async (notification: NotificationRow) => {
		if (!notification.read_at) {
			const updatedNotification = await markNotificationAsRead(
				notification.id,
				session.user.id
			);
			if (updatedNotification) {
				queryClient.setQueryData<NotificationListItem[] | undefined>(
					notificationQueryKey,
					prev =>
						prev?.map(item =>
							item.id === notification.id
								? { ...item, read_at: new Date().toISOString() }
								: item
						)
				);
				queryClient.setQueryData<number>(unreadCountQueryKey, prev =>
					Math.max((prev ?? 0) - 1, 0)
				);
			}
		}

		if (notification.type === 'weekly_recap_ready') {
			try {
				const insight = await queryClient.fetchQuery({
					queryKey: QUERY_KEYS.insight.latestByUser(userId),
					queryFn: () => fetchLatestWeeklyInsight(userId)
				});

				if (!insight) {
					toast.error('주간 회고 데이터를 불러오지 못했어요.', {
						position: 'top-center'
					});
					return;
				}

				weeklyRecapModalActions.open(insight.recap);
				close();
			} catch (error) {
				toast.error(generateErrorMessage(error), {
					position: 'top-center'
				});
			}

			return;
		}

		if (notification.post_id) {
			close();
			navigate(`/post/${notification.post_id}`);
		}
	};

	return (
		<PopoverContent align="end" className="max-w-80 overflow-hidden p-0">
			<div className="flex items-center justify-between border-b px-3 py-2">
				<div className="flex flex-col items-start">
					<p className="text-sm font-semibold">알림</p>
					<p className="text-muted-foreground text-[10px]">
						최대 20개의 최근 알림이 표시됩니다.
					</p>
				</div>
				{unreadCount > 0 && (
					<Button
						variant="ghost"
						size="sm"
						className="h-7 self-start px-2 text-xs"
						onClick={async () => {
							await markAllNotificationsAsRead(session.user.id);
							queryClient.setQueryData<NotificationListItem[] | undefined>(
								notificationQueryKey,
								prev =>
									prev?.map(item =>
										item.read_at
											? item
											: { ...item, read_at: new Date().toISOString() }
									)
							);
							queryClient.setQueryData<number>(unreadCountQueryKey, 0);
						}}>
						모두 읽음
					</Button>
				)}
			</div>
			<div className="max-h-96 overflow-y-auto">
				{notifications.length === 0 ? (
					<p className="text-muted-foreground px-4 py-6 text-center text-xs">
						아직 도착한 알림이 없어요.
					</p>
				) : (
					<ul className="divide-y text-sm">
						{notifications.map(notification => (
							<li key={notification.id}>
								<button
									type="button"
									className={`hover:bg-accent w-full cursor-pointer px-4 py-3 text-left ${
										!notification.read_at ? 'bg-accent' : ''
									}`}
									onClick={() => handleClickNotification(notification)}>
									<div className="flex justify-between">
										<p className="text-muted-foreground mb-1 text-xs">
											{formatNotificationTitle(notification)}
										</p>
										{!notification.read_at && (
											<div className="bg-chart-2/40 flex size-4 animate-pulse items-center justify-center rounded-full">
												<div className="bg-chart-2 size-2 rounded-full" />
											</div>
										)}
									</div>
									{renderNotificationBody(notification)}
									<p className="text-muted-foreground mt-1 text-[10px]">
										{new Date(notification.created_at).toLocaleString()}
									</p>
								</button>
							</li>
						))}
					</ul>
				)}
			</div>
		</PopoverContent>
	);
}

function formatNotificationTitle(notification: NotificationRow) {
	switch (notification.type) {
		case 'weekly_recap_ready':
			return '주간 회고가 도착했어요';
		case 'post_commented':
			return '내 게시글에 새로운 댓글이 달렸어요';
		case 'comment_replied':
			return '내 댓글에 답글이 달렸어요';
		case 'post_liked':
			return '내 게시글에 좋아요가 눌렸어요';
		default:
			return '새로운 알림';
	}
}

function renderNotificationBody(notification: NotificationRow) {
	if (notification.payload && typeof notification.payload === 'object') {
		const payload = notification.payload as {
			comment_preview?: unknown;
			message?: unknown;
			total_activity?: unknown;
		};
		const preview = payload.comment_preview ?? payload.message ?? null;

		if (
			notification.type === 'weekly_recap_ready' &&
			typeof payload.total_activity === 'number'
		) {
			return (
				<p className="text-foreground text-xs">
					이번 주 활동을 한눈에 확인해보세요.
				</p>
			);
		}

		if (typeof preview === 'string') {
			return <p className="text-foreground line-clamp-2 text-xs">{preview}</p>;
		}
	}

	return null;
}
