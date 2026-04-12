import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { checkSponsorConfig } from "./cli.js";

describe("checkSponsorConfig", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sponsor-cli-test-"));
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { force: true, recursive: true });
  });

  it("returns ok for a valid config", async () => {
    const configPath = path.join(tmpDir, "sponsor.json");
    await fs.writeFile(
      configPath,
      JSON.stringify({
        platforms: [
          { type: "github-sponsors", username: "test" },
          { address: "bc1q-example-address", network: "Bitcoin", type: "crypto" },
        ],
        version: "1",
      }),
    );

    const result = await checkSponsorConfig(configPath);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("returns error when file does not exist", async () => {
    const result = await checkSponsorConfig(path.join(tmpDir, "nonexistent.json"));
    expect(result.ok).toBe(false);
    expect(result.errors[0]).toContain("File not found");
  });

  it("returns error for invalid JSON", async () => {
    const configPath = path.join(tmpDir, "bad.json");
    await fs.writeFile(configPath, "not json {{{");

    const result = await checkSponsorConfig(configPath);
    expect(result.ok).toBe(false);
    expect(result.errors[0]).toContain("Invalid JSON");
  });

  it("returns validation errors for invalid config", async () => {
    const configPath = path.join(tmpDir, "invalid.json");
    await fs.writeFile(
      configPath,
      JSON.stringify({
        platforms: [],
        version: "2",
      }),
    );

    const result = await checkSponsorConfig(configPath);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it("returns validation errors when crypto platform missing address", async () => {
    const configPath = path.join(tmpDir, "missing-addr.json");
    await fs.writeFile(
      configPath,
      JSON.stringify({
        platforms: [{ network: "Bitcoin", type: "crypto" }],
        version: "1",
      }),
    );

    const result = await checkSponsorConfig(configPath);
    expect(result.ok).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
