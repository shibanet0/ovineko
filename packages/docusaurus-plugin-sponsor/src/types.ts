import type * as v from "valibot";

import type { sponsorConfigSchema } from "./schema.js";

export interface PluginOptions {
  routePath?: string | undefined;
  sponsorConfigPath?: string | undefined;
}

export type SponsorConfig = v.InferOutput<typeof sponsorConfigSchema>;
