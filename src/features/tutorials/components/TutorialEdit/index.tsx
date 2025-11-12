import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { IconChevronLeft, IconDeviceFloppy, IconX } from "@tabler/icons-react";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { Link, notFound, useRouter } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import type { Id } from "convex/_generated/dataModel";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/authClient";
import { createSlug } from "@/lib/utils";
import StepsEditor, { type Step } from "./StepsEditor";

export default function TutorialEdit({
	tutorialId,
}: {
	tutorialId: Id<"tutorials">;
}) {
	const router = useRouter();
	const { data: session, isPending: isSessionPending } =
		authClient.useSession();

	const { data: tutorial } = useSuspenseQuery(
		convexQuery(api.tutorials.queries.getTutorial, {
			tutorialId: tutorialId,
		}),
	);

	if (
		!isSessionPending &&
		(!tutorial || tutorial.ownerId !== session?.user.id)
	) {
		throw notFound();
	}

	const [title, setTitle] = useState(tutorial?.title || "");
	const [slug, setSlug] = useState(tutorial?.slug || "");
	const [description, setDescription] = useState(tutorial?.description || "");
	const [difficulty, setDifficulty] = useState<
		"beginner" | "intermediate" | "advanced" | undefined
	>(tutorial?.difficulty);
	const [tags, setTags] = useState<string[]>(tutorial?.tags || []);
	const [tagInput, setTagInput] = useState("");
	const [steps, setSteps] = useState<Step[]>(tutorial?.steps || []);

	const { mutate: updateTutorial, isPending } = useMutation({
		mutationFn: useConvexMutation(api.tutorials.mutations.updateTutorial),
		onSuccess: () => {
			toast.success("Tutorial updated successfully!");
			router.navigate({
				to: "/tutorials/$tutorialId",
				params: { tutorialId },
			});
		},
		onError: (error) => {
			toast.error(`Failed to update tutorial: ${error.message}`);
		},
	});

	if (!session) {
		return null;
	}

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();

		if (!title.trim()) {
			toast.error("Title is required");
			return;
		}

		if (!slug.trim()) {
			toast.error("Slug is required");
			return;
		}

		updateTutorial({
			tutorialId,
			title: title.trim(),
			slug: slug.trim(),
			description: description.trim(),
			difficulty,
			tags: tags.length > 0 ? tags : undefined,
			steps: steps.length > 0 ? steps : undefined,
		});
	};

	const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "Enter") {
			e.preventDefault();
			const trimmedTag = tagInput.trim();
			if (trimmedTag && !tags.includes(trimmedTag) && tags.length < 5) {
				setTags([...tags, trimmedTag]);
				setTagInput("");
			}
		}
	};

	const handleRemoveTag = (tagToRemove: string) => {
		setTags(tags.filter((tag) => tag !== tagToRemove));
	};

	const handleGenerateSlug = () => {
		if (title.trim()) {
			setSlug(createSlug(title.trim()));
		}
	};

	return (
		<div className="container mx-auto max-w-4xl py-6 px-4">
			<div className="mb-6 flex items-center gap-3">
				<Button variant="ghost" size="icon" asChild>
					<Link to="/tutorials/$tutorialId" params={{ tutorialId }}>
						<IconChevronLeft className="size-6" />
					</Link>
				</Button>
				<h1 className="text-3xl font-bold">Edit Tutorial</h1>
			</div>

			<form onSubmit={handleSubmit} className="space-y-6">
				{/* Basic Information */}
				<div className="space-y-4">
					<h2 className="text-xl font-semibold">Basic Information</h2>
					<div className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="title">
								Title <span className="text-destructive">*</span>
							</Label>
							<Input
								id="title"
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								placeholder="Enter tutorial title"
								required
							/>
						</div>

						<div className="space-y-2">
							<div className="flex items-center justify-between">
								<Label htmlFor="slug">
									Slug <span className="text-destructive">*</span>
								</Label>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={handleGenerateSlug}
									disabled={!title.trim()}
								>
									Generate from title
								</Button>
							</div>
							<Input
								id="slug"
								value={slug}
								onChange={(e) => setSlug(e.target.value)}
								placeholder="tutorial-slug"
								required
							/>
							<p className="text-xs text-muted-foreground">
								URL-friendly identifier for the tutorial
							</p>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								value={description}
								onChange={(e) => setDescription(e.target.value)}
								placeholder="Enter tutorial description"
								className="min-h-24"
							/>
						</div>
					</div>
				</div>

				{/* Metadata */}
				<div className="space-y-4">
					<h2 className="text-xl font-semibold">Metadata</h2>
					<div className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="difficulty">Difficulty</Label>
							<Select
								value={difficulty}
								onValueChange={(value) =>
									setDifficulty(
										value as "beginner" | "intermediate" | "advanced",
									)
								}
							>
								<SelectTrigger id="difficulty" className="w-full">
									<SelectValue placeholder="Select difficulty level" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="beginner">Beginner</SelectItem>
									<SelectItem value="intermediate">Intermediate</SelectItem>
									<SelectItem value="advanced">Advanced</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className="space-y-2">
							<Label htmlFor="tags">Tags</Label>
							<Input
								id="tags"
								value={tagInput}
								onChange={(e) => setTagInput(e.target.value)}
								onKeyDown={handleAddTag}
								placeholder="Type a tag and press Enter"
							/>
							<p className="text-xs text-muted-foreground">
								Press Enter to add a tag (max 5 tags)
							</p>
							{tags.length > 0 && (
								<div className="flex flex-wrap gap-2 mt-2">
									{tags.map((tag) => (
										<Badge
											key={tag}
											variant="secondary"
											className="cursor-pointer"
											onClick={() => handleRemoveTag(tag)}
										>
											{tag}
											<IconX className="ml-1 size-3" />
										</Badge>
									))}
								</div>
							)}
						</div>
					</div>
				</div>

				{/* Steps */}
				<div className="space-y-4">
					<h2 className="text-xl font-semibold">Tutorial Content</h2>
					<StepsEditor steps={steps} onChange={setSteps} />
				</div>

				{/* Actions */}
				<div className="flex justify-end gap-3">
					<Button type="button" variant="outline" asChild>
						<Link to="/tutorials/$tutorialId" params={{ tutorialId }}>
							Cancel
						</Link>
					</Button>
					<Button
						type="submit"
						disabled={isPending || !title.trim() || !slug.trim()}
					>
						{isPending ? (
							<Spinner className="size-4" />
						) : (
							<IconDeviceFloppy className="size-4" />
						)}
						Save Changes
					</Button>
				</div>
			</form>
		</div>
	);
}
