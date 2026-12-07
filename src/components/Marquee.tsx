"use client";
import { useEffect, useRef, useState } from "react";

// Scroll speed in px per second.
const SPEED = 40;
// Share of each loop spent paused at the start (matches the `marquee` keyframes).
const HOLD = 0.2;
// Space in px between the end of the text and its repeat (w-10).
const GAP = 40;

interface MarqueeProps {
	text: string;
	className?: string;
}

// Scrolls text that doesn't fit, looping seamlessly, with the edges faded out.
const Marquee = ({ text, className = "" }: MarqueeProps) => {
	const boxRef = useRef<HTMLDivElement>(null);
	const textRef = useRef<HTMLSpanElement>(null);
	const [duration, setDuration] = useState<number>(0);

	useEffect(() => {
		const box = boxRef.current;
		const label = textRef.current;
		if (!box || !label) return;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

		const measure = () => {
			const style = getComputedStyle(box);
			const available = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
			const overflowing = label.offsetWidth > available + 1;
			setDuration(overflowing && !reduceMotion.matches ? (label.offsetWidth + GAP) / SPEED / (1 - HOLD) : 0);
		};

		measure();
		// Watching the text too catches late font loads that change its width.
		const observer = new ResizeObserver(measure);
		observer.observe(box);
		observer.observe(label);
		reduceMotion.addEventListener("change", measure);
		document.fonts?.ready.then(measure);
		// eslint-disable-next-line consistent-return
		return () => {
			observer.disconnect();
			reduceMotion.removeEventListener("change", measure);
		};
	}, [text]);

	const scrolling = duration > 0;

	return (
		<div ref={boxRef} className={`overflow-hidden ${scrolling ? "marquee-fade px-5" : "px-2"} ${className}`}>
			<div
				className={scrolling ? "flex w-max animate-marquee" : "truncate text-center"}
				style={scrolling ? { animationDuration: `${duration}s` } : {}}
			>
				<span ref={textRef} className="inline-block whitespace-nowrap">{text}</span>
				{scrolling && (
					<>
						<span aria-hidden className="w-10 shrink-0" />
						<span aria-hidden className="whitespace-nowrap">{text}</span>
						<span aria-hidden className="w-10 shrink-0" />
					</>
				)}
			</div>
		</div>
	);
};

export default Marquee;
