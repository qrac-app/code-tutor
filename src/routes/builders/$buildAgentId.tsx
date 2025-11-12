import { createFileRoute } from "@tanstack/react-router";
import type { Id } from "convex/_generated/dataModel";
import BuildAgentDetails from "@/features/buildAgents/components/BuildAgentDetails";
import Pending from "@/features/buildAgents/components/BuildAgentDetails/Pending";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/builders/$buildAgentId")({
	component: RouteComponent,
	pendingComponent: Pending,
	head: () => ({
		meta: [
			{
				title: "Build Agent | Code Voyager",
			},
			{
				name: "description",
				content: "Manage your tutorial build agent",
			},
			rootHeaderTitle("Build Agent"),
		],
	}),
});

function RouteComponent() {
	const { buildAgentId } = Route.useParams();
	return <BuildAgentDetails buildAgentId={buildAgentId as Id<"buildAgents">} />;
}
