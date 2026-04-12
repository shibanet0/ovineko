import { Value } from "@sinclair/typebox/value";
import { describe, expect, it } from "vitest";

import { formatValidationErrors, sponsorConfigSchema } from "./schema.js";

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

    expect(Value.Check(sponsorConfigSchema, config)).toBe(true);
  });

  it("accepts a minimal valid config", () => {
    const config = {
      platforms: [],
      version: "1",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(true);
  });

  it("accepts config with $schema field", () => {
    const config = {
      $schema: "./node_modules/@ovineko/docusaurus-plugin-sponsor/src/sponsor.schema.json",
      platforms: [],
      version: "1",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(true);
  });

  it("rejects config with wrong version", () => {
    const config = {
      platforms: [],
      version: "2",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
  });

  it("rejects config with unknown platform type", () => {
    const config = {
      platforms: [{ type: "unknown-platform", username: "test" }],
      version: "1",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
  });

  it("rejects crypto platform without address", () => {
    const config = {
      platforms: [{ network: "Bitcoin", type: "crypto" }],
      version: "1",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
  });

  it("rejects config without version", () => {
    const config = {
      platforms: [],
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
  });

  it("rejects config without platforms", () => {
    const config = {
      version: "1",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
  });

  it("rejects link platform with invalid url", () => {
    const config = {
      platforms: [{ title: "Test", type: "link", url: "not-a-url" }],
      version: "1",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
  });

  it("rejects link platform with javascript: URL", () => {
    const config = {
      // eslint-disable-next-line sonarjs/code-eval, no-script-url -- testing that dangerous URLs are rejected
      platforms: [{ title: "Test", type: "link", url: "javascript:alert(1)" }],
      version: "1",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
  });

  it("rejects link platform with data: URL", () => {
    const config = {
      platforms: [{ title: "Test", type: "link", url: "data:text/html,<script>alert(1)</script>" }],
      version: "1",
    };

    expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
  });

  describe("username-based platforms", () => {
    const usernamePlatforms = [
      "liberapay",
      "thanks-dev",
      "polar",
      "boosty",
      "tipeee",
      "subscribestar",
    ] as const;

    for (const type of usernamePlatforms) {
      it(`accepts valid ${type} platform`, () => {
        const config = {
          platforms: [{ type, username: "user1" }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(true);
      });

      it(`accepts ${type} platform with label`, () => {
        const config = {
          platforms: [{ label: "Custom Label", type, username: "user1" }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(true);
      });

      it(`rejects ${type} platform without username`, () => {
        const config = {
          platforms: [{ type }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
      });
    }
  });

  describe("url-based platforms", () => {
    const urlPlatforms = ["paypal", "stripe", "donorbox", "nowpayments"] as const;

    for (const type of urlPlatforms) {
      it(`accepts valid ${type} platform`, () => {
        const config = {
          platforms: [{ type, url: "https://example.com/donate" }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(true);
      });

      it(`accepts ${type} platform with label`, () => {
        const config = {
          platforms: [{ label: "Donate", type, url: "https://example.com/donate" }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(true);
      });

      it(`rejects ${type} platform without url`, () => {
        const config = {
          platforms: [{ type }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
      });

      it(`rejects ${type} platform with invalid url`, () => {
        const config = {
          platforms: [{ type, url: "not-a-url" }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
      });

      it(`rejects ${type} platform with javascript: url`, () => {
        const config = {
          // eslint-disable-next-line sonarjs/code-eval, no-script-url -- testing that dangerous URLs are rejected
          platforms: [{ type, url: "javascript:alert(1)" }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
      });

      it(`rejects ${type} platform with data: url`, () => {
        const config = {
          platforms: [{ type, url: "data:text/html,<script>alert(1)</script>" }],
          version: "1",
        };
        expect(Value.Check(sponsorConfigSchema, config)).toBe(false);
      });
    }
  });

  it("accepts a config with all 17 platform types", () => {
    const config = {
      platforms: [
        { type: "github-sponsors", username: "user1" },
        { type: "patreon", username: "user1" },
        { type: "ko-fi", username: "user1" },
        { type: "buy-me-a-coffee", username: "user1" },
        { slug: "proj", type: "open-collective" },
        { address: "0x123", network: "ETH", type: "crypto" },
        { title: "Donate", type: "link", url: "https://example.com" },
        { type: "liberapay", username: "user1" },
        { type: "thanks-dev", username: "user1" },
        { type: "polar", username: "user1" },
        { type: "boosty", username: "user1" },
        { type: "tipeee", username: "user1" },
        { type: "subscribestar", username: "user1" },
        { type: "paypal", url: "https://paypal.me/user1" },
        { type: "stripe", url: "https://buy.stripe.com/test" },
        { type: "donorbox", url: "https://donorbox.org/campaign" },
        { type: "nowpayments", url: "https://nowpayments.io/payment/test" },
      ],
      version: "1",
    };
    expect(Value.Check(sponsorConfigSchema, config)).toBe(true);
  });

  describe("formatValidationErrors", () => {
    it("gives specific field errors for crypto platform missing address", () => {
      const config = {
        platforms: [{ network: "Bitcoin", type: "crypto" }],
        version: "1",
      };
      const errors = formatValidationErrors(config);
      expect(errors.some((e) => e.includes("/platforms/0/address"))).toBe(true);
    });

    it("gives specific field errors for link platform with invalid url", () => {
      const config = {
        platforms: [{ title: "Test", type: "link", url: "not-a-url" }],
        version: "1",
      };
      const errors = formatValidationErrors(config);
      expect(errors.some((e) => e.includes("/platforms/0/url"))).toBe(true);
    });

    it("reports unknown platform type", () => {
      const config = {
        platforms: [{ type: "unknown", username: "test" }],
        version: "1",
      };
      const errors = formatValidationErrors(config);
      expect(errors.some((e) => e.includes('Unknown platform type "unknown"'))).toBe(true);
    });

    it("reports missing type field", () => {
      const config = {
        platforms: [{ username: "test" }],
        version: "1",
      };
      const errors = formatValidationErrors(config);
      expect(errors.some((e) => e.includes('Missing required "type" field'))).toBe(true);
    });

    it("reports unknown type for Object.prototype keys like toString", () => {
      const config = {
        platforms: [{ type: "toString", username: "test" }],
        version: "1",
      };
      const errors = formatValidationErrors(config);
      expect(errors.some((e) => e.includes('Unknown platform type "toString"'))).toBe(true);
    });

    it("reports unknown type for constructor prototype key", () => {
      const config = {
        platforms: [{ type: "constructor", username: "test" }],
        version: "1",
      };
      const errors = formatValidationErrors(config);
      expect(errors.some((e) => e.includes('Unknown platform type "constructor"'))).toBe(true);
    });

    it("gives specific errors for username platform missing username", () => {
      const config = {
        platforms: [{ type: "patreon" }],
        version: "1",
      };
      const errors = formatValidationErrors(config);
      expect(errors.some((e) => e.includes("/platforms/0/username"))).toBe(true);
    });
  });
});
