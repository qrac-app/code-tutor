import { Link as LinkIcon, Plus, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface UrlSelectorProps {
	availableUrls?: string[];
	selectedUrls: string[];
	onSelectedUrlsChange: (urls: string[]) => void;
	placeholder?: string;
	className?: string;
}

export function UrlSelector({
	availableUrls = [],
	selectedUrls,
	onSelectedUrlsChange,
	placeholder = "Search or add URL...",
	className,
}: UrlSelectorProps) {
	const [inputValue, setInputValue] = useState("");
	const [isOpen, setIsOpen] = useState(false);

	// Filter available URLs based on input
	const filteredUrls = availableUrls.filter(
		(url) =>
			url.toLowerCase().includes(inputValue.toLowerCase()) &&
			!selectedUrls.includes(url),
	);

	// Check if input is a valid URL that could be added as custom
	const isValidCustomUrl =
		inputValue.trim().length > 0 &&
		(inputValue.startsWith("http://") || inputValue.startsWith("https://")) &&
		!selectedUrls.includes(inputValue.trim());

	const toggleUrl = (url: string) => {
		if (selectedUrls.includes(url)) {
			onSelectedUrlsChange(selectedUrls.filter((u) => u !== url));
		} else {
			onSelectedUrlsChange([...selectedUrls, url]);
		}
	};

	const addCustomUrl = () => {
		if (isValidCustomUrl) {
			onSelectedUrlsChange([...selectedUrls, inputValue.trim()]);
			setInputValue("");
			setIsOpen(false);
		}
	};

	const removeUrl = (url: string) => {
		onSelectedUrlsChange(selectedUrls.filter((u) => u !== url));
	};

	const hasResults = filteredUrls.length > 0 || isValidCustomUrl;

	return (
		<div className={cn("space-y-2", className)}>
			<Popover open={isOpen && hasResults} onOpenChange={setIsOpen}>
				<PopoverTrigger asChild>
					<div className="relative">
						<Input
							value={inputValue}
							onChange={(e) => {
								setInputValue(e.target.value);
								setIsOpen(true);
							}}
							onFocus={() => setIsOpen(true)}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									if (filteredUrls.length === 1) {
										toggleUrl(filteredUrls[0]);
										setInputValue("");
									} else if (isValidCustomUrl) {
										addCustomUrl();
									}
								} else if (e.key === "Escape") {
									setIsOpen(false);
								}
							}}
							placeholder={placeholder}
							className="pr-10"
						/>
						{selectedUrls.length > 0 && (
							<Badge
								variant="secondary"
								className="absolute right-2 top-1/2 -translate-y-1/2 text-xs pointer-events-none"
							>
								{selectedUrls.length}
							</Badge>
						)}
					</div>
				</PopoverTrigger>

				<PopoverContent
					className="w-(--radix-popover-trigger-width) p-0"
					align="start"
					onOpenAutoFocus={(e) => e.preventDefault()}
				>
					<ScrollArea className="max-h-64">
						<div className="p-1">
							{/* Filtered URLs from sitemap */}
							{filteredUrls.length > 0 && (
								<div className="space-y-0.5">
									<div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
										Available from sitemap
									</div>
									{filteredUrls.map((url) => (
										<Button
											key={url}
											variant="ghost"
											className="w-full justify-start text-left h-auto py-2 px-2 font-normal"
											onClick={() => {
												toggleUrl(url);
												setInputValue("");
											}}
										>
											<div className="flex items-center gap-2 w-full min-w-0">
												<LinkIcon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
												<span className="truncate text-sm">{url}</span>
											</div>
										</Button>
									))}
								</div>
							)}

							{/* Add custom URL option */}
							{isValidCustomUrl && (
								<>
									{filteredUrls.length > 0 && <div className="my-1 border-t" />}
									<Button
										variant="ghost"
										className="w-full justify-start text-left h-auto py-2 px-2 font-normal"
										onClick={addCustomUrl}
									>
										<div className="flex items-center gap-2 w-full min-w-0">
											<Plus className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
											<span className="truncate text-sm">
												Add custom: {inputValue}
											</span>
										</div>
									</Button>
								</>
							)}
						</div>
					</ScrollArea>
				</PopoverContent>
			</Popover>

			{/* Selected URLs as chips */}
			{selectedUrls.length > 0 && (
				<div className="flex flex-wrap gap-1.5">
					{selectedUrls.map((url) => (
						<Badge
							key={url}
							variant="secondary"
							className="pl-2 pr-1 py-1 text-xs max-w-full"
						>
							<LinkIcon className="h-3 w-3 shrink-0 mr-1.5" />
							<span className="truncate flex-1 min-w-0">{url}</span>
							<Button
								variant="ghost"
								size="sm"
								className="h-4 w-4 p-0 ml-1.5 hover:bg-transparent shrink-0"
								onClick={() => removeUrl(url)}
							>
								<X className="h-3 w-3" />
							</Button>
						</Badge>
					))}
				</div>
			)}
		</div>
	);
}
