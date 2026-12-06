import type { Metadata } from "next";
import { UpcomingLayout } from "@components";

export const metadata: Metadata = {
	title: "Upcoming Items · Fortnite Item Shop"
};

const Upcoming = () => {
	return (
		<main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8">
			<UpcomingLayout />
		</main>
	);
};

export default Upcoming;
