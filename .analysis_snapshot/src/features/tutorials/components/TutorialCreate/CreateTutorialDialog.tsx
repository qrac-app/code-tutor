import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { api } from "convex/_generated/api";
import { PenTool } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { createSlug } from "@/lib/utils";

export default function CreateTutorialDialog({
	children,
}: {
	children: React.ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const [title, setTitle] = useState("");
	const router = useRouter();

	const { mutate: createTutorial, isPending } = useMutation({
		mutationFn: useConvexMutation(api.tutorials.mutations.createTutorial),
		onSuccess: (tutorialId: string) => {
			setOpen(false);
			setTitle("");
			router.navigate({
				to: "/tutorials/$tutorialId/edit",
				params: { tutorialId },
			});
		},
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!title.trim() || title.trim().length < 3) return;

		createTutorial({
			title: title.trim(),
			description: "",
			slug: createSlug(title.trim()),
		});
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Create Tutorial</DialogTitle>
				</DialogHeader>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="title">Title</Label>
						<Input
							id="title"
							type="text"
							placeholder="Enter tutorial title"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							minLength={4}
							required
							autoFocus
						/>
					</div>
					<Button
						type="submit"
						className="w-full"
						disabled={isPending || title.trim().length < 3}
					>
						{isPending ? (
							<Spinner className="size-4" />
						) : (
							<PenTool className="size-4" />
						)}
						Create Tutorial
					</Button>
				</form>
			</DialogContent>
		</Dialog>
	);
}
