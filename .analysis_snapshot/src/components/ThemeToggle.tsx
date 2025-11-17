import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { ToggleGroup, ToggleGroupItem } from "./ui/toggle-group";

export default function ThemeToggle() {
	const { theme, setTheme } = useTheme();

	return (
		<ToggleGroup
			type="single"
			value={theme}
			onValueChange={(value) => {
				if (value) setTheme(value as "light" | "dark");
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
		</ToggleGroup>
	);
}
