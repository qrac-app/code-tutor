import { rootHeaderTitle } from "@/lib/utils";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tutors")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Tutors | Code Tutor",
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
