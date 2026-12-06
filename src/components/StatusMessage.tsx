import { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface StatusMessageProps {
	icon: LucideIcon;
	title: string;
	description?: ReactNode;
	tone?: "neutral" | "error";
	children?: ReactNode;
}

const StatusMessage = ({ icon: Icon, title, description, tone = "neutral", children }: StatusMessageProps) => {
	return (
		<div className="animate-fade-up mx-auto my-16 flex max-w-md flex-col items-center gap-4 rounded-3xl border border-white/[0.06] bg-ink-850/60 px-8 py-10 text-center">
			<div className={`grid h-14 w-14 place-items-center rounded-2xl ${tone === "error" ? "bg-red-500/15" : "bg-violet-500/15"}`}>
				<Icon size={26} className={tone === "error" ? "stroke-red-400" : "stroke-violet-300"} />
			</div>
			<div className="flex flex-col gap-1">
				<h2 className="font-display text-3xl">{title}</h2>
				{description && <p className="text-sm text-neutral-400">{description}</p>}
			</div>
			{children && <div className="flex flex-wrap justify-center gap-2">{children}</div>}
		</div>
	);
};

export const ActionLink = ({ href, children }: { href: string; children: ReactNode }) => (
	<a
		href={href}
		target="_blank"
		rel="noopener noreferrer"
		className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-medium transition-colors hover:border-white/20 hover:bg-white/[0.08]"
	>
		{children}
	</a>
);

export const ActionButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
	<button
		type="button"
		onClick={onClick}
		className="inline-flex h-10 items-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-semibold shadow-lg shadow-violet-500/20 transition-colors hover:bg-violet-400"
	>
		{children}
	</button>
);

export default StatusMessage;
