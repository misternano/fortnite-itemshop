"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Item } from "@types";
import VBuckIcon from "./VBuckIcon";
import { rarityBackground, rarityColor, rarityText, readableRarity, shopDay, daysSince, relativeDays } from "@utils";
import { CalendarDays, ExternalLink, History, Package, Repeat, Sparkles, X } from "lucide-react";

const HISTORY_PREVIEW = 8;

interface StatTileProps {
	icon: typeof Repeat;
	label: string;
	value: string;
	hint?: string;
	className?: string;
}

const StatTile = ({ icon: Icon, label, value, hint, className = "" }: StatTileProps) => (
	<div className={`rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3 ${className}`} title={hint}>
		<p className="flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-widest text-neutral-400">
			<Icon size={12} className="shrink-0 stroke-neutral-400" />
			<span className="truncate text-neutral-400">{label}</span>
		</p>
		<p className="mt-1 text-sm font-semibold sm:text-base">{value}</p>
		{hint && <p className="text-xs text-neutral-500">{hint}</p>}
	</div>
);

interface ItemModalProps {
	item: Item;
	onClose: () => void;
}

const ItemModal = ({ item, onClose }: ItemModalProps) => {
	const [view, setView] = useState<"default" | "lego">("default");
	const [showAllHistory, setShowAllHistory] = useState<boolean>(false);
	const closeRef = useRef<HTMLButtonElement>(null);
	const titleId = `item-modal-${item.id}`;

	useEffect(() => {
		const previousFocus = document.activeElement as HTMLElement | null;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		closeRef.current?.focus();

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose();
		};
		document.addEventListener("keydown", onKeyDown);

		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener("keydown", onKeyDown);
			previousFocus?.focus();
		};
	}, [onClose]);

	const dates = useMemo(
		() => [...(item.history?.dates ?? [])].sort().reverse(),
		[item.history?.dates]
	);
	const firstSeen = dates.length ? dates[dates.length - 1] : item.history?.firstSeen;
	const lastSeen = dates.length ? dates[0] : item.history?.lastSeen;
	const occurrences = item.history?.occurrences ?? dates.length;
	const visibleDates = showAllHistory ? dates : dates.slice(0, HISTORY_PREVIEW);

	const accent = rarityColor[item.rarity] ?? rarityColor.common;
	const rarityName = readableRarity[item.rarity] ?? item.rarity;
	const legoImage = `https://image.fnbr.co/lego-outfit/${item.legoAssoc}/icon.png`;
	const image = view === "lego" && item.legoAssoc ? legoImage : (item.images.featured || item.images.icon);

	return createPortal(
		<div
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
			className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
		>
			<div
				aria-hidden
				onClick={onClose}
				className="animate-fade-in absolute inset-0 bg-black/70 backdrop-blur-md"
			/>
			<div
				className="animate-modal-in relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-ink-850 shadow-2xl shadow-black/60 sm:max-h-[min(88vh,760px)] sm:rounded-3xl md:flex-row"
				style={{ boxShadow: `0 0 0 1px ${accent}22, 0 30px 80px -20px ${accent}40` }}
			>
				<button
					ref={closeRef}
					type="button"
					onClick={onClose}
					aria-label="Close"
					className="group absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-black/40 backdrop-blur transition-colors hover:bg-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
				>
					<X size={18} className="transition-colors group-hover:stroke-red-400" />
				</button>

				{/* Showcase */}
				<div className={`${rarityBackground[item.rarity] ?? "bg-common"} !border-0 relative flex shrink-0 flex-col md:w-[44%]`}>
					<div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
					<div className="relative mx-auto flex aspect-square max-h-[38dvh] w-full items-center justify-center md:max-h-none md:flex-1">
						<img
							key={image}
							src={image}
							alt={`${item.name} ${view === "lego" ? "LEGO " : ""}${item.readableType}`}
							className="animate-fade-in h-full w-full object-contain drop-shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
						/>
					</div>
					{item.legoAssoc && (
						<div className="absolute inset-x-0 bottom-4 flex justify-center">
							<div role="tablist" aria-label="Style" className="flex gap-1 rounded-full border border-white/[0.15] bg-black/40 p-1 backdrop-blur-md">
								{(["default", "lego"] as const).map((v) => (
									<button
										key={v}
										type="button"
										role="tab"
										aria-selected={view === v}
										onClick={() => setView(v)}
										className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${view === v ? "bg-white text-neutral-900 [&_*]:text-neutral-900" : "hover:bg-white/10"}`}
									>
										<span className={view === v ? "text-neutral-900" : ""}>{v === "lego" ? "LEGO" : "Default"}</span>
									</button>
								))}
							</div>
						</div>
					)}
				</div>

				{/* Details */}
				<div className="flex min-h-0 flex-1 flex-col">
					<div className="flex-1 overflow-y-auto px-6 pb-6 pt-6 sm:px-8 sm:pt-8">
						<div className="flex flex-wrap items-center gap-2 pr-10">
							<span
								className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider"
								style={{ borderColor: `${accent}55`, backgroundColor: `${accent}1a` }}
							>
								<span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
								<span className={rarityText[item.rarity]}>{rarityName}</span>
							</span>
							<span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-neutral-300">
								{item.readableType}
							</span>
							{item.type === "bundle" && (
								<span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-neutral-300">
									<Package size={12} className="stroke-neutral-300" /> Bundle
								</span>
							)}
						</div>

						<h2 id={titleId} className="mt-3 font-display text-5xl leading-[0.95] sm:text-6xl">
							{item.name}
						</h2>

						{item.description && (
							<p className="mt-3 border-l-2 pl-3 italic text-neutral-300" style={{ borderColor: `${accent}80` }}>
								{item.description}
							</p>
						)}

						{item.priceIcon && (
							<div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] px-4 py-2.5">
								<VBuckIcon size={26} />
								<span className="font-display text-3xl leading-none tracking-wider">
									{item.price.toLocaleString()}
								</span>
							</div>
						)}

						{(item.history || dates.length > 0) && (
							<div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
								<StatTile icon={Repeat} label="Appearances" value={occurrences ? occurrences.toLocaleString() : "—"} />
								<StatTile
									icon={Sparkles}
									label="First seen"
									value={firstSeen ? shopDay(firstSeen).toFormat("LLL d, yyyy") : "—"}
								/>
								<StatTile
									icon={CalendarDays}
									label="Last seen"
									className="col-span-2 sm:col-span-1"
									value={lastSeen ? relativeDays(daysSince(lastSeen)) : "—"}
									hint={lastSeen ? shopDay(lastSeen).toFormat("LLL d, yyyy") : ""}
								/>
							</div>
						)}

						<div className="mt-8">
							<div className="mb-3 flex items-center justify-between">
								<h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-neutral-400">
									<History size={15} className="stroke-neutral-400" />
									<span className="text-neutral-400">Shop history</span>
								</h3>
								{dates.length > 0 && (
									<span className="text-xs text-neutral-500">{dates.length} {dates.length === 1 ? "date" : "dates"}</span>
								)}
							</div>
							{dates.length ? (
								<ol className="flex flex-col gap-1">
									{visibleDates.map((date) => {
										const day = shopDay(date);
										const ago = daysSince(date);
										return (
											<li key={date}>
												<a
													href={`https://fnbr.co/shop/${day.toFormat("MMMM-dd-yyyy").toLowerCase()}`}
													target="_blank"
													rel="noopener noreferrer"
													className="group flex items-center justify-between rounded-xl border border-transparent bg-white/[0.03] px-3 py-2 transition-colors hover:border-white/10 hover:bg-white/[0.06]"
												>
													<span className="flex items-center gap-3">
														<span
															className="h-2 w-2 rounded-full"
															style={{ backgroundColor: ago <= 0 ? accent : "rgb(255 255 255 / 0.2)" }}
														/>
														<span className="text-sm">{day.toFormat("MMMM d, yyyy")}</span>
													</span>
													<span className="flex items-center gap-2 text-sm text-neutral-400">
														<span className={ago <= 0 ? "font-semibold text-emerald-400" : "text-neutral-400"}>
															{relativeDays(ago)}
														</span>
														<ExternalLink size={13} className="stroke-neutral-500 opacity-0 transition-opacity group-hover:opacity-100" />
													</span>
												</a>
											</li>
										);
									})}
								</ol>
							) : (
								<p className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-neutral-400">
									No shop history yet. This could be its first appearance.
								</p>
							)}
							{dates.length > HISTORY_PREVIEW && (
								<button
									type="button"
									onClick={() => setShowAllHistory((prev) => !prev)}
									className="mt-2 w-full rounded-xl py-2 text-sm font-medium text-violet-300 transition-colors hover:bg-white/[0.04]"
								>
									{showAllHistory ? "Show less" : `Show all ${dates.length} dates`}
								</button>
							)}
						</div>
					</div>

					<div className="flex items-center justify-end gap-2 border-t border-white/[0.06] bg-ink-900/60 px-6 py-3 sm:px-8">
						<a
							href={`https://fnbr.co/${item.type}/${item.slug}`}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm font-medium transition-colors hover:border-white/20 hover:bg-white/[0.08]"
						>
							View on fnbr.co
							<ExternalLink size={14} />
						</a>
					</div>
				</div>
			</div>
		</div>,
		document.body
	);
};

export default ItemModal;
