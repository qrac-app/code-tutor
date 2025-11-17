import { createFileRoute } from "@tanstack/react-router";
import { Github, Mail, Sparkles } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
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
import { authClient } from "@/lib/authClient";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/login")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Login | Code Voyager",
			},
			{
				name: "description",
				content: "Login to your Code Voyager account",
			},
			rootHeaderTitle("Login"),
		],
	}),
});

function RouteComponent() {
	const [email, setEmail] = useState("");
	const [magicLinkLoading, setMagicLinkLoading] = useState(false);
	const [socialLoading, setSocialLoading] = useState(false);
	const [step, setStep] = useState<"signIn" | "linkSent">("signIn");
	const emailId = useId();

	const handleMagicLinkSignIn = async () => {
		await authClient.signIn.magicLink(
			{
				email,
			},
			{
				onRequest: () => {
					setMagicLinkLoading(true);
				},
				onSuccess: () => {
					setMagicLinkLoading(false);
					setStep("linkSent");
					toast.success("Check your email for the magic link!");
				},
				onError: (ctx) => {
					setMagicLinkLoading(false);
					toast.error(ctx.error.message);
				},
			},
		);
	};

	const handleSocial = async (provider: "github") => {
		await authClient.signIn.social(
			{
				provider,
			},
			{
				onRequest: () => {
					setSocialLoading(true);
				},
				onSuccess: () => {
					setSocialLoading(false);
				},
				onError: (ctx) => {
					setSocialLoading(false);
				},
			},
		);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		handleMagicLinkSignIn();
	};

	return (
		<div className="relative flex items-center justify-center h-full p-6 overflow-hidden bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
			{/* Grid pattern background */}
			<div className="absolute inset-0 bg-grid-pattern opacity-[0.02]" />

			{/* Animated gradient blobs */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-400 rounded-full mix-blend-normal filter blur-3xl opacity-20 animate-blob" />
				<div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-400 rounded-full mix-blend-normal filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
				<div className="absolute -bottom-40 left-20 w-96 h-96 bg-pink-400 rounded-full mix-blend-normal filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
			</div>

			<Card className="w-full max-w-md relative shadow-2xl backdrop-blur-sm bg-white/80 dark:bg-gray-950/80">
				<CardHeader className="text-center">
					<div className="flex justify-center mb-4">
						<div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
							<Sparkles className="h-6 w-6 text-primary" />
						</div>
					</div>
					<CardTitle className="text-2xl">
						{step === "signIn" ? "Sign in to continue" : "Check your email"}
					</CardTitle>
					<CardDescription>
						{step === "signIn"
							? "Enter your email to receive a magic link"
							: `We sent a magic link to ${email}`}
					</CardDescription>
				</CardHeader>
				<CardContent>
					{step === "signIn" ? (
						<div className="space-y-6">
							<form onSubmit={handleSubmit} className="space-y-4">
								<div className="space-y-2">
									<Label htmlFor={emailId}>Email address</Label>
									<div className="relative">
										<Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
										<Input
											id={emailId}
											type="email"
											placeholder="you@example.com"
											value={email}
											onChange={(e) => setEmail(e.target.value)}
											required
											className="pl-10"
											disabled={magicLinkLoading}
										/>
									</div>
								</div>
								<Button
									type="submit"
									className="w-full"
									disabled={magicLinkLoading || socialLoading || !email}
								>
									{magicLinkLoading ? (
										<>
											<span className="animate-spin mr-2">⏳</span>
											Sending magic link...
										</>
									) : (
										<>
											<Sparkles className="mr-2 h-4 w-4" />
											Send magic link
										</>
									)}
								</Button>
							</form>

							<div className="space-y-6">
								<div className="relative flex items-center justify-center text-xs text-muted-foreground">
									<div className="w-full border-t border-dashed border-border" />
									<span className="absolute px-2 bg-background text-[11px] uppercase tracking-wide">
										Or continue with
									</span>
								</div>
								<Button
									type="button"
									variant="outline"
									className="w-full"
									disabled={socialLoading || magicLinkLoading}
									onClick={() => handleSocial("github")}
								>
									<Github className="mr-2 h-4 w-4" />
									Continue with GitHub
								</Button>
							</div>
						</div>
					) : (
						<div className="space-y-4">
							<div className="rounded-lg bg-muted p-4 text-sm text-center">
								<p className="text-muted-foreground">
									Click the link in your email to sign in. You can close this
									page.
								</p>
							</div>
							<Button
								variant="outline"
								className="w-full"
								onClick={() => {
									setStep("signIn");
									setEmail("");
								}}
							>
								Use a different email
							</Button>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
