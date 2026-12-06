export const itemGridClass = "grid grid-cols-2 gap-1 sm:gap-2 sm:grid-cols-[repeat(auto-fill,208px)] sm:justify-between";

export const SkeletonBlock = ({ className = "" }: { className?: string }) => (
	<div aria-hidden className={`skeleton rounded-md ${className}`} />
);

export const ItemCardSkeleton = () => (
	<div aria-hidden className="p-1">
		<div className="skeleton relative w-full max-w-[200px] mx-auto aspect-square rounded-lg">
			<div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 px-4 pb-3 pt-2">
				<div className="h-5 w-3/4 rounded bg-white/[0.06]" />
				<div className="h-4 w-1/3 rounded bg-white/[0.06]" />
			</div>
		</div>
	</div>
);

export const SectionSkeleton = ({ count = 6 }: { count?: number }) => (
	<section aria-hidden className="flex flex-col gap-4">
		<div className="flex items-end justify-between border-b border-white/5 pb-3">
			<div className="flex items-center gap-3">
				<div className="h-7 w-1.5 rounded-full bg-white/10" />
				<SkeletonBlock className="h-7 w-48" />
			</div>
			<SkeletonBlock className="h-4 w-16" />
		</div>
		<div className={itemGridClass}>
			{Array.from({ length: count }).map((_, i) => (
				<ItemCardSkeleton key={i} />
			))}
		</div>
	</section>
);

export const ItemGridSkeleton = ({ sections = [7, 4, 9] }: { sections?: number[] }) => (
	<div role="status" aria-label="Loading items" className="flex flex-col gap-12">
		<span className="sr-only">Loading items…</span>
		{sections.map((count, i) => (
			<SectionSkeleton key={i} count={count} />
		))}
	</div>
);
