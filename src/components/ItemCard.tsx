/* eslint-disable camelcase */
"use client";
import { useState, useEffect, useCallback } from "react";
import type { Item } from "@types";
import { rarityBackground } from "@utils";
import VBuckIcon from "./VBuckIcon";
import ItemModal from "./ItemModal";

const ItemCard = ({ data }: { data: Item }) => {
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
	const [progress, setProgress] = useState<number>(0);
	const intervalDuration = 7500;

	const toggleModal = () => {
		setIsOpen((prev) => !prev);
	};

	const closeModal = useCallback(() => setIsOpen(false), []);

	const outfitImages = [
		`https://image.fnbr.co/outfit/${data.id}/icon.png`,
		`https://image.fnbr.co/lego-outfit/${data.legoAssoc}/icon.png`
	];

	useEffect(() => {
		const intervalId = setInterval(() => {
			setCurrentImageIndex(prevIndex => prevIndex === outfitImages.length - 1 ? 0 : prevIndex + 1);
		}, intervalDuration);
		return () => clearInterval(intervalId);
	}, [outfitImages.length]);

	useEffect(() => {
		const steps = intervalDuration / 100;
		let step = 0;
		const intervalId = setInterval(() => {
			step += 1;
			setProgress((step / steps) * 100);
			if (step >= steps) step = 0;
		}, 100);

		return () => clearInterval(intervalId);
	}, [currentImageIndex]);

	if (data.type === "lego-outfit") return null;

	return (
		<>
			<button onClick={toggleModal} className="group p-1 rounded-xl hover:saturate-[125%] hover:outline relative overflow-hidden">
				{data.type === "bundle" &&
					<div title="Bundle" className="z-10 absolute w-7 h-7 top-2 right-2 p-1.5 bg-neutral-800/50 rounded-full backdrop-blur-sm">
						<svg fill="white" viewBox="0 0 16 16">
							<path d="M8.186 1.113a.5.5 0 0 0-.372 0L1.846 3.5l2.404.961L10.404 2l-2.218-.887zm3.564 1.426L5.596 5 8 5.961 14.154 3.5l-2.404-.961zm3.25 1.7-6.5 2.6v7.922l6.5-2.6V4.24zM7.5 14.762V6.838L1 4.239v7.923l6.5 2.6zM7.443.184a1.5 1.5 0 0 1 1.114 0l7.129 2.852A.5.5 0 0 1 16 3.5v8.662a1 1 0 0 1-.629.928l-7.185 2.874a.5.5 0 0 1-.372 0L.63 13.09a1 1 0 0 1-.63-.928V3.5a.5.5 0 0 1 .314-.464L7.443.184z" />
						</svg>
					</div>
				}
				<div className={`${rarityBackground ? rarityBackground[data.rarity] : "rarity-common"} rounded-lg object-cover overflow-hidden`}>
					<img
						className="w-[200px] h-[200px] group-hover:scale-110 transition-transform"
						src={data.legoAssoc ? outfitImages[currentImageIndex] : data.images.icon} alt={`${data.name} ${data.readableType}`}
					/>
				</div>
				{data.legoAssoc && (
					<>
						<div
							className="absolute bottom-2 left-3 right-3 h-1 rounded-xl bg-white z-10"
							style={{ width: `calc(${progress}% - 24px)` }}
						/>
						<div className="absolute top-2 left-2 w-[calc(100%-16px)]">
							<div className="w-fit mx-auto p-1.5 px-2 rounded-full flex flex-row gap-2 justify-center bg-neutral-800/25 backdrop-blur">
								<div className={`${currentImageIndex === 0 ? "bg-white border-2 border-transparent" : "bg-transparent border-2 border-white"} w-2.5 h-2.5 rounded-full transition-all`} />
								<div className={`${currentImageIndex === 1 ? "bg-white border-2 border-transparent" : "bg-transparent border-2 border-white"} w-2.5 h-2.5 rounded-full transition-all`} />
							</div>
						</div>
					</>
				)}
				<div className="w-[calc(100%-8px)] absolute bottom-1 left-0 translate-x-[4px] transition-all bg-neutral-800/50 group-hover:bg-neutral-800/25 rounded-b-lg">
					<h3 className={`${data.name.length > 16 && "animate-marquee"} ${!data.priceIcon && "mb-2"} mt-1 px-2 text-2xl text-center whitespace-nowrap leading-tight`}>
						{data.name}
					</h3>
					{data.priceIcon && (
						<p className="group-hover:opacity-0 group-hover:-translate-y-5 group-hover:-mb-5 transition-all mb-2 flex flex-row gap-1 items-center justify-center">
							<VBuckIcon size={20} />
							<span className="text-xl tracking-wider">
								{data.price}
							</span>
						</p>
					)}
				</div>
			</button>
			{isOpen && <ItemModal item={data} onClose={closeModal} />}
		</>
	);
};

export default ItemCard;
