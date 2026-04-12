# @ovineko/docusaurus-plugin-sponsor — Initial Implementation

## Overview

Создать Docusaurus-плагин, который читает `sponsor.json` из `website/`, валидирует его по valibot-схеме и рендерит страницу `/sponsor` со списком криптокошельков и платёжных платформ. Подключить к сайту ovineko.com через `workspace:*`. Пакет `private: true` — публикация позже.

**Проблема**: нет единого места для sponsor-данных; криптоадреса рассеяны или не представлены на сайте.
**Результат**: `/sponsor` страница на ovineko.com, готовая заглушка-инфраструктура для будущей защиты конфига.

## Context (from discovery)

- Скелет пакета: `packages/docusaurus-plugin-sponsor/` (только `package.json` + datamitsu конфиги)
- Паттерн пакета: `packages/react-router/` (React + tsup + vitest + happy-dom)
- Сайт: `website/` — Docusaurus 3.10.0, future flags (Rspack/SWC), baseUrl `/`
- Valibot: `1.2.0` (как в `packages/react-router/`)
- tsup: `8.5.1`, vitest: `4.0.18`
- pnpm-workspace.yaml уже включает `packages/*` → новый пакет подхватится автоматически

## Development Approach

- **Testing approach**: Regular (code first, tests after)
- Complete each task fully before moving to the next
- **CRITICAL: every task MUST include new/updated tests**
- **CRITICAL: all tests must pass before starting next task**
- Run `pnpm build` + `pnpm test` after каждой задачи

## Testing Strategy

- **Unit tests**: `src/schema.test.ts` — валидный/невалидный конфиг; `src/theme/SponsorPage/index.test.tsx` — рендер
- Нет e2e (Docusaurus dev-сервер не тестируется автоматически)

## Progress Tracking

- Mark completed items with `[x]` immediately when done
- Add newly discovered tasks with ➕ prefix
- Document issues/blockers with ⚠️ prefix

## What Goes Where

**Implementation Steps**: всё что делается в этом репо — код, тесты, конфиги.
**Post-Completion**: ручная проверка в браузере, будущие репо (datamitsu.com, arxmori).

---

## Implementation Steps

### Task 1: Обновить `package.json` пакета

- [x] Установить `"private": true`, `"version": "0.0.1"`, `"description"`, удалить `"main": "index.js"`
- [x] Добавить `"exports"` для `.`, `./theme/SponsorPage`, `./sponsor.schema.json`
- [x] Добавить `"bin": { "ovineko-sponsor": "./dist/cli.js" }` (заглушка)
- [x] Добавить `"scripts"`: `build`, `test`, `test:watch`, `test:coverage`, `prepublishOnly`
- [x] Добавить `"peerDependencies"`: `@docusaurus/core: "^3"`, `react: "^19"`
- [x] Добавить `"devDependencies"`: `@ovineko/datamitsu-config workspace:*`, `@shibanet0/datamitsu-config`, `@docusaurus/types@3.10.0`, `react@19.0.4`, `tsup@8.5.1`, `vitest@4.0.18`, `@vitejs/plugin-react`, `valibot@1.2.0`, `@testing-library/react`, `@testing-library/jest-dom`
- [x] Добавить `"dependencies"`: `valibot@1.2.0`

### Task 2: Настроить сборку и TypeScript

- [x] Создать `tsconfig.json` (extends `@shibanet0/datamitsu-config/tsconfig/react-library.json`, outDir `dist`, declaration, jsx react-jsx)
- [x] Создать `tsup.config.ts` — два конфига в массиве: (1) основной: entries `src/index.ts` + `src/theme/SponsorPage/index.tsx`, format ESM, external `[@docusaurus/core, react]`, onSuccess → tsc --emitDeclarationOnly; (2) CLI: entry `src/cli.ts`, format ESM, banner `#!/usr/bin/env node`
- [x] Создать `vitest.config.ts` (happy-dom, @vitejs/plugin-react, globals, setupFiles `./test/setup.ts`, coverage v8)
- [x] Создать `test/setup.ts` (extend jest-dom matchers, cleanup afterEach, suppress console)
- [x] Запустить `pnpm install` из корня репо — убедиться что пакет подхватился

### Task 3: Типы и схема (`src/types.ts`, `src/schema.ts`, `src/sponsor.schema.json`)

- [x] Создать `src/types.ts`: union-тип `SponsorPlatform` (github-sponsors, patreon, ko-fi, buy-me-a-coffee, open-collective, crypto, link) + `SponsorConfig` + `PluginOptions`
- [x] Создать `src/schema.ts`: valibot-схема `sponsorConfigSchema` (object с `version: literal("1")`, `title: optional string`, `description: optional string`, `platforms: array(union([...]))`)
- [x] Создать `src/sponsor.schema.json`: JSON Schema draft-07, покрывающий все поля `SponsorConfig`
- [x] Написать `src/schema.test.ts` — тест валидного конфига (все типы платформ), теست невалидного (`version` не "1", неизвестный `type`, отсутствует `address` у crypto)
- [x] Запустить `pnpm test` — должны пройти

### Task 4: Docusaurus плагин (`src/index.ts`)

- [x] Создать `src/index.ts`: функция-плагин читает `options.sponsorConfigPath` (default `path.join(context.siteDir, "sponsor.json")`), валидирует через valibot, бросает ошибку если не найден/невалиден
- [x] В `contentLoaded`: `actions.createData("sponsor-config.json", JSON.stringify(content))`, затем `actions.addRoute({ path: options.routePath ?? "/sponsor", component: fileURLToPath(new URL("./theme/SponsorPage/index.js", import.meta.url)), exact: true, modules: { config: configDataPath } })`
- [x] Экспортировать `validateOptions` через valibot или минимальную проверку (Docusaurus требует)
- [x] Запустить `pnpm build` — убедиться что собирается без ошибок

### Task 5: CLI-заглушка (`src/cli.ts`)

- [x] Создать `src/cli.ts`: принимает аргумент `check`, парсит `--config` (default `sponsor.json`), читает и валидирует файл, выводит OK или ошибки, `process.exit(0/1)`
- [x] Написать краткий тест `src/cli.test.ts` — не запускаем бинарник, просто тестируем экспортированную функцию `checkSponsorConfig(filePath): Promise<ValidationResult>`
- [x] Запустить `pnpm build && pnpm test` — должны пройти

### Task 6: SponsorPage компонент (`src/theme/SponsorPage/index.tsx`)

- [x] Создать компонент принимающий `config` как prop (данные от Docusaurus modules), с `<Layout title={config.title ?? "Sponsor"}>` wrapper
- [x] Рендерить заголовок + description из конфига
- [x] Для каждой платформы: карточка с иконкой/эмодзи, названием, ссылкой (для platform-типов) или кнопкой "Copy address" с clipboard API (для `crypto`)
- [x] Создать `src/theme/SponsorPage/SponsorPage.module.css` — стили через CSS Modules с Docusaurus CSS vars (`--ifm-*`) для light/dark
- [x] Написать `src/theme/SponsorPage/index.test.tsx` — рендер с мок-данными, проверить что платформы отображаются, кнопка copy присутствует для crypto
- [x] Запустить `pnpm build && pnpm test` — должны пройти

### Task 7: Подключить к website

- [x] Добавить `"@ovineko/docusaurus-plugin-sponsor": "workspace:*"` в `website/package.json` dependencies
- [x] Создать `website/sponsor.json` с placeholder данными (GitHub Sponsors username + placeholder крипто-адреса с пометками TODO)
- [x] Добавить plugin в `website/docusaurus.config.ts`: `plugins: [["@ovineko/docusaurus-plugin-sponsor", { sponsorConfigPath: "./sponsor.json" }]]`
- [x] Добавить `{ label: "Sponsor ❤️", to: "/sponsor", position: "right" }` в navbar
- [x] Запустить `pnpm install` из корня → `cd website && pnpm build` — убедиться что сборка проходит

### Task 8: Создать `README.md`

- [x] Минимальный README: что за плагин (1 абзац), install (pnpm + npm + yarn), базовый пример конфига, ссылка на docs
- [x] Проверить что файл соответствует Documentation Policy из CLAUDE.md

### Task 9: Verify acceptance criteria

- [x] Проверить все экспорты пакета (`exports` в package.json покрывают реальные файлы в `dist/`)
- [x] Запустить `pnpm test` в `packages/docusaurus-plugin-sponsor` — все тесты зелёные
- [x] Запустить `cd website && pnpm build` — без ошибок
- [x] Проверить `pnpm datamitsu lint` в корне — без ошибок (cspell false positive в .git file, не связан с плагином)

## Technical Details

**sponsor.json структура:**

```json
{
  "$schema": "../node_modules/@ovineko/docusaurus-plugin-sponsor/src/sponsor.schema.json",
  "version": "1",
  "title": "Support Ovineko",
  "description": "If this work saves you time, consider supporting it.",
  "platforms": [
    { "type": "github-sponsors", "username": "shibanet0" },
    { "type": "crypto", "network": "Bitcoin", "address": "bc1q...", "label": "Bitcoin" }
  ]
}
```

**Plugin options:**

```typescript
type PluginOptions = {
  sponsorConfigPath?: string; // default: path.join(siteDir, "sponsor.json")
  routePath?: string; // default: "/sponsor"
};
```

**Component data flow:** plugin `loadContent` → `createData` → `addRoute(modules: {config})` → component получает `config` как prop через Docusaurus data loading

## Post-Completion

**Ручная проверка в браузере:**

- Открыть `http://localhost:3000/sponsor` — страница загружается
- Проверить light/dark режим — стили применяются корректно
- Нажать "Copy address" у crypto-кошелька — адрес копируется в буфер

**TODO (следующие PR):**

- [ ] Заполнить реальные крипто-адреса в `website/sponsor.json`
- [ ] `CODEOWNERS` — добавить `website/sponsor.json @shibanet0`
- [ ] GitHub Action — CI проверка при изменении `sponsor.json`: `npx ovineko-sponsor check`
- [ ] `lefthook.yml` — pre-commit hook на glob `sponsor.json`
- [ ] CLI `check --require-signature` — проверка GPG/SSH подписи последнего коммита к файлу через `git log --show-signature`
- [ ] Подключить к datamitsu.com и arxmori (будущий сайт)
- [ ] Убрать `private: true` и опубликовать на npm
- [ ] Ненавязчивое CLI-напоминание (раз в N дней)
