# docusaurus-plugin-sponsor revisions

## Overview

Three revisions to `packages/docusaurus-plugin-sponsor`:

1. **TypeBox migration** — replace `valibot` with `@sinclair/typebox` for runtime validation. TypeBox schemas are JSON Schema natively, so `JSON.stringify(schema)` generates the JSON schema file. The schema file is generated at build time into `dist/sponsor.schema.json` (gitignored, bundled into npm package via `files`).
2. **New sponsor platforms** — add 10 missing platforms without duplication: liberapay, thanks-dev, polar, boosty, tipeee, subscribestar (username-based); paypal, stripe, donorbox, nowpayments (url-based).
3. **Crypto QR code modal** — add a "Show QR code" button to crypto wallet cards that opens a modal with runtime-generated QR code using the `qrcode` library.

## Context (from discovery)

- **Package**: `packages/docusaurus-plugin-sponsor/`
- **Schema**: `src/schema.ts` — valibot `v.variant("type", [...])` discriminated union
- **Types**: `src/types.ts` — `SponsorConfig = v.InferOutput<typeof sponsorConfigSchema>`
- **Component**: `src/theme/SponsorPage/index.tsx` — React 19, CSS modules
- **Current platforms**: github-sponsors, patreon, ko-fi, buy-me-a-coffee, open-collective, crypto, link
- **Exported schema**: `src/sponsor.schema.json` (currently committed, needs to move to `dist/`)
- **Current dep**: `valibot@1` (to be removed)

## Development Approach

- **Testing approach**: Regular (code first, then tests)
- Complete each task fully before moving to the next
- Make small, focused changes
- **CRITICAL: every task MUST include new/updated tests** for code changes in that task
- **CRITICAL: all tests must pass before starting next task**
- Run `pnpm test` from `packages/docusaurus-plugin-sponsor/` after each task

## Testing Strategy

- Unit tests with vitest + @testing-library/react + happy-dom
- Tests are colocated with source files
- Coverage threshold: 80%

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕ prefix
- Document issues/blockers with ⚠️ prefix

## What Goes Where

- **Implementation Steps** — code changes, tests, builds in this repo
- **Post-Completion** — consuming projects update their `sponsor.json` `$schema` reference to point to the new npm-distributed path

## Implementation Steps

### Task 1: Migrate schema from valibot to TypeBox

Replace `valibot` dependency with `@sinclair/typebox`. TypeBox schemas are JSON Schema objects natively — no separate generation step needed for the schema structure; just stringify.

- [x] add `@sinclair/typebox` as a production dependency in `package.json`
- [x] rewrite `src/schema.ts` using TypeBox `Type.Object()`, `Type.Literal()`, `Type.Union()` discriminated union (use `Type.Discriminated()` or manual union with `discriminantKey`)
  - discriminated union over `type` field
  - keep all 7 existing platforms (github-sponsors, patreon, ko-fi, buy-me-a-coffee, open-collective, crypto, link)
  - `link.url` needs custom `format: "uri"` + pattern `^https?://` for HTTP-only validation
- [x] update `src/types.ts` — change `SponsorConfig = v.InferOutput<...>` to `Static<typeof sponsorConfigSchema>` from TypeBox
- [x] update `src/index.ts` — replace `v.safeParse()` with TypeBox `Value.Check()` / `Value.Errors()` from `@sinclair/typebox/value`
- [x] update `src/cli.ts` — same validation swap
- [x] remove `valibot` from `dependencies` in `package.json`
- [x] update schema tests in `src/schema.test.ts` — fix imports, verify all existing test cases still pass
- [x] run tests — must pass before task 2

### Task 2: Generate JSON schema file at build time

Move `src/sponsor.schema.json` from a committed file to a build artifact in `dist/`.

- [x] create `scripts/generate-schema.ts` — imports `sponsorConfigSchema` from `src/schema.ts`, writes `JSON.stringify(schema, null, 2)` to `dist/sponsor.schema.json`
- [x] add `generate:schema` script to `package.json`: `"generate:schema": "tsx scripts/generate-schema.ts"`
- [x] wire into `build` script: `"build": "tsup && pnpm generate:schema"`
- [x] add `tsx` as a dev dependency (if not already present)
- [x] update `package.json` `exports` — change `"./sponsor.schema.json": "./src/sponsor.schema.json"` to `"./dist/sponsor.schema.json"`

  Wait — exports should be: `"./sponsor.schema.json": "./dist/sponsor.schema.json"`

- [x] update `package.json` `files` — replace `"src/sponsor.schema.json"` with `"dist/sponsor.schema.json"` (or just keep `"dist"` which already covers it)
- [x] add `src/sponsor.schema.json` to `.gitignore` (root or package-level) — not needed, dist/ already in root .gitignore covers the output; src file was deleted from git
- [x] delete committed `src/sponsor.schema.json` from git (keep file, just untrack it or remove old file if it moves to dist)
- [x] run `pnpm build` to verify schema file is generated at `dist/sponsor.schema.json`
- [x] run tests — must pass before task 3

### Task 3: Add 10 new sponsor platforms to schema

Add platforms from revise.txt that are not yet supported.

**Username-based** (same shape as github-sponsors/patreon):

- liberapay: `https://liberapay.com/{username}`
- thanks-dev: `https://thanks.dev/{username}`
- polar: `https://polar.sh/{username}`
- boosty: `https://boosty.to/{username}`
- tipeee: `https://tipeee.com/{username}`
- subscribestar: `https://subscribestar.com/{username}`

**URL-based** (require a `url` field, like `link` but with known branding):

- paypal: any paypal.me or PayPal donate link
- stripe: any stripe payment link
- donorbox: any donorbox campaign URL
- nowpayments: any NOWPayments invoice URL

- [x] add 6 username-based platform schemas to `src/schema.ts` (liberapay, thanks-dev, polar, boosty, tipeee, subscribestar)
- [x] add 4 url-based platform schemas to `src/schema.ts` (paypal, stripe, donorbox, nowpayments) — each has `{ type, url: https?:// validated string, label? }`
- [x] add all 10 to the TypeBox discriminated union in `platformSchema`
- [x] extend `PLATFORM_EMOJI` map in `src/theme/SponsorPage/index.tsx` with appropriate emoji for new platforms
- [x] extend `getPlatformLabel()` names map with human-readable names for new username-based platforms
- [x] extend `getPlatformUrl()` switch with URL templates for new username-based platforms
- [x] update `PlatformCard` render logic — url-based new platforms (paypal, stripe, donorbox, nowpayments) should render like `link` type (show URL as clickable link)
- [x] write tests for new platform schema validation (valid + invalid cases for each type)
- [x] write component tests for new platform cards (URL generation, rendering)
- [x] run tests — must pass before task 4

### Task 4: Add QR code modal for crypto wallets

Add a "Show QR code" button to crypto wallet `PlatformCard` that opens a modal containing a canvas-rendered QR code, generated at runtime with `qrcode`.

- [x] add `qrcode` as a production dependency in `package.json`
- [x] add `@types/qrcode` as a dev dependency in `package.json`
- [x] create `QrCodeModal` component in `src/theme/SponsorPage/` — receives `address: string` and `onClose: () => void`
  - renders a full-screen overlay (CSS: `position: fixed; inset: 0; background: rgba(0,0,0,0.5)`)
  - contains a centered box with a `<canvas ref>` and a close button
  - `useEffect` calls `QRCode.toCanvas(canvasRef.current, address)` when mounted
  - closes on overlay click or Escape key (`useEffect` for keydown)
- [x] add `showQr` state + "Show QR code" button to crypto section of `PlatformCard`
- [x] add modal CSS to `SponsorPage.module.css` (overlay, modal box, close button styles)
- [x] write tests for `QrCodeModal` — renders canvas, closes on overlay click, closes on Escape
- [x] write test for `PlatformCard` crypto — "Show QR code" button shows modal
- [x] run tests — must pass before task 5

### Task 5: Verify acceptance criteria

- [x] verify all 3 requirements from revise.txt are implemented
- [x] verify TypeBox validation errors give meaningful messages (same UX as valibot)
- [x] verify `dist/sponsor.schema.json` is generated after `pnpm build`
- [x] verify `src/sponsor.schema.json` is no longer committed
- [x] verify all 17 platform types validate correctly
- [x] verify QR code modal opens and closes correctly
- [x] run full test suite: `pnpm test`
- [x] run linter: `pnpm lint` (no lint script in this package - N/A)
- [x] verify test coverage meets 80%+ threshold (85.52% statements, 85.33% lines)

### Task 6: Update documentation

- [ ] update `website/docs/` sponsor plugin page with new platforms list
- [ ] update README.md `$schema` import path example if it changed
- [ ] update `website/static/llms.txt` if needed

## Technical Details

### TypeBox validation pattern

```ts
import { Type, type Static } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";

const schema = Type.Object({ ... });
type MyType = Static<typeof schema>;

const result = Value.Check(schema, data);  // boolean
const errors = [...Value.Errors(schema, data)];  // error iterator
```

### Schema generation script

```ts
// scripts/generate-schema.ts
import { writeFileSync } from "node:fs";
import { sponsorConfigSchema } from "../src/schema.ts";

writeFileSync("dist/sponsor.schema.json", JSON.stringify(sponsorConfigSchema, null, 2));
```

### QR code rendering

```ts
import QRCode from "qrcode";
// In useEffect:
await QRCode.toCanvas(canvasRef.current, address, { width: 256 });
```

### New URL-based platform render

URL-based new platforms (paypal, stripe, donorbox, nowpayments) render identically to `link` type — show the URL as a clickable link. The `getPlatformUrl()` function returns `platform.url` for these types.

## Post-Completion

**Consuming project updates**:

- Projects using `"$schema": "node_modules/@ovineko/docusaurus-plugin-sponsor/src/sponsor.schema.json"` in their `sponsor.json` need to update to `"$schema": "node_modules/@ovineko/docusaurus-plugin-sponsor/dist/sponsor.schema.json"` after upgrading the package.
