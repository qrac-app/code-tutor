import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { Link, useRouter } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { Link as LinkIcon, PenTool, Sparkles, UserIcon } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/authClient";
import CreateTutorialDialog from "./CreateTutorialDialog";

export default function TutorialCreate() {
	const [url, setUrl] = useState("");
	const urlId = useId();
	const router = useRouter();
	const { data: session, isPending: isSessionPending } =
		authClient.useSession();

	const {
		mutate: createBuildAgent,
		isPending: isAgentPending,
		data: agentData,
	} = useMutation({
		mutationFn: useConvexMutation(api.buildAgents.mutations.createBuildAgent),
		onSuccess: (buildAgentId: string) => {
			router.navigate({
				to: "/builders/$buildAgentId",
				params: { buildAgentId },
			});
		},
	});

	const handleGenerateFromUrl = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!url.trim()) return;
		createBuildAgent({ url });
	};

	const actionDisabled = isAgentPending || !!agentData;

	return (
		<div className="container mx-auto p-6 max-w-4xl">
			<div className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)] space-y-8">
				{/* Header */}
				<div className="text-center space-y-4">
					<div className="flex justify-center">
						<div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
							<Sparkles className="h-8 w-8 text-primary" />
						</div>
					</div>
					<div>
						<h1 className="text-4xl font-bold tracking-tight mb-2">
							Create a Tutorial
						</h1>
						<p className="text-lg text-muted-foreground">
							Use AI to generate comprehensive tutorials from your ideas or
							documentation
						</p>
					</div>
				</div>

				{/* Main Card */}
				<Card className="w-full shadow-xl">
					<CardContent className="space-y-6">
						{/* From Documentation Section */}
						<form onSubmit={handleGenerateFromUrl} className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor={urlId}>Documentation URL</Label>
								<div className="relative">
									<LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
									<Input
										id={urlId}
										type="url"
										placeholder="https://docs.example.com"
										value={url}
										onChange={(e) => setUrl(e.target.value)}
										className="pl-10"
										required
									/>
								</div>
								<p className="text-sm text-muted-foreground">
									Provide a documentation URL to analyze and extract tutorial
									ideas
								</p>
							</div>

							<div className="rounded-lg border bg-muted/50 p-4">
								<h4 className="font-medium mb-2 flex items-center gap-2">
									<Sparkles className="h-4 w-4 text-primary" />
									What happens next?
								</h4>
								<ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
									<li>AI will analyze the documentation content</li>
									<li>Extract key concepts and topics</li>
									<li>Propose relevant tutorial ideas</li>
									<li>You can select and customize the generated tutorials</li>
								</ul>
							</div>

							{(isSessionPending || !!session) && (
								<Button
									type="submit"
									className="w-full"
									size="lg"
									disabled={!url.trim() || actionDisabled || isSessionPending}
								>
									{isAgentPending ? (
										<Spinner className="size-4" />
									) : (
										<LinkIcon className="size-4" />
									)}
									Analyze Documentation
								</Button>
							)}
							{!isSessionPending && !session && (
								<Button type="submit" className="w-full" size="lg" asChild>
									<Link to="/login">
										<UserIcon className="size-4" />
										Login to Analyze Documentation
									</Link>
								</Button>
							)}
						</form>

						{/* Divider */}
						<div className="relative">
							<div className="absolute inset-0 flex items-center">
								<span className="w-full border-t" />
							</div>
							<div className="relative flex justify-center text-xs uppercase">
								<span className="bg-background px-2 text-muted-foreground">
									Or
								</span>
							</div>
						</div>

						{/* Create from Scratch Section */}
						<div className="space-y-4">
							<div className="rounded-lg border bg-muted/50 p-4">
								<h4 className="font-medium mb-2 flex items-center gap-2">
									<PenTool className="h-4 w-4 text-primary" />
									Start with a blank slate
								</h4>
								<p className="text-sm text-muted-foreground">
									Manually create your tutorial from scratch with full control
									over content, structure, and steps.
								</p>
							</div>

							{(isSessionPending || !!session) && (
								<CreateTutorialDialog>
									<Button
										type="button"
										variant="outline"
										className="w-full"
										size="lg"
										disabled={actionDisabled}
									>
										<PenTool className="size-4" />
										Create from Scratch
									</Button>
								</CreateTutorialDialog>
							)}
							{!isSessionPending && !session && (
								<Button type="button" className="w-full" size="lg" asChild>
									<Link to="/login">
										<UserIcon className="size-4" />
										Login to Create from Scratch
									</Link>
								</Button>
							)}
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
