import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "convex/_generated/api";

import { TutorialCell } from "@/components/TutorialCell";
import {
	Table,
	TableBody,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/")({
	component: App,
	head: () => ({
		meta: [
			{
				title: "Tutorials | Code Tutor",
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
	const { data: tutorials } = useSuspenseQuery(
		convexQuery(api.tutorials.list, {}),
	);

	return (
		<div className="container mx-auto p-6">
			<div className="overflow-hidden rounded-lg border">
				<Table>
					<TableHeader className="bg-muted sticky top-0 z-10">
						<TableRow>
							<TableHead className="w-[250px]">Title</TableHead>
							<TableHead>Description</TableHead>
							<TableHead className="w-[150px]">Created</TableHead>
							<TableHead className="w-[150px]">Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody className="**:data-[slot=table-cell]:first:w-8">
						{tutorials.map((tutorial) => (
							<TutorialCell key={tutorial._id} tutorial={tutorial} />
						))}
					</TableBody>
				</Table>
			</div>
		</div>
	);
}
