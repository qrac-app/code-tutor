import type { Doc } from "convex/_generated/dataModel";
import { CheckCircle2, Eraser, Sparkles } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
	const [customTitle, setCustomTitle] = useState("");
	const [customDescription, setCustomDescription] = useState("");
	const [selectedUrls, setSelectedUrls] = useState<string[]>([]);

	const propositions = buildAgent.propositions || [];

	const handleSelectProposition = (index: number) => {
		setSelectedId(index);
		const proposition = propositions[index];
		if (proposition) {
			setCustomTitle(proposition.title);
			setCustomDescription(proposition.description);
			setSelectedUrls(proposition.usedUrls);
		}
	};

	const handleClearSelection = () => {
		setSelectedId(null);
		setCustomTitle("");
		setCustomDescription("");
		setSelectedUrls([]);
	};

	const handleGenerate = () => {
		const tutorialData: Proposition = {
			title: customTitle,
			description: customDescription,
			usedUrls: selectedUrls,
		};
		onSelectProposition(tutorialData);
	};

	const sitemapUrls = buildAgent.sitemap || [];

	return (
		<div className="flex items-start justify-center min-h-full p-6">
			<div className="w-full max-w-4xl space-y-6">
				{/* Header */}
				<div className="text-center">
					<div className="flex justify-center mb-4">
						<div className="h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
							<CheckCircle2 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
						</div>
					</div>
					<h2 className="text-2xl font-semibold tracking-tight">
						Choose Your Tutorial Direction
					</h2>
					<p className="text-sm text-muted-foreground mt-2">
						Select a suggested tutorial to prefill the form, or create your own
						from scratch
					</p>
				</div>

				{/* Configuration Section */}
				<div className="space-y-4">
					{/* Form Content */}
					<div className="space-y-6">
						{/* Proposition Chips */}
						{propositions.length > 0 && (
							<div className="space-y-2">
								<div className="flex items-center justify-between h-6">
									<Label className="text-sm">Suggested Tutorials</Label>
									{(customTitle ||
										customDescription ||
										selectedUrls.length > 0) && (
										<Button
											variant="outline"
											size="sm"
											onClick={handleClearSelection}
										>
											<Eraser className="size-4" />
											Clear
										</Button>
									)}
								</div>
								<div className="flex flex-wrap gap-2">
									{propositions.map((proposition, index) => (
										<button
											type="button"
											key={proposition.title}
											className={`px-3 py-1.5 text-sm rounded-md border-2 transition-all flex items-center gap-2 hover:border-primary/50 ${
												selectedId === index
													? "border-primary bg-primary/5 font-medium"
													: "border-border"
											}`}
											onClick={() => handleSelectProposition(index)}
										>
											{selectedId === index && (
												<CheckCircle2 className="h-3.5 w-3.5 text-primary" />
											)}
											<span>{proposition.title}</span>
											<Badge variant="secondary" className="text-xs h-4 px-1.5">
												{proposition.usedUrls.length}
											</Badge>
										</button>
									))}
								</div>
							</div>
						)}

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
					</div>

					{/* Action Buttons */}
					<div className="flex justify-end gap-3">
						<Button
							size="lg"
							disabled={
								!customTitle ||
								!customDescription ||
								selectedUrls.length === 0 ||
								isPending
							}
							onClick={handleGenerate}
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
		</div>
	);
}
