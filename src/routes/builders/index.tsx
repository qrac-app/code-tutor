import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { Plus } from "lucide-react";

import { BuildAgentCell } from "@/components/BuildAgentCell";
import { Button } from "@/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@/components/ui/empty";
import {
	Table,
	TableBody,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/builders/")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Build Agents | Code Tutor",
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
	const router = useRouter();
	const { data: agents } = useSuspenseQuery(
		convexQuery(api.buildAgents.getBuildAgents, {}),
	);

	const handleCreateNew = () => {
		router.navigate({ to: "/tutorials/new" });
	};

	return (
		<div className="container mx-auto p-6">
			<div className="mb-4 flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Build Agents</h1>
					<p className="text-muted-foreground mt-1">
						Manage your tutorial build agents
					</p>
				</div>
				<Button onClick={handleCreateNew}>
					<Plus className="mr-2 h-4 w-4" />
					Create New
				</Button>
			</div>
			{agents.length === 0 ? (
				<Empty>
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<Plus />
						</EmptyMedia>
						<EmptyTitle>No build agents yet</EmptyTitle>
						<EmptyDescription>
							Create your first build agent to start generating tutorials from
							web pages.
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						<Button onClick={handleCreateNew}>
							<Plus className="mr-2 h-4 w-4" />
							Create Your First Build Agent
						</Button>
					</EmptyContent>
				</Empty>
			) : (
				<div className="overflow-hidden rounded-lg border">
					<Table>
						<TableHeader className="bg-muted sticky top-0 z-10">
							<TableRow>
								<TableHead className="w-[300px]">URL</TableHead>
								<TableHead className="w-[200px]">Status</TableHead>
								<TableHead className="w-[150px]">Created</TableHead>
								<TableHead className="w-[150px]">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{agents.map((agent) => (
								<BuildAgentCell key={agent._id} buildAgent={agent} />
							))}
						</TableBody>
					</Table>
				</div>
			)}
		</div>
	);
}
