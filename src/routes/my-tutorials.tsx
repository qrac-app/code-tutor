import { createFileRoute } from "@tanstack/react-router";
import MyTutorialsList from "@/features/tutorials/components/MyTutorialsList";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/my-tutorials")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "My Tutorials | Code Voyager",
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
	return <MyTutorialsList />;
}
