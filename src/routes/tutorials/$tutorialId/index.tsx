import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import TutorialDetails from "@/features/tutorials/components/TutorialDetails";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/tutorials/$tutorialId/")({
	component: RouteComponent,
	loader: async (ctx) =>
		await ctx.context.queryClient.ensureQueryData(
			convexQuery(api.tutorials.queries.getTutorial, {
				tutorialId: ctx.params.tutorialId as Id<"tutorials">,
			}),
		),
	head: async (ctx) => {
		const loadedData = ctx.loaderData;
		if (!loadedData) {
			return {};
		}
		return {
			meta: [
				{
					title: `${loadedData.title} | Code Voyager`,
				},
				{
					name: "description",
					content: loadedData.description,
				},
				rootHeaderTitle(loadedData.title),
			],
		};
	},
});

function RouteComponent() {
	const { tutorialId } = Route.useParams();
	return <TutorialDetails tutorialId={tutorialId as Id<"tutorials">} />;
}
