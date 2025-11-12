import { createFileRoute } from "@tanstack/react-router";
import TutorialCreate from "@/features/tutorials/components/TutorialCreate";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/tutorials/new")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Create Tutorial | Code Voyager",
			},
			{
				name: "description",
				content: "Create a new tutorial",
			},
			rootHeaderTitle("Create Tutorial"),
		],
	}),
});

function RouteComponent() {
	return <TutorialCreate />;
}
