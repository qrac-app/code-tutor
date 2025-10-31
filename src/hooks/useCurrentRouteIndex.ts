import { useLocation } from "@tanstack/react-router";
import { navData } from "@/components/nav/Nav";

export function useCurrentRouteItem() {
	const { pathname } = useLocation();

	return Object.values(navData)
		.flat()
		.find((item) => item.url === pathname);
}
