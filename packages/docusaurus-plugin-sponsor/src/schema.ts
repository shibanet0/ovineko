import { FormatRegistry, type TObject, Type } from "@sinclair/typebox";

import { Value } from "@sinclair/typebox/value";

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
    url: Type.String({ format: "uri", pattern: "^https?://" }),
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
    url: Type.String({ format: "uri", pattern: "^https?://" }),
  },
  { additionalProperties: false },
);

const stripePlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("stripe"),
    url: Type.String({ format: "uri", pattern: "^https?://" }),
  },
  { additionalProperties: false },
);

const donorboxPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("donorbox"),
    url: Type.String({ format: "uri", pattern: "^https?://" }),
  },
  { additionalProperties: false },
);

const nowpaymentsPlatform = Type.Object(
  {
    label: Type.Optional(Type.String()),
    type: Type.Literal("nowpayments"),
    url: Type.String({ format: "uri", pattern: "^https?://" }),
  },
  { additionalProperties: false },
);

const platformSchemasByType: Record<string, ReturnType<typeof Type.Object>> = {
  boosty: boostyPlatform,
  "buy-me-a-coffee": buyMeACoffeePlatform,
  crypto: cryptoPlatform,
  donorbox: donorboxPlatform,
  "github-sponsors": githubSponsorsPlatform,
  "ko-fi": koFiPlatform,
  liberapay: liberapayPlatform,
  link: linkPlatform,
  nowpayments: nowpaymentsPlatform,
  "open-collective": openCollectivePlatform,
  patreon: patreonPlatform,
  paypal: paypalPlatform,
  polar: polarPlatform,
  stripe: stripePlatform,
  subscribestar: subscribestarPlatform,
  "thanks-dev": thanksDevPlatform,
  tipeee: tipeeePlatform,
};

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

/**
 * Formats validation errors with discriminator-aware messages for platform union types.
 * When a platform entry fails union validation, this drills into the specific platform
 * schema based on the `type` field to produce actionable error messages.
 */
export function formatValidationErrors(data: unknown): string[] {
  const errors = [...Value.Errors(sponsorConfigSchema, data)];
  const result: string[] = [];

  for (const error of errors) {
    const platformMatch = /^\/platforms\/(\d+)$/.exec(error.path);
    if (platformMatch && error.message === "Expected union value") {
      const index = Number(platformMatch[1]);
      const entry = (data as { platforms?: unknown[] }).platforms?.[index];
      result.push(...formatPlatformError(index, entry));
    } else {
      result.push(`${error.message} (path: ${error.path || "<root>"})`);
    }
  }

  return result;
}

function formatPlatformError(index: number, entry: unknown): string[] {
  if (!entry || typeof entry !== "object" || !("type" in entry)) {
    return [`Missing required "type" field (path: /platforms/${index})`];
  }

  const typeValue = (entry as { type: unknown }).type;
  if (typeof typeValue !== "string" || !Object.hasOwn(platformSchemasByType, typeValue)) {
    return [`Unknown platform type "${String(typeValue)}" (path: /platforms/${index}/type)`];
  }

  const specific = platformSchemasByType[typeValue] as TObject;
  return [...Value.Errors(specific, entry)].map(
    (se) => `${se.message} (path: /platforms/${index}${se.path})`,
  );
}
