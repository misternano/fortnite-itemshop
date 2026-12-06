"use client";
import type { Dispatch, SetStateAction } from "react";
import { Search, X } from "lucide-react";

interface SearchInputProps {
	value: string;
	onChange: Dispatch<SetStateAction<string>>;
	placeholder?: string;
}

const SearchInput = ({ value, onChange, placeholder = "Search items" }: SearchInputProps) => {
	return (
		<label className="group relative flex w-full items-center sm:max-w-xs">
			<span className="sr-only">{placeholder}</span>
			<Search size={16} className="pointer-events-none absolute left-3 stroke-neutral-400 transition-colors group-focus-within:stroke-violet-300" />
			<input
				type="search"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onKeyDown={(e) => {
					if (e.key === "Escape") onChange("");
				}}
				placeholder={placeholder}
				className="h-10 w-full select-text rounded-xl border border-white/[0.08] bg-white/[0.04] pl-9 pr-9 text-sm outline-none transition-colors placeholder:text-neutral-500 hover:border-white/[0.15] focus:border-violet-400/60 focus:bg-white/[0.06] [&::-webkit-search-cancel-button]:hidden"
			/>
			{value && (
				<button
					type="button"
					onClick={() => onChange("")}
					aria-label="Clear search"
					className="absolute right-2 grid h-6 w-6 place-items-center rounded-md hover:bg-white/10"
				>
					<X size={14} className="stroke-neutral-300" />
				</button>
			)}
		</label>
	);
};

export default SearchInput;
