---
title: "@ovineko/docusaurus-plugin-sponsor"
sidebar_position: 6
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

# @ovineko/docusaurus-plugin-sponsor

Docusaurus plugin that renders a `/sponsor` page from a `sponsor.json` config file with crypto wallets and payment platforms.

## Install

<Tabs>
  <TabItem value="pnpm" label="pnpm" default>
    ```bash
    pnpm add @ovineko/docusaurus-plugin-sponsor react @docusaurus/core
    ```
  </TabItem>
  <TabItem value="npm" label="npm">
    ```bash
    npm install @ovineko/docusaurus-plugin-sponsor react @docusaurus/core
    ```
  </TabItem>
  <TabItem value="yarn" label="yarn">
    ```bash
    yarn add @ovineko/docusaurus-plugin-sponsor react @docusaurus/core
    ```
  </TabItem>
  <TabItem value="bun" label="bun">
    ```bash
    bun add @ovineko/docusaurus-plugin-sponsor react @docusaurus/core
    ```
  </TabItem>
  <TabItem value="deno" label="deno">
    ```bash
    deno add npm:@ovineko/docusaurus-plugin-sponsor npm:react npm:@docusaurus/core
    ```
  </TabItem>
</Tabs>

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
  "$schema": "./node_modules/@ovineko/docusaurus-plugin-sponsor/dist/sponsor.schema.json",
  "version": "1",
  "title": "Support the project",
  "platforms": [
    { "type": "github-sponsors", "username": "your-username" },
    { "type": "crypto", "network": "Bitcoin", "address": "bc1q...", "label": "BTC" }
  ]
}
```

## Supported Platforms

### Username-based platforms

These platforms use a `username` field to generate the profile URL automatically.

| Type              | URL Pattern                               |
| ----------------- | ----------------------------------------- |
| `github-sponsors` | `https://github.com/sponsors/{username}`  |
| `patreon`         | `https://www.patreon.com/{username}`      |
| `ko-fi`           | `https://ko-fi.com/{username}`            |
| `buy-me-a-coffee` | `https://www.buymeacoffee.com/{username}` |
| `open-collective` | `https://opencollective.com/{slug}`       |
| `liberapay`       | `https://liberapay.com/{username}`        |
| `thanks-dev`      | `https://thanks.dev/{username}`           |
| `polar`           | `https://polar.sh/{username}`             |
| `boosty`          | `https://boosty.to/{username}`            |
| `tipeee`          | `https://tipeee.com/{username}`           |
| `subscribestar`   | `https://subscribestar.com/{username}`    |

```json
{ "type": "ko-fi", "username": "your-username" }
```

:::note
`open-collective` uses a `slug` field instead of `username`:

```json
{ "type": "open-collective", "slug": "your-project" }
```

:::

### URL-based platforms

These platforms require a full URL since payment links vary per user.

| Type          | Description                     |
| ------------- | ------------------------------- |
| `paypal`      | PayPal.me or PayPal donate link |
| `stripe`      | Stripe payment link             |
| `donorbox`    | Donorbox campaign URL           |
| `nowpayments` | NOWPayments invoice URL         |
| `link`        | Any custom URL                  |

```json
{ "type": "paypal", "url": "https://paypal.me/your-username" }
```

### Crypto wallets

Display wallet addresses with a copy button and QR code modal.

```json
{ "type": "crypto", "network": "Bitcoin", "address": "bc1q...", "label": "BTC" }
```

## Configuration

All platforms accept an optional `label` field to override the display name.

### Schema

The JSON schema is available at:

```
./node_modules/@ovineko/docusaurus-plugin-sponsor/dist/sponsor.schema.json
```

### Full example

```json
{
  "$schema": "./node_modules/@ovineko/docusaurus-plugin-sponsor/dist/sponsor.schema.json",
  "version": "1",
  "title": "Support the project",
  "description": "If this work saves you time, consider supporting it.",
  "platforms": [
    { "type": "github-sponsors", "username": "your-username" },
    { "type": "patreon", "username": "your-username" },
    { "type": "ko-fi", "username": "your-username" },
    { "type": "paypal", "url": "https://paypal.me/your-username" },
    { "type": "crypto", "network": "Bitcoin", "address": "bc1q...", "label": "BTC" }
  ]
}
```
