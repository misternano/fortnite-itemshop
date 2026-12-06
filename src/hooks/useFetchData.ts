"use client";
import { useCallback, useEffect, useState } from "react";

const API_BASE = "https://api.ncc.dev/fn";

const useFetchData = <T>(path: string) => {
	const [data, setData] = useState<T | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState<boolean>(true);
	const [attempt, setAttempt] = useState<number>(0);

	useEffect(() => {
		const controller = new AbortController();
		setLoading(true);
		setError(null);

		(async () => {
			try {
				const response = await fetch(`${API_BASE}/${path}`, { signal: controller.signal });
				if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
				const body = await response.json();
				setData(body.data ?? null);
			} catch (err) {
				if (controller.signal.aborted) return;
				console.error(err);
				setError((err as Error).message ?? "Unknown error");
			} finally {
				if (!controller.signal.aborted) setLoading(false);
			}
		})();

		return () => controller.abort();
	}, [path, attempt]);

	const retry = useCallback(() => setAttempt((n) => n + 1), []);

	return { data, error, loading, retry };
};

export default useFetchData;
