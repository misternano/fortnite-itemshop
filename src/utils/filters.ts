import type { Item } from "@types";
import { readableRarity } from "./rarity";

export type SortKey = "default" | "price-desc" | "price-asc" | "name";

export interface ItemFilters {
	rarities: string[];
	types: string[];
	sort: SortKey;
}

export const emptyFilters: ItemFilters = { rarities: [], types: [], sort: "default" };

export const sortLabels: Record<SortKey, string> = {
	default: "Featured",
	"price-desc": "Price: high to low",
	"price-asc": "Price: low to high",
	name: "Name: A to Z"
};

const rarityRank = ["common", "uncommon", "rare", "epic", "legendary"];

export const compareRarity = (a: string, b: string): number => {
	const ra = rarityRank.indexOf(a);
	const rb = rarityRank.indexOf(b);
	if (ra !== -1 || rb !== -1) return (ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb);
	return (readableRarity[a] ?? a).localeCompare(readableRarity[b] ?? b);
};

export const matchesQuery = (item: Item, query: string): boolean =>
	!query || [item.name, item.readableType, readableRarity[item.rarity] ?? item.rarity]
		.some((value) => value?.toLowerCase().includes(query));

export const activeFilterCount = (filters: ItemFilters): number =>
	filters.rarities.length + filters.types.length + (filters.sort === "default" ? 0 : 1);

export const applyFilters = (items: Item[], filters: ItemFilters, query = ""): Item[] => {
	const filtered = items.filter((item) =>
		matchesQuery(item, query)
		&& (!filters.rarities.length || filters.rarities.includes(item.rarity))
		&& (!filters.types.length || filters.types.includes(item.readableType)));

	switch (filters.sort) {
		case "price-desc":
			return [...filtered].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
		case "price-asc":
			return [...filtered].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
		case "name":
			return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
		default:
			return filtered;
	}
};
