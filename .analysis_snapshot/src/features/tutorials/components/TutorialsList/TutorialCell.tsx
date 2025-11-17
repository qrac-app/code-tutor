import { Link } from "@tanstack/react-router";
import type { Doc } from "convex/_generated/dataModel";
import { Bookmark, Eye, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { StartTutorialDialog } from "../TutorialDetails/StartTutorialDialog";

interface TutorialCellProps {
	tutorial: Doc<"tutorials">;
}

export function TutorialCell({ tutorial }: TutorialCellProps) {
	const formattedDate = new Date(tutorial._creationTime).toLocaleDateString(
		"en-US",
		{
			year: "numeric",
			month: "short",
			day: "numeric",
		},
	);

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
			<TableCell className="text-muted-foreground">{formattedDate}</TableCell>
			<TableCell>
				<div className="flex items-center gap-2">
					<StartTutorialDialog slug={tutorial.slug}>
						<Button variant="ghost" size="icon" title="Start tutorial">
							<Play className="h-4 w-4" />
						</Button>
					</StartTutorialDialog>
					{/* <Button variant="ghost" size="icon" title="Bookmark">
						<Bookmark className="h-4 w-4" />
					</Button> */}
				</div>
			</TableCell>
		</TableRow>
	);
}
