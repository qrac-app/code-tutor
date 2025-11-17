import { createFileRoute, useRouter } from "@tanstack/react-router";
import BuildAgentsList from "@/features/buildAgents/components/BuildAgentsList";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/builders/")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Build Agents | Code Voyager",
			},
			{
				name: "description",
				content: "Manage your tutorial build agents",
			},
			rootHeaderTitle("Build Agents"),
		],
	}),
});

function RouteComponent() {
	return <BuildAgentsList />;
}
