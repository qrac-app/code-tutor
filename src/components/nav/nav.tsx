import {
	IconBook,
	IconCirclePlusFilled,
	IconLogin,
	IconRobot,
	IconUser,
	IconUsers,
} from "@tabler/icons-react";
import type { NavItem } from "@/types";

export const navData: Record<
	"navMain" | "navPersonal" | "navAuth" | "navCreators",
	NavItem[]
> = {
	navMain: [
		{
			title: "Tutorials",
			url: "/",
			icon: IconBook,
		},
		{
			title: "Tutors",
			url: "/tutors",
			icon: IconUsers,
		},
	],
	navPersonal: [
		{
			title: "Profile",
			icon: IconUser,
			url: "/profile",
		},
		{
			title: "My Tutorials",
			icon: IconBook,
			url: "/my-tutorials",
		},
	],
	navAuth: [
		{
			title: "Login",
			icon: IconLogin,
			url: "/login",
		},
	],
	navCreators: [
		{
			title: "Create New Tutorial",
			icon: IconCirclePlusFilled,
			url: "/tutorials/new",
		},
		{
			title: "Build Agent",
			icon: IconRobot,
			url: "/builders/$buildAgentId",
		}
	],
};
