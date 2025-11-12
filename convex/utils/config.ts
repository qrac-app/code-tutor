import { openai } from "@ai-sdk/openai";
import type { Config } from "@convex-dev/agent";
import { usageHandler } from "../usageTracking/usageHandler";
import { rawRequestResponseHandler } from "./rawRequestResponsHandler";

export const defaultConfig = {
	languageModel: openai("gpt-5-mini"),
	rawRequestResponseHandler,
	usageHandler,
} satisfies Config;
