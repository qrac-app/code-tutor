import { createFileRoute, useRouter } from "@tanstack/react-router";
import { rootHeaderTitle } from "@/lib/utils";
import BuildAgentsList from "@/features/buildAgents/components/BuildAgentsList";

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
