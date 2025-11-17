import { useConvexMutation } from "@convex-dev/react-query";
import { IconRefresh } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { ConfirmationDialog } from "@/components/ConfirmationDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";

type BuildAgentStatus = Doc<"buildAgents">["status"];

const STATUS_CONFIG: Record<
	BuildAgentStatus,
	{ label: string; progress: number; icon: typeof Loader2 }
> = {
	fetching_sitemap: {
		label: "Fetching sitemap from documentation...",
		progress: 10,
		icon: Loader2,
	},
	fetching_base_content: {
		label: "Analyzing documentation content...",
		progress: 30,
		icon: Loader2,
	},
	creating_propositions: {
		label: "Creating tutorial propositions...",
		progress: 50,
		icon: Loader2,
	},
	waiting_for_approval: {
		label: "Choose your tutorial",
		progress: 70,
		icon: CheckCircle2,
	},
	generating_tutorial: {
		label: "Generating tutorial content...",
		progress: 85,
		icon: Loader2,
	},
	completed: {
		label: "Tutorial completed successfully!",
		progress: 100,
		icon: CheckCircle2,
	},
	failed: {
		label: "Build failed",
		progress: 0,
		icon: XCircle,
	},
};

interface BuildProgressViewProps {
	buildAgent: Doc<"buildAgents">;
}

export function BuildProgressView({ buildAgent }: BuildProgressViewProps) {
	const statusConfig = STATUS_CONFIG[buildAgent.status];
	const StatusIcon = statusConfig.icon;
	const isInProgress = ![
		"completed",
		"failed",
		"waiting_for_approval",
	].includes(buildAgent.status);

	const { mutate: recreateBuildAgent, isPending: isRecreatePending } =
		useMutation({
			mutationFn: useConvexMutation(
				api.buildAgents.mutations.recreateBuildAgent,
			),
		});

	return (
		<div className="flex items-center justify-center min-h-full p-6">
			<Card className="w-full max-w-2xl">
				<CardHeader className="text-center space-y-4">
					<div className="flex justify-center">
						<div
							className={`h-16 w-16 rounded-full flex items-center justify-center ${
								buildAgent.status === "completed"
									? "bg-green-100 dark:bg-green-900/20"
									: buildAgent.status === "failed"
										? "bg-red-100 dark:bg-red-900/20"
										: "bg-blue-100 dark:bg-blue-900/20"
							}`}
						>
							<StatusIcon
								className={`h-8 w-8 ${
									buildAgent.status === "completed"
										? "text-green-600 dark:text-green-400"
										: buildAgent.status === "failed"
											? "text-red-600 dark:text-red-400"
											: buildAgent.status === "waiting_for_approval"
												? "text-blue-600 dark:text-blue-400"
												: "text-blue-600 dark:text-blue-400 animate-spin"
								}`}
							/>
						</div>
					</div>
					<CardTitle className="text-2xl">{statusConfig.label}</CardTitle>
				</CardHeader>

				<CardContent className="space-y-6">
					{/* Progress Bar */}
					<div className="space-y-2">
						<div className="flex justify-between text-sm text-muted-foreground">
							<span>Progress</span>
							<span>{statusConfig.progress}%</span>
						</div>
						<Progress value={statusConfig.progress} className="h-2" />
					</div>

					{/* Details */}
					<div className="space-y-3 text-sm">
						<div className="flex justify-between py-2 border-b">
							<span className="text-muted-foreground">URL</span>
							<span className="font-medium truncate ml-4 max-w-xs">
								{buildAgent.url}
							</span>
						</div>

						{buildAgent.sitemap && (
							<div className="flex justify-between py-2 border-b">
								<span className="text-muted-foreground">Pages Found</span>
								<span className="font-medium">{buildAgent.sitemap.length}</span>
							</div>
						)}

						{buildAgent.propositions && (
							<div className="flex justify-between py-2 border-b">
								<span className="text-muted-foreground">Propositions</span>
								<span className="font-medium">
									{buildAgent.propositions.length}
								</span>
							</div>
						)}

						{buildAgent.status === "failed" && buildAgent.error && (
							<div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800">
								<p className="text-sm text-red-800 dark:text-red-300">
									<strong>Error:</strong> {buildAgent.error}
								</p>
							</div>
						)}
					</div>

					{/* Status-specific content */}
					{isInProgress && (
						<div className="text-center text-sm text-muted-foreground">
							This may take a few minutes. Sit tight and relax...
						</div>
					)}

					{buildAgent.status === "completed" && buildAgent.createdTutorial && (
						<div className="text-center">
							<a
								href={`/tutorials/${buildAgent.createdTutorial}`}
								className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
							>
								View Tutorial →
							</a>
						</div>
					)}
					{(buildAgent.status === "completed" ||
						(buildAgent.status === "failed" && buildAgent.proposition)) && (
						<div className="text-center mt-4">
							<ConfirmationDialog
								title="Recreate tutorial?"
								description="This will remove all current tutorial data and recreate it from scratch. This action cannot be undone."
								confirmLabel="Yes, recreate"
								cancelLabel="Cancel"
								onConfirm={() =>
									recreateBuildAgent({ buildAgentId: buildAgent._id })
								}
							>
								<Button variant="outline" disabled={isRecreatePending}>
									{isRecreatePending ? (
										<Spinner className="size-4" />
									) : (
										<IconRefresh className="size-4" />
									)}
									Recreate Tutorial
								</Button>
							</ConfirmationDialog>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
