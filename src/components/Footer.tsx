import { Zap } from "lucide-react";

const Footer = () => {
	return (
		<footer className="mt-16 border-t border-white/[0.06] bg-ink-950/50">
			<div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-3 px-4 py-6 text-sm sm:flex-row sm:px-6">
				<p className="text-neutral-400">
					Shop data from{" "}
					<a href="https://fnbr.co" target="_blank" rel="noopener noreferrer" className="text-violet-300 underline-offset-4 transition-colors hover:text-violet-200 hover:underline">
						fnbr.co
					</a>
				</p>
				<a href="https://nanos.club" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-1.5 transition-colors hover:border-white/[0.15] hover:bg-white/[0.06]">
					<Zap size={15} className="fill-yellow-500 stroke-yellow-500" />
					<span>nanos.club</span>
				</a>
			</div>
		</footer>
	);
};

export default Footer;
