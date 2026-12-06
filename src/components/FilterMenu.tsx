"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import type { Item } from "@types";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { activeFilterCount, compareRarity, emptyFilters, rarityColor, readableRarity, sortLabels } from "@utils";
import type { ItemFilters, SortKey } from "@utils";

interface FilterMenuProps {
	items: Item[];
	filters: ItemFilters;
	onChange: Dispatch<SetStateAction<ItemFilters>>;
	resultCount: number;
}

const toggle = (list: string[], value: string) =>
	list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

const countBy = (items: Item[], field: "rarity" | "readableType") => {
	const counts = new Map<string, number>();
	items.forEach((item) => counts.set(item[field], (counts.get(item[field]) ?? 0) + 1));
	return counts;
};

const FilterGroup = ({ title, children }: { title: string; children: ReactNode }) => (
	<fieldset>
		<legend className="mb-2 text-[0.7rem] font-semibold uppercase tracking-widest text-neutral-400">{title}</legend>
		<div className="flex flex-wrap gap-1.5">{children}</div>
	</fieldset>
);

interface ChipProps {
	selected: boolean;
	onClick: () => void;
	count?: number;
	children: ReactNode;
}

const Chip = ({ selected, onClick, count, children }: ChipProps) => (
	<button
		type="button"
		aria-pressed={selected}
		onClick={onClick}
		className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${selected ? "border-violet-400/70 bg-violet-500/25" : "border-white/[0.08] bg-white/[0.03] text-neutral-300 hover:border-white/20 hover:text-white"}`}
	>
		{children}
		{typeof count === "number" && (
			<span className={`text-xs ${selected ? "text-violet-200" : "text-neutral-500"}`}>{count}</span>
		)}
	</button>
);

const FilterMenu = ({ items, filters, onChange, resultCount }: FilterMenuProps) => {
	const [open, setOpen] = useState<boolean>(false);
	const rootRef = useRef<HTMLDivElement>(null);
	const active = activeFilterCount(filters);

	const rarities = useMemo(() => {
		const counts = countBy(items, "rarity");
		return Array.from(counts.entries()).sort(([a], [b]) => compareRarity(a, b));
	}, [items]);
	const types = useMemo(() => {
		const counts = countBy(items, "readableType");
		return Array.from(counts.entries()).sort(([a], [b]) => a.localeCompare(b));
	}, [items]);
	const hasPrices = useMemo(() => items.some((i) => i.priceIcon && i.price), [items]);
	const sorts = (Object.keys(sortLabels) as SortKey[]).filter((k) => hasPrices || !k.startsWith("price"));

	useEffect(() => {
		if (!open) return;
		const onPointer = (event: MouseEvent) => {
			if (rootRef.current && event.target instanceof Node && !rootRef.current.contains(event.target)) setOpen(false);
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") setOpen(false);
		};
		document.addEventListener("mousedown", onPointer);
		document.addEventListener("keydown", onKey);
		// eslint-disable-next-line consistent-return
		return () => {
			document.removeEventListener("mousedown", onPointer);
			document.removeEventListener("keydown", onKey);
		};
	}, [open]);

	return (
		<div ref={rootRef} className="relative shrink-0">
			<button
				type="button"
				onClick={() => setOpen((prev) => !prev)}
				aria-expanded={open}
				aria-haspopup="dialog"
				className={`flex h-10 items-center gap-2 rounded-xl border px-3.5 text-sm font-medium transition-colors ${open || active ? "border-violet-400/60 bg-violet-500/15" : "border-white/[0.08] bg-white/[0.04] hover:border-white/[0.15] hover:bg-white/[0.06]"}`}
			>
				<SlidersHorizontal size={15} className={active ? "stroke-violet-300" : "stroke-neutral-300"} />
				Filters
				{active > 0 && (
					<span className="grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-violet-500 px-1 text-xs font-semibold">
						{active}
					</span>
				)}
			</button>

			{open && (
				<div
					role="dialog"
					aria-label="Filter items"
					className="animate-fade-in absolute right-0 top-12 z-50 sm:left-0 sm:right-auto flex max-h-[70vh] w-[min(26rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-850 shadow-2xl shadow-black/60"
				>
					<div className="flex-1 space-y-5 overflow-y-auto p-4">
						<FilterGroup title="Rarity">
							{rarities.map(([rarity, count]) => (
								<Chip
									key={rarity}
									selected={filters.rarities.includes(rarity)}
									onClick={() => onChange({ ...filters, rarities: toggle(filters.rarities, rarity) })}
									count={count}
								>
									<span className="h-2 w-2 rounded-full" style={{ backgroundColor: rarityColor[rarity] ?? rarityColor.common }} />
									{readableRarity[rarity] ?? rarity}
								</Chip>
							))}
						</FilterGroup>

						<FilterGroup title="Type">
							{types.map(([type, count]) => (
								<Chip
									key={type}
									selected={filters.types.includes(type)}
									onClick={() => onChange({ ...filters, types: toggle(filters.types, type) })}
									count={count}
								>
									{type}
								</Chip>
							))}
						</FilterGroup>

						<FilterGroup title="Sort by">
							{sorts.map((key) => (
								<Chip key={key} selected={filters.sort === key} onClick={() => onChange({ ...filters, sort: key })}>
									{filters.sort === key && <Check size={13} className="stroke-violet-200" />}
									{sortLabels[key]}
								</Chip>
							))}
						</FilterGroup>
					</div>

					<div className="flex items-center justify-between gap-2 border-t border-white/[0.06] bg-ink-900/60 px-4 py-3">
						<button
							type="button"
							onClick={() => onChange(emptyFilters)}
							disabled={!active}
							className="rounded-lg px-2 py-1.5 text-sm text-neutral-300 transition-colors hover:text-white disabled:opacity-40"
						>
							Clear all
						</button>
						<button
							type="button"
							onClick={() => setOpen(false)}
							className="rounded-xl bg-violet-500 px-4 py-2 text-sm font-semibold shadow-lg shadow-violet-500/20 transition-colors hover:bg-violet-400"
						>
							Show {resultCount} {resultCount === 1 ? "item" : "items"}
						</button>
					</div>
				</div>
			)}
		</div>
	);
};

// Removable tags for each active filter, shown under the toolbar.
export const ActiveFilters = ({ filters, onChange }: { filters: ItemFilters; onChange: Dispatch<SetStateAction<ItemFilters>> }) => {
	if (!activeFilterCount(filters)) return null;
	const tags = [
		...filters.rarities.map((r) => ({
			key: `r-${r}`,
			label: readableRarity[r] ?? r,
			color: rarityColor[r],
			remove: () => onChange({ ...filters, rarities: filters.rarities.filter((v) => v !== r) })
		})),
		...filters.types.map((t) => ({
			key: `t-${t}`,
			label: t,
			color: "",
			remove: () => onChange({ ...filters, types: filters.types.filter((v) => v !== t) })
		})),
		...(filters.sort === "default" ? [] : [{
			key: "sort",
			label: sortLabels[filters.sort],
			color: "",
			remove: () => onChange({ ...filters, sort: "default" as SortKey })
		}])
	];

	return (
		<div className="flex flex-wrap items-center gap-1.5">
			{tags.map((tag) => (
				<button
					key={tag.key}
					type="button"
					onClick={tag.remove}
					aria-label={`Remove ${tag.label} filter`}
					className="group flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 py-1 pl-2.5 pr-1.5 text-xs font-medium transition-colors hover:border-violet-400/60"
				>
					{tag.color && <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tag.color }} />}
					{tag.label}
					<X size={12} className="stroke-neutral-400 group-hover:stroke-white" />
				</button>
			))}
			<button
				type="button"
				onClick={() => onChange(emptyFilters)}
				className="px-2 py-1 text-xs text-neutral-400 underline-offset-4 transition-colors hover:text-white hover:underline"
			>
				Clear all
			</button>
		</div>
	);
};

export default FilterMenu;
