// convex/convex.config.ts
import workflow from "@convex-dev/workflow/convex.config";
import agent from "@convex-dev/agent/convex.config";
import betterAuth from "./betterAuth/convex.config";
import resend from "@convex-dev/resend/convex.config"; 
import { defineApp } from "convex/server";

const app = defineApp();
app.use(workflow);
app.use(agent);
app.use(betterAuth);
app.use(resend);
export default app;
