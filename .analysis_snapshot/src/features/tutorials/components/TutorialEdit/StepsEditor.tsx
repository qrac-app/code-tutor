import {
	IconChevronDown,
	IconChevronRight,
	IconChevronUp,
	IconPlus,
	IconTrash,
} from "@tabler/icons-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface Step {
	title: string;
	markdown: string;
}

interface StepsEditorProps {
	steps: Step[];
	onChange: (steps: Step[]) => void;
}

export default function StepsEditor({ steps, onChange }: StepsEditorProps) {
	const [expandedStep, setExpandedStep] = useState<number | null>(null);

	const handleAddStep = () => {
		const newSteps = [...steps, { title: "", markdown: "" }];
		onChange(newSteps);
		setExpandedStep(newSteps.length - 1);
	};

	const handleRemoveStep = (index: number) => {
		const newSteps = steps.filter((_, i) => i !== index);
		onChange(newSteps);
		if (expandedStep === index) {
			setExpandedStep(null);
		} else if (expandedStep !== null && expandedStep > index) {
			setExpandedStep(expandedStep - 1);
		}
	};

	const handleUpdateStep = (
		index: number,
		field: keyof Step,
		value: string,
	) => {
		const newSteps = [...steps];
		newSteps[index] = { ...newSteps[index], [field]: value };
		onChange(newSteps);
	};

	const handleMoveStep = (index: number, direction: "up" | "down") => {
		if (
			(direction === "up" && index === 0) ||
			(direction === "down" && index === steps.length - 1)
		) {
			return;
		}

		const newSteps = [...steps];
		const newIndex = direction === "up" ? index - 1 : index + 1;
		[newSteps[index], newSteps[newIndex]] = [
			newSteps[newIndex],
			newSteps[index],
		];
		onChange(newSteps);

		if (expandedStep === index) {
			setExpandedStep(newIndex);
		} else if (expandedStep === newIndex) {
			setExpandedStep(index);
		}
	};

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<Label className="text-base font-semibold">Tutorial Steps</Label>
				<Button
					type="button"
					onClick={handleAddStep}
					size="sm"
					variant="outline"
				>
					<IconPlus className="size-4" />
					Add Step
				</Button>
			</div>

			{steps.length === 0 ? (
				<Card>
					<CardContent className="py-12 text-center text-muted-foreground">
						<p>No steps yet. Click "Add Step" to create your first step.</p>
					</CardContent>
				</Card>
			) : (
				<div className="space-y-3">
					{steps.map((step, index) => (
						// biome-ignore lint/suspicious/noArrayIndexKey: no other option
						<Card key={index} className="overflow-hidden py-3 pb-2">
							<CardHeader>
								<div className="flex items-center gap-3">
									<div className="flex flex-col gap-1">
										<Button
											type="button"
											variant="ghost"
											size="icon"
											className="h-6 w-6"
											onClick={() => handleMoveStep(index, "up")}
											disabled={index === 0}
										>
											<IconChevronUp className="size-4" />
										</Button>
										<Button
											type="button"
											variant="ghost"
											size="icon"
											className="h-6 w-6"
											onClick={() => handleMoveStep(index, "down")}
											disabled={index === steps.length - 1}
										>
											<IconChevronDown className="size-4" />
										</Button>
									</div>

									<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">
										{index + 1}
									</span>

									<Button
										type="button"
										variant="ghost"
										size="icon"
										className="h-6 w-6 shrink-0"
										onClick={() =>
											setExpandedStep(expandedStep === index ? null : index)
										}
									>
										{expandedStep === index ? (
											<IconChevronDown className="size-4" />
										) : (
											<IconChevronRight className="size-4" />
										)}
									</Button>

									<CardTitle
										className="flex-1 cursor-pointer text-base"
										onClick={() =>
											setExpandedStep(expandedStep === index ? null : index)
										}
									>
										{step.title || `Step ${index + 1}`}
									</CardTitle>

									<Button
										type="button"
										variant="ghost"
										size="icon"
										onClick={() => handleRemoveStep(index)}
										className="text-destructive hover:text-destructive"
									>
										<IconTrash className="size-4" />
									</Button>
								</div>
							</CardHeader>

							{expandedStep === index && (
								<CardContent className="space-y-4 pt-0">
									<div className="space-y-2">
										<Label htmlFor={`step-title-${index}`}>Title</Label>
										<Input
											id={`step-title-${index}`}
											value={step.title}
											onChange={(e) =>
												handleUpdateStep(index, "title", e.target.value)
											}
											placeholder="Enter step title"
										/>
									</div>

									<div className="space-y-2">
										<Label htmlFor={`step-markdown-${index}`}>
											Content (Markdown)
										</Label>
										<Textarea
											id={`step-markdown-${index}`}
											value={step.markdown}
											onChange={(e) =>
												handleUpdateStep(index, "markdown", e.target.value)
											}
											placeholder="Enter step content in markdown format"
											className="min-h-32 font-mono text-sm"
										/>
									</div>
								</CardContent>
							)}
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
