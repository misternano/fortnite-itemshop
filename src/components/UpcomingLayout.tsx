"use client";
import { useMemo, useState } from "react";
import type { Item } from "@types";
import { useFetchData } from "@hooks";
import { AlertTriangle, CalendarX, RefreshCw, SearchX } from "lucide-react";
import ItemCard from "./ItemCard";
import PageHeader, { Stat } from "./PageHeader";
import SearchInput from "./SearchInput";
import StatusMessage, { ActionButton } from "./StatusMessage";
import { SectionSkeleton, SkeletonBlock, itemGridClass } from "./Skeleton";

const UpcomingLayout = () => {
	const { data, error, loading, retry } = useFetchData<Item[]>("upcoming");
	const [query, setQuery] = useState<string>("");

	const items = useMemo(
		() => (Array.isArray(data) ? data.filter((item) => item.type !== "lego-outfit") : []),
		[data]
	);
	const normalized = query.trim().toLowerCase();
	const visible = useMemo(
		() => normalized
			? items.filter((i) => [i.name, i.readableType, i.rarity.replace(/_/g, " ")].some((v) => v?.toLowerCase().includes(normalized)))
			: items,
		[items, normalized]
	);

	let content;
	if (loading) {
		content = (
			<>
				<SkeletonBlock className="h-10 w-full rounded-xl sm:w-80" />
				<SectionSkeleton count={16} />
			</>
		);
	} else if (error) {
		content = (
			<StatusMessage
				icon={AlertTriangle}
				tone="error"
				title="Couldn't load upcoming items"
				description={<>Something went wrong while fetching upcoming items. ({error})</>}
			>
				<ActionButton onClick={retry}>
					<RefreshCw size={15} /> Try again
				</ActionButton>
			</StatusMessage>
		);
	} else if (!items.length) {
		content = (
			<StatusMessage
				icon={CalendarX}
				title="Nothing on the horizon"
				description="No upcoming items have been found yet. New ones usually appear after a game update."
			/>
		);
	} else {
		content = (
			<>
				<div className="sticky top-[65px] z-30 -mx-4 flex items-center gap-3 border-b border-white/[0.04] bg-ink-950/70 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
					<SearchInput value={query} onChange={setQuery} placeholder="Search upcoming items" />
					{normalized && (
						<span className="hidden shrink-0 text-sm text-neutral-400 sm:inline">
							{visible.length} of {items.length}
						</span>
					)}
				</div>
				{visible.length ? (
					<section className="animate-fade-up flex flex-col gap-4">
						<div className="flex items-end justify-between gap-4 border-b border-white/[0.06] pb-3">
							<h2 className="flex items-center gap-3 font-display text-3xl leading-none sm:text-4xl">
								<span aria-hidden className="h-7 w-1.5 rounded-full bg-gradient-to-b from-sky-400 to-violet-500" />
								Not yet released
							</h2>
							<span className="shrink-0 text-sm text-neutral-400">
								{visible.length} {visible.length === 1 ? "item" : "items"}
							</span>
						</div>
						<div className={itemGridClass}>
							{visible.map((item) => (
								<ItemCard key={item.id} data={item} />
							))}
						</div>
					</section>
				) : (
					<StatusMessage
						icon={SearchX}
						title="No matches"
						description={<>No upcoming items match &ldquo;{query.trim()}&rdquo;.</>}
					>
						<ActionButton onClick={() => setQuery("")}>Clear search</ActionButton>
					</StatusMessage>
				)}
			</>
		);
	}

	return (
		<div className="flex flex-col gap-8">
			<PageHeader
				eyebrow="Coming soon"
				title="Upcoming Items"
				description="Cosmetics found in the latest game files that haven't appeared in the shop yet. Release dates aren't guaranteed."
				stats={loading ? (
					<SkeletonBlock className="h-[76px] w-28 rounded-2xl" />
				) : items.length > 0 && (
					<Stat label="Items" value={items.length} />
				)}
			/>
			{content}
		</div>
	);
};

export default UpcomingLayout;
