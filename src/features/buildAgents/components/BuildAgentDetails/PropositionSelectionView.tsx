import type { Doc } from "convex/_generated/dataModel";
import { CheckCircle2, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { UrlSelector } from "@/components/ui/urlSelector";

type Proposition = NonNullable<Doc<"buildAgents">["propositions"]>[number];

interface PropositionSelectionViewProps {
	buildAgent: Doc<"buildAgents">;
	isPending: boolean;
	onSelectProposition: (proposition: Proposition) => void;
}

export function PropositionSelectionView({
	buildAgent,
	isPending,
	onSelectProposition,
}: PropositionSelectionViewProps) {
	const [selectedId, setSelectedId] = useState<number | null>(null);
	const [isCreatingCustom, setIsCreatingCustom] = useState(false);
	const [customTitle, setCustomTitle] = useState("");
	const [customDescription, setCustomDescription] = useState("");
	const [selectedUrls, setSelectedUrls] = useState<string[]>([]);

	const propositions = buildAgent.propositions || [];

	const handleSelectProposition = (index: number) => {
		setSelectedId(index);
		setIsCreatingCustom(false);
	};

	const handleConfirmSelection = () => {
		if (selectedId !== null && propositions[selectedId]) {
			onSelectProposition(propositions[selectedId]);
		}
	};

	const handleCreateCustom = () => {
		const customProposition: Proposition = {
			title: customTitle,
			description: customDescription,
			usedUrls: selectedUrls,
		};
		onSelectProposition(customProposition);
	};

	const sitemapUrls = buildAgent.sitemap || [];

	return (
		<div className="flex items-start justify-center min-h-full p-6">
			<div className="w-full max-w-4xl space-y-6">
				{/* Header */}
				<Card>
					<CardHeader className="text-center">
						<div className="flex justify-center mb-4">
							<div className="h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
								<CheckCircle2 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
							</div>
						</div>
						<CardTitle className="text-2xl">
							Choose Your Tutorial Direction
						</CardTitle>
						<p className="text-muted-foreground mt-2">
							Select one of the suggested tutorials below, or create your own
							custom tutorial
						</p>
					</CardHeader>
				</Card>

				{/* Propositions Grid */}
				<div className="grid gap-4 md:grid-cols-2">
					{propositions.map((proposition, index) => (
						<Card
							key={proposition.title}
							className={`cursor-pointer transition-all hover:shadow-md ${
								selectedId === index
									? "ring-2 ring-primary shadow-md"
									: "hover:border-primary/50"
							}`}
							onClick={() => handleSelectProposition(index)}
						>
							<CardHeader>
								<div className="flex items-start gap-3">
									<div
										className={`shrink-0 h-6 w-6 rounded-full border-2 flex items-center justify-center ${
											selectedId === index
												? "border-primary bg-primary"
												: "border-muted-foreground"
										}`}
									>
										{selectedId === index && (
											<CheckCircle2 className="h-4 w-4 text-primary-foreground" />
										)}
									</div>
									<div className="flex-1 min-w-0">
										<CardTitle className="text-lg">
											{proposition.title}
										</CardTitle>
									</div>
								</div>
							</CardHeader>
							<CardContent className="space-y-3">
								<p className="text-sm text-muted-foreground">
									{proposition.description}
								</p>
								<div className="flex items-center gap-2 text-xs text-muted-foreground">
									<Badge variant="secondary" className="text-xs">
										{proposition.usedUrls.length} resources
									</Badge>
								</div>
							</CardContent>
						</Card>
					))}
				</div>

				{/* Custom Proposition Section */}
				<Card>
					<CardHeader>
						<div className="flex items-center justify-between">
							<div>
								<CardTitle className="text-lg">
									Create Your Own Tutorial
								</CardTitle>
								<p className="text-sm text-muted-foreground mt-1">
									Define a custom tutorial with your own specifications
								</p>
							</div>
							<Button
								variant={isCreatingCustom ? "default" : "outline"}
								size="sm"
								onClick={() => {
									setIsCreatingCustom(!isCreatingCustom);
									setSelectedId(null);
								}}
							>
								<Plus className="h-4 w-4 mr-2" />
								{isCreatingCustom ? "Cancel" : "Custom"}
							</Button>
						</div>
					</CardHeader>

					{isCreatingCustom && (
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="custom-title">Tutorial Title</Label>
								<Input
									id="custom-title"
									placeholder="e.g., Build a Real-time Chat App"
									value={customTitle}
									onChange={(e) => setCustomTitle(e.target.value)}
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="custom-description">Description</Label>
								<Textarea
									id="custom-description"
									placeholder="Describe what this tutorial will teach and its learning objectives..."
									value={customDescription}
									onChange={(e) => setCustomDescription(e.target.value)}
									rows={3}
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="url-selector">Documentation URLs</Label>
								<UrlSelector
									availableUrls={sitemapUrls}
									selectedUrls={selectedUrls}
									onSelectedUrlsChange={setSelectedUrls}
									placeholder="Search sitemap or add custom URL..."
								/>
								<p className="text-xs text-muted-foreground">
									Search and select from sitemap, or add custom URLs (must start
									with http:// or https://)
								</p>
							</div>
						</CardContent>
					)}
				</Card>

				{/* Action Buttons */}
				<div className="flex justify-end gap-3">
					<Button
						size="lg"
						disabled={
							(!isCreatingCustom && selectedId === null) ||
							(isCreatingCustom &&
								(!customTitle ||
									!customDescription ||
									selectedUrls.length === 0)) ||
							isPending
						}
						onClick={
							isCreatingCustom ? handleCreateCustom : handleConfirmSelection
						}
					>
						{isPending ? (
							<Spinner className="size-4 mr-2" />
						) : (
							<Sparkles className="size-4 mr-2" />
						)}
						Generate Tutorial
					</Button>
				</div>
			</div>
		</div>
	);
}
