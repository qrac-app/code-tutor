import { createFileRoute } from "@tanstack/react-router";
import TutorialsList from "@/features/tutorials/components/TutorialsList";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/")({
	component: App,
	head: () => ({
		meta: [
			{
				title: "Tutorials | Code Voyager",
			},
			{
				name: "description",
				content: "Discover tutorials created by the community",
			},
			rootHeaderTitle("Tutorials"),
		],
	}),
});

function App() {
	return <TutorialsList />;
}
