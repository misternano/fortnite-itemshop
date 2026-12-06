"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarClock, RotateCw, ShoppingBag } from "lucide-react";
import { dayProgress, formatCountdown, msUntilReset } from "@utils";

const tabs = [
	{ href: "/", label: "Shop", icon: ShoppingBag },
	{ href: "/upcoming", label: "Upcoming", icon: CalendarClock }
];

const Navigation = () => {
	const pathname = usePathname();
	const [remaining, setRemaining] = useState<number | null>(null);
	const [progress, setProgress] = useState<number>(0);
	const resetAt = useRef<number>(0);

	useEffect(() => {
		resetAt.current = Date.now() + msUntilReset();
		const tick = () => {
			const left = resetAt.current - Date.now();
			if (left <= 0) {
				window.location.reload();
				return;
			}
			setRemaining(left);
			setProgress(dayProgress());
		};
		tick();
		const interval = setInterval(tick, 1000);
		return () => clearInterval(interval);
	}, []);

	return (
		<header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl">
			<nav className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6">
				<Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400">
					<img src="/assets/fort.png" alt="" className="h-8 w-8 rounded-lg" />
					<span className="hidden font-display text-2xl leading-none sm:block">
						Item Shop
					</span>
				</Link>

				<div className="flex items-center gap-1 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1">
					{tabs.map(({ href, label, icon: Icon }) => {
						const active = pathname === href;
						return (
							<Link
								key={href}
								href={href}
								{...(active ? { "aria-current": "page" as const } : {})}
								className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 sm:px-3 text-sm font-medium transition-colors ${active ? "bg-violet-500 shadow-md shadow-violet-500/25" : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"}`}
							>
								<Icon size={15} className={active ? "stroke-white" : "stroke-neutral-400"} />
								{label}
							</Link>
						);
					})}
				</div>

				<div
					className="flex shrink-0 items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 sm:px-3"
					title="The shop resets every day at 00:00 UTC"
				>
					<RotateCw size={14} className="hidden stroke-violet-300 min-[400px]:block" />
					<span className="hidden text-xs uppercase tracking-wider text-neutral-400 md:inline">Resets in</span>
					<span className="font-mono text-sm tabular-nums" suppressHydrationWarning>
						{remaining === null ? "--:--:--" : formatCountdown(remaining)}
					</span>
				</div>
			</nav>
			<div aria-hidden className="h-px w-full bg-white/[0.03]">
				<div
					className="h-px bg-gradient-to-r from-violet-500 via-fuchsia-400 to-sky-400 transition-[width] duration-1000 ease-linear"
					style={{ width: `${progress * 100}%` }}
				/>
			</div>
		</header>
	);
};

export default Navigation;
