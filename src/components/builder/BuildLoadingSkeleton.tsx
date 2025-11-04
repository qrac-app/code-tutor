import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function BuildLoadingSkeleton() {
	return (
		<div className="flex items-center justify-center min-h-full p-6">
			<Card className="w-full max-w-2xl">
				<CardHeader className="text-center space-y-4">
					<div className="flex justify-center">
						<Skeleton className="h-16 w-16 rounded-full" />
					</div>
					<Skeleton className="h-8 w-3/4 mx-auto" />
				</CardHeader>

				<CardContent className="space-y-6">
					{/* Progress Bar Skeleton */}
					<div className="space-y-2">
						<div className="flex justify-between">
							<Skeleton className="h-4 w-16" />
							<Skeleton className="h-4 w-12" />
						</div>
						<Skeleton className="h-2 w-full" />
					</div>

					{/* Details Skeleton */}
					<div className="space-y-3">
						<div className="flex justify-between py-2 border-b">
							<Skeleton className="h-4 w-20" />
							<Skeleton className="h-4 w-48" />
						</div>
						<div className="flex justify-between py-2 border-b">
							<Skeleton className="h-4 w-24" />
							<Skeleton className="h-4 w-16" />
						</div>
					</div>

					<div className="text-center">
						<Skeleton className="h-4 w-48 mx-auto" />
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
