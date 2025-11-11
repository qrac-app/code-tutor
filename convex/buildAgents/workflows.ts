import { components } from "../_generated/api";

import { v } from "convex/values";
import { workflow } from "../workflow";
import { internal } from "../_generated/api";
import { createThread, saveMessage } from "@convex-dev/agent";

export const buildAgentWorkflow = workflow.define({
  args: { buildAgentId: v.id("buildAgents"), threadId: v.string() },
  handler: async (step, { buildAgentId, threadId }): Promise<void> => {
    const buildAgent = await step.runQuery(internal.buildAgents.queries.getBuildAgentInternal, { buildAgentId });
    if (!buildAgent) {
      throw new Error("Build agent not found");
    }

    const sitemap = await step.runAction(internal.buildAgents.actions.fetchSitemapAction, { url: buildAgent.url });
    if (!sitemap) {
      await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, { buildAgentId: buildAgentId, status: "failed", error: "Failed to fetch sitemap" });
      return;
    }
    const sitemaps = sitemap.map(url => url.loc);
    await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, { status: "fetching_base_content", sitemap: sitemaps, buildAgentId: buildAgentId });

    const baseSummary = await step.runAction(internal.buildAgents.actions.fetchBaseContentAction, { url: buildAgent.url });
    await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, { status: "creating_propositions", baseSummary, buildAgentId: buildAgentId });
    
    const propositionsPrompt = await saveMessage(step, components.agent, {
      threadId,
      prompt:  `Based on the following documentation overview and available pages, create 3-5 tutorial propositions:

      ## Documentation Summary
      ${baseSummary}
      
      ## Available Documentation URLs
      ${sitemaps.map((url, i) => `${i + 1}. ${url}`).join("\n")}
      
      Create propositions that would help developers learn this technology effectively through hands-on practice.`,
    });
    const propositions = await step.runAction(internal.buildAgents.actions.getBuildPropositionsAction, { promptMessageId: propositionsPrompt.messageId, threadId });
    await step.runMutation(internal.buildAgents.mutations.updateBuildAgent, { status: "waiting_for_approval", propositions: propositions.object.propositions, buildAgentId: buildAgentId });

    await step.awaitEvent({ name: "propositionApproved" });

    
  },
});