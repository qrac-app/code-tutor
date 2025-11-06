import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { BookOpen, Link as LinkIcon, Sparkles } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/tutorials/new")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Create Tutorial | Code Tutor",
			},
			{
				name: "description",
				content: "Create a new tutorial",
			},
			rootHeaderTitle("Create Tutorial"),
		],
	}),
});

function RouteComponent() {
	const [mode, setMode] = useState<"prompt" | "url">("url");
	const [prompt, setPrompt] = useState("");
	const [url, setUrl] = useState("");
	const promptId = useId();
	const urlId = useId();
	const router = useRouter();
	const {
		mutate: createBuildAgent,
		isPending,
		data,
	} = useMutation({
		mutationFn: useConvexMutation(api.buildAgents.createBuildAgent),
	});

	const handleGenerateFromPrompt = (e: React.FormEvent) => {
		e.preventDefault();
		// Logic will be added later
		console.log("Generate from prompt:", prompt);
	};

	const handleGenerateFromUrl = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!url.trim()) return;
		createBuildAgent({ url });
	};

	useEffect(() => {
		if (data) {
			router.navigate({
				to: "/builders/$buildAgentId",
				params: { buildAgentId: data },
			});
		}
	}, [data, router.navigate]);

	const actionDisabled = isPending || !!data;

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
					<div className="flex justify-center gap-2">
						<Badge variant="secondary">
							<Sparkles className="h-3 w-3 mr-1" />
							AI-Powered
						</Badge>
						<Badge variant="secondary">
							<BookOpen className="h-3 w-3 mr-1" />
							Interactive
						</Badge>
					</div>
				</div>

				{/* Main Card */}
				<Card className="w-full shadow-xl">
					<CardHeader>
						<CardTitle>Choose Your Starting Point</CardTitle>
						<CardDescription>
							Generate tutorials directly from your description or extract
							content from documentation
						</CardDescription>
					</CardHeader>
					<CardContent>
						<Tabs
							value={mode}
							onValueChange={(v) => setMode(v as "prompt" | "url")}
							className="w-full"
						>
							<TabsList className="grid w-full grid-cols-2">
								<TabsTrigger value="url" className="gap-2">
									<LinkIcon className="h-4 w-4" />
									From Documentation
								</TabsTrigger>
								<TabsTrigger value="prompt" className="gap-2">
									<Sparkles className="h-4 w-4" />
									From Description
								</TabsTrigger>
							</TabsList>

							<TabsContent value="url" className="space-y-4 mt-6">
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
											Provide a documentation URL to analyze and extract
											tutorial ideas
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
											<li>
												You can select and customize the generated tutorials
											</li>
										</ul>
									</div>

									<Button
										type="submit"
										className="w-full"
										size="lg"
										disabled={!url.trim() || actionDisabled}
									>
										{isPending ? (
											<Spinner className="size-4" />
										) : (
											<LinkIcon className="size-4" />
										)}
										Analyze Documentation
									</Button>
								</form>
							</TabsContent>

							<TabsContent value="prompt" className="space-y-4 mt-6">
								<form onSubmit={handleGenerateFromPrompt} className="space-y-4">
									<div className="space-y-2">
										<Label htmlFor={promptId}>
											What tutorial would you like to create?
										</Label>
										<Textarea
											id={promptId}
											placeholder="e.g., Create a tutorial about building a REST API with Node.js and Express, covering authentication, database integration, and error handling..."
											value={prompt}
											onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
												setPrompt(e.target.value)
											}
											className="min-h-[200px] resize-none"
											required
										/>
										<p className="text-sm text-muted-foreground">
											Describe the tutorial topic, key concepts to cover, and
											any specific requirements
										</p>
									</div>
									<Button
										type="submit"
										className="w-full"
										size="lg"
										disabled={!prompt.trim() || actionDisabled}
									>
										{isPending ? (
											<Spinner className="size-4" />
										) : (
											<Sparkles className="size-4" />
										)}
										Generate Tutorial
									</Button>
								</form>
							</TabsContent>
						</Tabs>
					</CardContent>
				</Card>

				{/* Help Text */}
				<p className="text-sm text-center text-muted-foreground max-w-2xl">
					💡 Tip: For best results, be specific about your tutorial goals.
					Include target audience, key learning objectives, and any
					prerequisites.
				</p>
			</div>
		</div>
	);
}
