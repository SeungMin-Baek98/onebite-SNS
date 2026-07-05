import { lazy, Suspense, useState } from 'react';
import { Bell } from 'lucide-react';

import { Popover, PopoverTrigger } from '@/components/ui/popover';
import { useSession } from '@/store/session';

const NotificationContent = lazy(() => import('./NotificationContent'));

export default function NotificationButton() {
	const session = useSession();
	const [open, setOpen] = useState(false);

	if (!session?.user) return null;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<button
					type="button"
					className="text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-transparent text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
					aria-label="알림">
					<Bell className="h-4 w-4" />
				</button>
			</PopoverTrigger>
			<Suspense fallback={null}>
				{open && <NotificationContent close={() => setOpen(false)} />}
			</Suspense>
		</Popover>
	);
}
