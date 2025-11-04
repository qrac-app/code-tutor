import { TanStackDevtools } from "@tanstack/react-devtools";
import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import NotFoundComponent from "@/components/NotFoundComponent";
import RootHeader from "@/components/nav/RootHeader";
import RootSidebar from "@/components/nav/RootSidebar";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { getThemeServerFn } from "@/lib/theme";
import { SidebarInset, SidebarProvider } from "../components/ui/sidebar";
import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{
	queryClient: QueryClient;
}>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "TanStack Start Starter",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),

	loader: () => getThemeServerFn(),
	shellComponent: RootDocument,
	notFoundComponent: NotFoundComponent,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	const theme = Route.useLoaderData();
	return (
		<html lang="en" className={theme}>
			<head>
				<HeadContent />
			</head>
			<body>
				<ThemeProvider theme={theme}>
					<SidebarProvider
						style={
							{
								"--sidebar-width": "calc(var(--spacing) * 72)",
								"--header-height": "calc(var(--spacing) * 12)",
							} as React.CSSProperties
						}
					>
						<RootSidebar variant="inset" />
						<SidebarInset>
							<RootHeader />
							<div className="flex flex-1 flex-col">{children}</div>
						</SidebarInset>
					</SidebarProvider>
				</ThemeProvider>
				<TanStackDevtools
					config={{
						position: "bottom-right",
					}}
					plugins={[
						{
							name: "Tanstack Router",
							render: <TanStackRouterDevtoolsPanel />,
						},
					]}
				/>
				<Scripts />
			</body>
		</html>
	);
}
