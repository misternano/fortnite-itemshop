"use client";
import { useMemo, useState } from "react";
import { DateTime } from "luxon";
import type { Item, Sections, ShopData } from "@types";
import { useActiveSection, useFetchData } from "@hooks";
import { AlertTriangle, PackageOpen, RefreshCw, SearchX } from "lucide-react";
import ItemCard from "./ItemCard";
import PageHeader, { Stat } from "./PageHeader";
import SearchInput from "./SearchInput";
import StatusMessage, { ActionButton, ActionLink } from "./StatusMessage";
import FilterMenu, { ActiveFilters } from "./FilterMenu";
import { activeFilterCount, applyFilters, emptyFilters } from "@utils";
import type { ItemFilters } from "@utils";
import { ItemGridSkeleton, SkeletonBlock, itemGridClass } from "./Skeleton";

interface ShopSection {
	key: string;
	name: string;
	items: Item[];
}

const ShopLayout = () => {
	const { data, error, loading, retry } = useFetchData<ShopData>("shop");
	const [query, setQuery] = useState<string>("");
	const [filters, setFilters] = useState<ItemFilters>(emptyFilters);

	// Sections keep the API's order; lego outfits are shown through their parent outfit.
	const sections: ShopSection[] = useMemo(() => {
		if (!data?.sections || !data.featured) return [];
		return data.sections.map((s: Sections) => ({
			key: s.key,
			name: s.displayName,
			items: data.featured!.filter((item) => s.items.includes(item.id) && item.type !== "lego-outfit")
		}));
	}, [data]);

	const normalized = query.trim().toLowerCase();
	const visibleSections = useMemo(
		() => sections
			.map((s) => ({ ...s, items: applyFilters(s.items, filters, normalized) }))
			.filter((s) => s.items.length > 0),
		[sections, filters, normalized]
	);
	const allItems = useMemo(
		() => Array.from(new Map(sections.flatMap((s) => s.items).map((i) => [i.id, i])).values()),
		[sections]
	);
	const resultCount = useMemo(
		() => new Set(visibleSections.flatMap((s) => s.items.map((i) => i.id))).size,
		[visibleSections]
	);
	const isFiltering = Boolean(normalized) || activeFilterCount(filters) > 0;
	const clearAll = () => {
		setQuery("");
		setFilters(emptyFilters);
	};

	const totalItems = allItems.length;
	const activeSection = useActiveSection(visibleSections.map((s) => s.key));
	const today = DateTime.utc().toFormat("cccc, LLLL d");

	const header = (
		<PageHeader
			eyebrow={
				<>
					<span className="relative flex h-2 w-2">
						<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
						<span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
					</span>
					<span className="text-violet-300" suppressHydrationWarning>Live · {today}</span>
				</>
			}
			title="Today's Item Shop"
			description="Tap any item to see its details, price and full shop history. The shop rotates every day at 00:00 UTC."
			stats={loading ? (
				<>
					<SkeletonBlock className="h-[76px] w-28 rounded-2xl" />
					<SkeletonBlock className="h-[76px] w-28 rounded-2xl" />
				</>
			) : sections.length > 0 && (
				<>
					<Stat label="Items" value={totalItems} />
					<Stat label="Sections" value={sections.length} />
				</>
			)}
		/>
	);

	let content;
	if (loading) {
		content = (
			<>
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
					<div className="flex gap-2">
						<SkeletonBlock className="h-10 w-full rounded-xl sm:w-80" />
						<SkeletonBlock className="h-10 w-24 shrink-0 rounded-xl" />
					</div>
					<div className="flex gap-2 overflow-hidden">
						{[88, 120, 96, 140, 104].map((width, i) => (
							<div key={i} aria-hidden className="skeleton h-8 shrink-0 rounded-full" style={{ width }} />
						))}
					</div>
				</div>
				<ItemGridSkeleton />
			</>
		);
	} else if (error) {
		content = (
			<StatusMessage
				icon={AlertTriangle}
				tone="error"
				title="Couldn't load the shop"
				description={<>Something went wrong while fetching today&apos;s items. ({error})</>}
			>
				<ActionButton onClick={retry}>
					<RefreshCw size={15} /> Try again
				</ActionButton>
				<ActionLink href="https://status.epicgames.com/">Fortnite Status</ActionLink>
			</StatusMessage>
		);
	} else if (!sections.length || !totalItems) {
		content = (
			<StatusMessage
				icon={PackageOpen}
				title="No, really. The shop is empty."
				description="Epic might be mid-rotation or running maintenance. Check back in a few minutes."
			>
				<ActionLink href="https://status.epicgames.com/">Fortnite Status</ActionLink>
				<ActionLink href="https://x.com/fortnitestatus/">@FortniteStatus</ActionLink>
			</StatusMessage>
		);
	} else {
		content = (
			<>
				<div className="sticky top-[65px] z-30 -mx-4 flex flex-col gap-3 border-b border-white/[0.04] bg-ink-950/80 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6">
					<div className="flex flex-col gap-3 md:flex-row md:items-center">
						<div className="flex w-full gap-2 md:w-auto">
							<SearchInput value={query} onChange={setQuery} placeholder="Search items" />
							<FilterMenu items={allItems} filters={filters} onChange={setFilters} resultCount={resultCount} />
						</div>
						<nav aria-label="Sections" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
							{visibleSections.map((s) => {
								const active = activeSection === s.key;
								return (
									<a
										key={s.key}
										href={`#${s.key}`}
										className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition-colors ${active ? "border-violet-400/60 bg-violet-500/20" : "border-white/[0.08] bg-white/[0.03] text-neutral-300 hover:border-white/20 hover:text-white"}`}
									>
										{s.name}
										<span className={`rounded-full px-1.5 text-xs ${active ? "bg-violet-400/30 text-violet-100" : "bg-white/[0.06] text-neutral-400"}`}>
											{s.items.length}
										</span>
									</a>
								);
							})}
						</nav>
					</div>
					{isFiltering && (
						<div className="flex flex-wrap items-center justify-between gap-2">
							<ActiveFilters filters={filters} onChange={setFilters} />
							<span className="ml-auto text-xs text-neutral-400">
								Showing {resultCount} of {totalItems} items
							</span>
						</div>
					)}
				</div>

				{visibleSections.length ? (
					<div className="flex flex-col gap-12">
						{visibleSections.map((s, i) => (
							<section
								key={s.key}
								id={s.key}
								className="animate-fade-up flex scroll-mt-44 flex-col gap-4 md:scroll-mt-36"
								style={{ animationDelay: `${Math.min(i, 6) * 60}ms` }}
							>
								<div className="flex items-end justify-between gap-4 border-b border-white/[0.06] pb-3">
									<h2 className="flex items-center gap-3 font-display text-3xl leading-none sm:text-4xl">
										<span aria-hidden className="h-7 w-1.5 rounded-full bg-gradient-to-b from-violet-400 to-fuchsia-500" />
										{s.name}
									</h2>
									<span className="shrink-0 text-sm text-neutral-400">
										{s.items.length} {s.items.length === 1 ? "item" : "items"}
									</span>
								</div>
								<div className={itemGridClass}>
									{s.items.map((item) => (
										<ItemCard key={item.id} data={item} />
									))}
								</div>
							</section>
						))}
					</div>
				) : (
					<StatusMessage
						icon={SearchX}
						title="No matches"
						description={normalized
							? <>Nothing in today&apos;s shop matches &ldquo;{query.trim()}&rdquo; with these filters.</>
							: "Nothing in today's shop matches these filters."}
					>
						<ActionButton onClick={clearAll}>Clear search &amp; filters</ActionButton>
					</StatusMessage>
				)}
			</>
		);
	}

	return (
		<div className="flex flex-col gap-8">
			{header}
			{content}
		</div>
	);
};

export default ShopLayout;
