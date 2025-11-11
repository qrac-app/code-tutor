import { createFileRoute } from "@tanstack/react-router";
import type { Id } from "convex/_generated/dataModel";
import TutorialDetails from "@/features/tutorials/components/TutorialDetails";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/tutorials/$tutorialId")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Tutorial | Code Tutor",
			},
			{
				name: "description",
				content: "View your tutorial",
			},
			rootHeaderTitle("Tutorial"),
		],
	}),
});

function RouteComponent() {
	const { tutorialId } = Route.useParams();
	return <TutorialDetails tutorialId={tutorialId as Id<"tutorials">} />;
}
