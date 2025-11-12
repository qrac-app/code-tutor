import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";

interface ConfirmationDialogProps {
	title: string;
	description?: string;
	confirmLabel?: string;
	cancelLabel?: string;
	onConfirm: () => void | Promise<void>;
	children: ReactNode;
}

export function ConfirmationDialog({
	title,
	description,
	confirmLabel = "Confirm",
	cancelLabel = "Cancel",
	onConfirm,
	children,
}: ConfirmationDialogProps) {
	const [open, setOpen] = useState(false);
	const [isConfirming, setIsConfirming] = useState(false);

	async function handleConfirm() {
		try {
			setIsConfirming(true);
			await onConfirm();
			setOpen(false);
		} finally {
			setIsConfirming(false);
		}
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(value) => !isConfirming && setOpen(value)}
		>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					{description ? (
						<DialogDescription>{description}</DialogDescription>
					) : null}
				</DialogHeader>
				<DialogFooter>
					<Button
						variant="outline"
						type="button"
						onClick={() => setOpen(false)}
						disabled={isConfirming}
					>
						{cancelLabel}
					</Button>
					<Button type="button" onClick={handleConfirm} disabled={isConfirming}>
						{confirmLabel}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
