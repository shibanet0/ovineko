# @ovineko/docusaurus-plugin-sponsor

Docusaurus plugin that renders a `/sponsor` page from a `sponsor.json` config file with crypto wallets and payment platforms.

## Install

**pnpm** (recommended):

```bash
pnpm add @ovineko/docusaurus-plugin-sponsor react @docusaurus/core
```

**npm**:

```bash
npm install @ovineko/docusaurus-plugin-sponsor react @docusaurus/core
```

**yarn**:

```bash
yarn add @ovineko/docusaurus-plugin-sponsor react @docusaurus/core
```

**bun**:

```bash
bun add @ovineko/docusaurus-plugin-sponsor react @docusaurus/core
```

**deno**:

```bash
deno add npm:@ovineko/docusaurus-plugin-sponsor npm:react npm:@docusaurus/core
```

## Usage

Add the plugin to `docusaurus.config.ts`:

```ts
plugins: [
  ["@ovineko/docusaurus-plugin-sponsor", { sponsorConfigPath: "./sponsor.json" }],
],
```

Create `sponsor.json` in your site root:

```json
{
  "$schema": "./node_modules/@ovineko/docusaurus-plugin-sponsor/src/sponsor.schema.json",
  "version": "1",
  "title": "Support the project",
  "platforms": [
    { "type": "github-sponsors", "username": "your-username" },
    { "type": "crypto", "network": "Bitcoin", "address": "bc1q...", "label": "BTC" }
  ]
}
```

## Documentation

Full documentation: [ovineko.com/docs/packages/docusaurus-plugin-sponsor](https://ovineko.com/docs/packages/docusaurus-plugin-sponsor)

## License

MIT
