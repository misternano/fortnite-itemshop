"use client";
import { useEffect, useRef, useState } from "react";

// Scroll speed in px per second.
const SPEED = 40;
// Horizontal padding (px-2) the text gets when it isn't scrolling.
const STATIC_PADDING = 16;

interface MarqueeProps {
	text: string;
	active?: boolean;
	className?: string;
}

// Text that doesn't fit slides in from past the right edge and out past the left, with both edges faded.
const Marquee = ({ text, active = true, className = "" }: MarqueeProps) => {
	const boxRef = useRef<HTMLDivElement>(null);
	const textRef = useRef<HTMLSpanElement>(null);
	const [duration, setDuration] = useState<number>(0);

	useEffect(() => {
		const box = boxRef.current;
		const label = textRef.current;
		if (!box || !label) return;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

		let last = "";
		const measure = () => {
			const boxWidth = box.clientWidth;
			const textWidth = label.offsetWidth;
			// Off-screen cards skip layout (content-visibility) and report 0; keep the last result.
			if (!boxWidth || !textWidth) return;
			const key = `${boxWidth}|${textWidth}|${reduceMotion.matches}`;
			if (key === last) return;
			last = key;
			const overflowing = textWidth > boxWidth - STATIC_PADDING + 1;
			setDuration(overflowing && !reduceMotion.matches ? (boxWidth + textWidth) / SPEED : 0);
		};

		measure();
		// Watching the text too catches late font loads that change its width.
		const observer = new ResizeObserver(measure);
		observer.observe(box);
		observer.observe(label);
		reduceMotion.addEventListener("change", measure);
		// eslint-disable-next-line consistent-return
		return () => {
			observer.disconnect();
			reduceMotion.removeEventListener("change", measure);
		};
	}, [text]);

	const scrolling = duration > 0;

	return (
		<div ref={boxRef} className={`overflow-hidden whitespace-nowrap ${scrolling ? "marquee-fade" : "truncate px-2 text-center"} ${className}`}>
			<span
				className={scrolling ? "inline-block pl-[100%] animate-marquee" : ""}
				style={scrolling ? { animationDuration: `${duration}s`, animationPlayState: active ? "running" : "paused" } : {}}
			>
				<span ref={textRef} className="inline-block">{text}</span>
			</span>
		</div>
	);
};

export default Marquee;
