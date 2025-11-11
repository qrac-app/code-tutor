import { type Config } from "@convex-dev/agent";
import { rawRequestResponseHandler } from "./rawRequestResponsHandler";
import { usageHandler } from "../usageTracking/usageHandler";
import { openai } from "@ai-sdk/openai";

export const defaultConfig = {
  languageModel: openai("gpt-4o"),
  rawRequestResponseHandler,
  usageHandler,
  callSettings: {
    temperature: 1.0,
  },
} satisfies Config;