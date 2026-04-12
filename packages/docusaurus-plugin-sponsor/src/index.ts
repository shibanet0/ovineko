import type { LoadContext, Plugin } from "@docusaurus/types";

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as v from "valibot";

import type { PluginOptions, SponsorConfig } from "./types.js";

import { sponsorConfigSchema } from "./schema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const pluginOptionsSchema = v.object({
  routePath: v.optional(v.string()),
  sponsorConfigPath: v.optional(v.string()),
});

export default function pluginSponsor(
  context: LoadContext,
  options: PluginOptions,
): Plugin<SponsorConfig> {
  const configPath = path.resolve(context.siteDir, options.sponsorConfigPath ?? "sponsor.json");

  return {
    async contentLoaded({ actions, content }) {
      const configDataPath = await actions.createData(
        "sponsor-config.json",
        JSON.stringify(content),
      );

      actions.addRoute({
        component: "@theme/SponsorPage",
        exact: true,
        modules: { config: configDataPath },
        path: options.routePath ?? "/sponsor",
      });
    },

    getThemePath() {
      return path.join(__dirname, "../src/theme");
    },

    async loadContent() {
      let raw: string;
      try {
        raw = await fs.readFile(configPath, "utf8");
      } catch (error) {
        throw new Error(
          `Could not read sponsor config at ${configPath}: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        );
      }
      let json: unknown;
      try {
        json = JSON.parse(raw);
      } catch (error) {
        throw new Error(
          `Invalid JSON in ${configPath}: ${error instanceof Error ? error.message : String(error)}`,
          { cause: error },
        );
      }
      const result = v.safeParse(sponsorConfigSchema, json);
      if (!result.success) {
        const issues = result.issues
          .map(
            (issue) =>
              `  - ${issue.message} (path: ${issue.path?.map((p) => p.key).join(".") ?? "<root>"})`,
          )
          .join("\n");
        throw new Error(`Invalid sponsor.json at ${configPath}:\n${issues}`);
      }
      return result.output;
    },

    name: "docusaurus-plugin-sponsor",
  };
}

export function validateOptions({
  options,
}: {
  options: Record<string, unknown>;
}): PluginOptions & { id: string } {
  const result = v.safeParse(pluginOptionsSchema, options);
  if (!result.success) {
    throw new Error(`Invalid plugin options: ${result.issues.map((i) => i.message).join(", ")}`);
  }
  return {
    ...result.output,
    id: (options.id as string) ?? "default",
  };
}
