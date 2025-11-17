import { type ClassValue, clsx } from "clsx";
import slugify from "slugify";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function rootHeaderTitle(title: string) {
	return {
		name: "headerTitle",
		content: title,
	};
}

export function createSlug(
	text: string,
	{ maxLength }: { maxLength?: number } = { maxLength: 36 },
) {
	return `${slugify(text, { lower: true, strict: true }).slice(0, (maxLength || 36) - 4)}-${Math.random().toString(36).substring(2, 5)}`;
}
