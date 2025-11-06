import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { BuildLoadingSkeleton } from "@/components/builder/BuildLoadingSkeleton";
import { BuildProgressView } from "@/components/builder/BuildProgressView";
import { PropositionSelectionView } from "@/components/builder/PropositionSelectionView";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/builders/$buildAgentId")({
	component: RouteComponent,
	pendingComponent: BuildLoadingSkeleton,
	head: () => ({
		meta: [
			{
				title: "Build Agent | Code Tutor",
			},
			{
				name: "description",
				content: "Manage your tutorial build agent",
			},
			rootHeaderTitle("Build Agent"),
		],
	}),
});

type Proposition = NonNullable<Doc<"buildAgents">["propositions"]>[number];

function RouteComponent() {
	const { buildAgentId } = Route.useParams();
	const { data: buildAgent } = useSuspenseQuery(
		convexQuery(api.buildAgents.getBuildAgent, {
			buildAgentId: buildAgentId as Id<"buildAgents">,
		}),
	)

	// const approveProposition = useMutation(api.buildAgents.approveProposition);

	if (!buildAgent) {
		return null;
	}

	const handleSelectProposition = async (proposition: Proposition) => {
		// try {
		// await approveProposition({
		// 	buildAgentId: buildAgent._id,
		// 	selectedProposition: proposition,
		// })
		// } catch (error) {
		// 	console.error("Failed to approve proposition:", error);
		// }
	}

	// Show proposition selection when waiting for approval
	if (buildAgent.status === "waiting_for_approval") {
		return (
			<PropositionSelectionView
				buildAgent={buildAgent}
				onSelectProposition={handleSelectProposition}
			/>
		)
	}

	// Show progress view for all other states
	return <BuildProgressView buildAgent={buildAgent} />;
}
