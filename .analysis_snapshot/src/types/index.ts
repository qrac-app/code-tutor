import type { Icon } from "@tabler/icons-react";
import type { FileRouteTypes } from "@/routeTree.gen";

export type NavItem = {
	title: string;
	url: FileRouteTypes["to"];
	icon?: Icon;
};
