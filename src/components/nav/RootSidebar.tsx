import { IconInnerShadowTop } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { Image } from "@unpic/react";
import type * as React from "react";
import { Suspense } from "react";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import NavGroup from "./NavGroup";
import { NavMain } from "./NavMain";
import NavUser, { NavUserSkeleton } from "./NavUser";
import { navData } from "./nav";

export default function AppSidebar({
	...props
}: React.ComponentProps<typeof Sidebar>) {
	return (
		<Sidebar collapsible="offcanvas" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							asChild
							className="data-[slot=sidebar-menu-button]:!p-1.5"
						>
							<Link to="/">
								<Image
									src="/logo.png"
									alt="Code Voyager"
									width={20}
									height={20}
								/>
								<span className="text-base font-semibold">Code Voyager</span>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain items={navData.navMain} />
				<NavGroup title="Personal" items={navData.navPersonal} />
			</SidebarContent>
			<SidebarFooter>
				<Suspense fallback={<NavUserSkeleton />}>
					<NavUser />
				</Suspense>
			</SidebarFooter>
		</Sidebar>
	);
}
