import { FormatRegistry, Type } from "@sinclair/typebox";

if (!FormatRegistry.Has("uri")) {
  FormatRegistry.Set("uri", (value) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  });
}

const githubSponsorsPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("github-sponsors"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const patreonPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("patreon"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const koFiPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("ko-fi"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const buyMeACoffeePlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("buy-me-a-coffee"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const openCollectivePlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    slug: Type.String(),
    type: Type.Literal("open-collective"),
  },
  { additionalProperties: false },
);

const cryptoPlatform = Type.Object(
  {
    address: Type.String(),
    label: Type.Optional(Type.String()),
    network: Type.String(),
    type: Type.Literal("crypto"),
  },
  { additionalProperties: false },
);

const linkPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    title: Type.String(),
    type: Type.Literal("link"),
    url: Type.String({ format: "uri" }),
  },
  { additionalProperties: false },
);

const liberapayPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("liberapay"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const thanksDevPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("thanks-dev"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const polarPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("polar"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const boostyPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("boosty"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const tipeeePlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("tipeee"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const subscribestarPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("subscribestar"),
    username: Type.String(),
  },
  { additionalProperties: false },
);

const paypalPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("paypal"),
    url: Type.String({ format: "uri" }),
  },
  { additionalProperties: false },
);

const stripePlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("stripe"),
    url: Type.String({ format: "uri" }),
  },
  { additionalProperties: false },
);

const donorboxPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("donorbox"),
    url: Type.String({ format: "uri" }),
  },
  { additionalProperties: false },
);

const nowpaymentsPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("nowpayments"),
    url: Type.String({ format: "uri" }),
  },
  { additionalProperties: false },
);

const platformSchema = Type.Union([
  githubSponsorsPlatform,
  patreonPlatform,
  koFiPlatform,
  buyMeACoffeePlatform,
  openCollectivePlatform,
  cryptoPlatform,
  linkPlatform,
  liberapayPlatform,
  thanksDevPlatform,
  polarPlatform,
  boostyPlatform,
  tipeeePlatform,
  subscribestarPlatform,
  paypalPlatform,
  stripePlatform,
  donorboxPlatform,
  nowpaymentsPlatform,
]);

export const sponsorConfigSchema = Type.Object(
  {
    $schema: Type.Optional(Type.String()),
    description: Type.Optional(Type.String()),
    platforms: Type.Array(platformSchema),
    title: Type.Optional(Type.String()),
    version: Type.Literal("1"),
  },
  { additionalProperties: false },
);
