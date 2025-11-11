import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { api } from "convex/_generated/api";
import type { Doc, Id } from "convex/_generated/dataModel";
import { BuildProgressView } from "./BuildProgressView";
import { PropositionSelectionView } from "./PropositionSelectionView";

type Proposition = NonNullable<Doc<"buildAgents">["propositions"]>[number];

export default function BuildAgentDetails({
	buildAgentId,
}: {
	buildAgentId: Id<"buildAgents">;
}) {
	const { data: buildAgent } = useSuspenseQuery(
		convexQuery(api.buildAgents.queries.getBuildAgent, {
			buildAgentId: buildAgentId,
		}),
	);

	const {
		mutate: updateBuildAgentProposition,
		isPending,
	} = useMutation({
		mutationFn: useConvexMutation(api.buildAgents.mutations.updateBuildAgentPropositionAction),
	});

	if (!buildAgent) {
		return null;
	}

	const handleSelectProposition = async (proposition: Proposition) => {
		updateBuildAgentProposition({
			buildAgentId: buildAgentId,
			proposition: proposition,
		})
	};

	// Show proposition selection when waiting for approval
	if (buildAgent.status === "waiting_for_approval") {
		return (
			<PropositionSelectionView
				buildAgent={buildAgent}
				isPending={isPending}
				onSelectProposition={handleSelectProposition}
			/>
		);
	}

	// Show progress view for all other states
	return <BuildProgressView buildAgent={buildAgent} />;
}
