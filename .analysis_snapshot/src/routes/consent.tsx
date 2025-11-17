import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { authClient } from "@/lib/authClient";
import { rootHeaderTitle } from "@/lib/utils";

export const Route = createFileRoute("/consent")({
	component: RouteComponent,
	head: () => ({
		meta: [
			{
				title: "Authorize Access | Code Voyager",
			},
			{
				name: "description",
				content: "Authorize MCP client access to your Code Voyager account",
			},
			rootHeaderTitle("Authorize Access"),
		],
	}),
});

function RouteComponent() {
	const navigate = useNavigate();
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [clientInfo, setClientInfo] = useState<{
		clientName?: string;
		scope?: string[];
	} | null>(null);

	useEffect(() => {
		// Extract consent information from URL params if available
		const params = new URLSearchParams(window.location.search);
		const clientName = params.get("client_name");
		const scope = params.get("scope");

		if (clientName || scope) {
			setClientInfo({
				clientName: clientName || undefined,
				scope: scope ? scope.split(" ") : undefined,
			});
		}
	}, []);

	const handleConsent = async (approved: boolean) => {
		setLoading(true);
		setError(null);

		try {
			const params = new URLSearchParams(window.location.search);
			const consent = await authClient.consent({
				approved,
				state: params.get("state") || undefined,
				clientId: params.get("client_id") || undefined,
			});

			if (consent.error) {
				throw new Error(consent.error.message);
			}

			// Redirect to the callback URL if provided
			if (consent.data?.callbackURL) {
				window.location.href = consent.data.callbackURL;
			} else {
				// Fallback to home page
				navigate({ to: "/" });
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "An error occurred");
			setLoading(false);
		}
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
							<CheckCircle2 className="h-6 w-6 text-primary" />
						</div>
					</div>
					<CardTitle className="text-2xl">Authorize Access</CardTitle>
					<CardDescription>
						{clientInfo?.clientName || "An application"} is requesting access to
						your Code Voyager account
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					{clientInfo?.scope && clientInfo.scope.length > 0 && (
						<div className="rounded-lg border p-4">
							<h3 className="font-semibold mb-2 text-sm">
								This will allow the application to:
							</h3>
							<ul className="space-y-2">
								{clientInfo.scope.map((scope) => (
									<li key={scope} className="text-sm text-muted-foreground">
										• {scope}
									</li>
								))}
							</ul>
						</div>
					)}

					{error && (
						<div className="rounded-lg bg-destructive/10 border border-destructive/20 p-4 flex items-start gap-2">
							<XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
							<div className="text-sm text-destructive">{error}</div>
						</div>
					)}

					<div className="text-sm text-muted-foreground text-center">
						By authorizing, you allow this application to access your account
						information and perform actions on your behalf.
					</div>
				</CardContent>
				<CardFooter className="flex gap-3">
					<Button
						variant="outline"
						className="flex-1"
						onClick={() => handleConsent(false)}
						disabled={loading}
					>
						Deny
					</Button>
					<Button
						className="flex-1"
						onClick={() => handleConsent(true)}
						disabled={loading}
					>
						{loading ? (
							<>
								<span className="animate-spin mr-2">⏳</span>
								Authorizing...
							</>
						) : (
							<>
								<CheckCircle2 className="mr-2 h-4 w-4" />
								Authorize
							</>
						)}
					</Button>
				</CardFooter>
			</Card>
		</div>
	);
}
