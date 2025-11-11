import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";

export default function TutorialDetails({
	tutorialId,
}: {
	tutorialId: Id<"tutorials">;
}) {
	const { data: tutorial } = useSuspenseQuery(
		convexQuery(api.tutorials.queries.getTutorial, {
			tutorialId: tutorialId,
		}),
	);

	if (!tutorial) {
		return null;
	}

	return (
		<div>
			<h1>Tutorial Details</h1>
		</div>
	);
}
