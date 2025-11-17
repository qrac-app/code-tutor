import type { GenericCtx } from "@convex-dev/better-auth";
import { createAuth } from "../auth";
import type { DataModel } from "../_generated/dataModel";

export const getMcpAuthSession = async (
	ctx: GenericCtx<DataModel>,
	sessionId: string,
) => {
	const auth = createAuth(ctx);
	const authSession = await auth.api.getMcpSession({
		headers: {
			authorization: `Bearer ${sessionId}`,
		},
	});
	return authSession;
};
