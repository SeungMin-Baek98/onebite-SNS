import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Bell } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

import { Popover, PopoverTrigger } from '@/components/ui/popover';
import type { NotificationRow } from '@/features/notification/api/notification';
import { useUnreadNotificationCountData } from '@/features/notification/hooks/queries/useNotificationsData';
import { QUERY_KEYS } from '@/lib/constants';
import { useSession } from '@/store/session';
import supabase from '@/utils/supabase';

const NotificationContent = lazy(() => import('./NotificationContent'));

type NotificationListItem = NotificationRow & {
	actor?: unknown;
	post?: unknown;
	comment?: unknown;
};

export default function NotificationButton() {
	const session = useSession();
	const queryClient = useQueryClient();
	const [open, setOpen] = useState(false);
	const userId = session?.user?.id ?? '';
	const notificationQueryKey = useMemo(
		() => QUERY_KEYS.notification.listByUser(userId),
		[userId]
	);
	const unreadCountQueryKey = useMemo(
		() => QUERY_KEYS.notification.unreadCountByUser(userId),
		[userId]
	);
	const { data: unreadCount = 0 } = useUnreadNotificationCountData();

	useEffect(() => {
		if (!userId) return;

		const channel = supabase
			.channel(`notification:${userId}`)
			.on(
				'postgres_changes',
				{
					event: 'INSERT',
					schema: 'public',
					table: 'notification',
					filter: `user_id=eq.${userId}`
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
	}, [notificationQueryKey, queryClient, unreadCountQueryKey, userId]);

	if (!session?.user) return null;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<button
					type="button"
					className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
					aria-label={
						unreadCount > 0 ? `알림, 읽지 않은 알림 ${unreadCount}개` : '알림'
					}>
					<Bell className="h-4 w-4" />
					{unreadCount > 0 && (
						<span className="bg-chart-2 text-primary-foreground absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-semibold">
							{unreadCount > 99 ? '99+' : unreadCount}
						</span>
					)}
				</button>
			</PopoverTrigger>
			<Suspense fallback={null}>
				{open && (
					<NotificationContent
						close={() => setOpen(false)}
						unreadCount={unreadCount}
					/>
				)}
			</Suspense>
		</Popover>
	);
}
