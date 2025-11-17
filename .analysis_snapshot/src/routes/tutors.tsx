import { createFileRoute } from "@tanstack/react-router";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/tutors")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Tutors | Code Voyager",
			},
			{
				name: "description",
				content: "Discover tutors created by the community",
			},
			rootHeaderTitle("Tutors"),
		],
	}),
});

function RouteComponent() {
	return <div>Tutors</div>;
}
