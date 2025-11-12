import { convexQuery } from "@convex-dev/react-query";
import {
	IconDotsVertical,
	IconEdit,
	IconPlayerPlay,
	IconShare,
} from "@tabler/icons-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { Authenticated } from "convex/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function TutorialDetails({
	tutorialId,
}: {
	tutorialId: Id<"tutorials">;
}) {
	const { data: tutorial } = useSuspenseQuery(
		convexQuery(api.tutorials.queries.getTutorial, {
			tutorialId: tutorialId,
		}),
	);

	if (!tutorial) {
		return null;
	}

	const steps = tutorial.steps || [];

	const handleStartTutorial = () => {
		// TODO: Implement start tutorial logic
		console.log("Start tutorial:", tutorialId);
	};

	const handleShare = async () => {
		const url = window.location.href;
		try {
			await navigator.clipboard.writeText(url);
			// TODO: Add toast notification
			console.log("Copied to clipboard:", url);
		} catch (error) {
			console.error("Failed to copy:", error);
		}
	};

	return (
		<div className="container mx-auto max-w-4xl py-6 px-4">
			{/* Action Bar - Top Right */}
			<div className="mb-6 flex justify-end gap-2">
				<Button onClick={handleStartTutorial} size="default">
					<IconPlayerPlay className="size-4" />
					Start Tutorial
				</Button>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant="outline" size="icon">
							<IconDotsVertical className="size-4" />
							<span className="sr-only">More actions</span>
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
						<Authenticated>
							<DropdownMenuItem asChild>
								<Link
									to={`/tutorials/$tutorialId/edit`}
									params={{ tutorialId: tutorialId }}
								>
									<IconEdit className="size-4" />
									Edit Tutorial
								</Link>
							</DropdownMenuItem>
							<DropdownMenuSeparator />
						</Authenticated>
						<DropdownMenuItem onClick={handleShare}>
							<IconShare className="size-4" />
							Share
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>

			{/* Tutorial Header */}
			<Card className="mb-6">
				<CardHeader>
					<div className="flex items-start justify-between gap-4">
						<div className="flex-1">
							<CardTitle className="text-3xl mb-2">{tutorial.title}</CardTitle>
							<CardDescription className="text-base">
								{tutorial.description}
							</CardDescription>
						</div>
					</div>
					{tutorial.difficulty && (
						<div className="mt-4 flex flex-wrap gap-2">
							<Badge variant="outline">{tutorial.difficulty}</Badge>
							{tutorial.tags?.map((tag) => (
								<Badge key={tag} variant="secondary">
									{tag}
								</Badge>
							))}
						</div>
					)}
				</CardHeader>
			</Card>

			{/* Tutorial Steps */}
			{steps.length > 0 ? (
				<div className="space-y-6">
					<h2 className="text-2xl font-semibold">Steps</h2>
					{steps.map((step, index) => (
						<Card key={`step-${index}-${step.title}`}>
							<CardHeader>
								<CardTitle className="flex items-center gap-3">
									<span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">
										{index + 1}
									</span>
									{step.title}
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="prose prose-sm dark:prose-invert max-w-none">
									<pre className="whitespace-pre-wrap font-sans text-sm">
										{step.markdown}
									</pre>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			) : (
				<Card>
					<CardContent className="py-12 text-center text-muted-foreground">
						No steps available for this tutorial yet.
					</CardContent>
				</Card>
			)}
		</div>
	);
}
