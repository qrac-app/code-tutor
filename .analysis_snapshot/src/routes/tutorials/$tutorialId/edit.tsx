import { convexQuery } from "@convex-dev/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import NotFoundComponent from "@/components/NotFoundComponent";
import TutorialEdit from "@/features/tutorials/components/TutorialEdit";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/tutorials/$tutorialId/edit")({
	component: RouteComponent,
	notFoundComponent: NotFoundComponent,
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
				rootHeaderTitle(`Editing "${loadedData.title}"`),
			],
		};
	},
});

function RouteComponent() {
	const { tutorialId } = Route.useParams();
	return <TutorialEdit tutorialId={tutorialId as Id<"tutorials">} />;
}
