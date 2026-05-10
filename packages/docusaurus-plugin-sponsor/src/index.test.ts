import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import pluginSponsor, { validateOptions } from "./index.js";

describe("validateOptions", () => {
  it("returns default id when no id provided", () => {
    const result = validateOptions({ options: {} });
    expect(result.id).toBe("default");
  });

  it("passes through routePath and sponsorConfigPath", () => {
    const result = validateOptions({
      options: { routePath: "/support", sponsorConfigPath: "custom.json" },
    });
    expect(result.routePath).toBe("/support");
    expect(result.sponsorConfigPath).toBe("custom.json");
  });

  it("uses provided id", () => {
    const result = validateOptions({ options: { id: "custom" } });
    expect(result.id).toBe("custom");
  });

  it("throws on invalid options", () => {
    expect(() => validateOptions({ options: { routePath: 123 as unknown as string } })).toThrow(
      "Invalid plugin options",
    );
  });
});

describe("pluginSponsor", () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sponsor-plugin-test-"));
  });

  afterEach(async () => {
    await fs.rm(tmpDir, { force: true, recursive: true });
  });

  function createPlugin(options: { routePath?: string; sponsorConfigPath?: string } = {}) {
    const context = { siteDir: tmpDir } as Parameters<typeof pluginSponsor>[0];
    return pluginSponsor(context, options);
  }

  it("returns plugin with correct name", () => {
    const plugin = createPlugin();
    expect(plugin.name).toBe("docusaurus-plugin-sponsor");
  });

  describe("loadContent", () => {
    it("loads and validates a valid sponsor config", async () => {
      const configPath = path.join(tmpDir, "sponsor.json");
      const config = {
        platforms: [{ type: "github-sponsors", username: "test" }],
        version: "1",
      };
      await fs.writeFile(configPath, JSON.stringify(config));

      const plugin = createPlugin();
      const content = await plugin.loadContent!();
      expect(content).toEqual(config);
    });

    it("throws when config file does not exist", async () => {
      const plugin = createPlugin();
      await expect(plugin.loadContent!()).rejects.toThrow("Could not read sponsor config");
    });

    it("throws on invalid JSON", async () => {
      await fs.writeFile(path.join(tmpDir, "sponsor.json"), "not json");
      const plugin = createPlugin();
      await expect(plugin.loadContent!()).rejects.toThrow("Invalid JSON");
    });

    it("throws on invalid config structure", async () => {
      await fs.writeFile(
        path.join(tmpDir, "sponsor.json"),
        JSON.stringify({ platforms: [], version: "99" }),
      );
      const plugin = createPlugin();
      await expect(plugin.loadContent!()).rejects.toThrow("Invalid sponsor.json");
    });

    it("uses custom config path", async () => {
      const customPath = path.join(tmpDir, "custom.json");
      const config = {
        platforms: [{ type: "ko-fi", username: "test" }],
        version: "1",
      };
      await fs.writeFile(customPath, JSON.stringify(config));

      const plugin = createPlugin({ sponsorConfigPath: "custom.json" });
      const content = await plugin.loadContent!();
      expect(content).toEqual(config);
    });
  });

  describe("contentLoaded", () => {
    it("creates data and adds route", async () => {
      const createData = vi.fn().mockResolvedValue("/path/to/data.json");
      const addRoute = vi.fn();
      const content = {
        platforms: [{ type: "github-sponsors", username: "test" }],
        version: "1",
      };

      const plugin = createPlugin();
      await plugin.contentLoaded!({
        actions: { addRoute, createData } as unknown as Parameters<
          NonNullable<ReturnType<typeof pluginSponsor>["contentLoaded"]>
        >[0]["actions"],
        content: content as ReturnType<typeof pluginSponsor> extends { loadContent: () => infer R }
          ? Awaited<R>
          : never,
      });

      expect(createData).toHaveBeenCalledWith("sponsor-config.json", JSON.stringify(content));
      expect(addRoute).toHaveBeenCalledWith({
        component: "@theme/SponsorPage",
        exact: true,
        modules: { config: "/path/to/data.json" },
        path: "/sponsor",
      });
    });

    it("uses custom routePath", async () => {
      const createData = vi.fn().mockResolvedValue("/path/to/data.json");
      const addRoute = vi.fn();

      const plugin = createPlugin({ routePath: "/support" });
      await plugin.contentLoaded!({
        actions: { addRoute, createData } as unknown as Parameters<
          NonNullable<ReturnType<typeof pluginSponsor>["contentLoaded"]>
        >[0]["actions"],
        content: {} as never,
      });

      expect(addRoute).toHaveBeenCalledWith(expect.objectContaining({ path: "/support" }));
    });
  });

  it("getThemePath returns theme directory", () => {
    const plugin = createPlugin();
    const themePath = plugin.getThemePath!();
    expect(themePath).toContain("theme");
  });
});
