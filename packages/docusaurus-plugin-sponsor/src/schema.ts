import { FormatRegistry, Type } from "@sinclair/typebox";

FormatRegistry.Set("uri", (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
});

const githubSponsorsPlatform = Type.Object({
  label: Type.Optional(Type.String()),
  type: Type.Literal("github-sponsors"),
  username: Type.String(),
});

const patreonPlatform = Type.Object({
  label: Type.Optional(Type.String()),
  type: Type.Literal("patreon"),
  username: Type.String(),
});

const koFiPlatform = Type.Object({
  label: Type.Optional(Type.String()),
  type: Type.Literal("ko-fi"),
  username: Type.String(),
});

const buyMeACoffeePlatform = Type.Object({
  label: Type.Optional(Type.String()),
  type: Type.Literal("buy-me-a-coffee"),
  username: Type.String(),
});

const openCollectivePlatform = Type.Object({
  label: Type.Optional(Type.String()),
  slug: Type.String(),
  type: Type.Literal("open-collective"),
});

const cryptoPlatform = Type.Object({
  address: Type.String(),
  label: Type.Optional(Type.String()),
  network: Type.String(),
  type: Type.Literal("crypto"),
});

const linkPlatform = Type.Object({
  label: Type.Optional(Type.String()),
  title: Type.String(),
  type: Type.Literal("link"),
  url: Type.String({ format: "uri" }),
});

const platformSchema = Type.Union([
  githubSponsorsPlatform,
  patreonPlatform,
  koFiPlatform,
  buyMeACoffeePlatform,
  openCollectivePlatform,
  cryptoPlatform,
  linkPlatform,
]);

export const sponsorConfigSchema = Type.Object({
  $schema: Type.Optional(Type.String()),
  description: Type.Optional(Type.String()),
  platforms: Type.Array(platformSchema),
  title: Type.Optional(Type.String()),
  version: Type.Literal("1"),
});
