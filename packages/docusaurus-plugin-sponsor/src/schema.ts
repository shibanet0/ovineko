import * as v from "valibot";

const githubSponsorsPlatform = v.object({
  label: v.optional(v.string()),
  type: v.literal("github-sponsors"),
  username: v.string(),
});

const patreonPlatform = v.object({
  label: v.optional(v.string()),
  type: v.literal("patreon"),
  username: v.string(),
});

const koFiPlatform = v.object({
  label: v.optional(v.string()),
  type: v.literal("ko-fi"),
  username: v.string(),
});

const buyMeACoffeePlatform = v.object({
  label: v.optional(v.string()),
  type: v.literal("buy-me-a-coffee"),
  username: v.string(),
});

const openCollectivePlatform = v.object({
  label: v.optional(v.string()),
  slug: v.string(),
  type: v.literal("open-collective"),
});

const cryptoPlatform = v.object({
  address: v.string(),
  label: v.optional(v.string()),
  network: v.string(),
  type: v.literal("crypto"),
});

const linkPlatform = v.object({
  label: v.optional(v.string()),
  title: v.string(),
  type: v.literal("link"),
  url: v.pipe(v.string(), v.url(), v.regex(/^https?:\/\//, "URL must use http or https protocol")),
});

const platformSchema = v.variant("type", [
  githubSponsorsPlatform,
  patreonPlatform,
  koFiPlatform,
  buyMeACoffeePlatform,
  openCollectivePlatform,
  cryptoPlatform,
  linkPlatform,
]);

export const sponsorConfigSchema = v.object({
  $schema: v.optional(v.string()),
  description: v.optional(v.string()),
  platforms: v.array(platformSchema),
  title: v.optional(v.string()),
  version: v.literal("1"),
});
