import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Doc } from "convex/_generated/dataModel";
import { Eye, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";

interface BuildAgentCellProps {
	buildAgent: Doc<"buildAgents">;
}

const statusLabels: Record<Doc<"buildAgents">["status"], string> = {
	fetching_sitemap: "Fetching Sitemap",
	fetching_base_content: "Fetching Content",
	creating_propositions: "Creating Propositions",
	waiting_for_approval: "Waiting for Approval",
	generating_tutorial: "Generating Tutorial",
	completed: "Completed",
	failed: "Failed",
};

const statusColors: Record<
	Doc<"buildAgents">["status"],
	"default" | "secondary" | "destructive" | "outline"
> = {
	fetching_sitemap: "secondary",
	fetching_base_content: "secondary",
	creating_propositions: "secondary",
	waiting_for_approval: "default",
	generating_tutorial: "secondary",
	completed: "outline",
	failed: "destructive",
};

export function BuildAgentCell({ buildAgent }: BuildAgentCellProps) {
	const router = useRouter();
	const { mutate: deleteBuildAgent } = useMutation({
		mutationFn: useConvexMutation(api.buildAgents.mutations.deleteBuildAgent),
	});

	const formattedDate = new Date(buildAgent._creationTime).toLocaleDateString(
		"en-US",
		{
			year: "numeric",
			month: "short",
			day: "numeric",
		},
	);

	const handleOpen = () => {
		router.navigate({
			to: "/builders/$buildAgentId",
			params: { buildAgentId: buildAgent._id },
		});
	};

	const handleDelete = async () => {
		if (confirm("Are you sure you want to delete this build agent?")) {
			deleteBuildAgent({ buildAgentId: buildAgent._id });
		}
	};

	return (
		<TableRow>
			<TableCell className="font-medium max-w-[300px] truncate">
				{buildAgent.url}
			</TableCell>
			<TableCell>
				<Badge variant={statusColors[buildAgent.status]}>
					{statusLabels[buildAgent.status]}
				</Badge>
			</TableCell>
			<TableCell className="text-muted-foreground">{formattedDate}</TableCell>
			<TableCell>
				<div className="flex items-center gap-2">
					<Button
						variant="ghost"
						size="icon"
						title="Open build agent"
						onClick={handleOpen}
					>
						<Eye className="h-4 w-4" />
					</Button>
					<Button
						variant="ghost"
						size="icon"
						title="Delete build agent"
						onClick={handleDelete}
					>
						<Trash2 className="h-4 w-4" />
					</Button>
				</div>
			</TableCell>
		</TableRow>
	);
}
