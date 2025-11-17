import { IconLogin, type Icon } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import {
	SidebarGroup,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useCurrentRouteItem } from "@/hooks/useCurrentRouteIndex";
import { Authenticated, Unauthenticated } from "convex/react";

export default function NavGroup({
	title,
	items,
}: {
	title: string;
	items: {
		title: string;
		url: string;
		icon?: Icon;
	}[];
}) {
	const currentItem = useCurrentRouteItem();

	return (
		<SidebarGroup className="group-data-[collapsible=icon]:hidden">
			<SidebarGroupLabel>{title}</SidebarGroupLabel>
			<SidebarMenu>
				<Authenticated>
					{items.map((item) => (
						<SidebarMenuItem key={item.title}>
							<SidebarMenuButton
								tooltip={item.title}
								asChild
								isActive={item.url === currentItem?.url}
							>
								<Link to={item.url}>
									{item.icon && <item.icon />}
									<span>{item.title}</span>
								</Link>
							</SidebarMenuButton>
						</SidebarMenuItem>
					))}
				</Authenticated>
				<Unauthenticated>
					<SidebarMenuItem>
						<SidebarMenuButton asChild>
							<Link to="/login">
								<IconLogin />
								<span>Login</span>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</Unauthenticated>
			</SidebarMenu>
		</SidebarGroup>
	);
}
