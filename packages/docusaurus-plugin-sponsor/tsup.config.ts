import { exec } from "node:child_process";
import { promisify } from "node:util";
import tsup from "tsup";

const execAsync = promisify(exec);

export default tsup.defineConfig([
  {
    clean: true,
    entry: ["src/index.ts", "src/theme/SponsorPage/index.tsx"],
    external: ["@docusaurus/core", "react", /^@docusaurus\//, /^@theme\//],
    format: "esm",
    async onSuccess() {
      await execAsync("rm -f tsconfig.tsbuildinfo && pnpm exec tsc --emitDeclarationOnly");
    },
    splitting: true,
  },
  {
    banner: { js: "#!/usr/bin/env node" },
    entry: ["src/cli.ts"],
    format: "esm",
    splitting: false,
  },
]);
