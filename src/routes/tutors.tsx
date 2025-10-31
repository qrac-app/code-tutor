import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tutors")({
	component: RouteComponent,
});

function RouteComponent() {
	return <div>Tutors</div>;
}
