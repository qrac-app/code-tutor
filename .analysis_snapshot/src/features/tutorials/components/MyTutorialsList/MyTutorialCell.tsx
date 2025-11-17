import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { IconEdit, IconEye, IconEyeOff } from "@tabler/icons-react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { TableCell, TableRow } from "@/components/ui/table";
import { StartTutorialDialog } from "../TutorialDetails/StartTutorialDialog";

interface MyTutorialCellProps {
	tutorial: Doc<"tutorials">;
}

export function MyTutorialCell({ tutorial }: MyTutorialCellProps) {
	const { mutate: updateTutorial, isPending: isUpdatingTutorial } = useMutation(
		{
			mutationFn: useConvexMutation(api.tutorials.mutations.updateTutorial),
		},
	);

	const formattedDate = new Date(tutorial._creationTime).toLocaleDateString(
		"en-US",
		{
			year: "numeric",
			month: "short",
			day: "numeric",
		},
	);

	const handleTogglePublish = () => {
		updateTutorial({
			tutorialId: tutorial._id,
			published: !tutorial.published,
		});
	};

	return (
		<TableRow>
			<TableCell className="font-medium max-w-[250px] whitespace-normal wrap-break-word">
				<Link
					className="hover:underline"
					to={`/tutorials/$tutorialId`}
					params={{ tutorialId: tutorial._id }}
				>
					{tutorial.title}
				</Link>
			</TableCell>
			<TableCell className="text-muted-foreground whitespace-normal wrap-break-word max-w-0">
				{tutorial.description}
			</TableCell>
			<TableCell>
				<Badge variant={tutorial.published ? "default" : "secondary"}>
					{tutorial.published ? "Published" : "Draft"}
				</Badge>
			</TableCell>
			<TableCell className="text-muted-foreground">{formattedDate}</TableCell>
			<TableCell>
				<div className="flex items-center gap-2">
					<StartTutorialDialog slug={tutorial.slug}>
						<Button variant="ghost" size="icon" title="Start tutorial">
							<Play className="h-4 w-4" />
						</Button>
					</StartTutorialDialog>
					<Button
						variant="ghost"
						size="icon"
						title={tutorial.published ? "Unpublish" : "Publish"}
						onClick={handleTogglePublish}
						disabled={isUpdatingTutorial}
					>
						{isUpdatingTutorial ? (
							<Spinner className="h-4 w-4" />
						) : tutorial.published ? (
							<IconEyeOff className="h-4 w-4" />
						) : (
							<IconEye className="h-4 w-4" />
						)}
					</Button>
					<Button variant="ghost" size="icon" title="Edit tutorial" asChild>
						<Link
							to={`/tutorials/$tutorialId/edit`}
							params={{ tutorialId: tutorial._id }}
						>
							<IconEdit className="h-4 w-4" />
						</Link>
					</Button>
				</div>
			</TableCell>
		</TableRow>
	);
}

