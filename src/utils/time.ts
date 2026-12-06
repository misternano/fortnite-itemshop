import { DateTime } from "luxon";

// Milliseconds until the next shop reset (00:00 UTC).
export const msUntilReset = (now: DateTime = DateTime.utc()): number =>
	now.plus({ days: 1 }).startOf("day").diff(now).as("milliseconds");

// Fraction (0-1) of the current shop day that has elapsed.
export const dayProgress = (now: DateTime = DateTime.utc()): number =>
	now.diff(now.startOf("day")).as("milliseconds") / 86_400_000;

export const formatCountdown = (ms: number): string => {
	const totalSeconds = Math.max(0, Math.floor(ms / 1000));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;
	return [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":");
};

// Parse a shop date as a UTC calendar day.
export const shopDay = (iso: string): DateTime => DateTime.fromISO(iso, { zone: "utc" }).startOf("day");

// Whole calendar days between a shop date and today (UTC).
export const daysSince = (iso: string): number =>
	Math.round(DateTime.utc().startOf("day").diff(shopDay(iso), "days").days);

export const relativeDays = (days: number): string => {
	if (days <= 0) return "Today";
	if (days === 1) return "Yesterday";
	if (days < 365) return `${days} days ago`;
	const years = Math.floor(days / 365);
	return `${years} ${years === 1 ? "year" : "years"} ago`;
};
