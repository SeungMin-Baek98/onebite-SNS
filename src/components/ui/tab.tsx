export type TabCategory = 'all' | 'date';

const TAB_CATEGORIES: { type: TabCategory; label: string }[] = [
	{ type: 'all', label: '전체 게시글' },
	{ type: 'date', label: '날짜별 게시글' }
];
function Tab({
	value,
	onChange
}: {
	value: TabCategory;
	onChange: (tab: TabCategory) => void;
}) {
	const selectedIndex = TAB_CATEGORIES.findIndex(tab => tab.type === value);

	return (
		<div className="border-border/80 bg-secondary/70 relative grid w-full grid-cols-2 gap-2 rounded-sm border p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
			<span
				aria-hidden="true"
				className="bg-card absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-0.75rem-0.5rem)/2)] rounded-sm border border-white/70 shadow-[0_8px_20px_rgba(96,76,48,0.08)] transition-transform duration-200 ease-out"
				style={{
					transform: `translateX(calc(${selectedIndex} * (100% + 0.5rem)))`
				}}
			/>
			{TAB_CATEGORIES.map(tab => {
				const isSelected = value === tab.type;

				return (
					<button
						type="button"
						key={tab.type}
						aria-pressed={isSelected}
						onClick={() => onChange(tab.type)}
						className={`relative flex cursor-pointer items-center justify-center overflow-hidden rounded-sm px-4 py-3 text-sm font-medium transition-colors ${
							isSelected
								? 'text-foreground'
								: 'text-muted-foreground hover:text-foreground'
						}`}>
						<span
							className={`relative z-10 transition-transform duration-200 ${
								isSelected ? 'translate-y-0' : 'translate-y-[1px]'
							}`}>
							{tab.label}
						</span>
					</button>
				);
			})}
		</div>
	);
}

export { Tab };
