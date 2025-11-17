import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { api } from "convex/_generated/api";
import {
	Table,
	TableBody,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { MyTutorialCell } from "./MyTutorialCell";

export default function MyTutorialsList() {
	const { data: tutorials } = useSuspenseQuery(
		convexQuery(api.tutorials.queries.getMyTutorials, {}),
	);

	return (
		<div className="container mx-auto p-6 overflow-x-hidden">
			<div className="overflow-hidden rounded-lg border">
				<Table>
					<TableHeader className="bg-muted sticky top-0 z-10">
						<TableRow>
							<TableHead className="w-[250px]">Title</TableHead>
							<TableHead className="min-w-0">Description</TableHead>
							<TableHead className="w-[120px]">Status</TableHead>
							<TableHead className="w-[150px]">Created</TableHead>
							<TableHead className="w-[150px]">Actions</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody className="**:data-[slot=table-cell]:first:w-8">
						{tutorials.map((tutorial) => (
							<MyTutorialCell key={tutorial._id} tutorial={tutorial} />
						))}
					</TableBody>
				</Table>
			</div>
		</div>
	);
}
