import { rootHeaderTitle } from "@/lib/utils";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/my-tutorials")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "My Tutorials | Code Tutor",
			},
			{
				name: "description",
				content: "Manage your tutorials",
			},
			rootHeaderTitle("My Tutorials"),
		],
	}),
});

function RouteComponent() {
	return <div>Hello "/my-tutorials"!</div>;
}
