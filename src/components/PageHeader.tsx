import { ReactNode } from "react";

interface PageHeaderProps {
	eyebrow: ReactNode;
	title: string;
	description?: ReactNode;
	stats?: ReactNode;
}

const PageHeader = ({ eyebrow, title, description, stats }: PageHeaderProps) => {
	return (
		<header className="relative overflow-hidden rounded-3xl border border-white/[0.06] bg-gradient-to-br from-violet-600/20 via-ink-850/80 to-sky-500/10 px-6 py-8 sm:px-10 sm:py-10 shadow-2xl shadow-black/30">
			<div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
			<div aria-hidden className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl" />
			<div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
				<div className="flex flex-col gap-2">
					<p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
						{eyebrow}
					</p>
					<h1 className="font-display text-5xl leading-none sm:text-6xl lg:text-7xl">
						{title}
					</h1>
					{description && (
						<p className="max-w-xl text-neutral-300">
							{description}
						</p>
					)}
				</div>
				{stats && (
					<div className="flex flex-wrap gap-2 md:justify-end">
						{stats}
					</div>
				)}
			</div>
		</header>
	);
};

export const Stat = ({ label, value }: { label: string; value: ReactNode }) => (
	<div className="min-w-[6.5rem] rounded-2xl border border-white/[0.06] bg-black/25 px-4 py-3 backdrop-blur">
		<p className="text-[0.7rem] font-semibold uppercase tracking-widest text-neutral-400">{label}</p>
		<div className="font-display text-3xl leading-tight">{value}</div>
	</div>
);

export default PageHeader;
