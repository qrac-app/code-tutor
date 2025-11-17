import { Link } from "@tanstack/react-router";
import { AlertCircle, Home } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";

export default function NotFoundComponent() {
	return (
		<div className="flex items-center justify-center min-h-[calc(100vh-var(--header-height))] p-6">
			<Card className="w-full max-w-md">
				<CardHeader className="text-center">
					<div className="flex justify-center mb-4">
						<AlertCircle className="h-16 w-16 text-destructive" />
					</div>
					<CardTitle className="text-4xl font-bold">404</CardTitle>
					<CardDescription className="text-lg">Page Not Found</CardDescription>
				</CardHeader>
				<CardContent className="text-center">
					<p className="text-muted-foreground">
						Oops! The page you're looking for doesn't exist. It might have been
						moved or deleted.
					</p>
				</CardContent>
				<CardFooter className="flex justify-center">
					<Button asChild>
						<Link to="/">
							<Home className="mr-2 h-4 w-4" />
							Back to Home
						</Link>
					</Button>
				</CardFooter>
			</Card>
		</div>
	);
}
