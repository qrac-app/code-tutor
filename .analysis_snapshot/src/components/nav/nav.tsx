import { IconBook, IconRobot, IconUser, IconUsers } from "@tabler/icons-react";
import type { NavItem } from "@/types";

export const navData: Record<"navMain" | "navPersonal", NavItem[]> = {
	navMain: [
		{
			title: "Tutorials",
			url: "/",
			icon: IconBook,
		},
		// {
		// 	title: "Tutors",
		// 	url: "/tutors",
		// 	icon: IconUsers,
		// },
	],
	navPersonal: [
		// {
		// 	title: "Profile",
		// 	icon: IconUser,
		// 	url: "/profile",
		// },
		{
			title: "My Tutorials",
			icon: IconBook,
			url: "/my-tutorials",
		},
		{
			title: "Build Agents",
			icon: IconRobot,
			url: "/builders",
		},
	],
};
