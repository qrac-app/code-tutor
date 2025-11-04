import { Laptop, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";

type Theme = "light" | "dark" | "system";

export default function ThemeToggle() {
	const [theme, setTheme] = useState<Theme>(() => {
		if (typeof window !== "undefined") {
			return (localStorage.getItem("theme") as Theme) || "system";
		}
		return "system";
	});

	useEffect(() => {
		const root = window.document.documentElement;
		root.classList.remove("light", "dark");

		if (theme === "system") {
			const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
				.matches
				? "dark"
				: "light";
			root.classList.add(systemTheme);
		} else {
			root.classList.add(theme);
		}

		localStorage.setItem("theme", theme);
	}, [theme]);

	return (
		<ToggleGroup
			type="single"
			value={theme}
			onValueChange={(value) => {
				if (value) setTheme(value as Theme);
			}}
			className="gap-0 border rounded-md p-0"
		>
			<ToggleGroupItem
				value="light"
				aria-label="Light theme"
				className="h-8 px-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
			>
				<Sun className="h-4 w-4" />
			</ToggleGroupItem>
			<ToggleGroupItem
				value="dark"
				aria-label="Dark theme"
				className="h-8 px-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
			>
				<Moon className="h-4 w-4" />
			</ToggleGroupItem>
			<ToggleGroupItem
				value="system"
				aria-label="System theme"
				className="h-8 px-2 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground"
			>
				<Laptop className="h-4 w-4" />
			</ToggleGroupItem>
		</ToggleGroup>
	);
}

