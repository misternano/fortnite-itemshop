"use client";
import { useEffect, useState } from "react";

// Tracks which section (by element id) is currently nearest the top of the viewport.
const useActiveSection = (ids: string[]) => {
	const [active, setActive] = useState<string | null>(null);
	const key = ids.join("|");

	useEffect(() => {
		const visible = new Map<string, boolean>();
		const observer = new IntersectionObserver((entries) => {
			entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
			const first = ids.find((id) => visible.get(id));
			if (first) setActive(first);
		}, { rootMargin: "-140px 0px -55% 0px" });

		ids.forEach((id) => {
			const el = document.getElementById(id);
			if (el) observer.observe(el);
		});

		return () => observer.disconnect();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [key]);

	return active;
};

export default useActiveSection;
