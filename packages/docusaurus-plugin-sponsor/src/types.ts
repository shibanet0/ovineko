import type { Static } from "@sinclair/typebox";

import type { sponsorConfigSchema } from "./schema.js";

export interface PluginOptions {
  routePath?: string | undefined;
  sponsorConfigPath?: string | undefined;
}

export type SponsorConfig = Static<typeof sponsorConfigSchema>;
