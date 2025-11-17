import { Resend } from "@convex-dev/resend";
import { render } from "@react-email/components";
import React from "react";
import { components } from "./_generated/api";
import type { ActionCtx } from "./_generated/server";
import MagicLinkEmail from "./emails/magicLink";
import ResetPasswordEmail from "./emails/resetPassword";
import VerifyEmail from "./emails/verifyEmail";
import VerifyOTP from "./emails/verifyOTP";

const resend: Resend = new Resend(components.resend, {
	testMode: false,
});

const sendEmail = async (
	ctx: ActionCtx,
	{
		to,
		subject,
		html,
	}: {
		to: string;
		subject: string;
		html: string;
	},
) => {
	await resend.sendEmail(ctx, {
		from: "Code Voyager <onboarding@resend.dev>",
		to,
		subject,
		html,
	});
};

export const sendEmailVerification = async (
	ctx: ActionCtx,
	{
		to,
		url,
	}: {
		to: string;
		url: string;
	},
) => {
	await sendEmail(ctx, {
		to,
		subject: "Verify your email address",
		html: await render(<VerifyEmail url={url} />),
	});
};

export const sendOTPVerification = async (
	ctx: ActionCtx,
	{
		to,
		code,
	}: {
		to: string;
		code: string;
	},
) => {
	await sendEmail(ctx, {
		to,
		subject: "Verify your email address",
		html: await render(<VerifyOTP code={code} />),
	});
};

export const sendMagicLink = async (
	ctx: ActionCtx,
	{
		to,
		url,
	}: {
		to: string;
		url: string;
	},
) => {
	await sendEmail(ctx, {
		to,
		subject: "Sign in to your account",
		html: await render(<MagicLinkEmail url={url} />),
	});
};

export const sendResetPassword = async (
	ctx: ActionCtx,
	{
		to,
		url,
	}: {
		to: string;
		url: string;
	},
) => {
	await sendEmail(ctx, {
		to,
		subject: "Reset your password",
		html: await render(<ResetPasswordEmail url={url} />),
	});
};
