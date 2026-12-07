"use client";
import { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

type Listener = Dispatch<SetStateAction<boolean>>;

// One observer shared by every card, instead of one per card.
const listeners = new Map<Element, Listener>();
let observer: IntersectionObserver | null = null;

const getObserver = () => {
	if (!observer) {
		observer = new IntersectionObserver((entries) => {
			entries.forEach((entry) => listeners.get(entry.target)?.(entry.isIntersecting));
		}, { rootMargin: "200px 0px" });
	}
	return observer;
};

// True while the element is on screen (or within 200px of it).
const useInView = <T extends Element>() => {
	const ref = useRef<T>(null);
	const [inView, setInView] = useState<boolean>(false);

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const io = getObserver();
		listeners.set(el, setInView);
		io.observe(el);
		// eslint-disable-next-line consistent-return
		return () => {
			io.unobserve(el);
			listeners.delete(el);
		};
	}, []);

	return [ref, inView] as const;
};

export default useInView;
