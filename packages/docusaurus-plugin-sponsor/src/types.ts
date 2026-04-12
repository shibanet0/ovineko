import type * as v from "valibot";

import type { sponsorConfigSchema } from "./schema.js";

export interface PluginOptions {
  routePath?: string;
  sponsorConfigPath?: string;
}

export type SponsorConfig = v.InferOutput<typeof sponsorConfigSchema>;

export type SponsorPlatformType =
  | "buy-me-a-coffee"
  | "crypto"
  | "github-sponsors"
  | "ko-fi"
  | "link"
  | "open-collective"
  | "patreon";
