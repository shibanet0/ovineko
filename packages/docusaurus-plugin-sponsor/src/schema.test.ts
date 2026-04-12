import * as v from "valibot";
import { describe, expect, it } from "vitest";

import { sponsorConfigSchema } from "./schema.js";

describe("sponsorConfigSchema", () => {
  it("accepts a valid config with all platform types", () => {
    const config = {
      description: "If this work saves you time, consider supporting it.",
      platforms: [
        { type: "github-sponsors", username: "shibanet0" },
        { label: "Patreon", type: "patreon", username: "shibanet0" },
        { type: "ko-fi", username: "shibanet0" },
        { type: "buy-me-a-coffee", username: "shibanet0" },
        { slug: "ovineko", type: "open-collective" },
        {
          address: "bc1q0000000000000000000000000000000",
          label: "BTC",
          network: "Bitcoin",
          type: "crypto",
        },
        {
          title: "Donate",
          type: "link",
          url: "https://example.com/donate",
        },
      ],
      title: "Support Ovineko",
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(true);
  });

  it("accepts a minimal valid config", () => {
    const config = {
      platforms: [],
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(true);
  });

  it("accepts config with $schema field", () => {
    const config = {
      $schema: "./node_modules/@ovineko/docusaurus-plugin-sponsor/src/sponsor.schema.json",
      platforms: [],
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(true);
  });

  it("rejects config with wrong version", () => {
    const config = {
      platforms: [],
      version: "2",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(false);
  });

  it("rejects config with unknown platform type", () => {
    const config = {
      platforms: [{ type: "unknown-platform", username: "test" }],
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(false);
  });

  it("rejects crypto platform without address", () => {
    const config = {
      platforms: [{ network: "Bitcoin", type: "crypto" }],
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(false);
  });

  it("rejects config without version", () => {
    const config = {
      platforms: [],
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(false);
  });

  it("rejects config without platforms", () => {
    const config = {
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(false);
  });

  it("rejects link platform with invalid url", () => {
    const config = {
      platforms: [{ title: "Test", type: "link", url: "not-a-url" }],
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(false);
  });

  it("rejects link platform with javascript: URL", () => {
    const config = {
      // eslint-disable-next-line sonarjs/code-eval -- testing that dangerous URLs are rejected
      platforms: [{ title: "Test", type: "link", url: "javascript:alert(1)" }],
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(false);
  });

  it("rejects link platform with data: URL", () => {
    const config = {
      platforms: [{ title: "Test", type: "link", url: "data:text/html,<script>alert(1)</script>" }],
      version: "1",
    };

    const result = v.safeParse(sponsorConfigSchema, config);
    expect(result.success).toBe(false);
  });
});
