import { Image } from "@unpic/react";
import { CopyIcon } from "lucide-react";
import type * as React from "react";
import { toast } from "sonner";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { useTheme } from "@/contexts/ThemeContext";

const MCP_CONFIG_JSON = `{
  "mcpServers": {
    "codevoyager": {
      "type": "http",
      "url": "${import.meta.env.VITE_SITE_URL}/api/mcp"
    },
  }
}`;

function generatePromptDeeplink(promptText: string): string {
	const baseUrl = "https://cursor.com/link/prompt";
	const url = new URL(baseUrl);
	url.searchParams.set("text", promptText);
	return url.toString();
}

export function StartTutorialDialog({
	slug,
	children,
}: {
	slug: string;
	children: React.ReactNode;
}) {
	const { theme } = useTheme();
	const startPromptText = `start tutorial with slug "${slug}"`;

	const handleCopyPrompt = async () => {
		try {
			await navigator.clipboard.writeText(startPromptText);
			toast.success("Copied start prompt to clipboard");
		} catch (error) {
			console.error("Failed to copy start prompt:", error);
		}
	};

	return (
		<Dialog>
			<DialogTrigger asChild>{children}</DialogTrigger>

			<DialogContent className="max-w-lg sm:max-w-xl overflow-hidden">
				<DialogHeader className="min-w-0">
					<DialogTitle>Start this tutorial in Cursor</DialogTitle>
					<DialogDescription>
						Follow these steps to configure MCP and start the tutorial from a
						Cursor chat.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-6 min-w-0 overflow-hidden">
					<div className="space-y-2 min-w-0 overflow-hidden">
						<p className="text-sm font-semibold">1. First configure</p>
						<p className="text-sm text-muted-foreground">
							Make sure your Cursor MCP configuration includes the following
							servers.
						</p>

						<Accordion type="single" collapsible className="min-w-0 w-full">
							<AccordionItem value="mcp-config" className="min-w-0 border-none">
								<AccordionTrigger className="text-sm min-w-0">
									Configure Cursor MCP
								</AccordionTrigger>
								<AccordionContent className="space-y-3 min-w-0 pt-0">
									<p className="text-xs text-muted-foreground">
										Click the button below to add the MCP server to Cursor
										automatically.
									</p>
									{theme === "dark" ? (
										<a href={import.meta.env.VITE_MCP_INSTALL_URL}>
											<img
												src="https://cursor.com/deeplink/mcp-install-light.svg"
												alt="Add MCP server to Cursor"
												height="32"
											/>
										</a>
									) : (
										<a href={import.meta.env.VITE_MCP_INSTALL_URL}>
											<img
												src="https://cursor.com/deeplink/mcp-install-dark.svg"
												alt="Add MCP server to Cursor"
												height="32"
											/>
										</a>
									)}
									<p className="text-xs text-muted-foreground mt-3">
										Or copy this JSON into your `.cursor/mcp.json` file in
										Cursor.
									</p>
									<div className="min-w-0 w-full max-w-full overflow-hidden">
										<pre className="max-h-64 min-w-0 w-full max-w-full overflow-x-auto overflow-y-auto rounded-md bg-muted p-3 text-xs">
											<code className="whitespace-pre block">
												{MCP_CONFIG_JSON}
											</code>
										</pre>
									</div>
								</AccordionContent>
							</AccordionItem>
						</Accordion>
					</div>

					<div className="space-y-2">
						<p className="text-sm font-semibold">
							2. Then write this text in your Cursor chat
						</p>
						<p className="text-sm text-muted-foreground">
							Open a Cursor chat connected to this MCP setup and send the
							following message:
						</p>
						<div className="flex flex-col gap-2">
							<pre className="flex-1 max-w-full overflow-auto rounded-md bg-muted px-3 py-2 text-xs">
								<code>{startPromptText}</code>
							</pre>
							<div className="flex flex-row gap-2">
								<Button
									variant="secondary"
									size="sm"
									onClick={handleCopyPrompt}
								>
									<CopyIcon className="size-4" />
									Copy text
								</Button>
								<Button size="sm" asChild>
									<a href={generatePromptDeeplink(startPromptText)}>
										<Image
											src={
												theme === "light"
													? "/cursor-dark.png"
													: "/cursor-light.png"
											}
											alt="Open in Cursor"
											width={24}
											height={24}
										/>
										Open in Cursor
									</a>
								</Button>
							</div>
						</div>
					</div>
				</div>

				<DialogFooter className="mt-4">
					<DialogClose asChild>
						<Button variant="outline">Close</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
