import { createFileRoute } from "@tanstack/react-router";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/profile")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Profile | Code Voyager",
			},
			{
				name: "description",
				content: "Manage your profile",
			},
			rootHeaderTitle("Profile"),
		],
	}),
});

function RouteComponent() {
	return <div>Hello "/profile"!</div>;
}
