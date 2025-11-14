import {
	type AuthFunctions,
	createClient,
	type GenericCtx,
} from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { requireActionCtx } from "@convex-dev/better-auth/utils";
import { betterAuth } from "better-auth";
import { emailOTP, magicLink, mcp, twoFactor } from "better-auth/plugins";
import { v } from "convex/values";
import { withoutSystemFields } from "convex-helpers";
import { components, internal } from "./_generated/api";
import type { DataModel, Id } from "./_generated/dataModel";
import { mutation, type QueryCtx, query } from "./_generated/server";
import authSchema from "./betterAuth/schema";
import { sendMagicLink, sendOTPVerification } from "./email";

const siteUrl = process.env.SITE_URL!;

const authFunctions: AuthFunctions = internal.auth;

// The component client has methods needed for integrating Convex with Better Auth,
// as well as helper methods for general use.
export const authComponent = createClient<DataModel, typeof authSchema>(
	components.betterAuth,
	{
		local: {
			schema: authSchema,
		},
		authFunctions,
		triggers: {
			user: {
				onCreate: async (ctx, authUser) => {
					const userId = await ctx.db.insert("userProfiles", {
						userId: authUser._id,
						email: authUser.email,
					});
					await ctx.runMutation(components.betterAuth.auth.setUserId, {
						authId: authUser._id,
						userId,
					});
				},
				onUpdate: async (ctx, newUser, oldUser) => {
					if (oldUser.email === newUser.email) {
						return;
					}
					await ctx.db.patch(newUser.userId as Id<"userProfiles">, {
						email: newUser.email,
					});
				},
				onDelete: async (ctx, authUser) => {
					const user = await ctx.db.get(authUser.userId as Id<"userProfiles">);
					if (!user) {
						return;
					}
					await ctx.db.delete(user._id);
				},
			},
		},
	},
);

export const { onCreate, onUpdate, onDelete } = authComponent.triggersApi();

export const createAuth = (
	ctx: GenericCtx<DataModel>,
	{ optionsOnly } = { optionsOnly: false },
) =>
	betterAuth({
		user: {
			additionalFields: {
				userId: {
					type: "string",
					required: false,
				},
			},
		},
		// disable logging when createAuth is called just to generate options.
		// this is not required, but there's a lot of noise in logs without it.
		logger: {
			disabled: optionsOnly,
		},
		baseURL: siteUrl,
		database: authComponent.adapter(ctx),
		// Configure simple, non-verified email/password to get started
		emailAndPassword: {
			enabled: true,
		},
		socialProviders: {
			github: {
				clientId: process.env.GITHUB_CLIENT_ID as string,
				clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
			},
		},
		plugins: [
			magicLink({
				sendMagicLink: async ({ email, url }) => {
					await sendMagicLink(requireActionCtx(ctx), {
						to: email,
						url,
					});
				},
			}),
			emailOTP({
				async sendVerificationOTP({ email, otp }) {
					await sendOTPVerification(requireActionCtx(ctx), {
						to: email,
						code: otp,
					});
				},
			}),
			twoFactor(),
			mcp({
				loginPage: "/login",
				oidcConfig: {
					loginPage: `/login`,
					consentPage: "/consent",
				},
			}),
			convex(),
		],
	});

export const safeGetUser = async (ctx: QueryCtx) => {
	const authUser = await authComponent.safeGetAuthUser(ctx);
	if (!authUser) {
		return;
	}
	const user = await ctx.db.get(authUser.userId as Id<"userProfiles">);
	if (!user) {
		return;
	}
	return { ...user, ...withoutSystemFields(authUser) };
};

export const getUser = async (ctx: QueryCtx) => {
	const user = await safeGetUser(ctx);
	if (!user) {
		throw new Error("User not found");
	}
	return user;
};

export const getCurrentUser = query({
	args: {},
	handler: async (ctx) => {
		return safeGetUser(ctx);
	},
});

export const getMcpSession = mutation({
	args: {
		headers: v.any(),
	},
	handler: async (ctx, args) => {
		const auth = createAuth(ctx);

		// Check authentication
		const authHeader = args.headers.authorization;
		if (!authHeader || !authHeader.startsWith("Bearer ")) {
			return null;
		}

		// Verify the session using Better Auth
		const session = await auth.api.getMcpSession({
			headers: {
				authorization: authHeader,
			},
		});

		if (!session?.userId) {
			return null;
		}
		return session;
	},
});

export const getMcpOAuthConfig = mutation({
	handler: async (ctx) => {
		const auth = createAuth(ctx);

		return await auth.api.getMcpOAuthConfig();
	},
});

export const getMcpProtectedResource = mutation({
	handler: async (ctx) => {
		const auth = createAuth(ctx);

		return await auth.api.getMCPProtectedResource();
	},
});
