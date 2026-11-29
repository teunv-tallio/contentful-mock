# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project summary

A pnpm workspace + Turborepo monorepo with in-memory mocks for the Contentful Delivery API (CDA) and Contentful Management API (CMA). They are drop-in replacements for the official `contentful` (v11) and `contentful-management` (v12) npm packages and need no Contentful account or network access.

| Package                              | Path                                  | Purpose                                                                                                                           |
| ------------------------------------ | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `@tallio/contentful-mock-core`       | `packages/core`                       | `MemoryStore`, `ContentfulError`, store types, `QueryEngine`, sys/collection helpers. Users install it next to the mock they use. |
| `@tallio/contentful-mock`            | `packages/contentful-mock`            | Delivery/preview mock                                                                                                             |
| `@tallio/contentful-management-mock` | `packages/contentful-management-mock` | Plain + chained management mocks                                                                                                  |

Releases use Changesets and are **manual only**: `release.yml` runs only on `workflow_dispatch` (from master), never on a merge or push. Never add a push trigger to `release.yml`. See DEPLOYING.md.

## Commands

Run these from the repo root:

```bash
pnpm build       # turbo: build all packages (tsup → dist/, CJS + ESM + .d.ts)
pnpm test        # turbo: vitest in every package + examples (builds deps first)
pnpm lint        # turbo: ESLint per package
pnpm typecheck   # turbo: tsc --noEmit per package
pnpm format      # Prettier, whole repo (see .prettierignore); format:check to only check
pnpm changeset   # add a changeset for a user-facing change
```

To work on a single package or test file:

```bash
pnpm turbo run test --filter=@tallio/contentful-mock
cd packages/contentful-mock && pnpm exec vitest run tests/delivery/entries.test.ts   # core must be built
```

Delivery and management import core as `@tallio/contentful-mock-core`, which resolves to core's `dist/`. After changing core, rebuild it, or run through turbo, which builds it first.

## Architecture

```
core: MemoryStore  ←  shared in-memory database for both client types
     │
     ├── core: QueryEngine  ←  filtering, sorting, pagination for delivery queries
     │
     ├── contentful-mock: Delivery client (createDeliveryClient)
     │     Returns CDA-format responses (locale-unwrapped fields, CDA sys shape)
     │
     ├── contentful-management-mock: plain client (createPlainClient)
     │     entry / asset / contentType namespaces, CMA-format
     │
     └── contentful-management-mock: chained client (createChainedClient)
           space → environment → entity hierarchy, CMA-format
```

### Key concepts

**CMA vs CDA field format:**

- CMA (stored in `MemoryStore`): `{ fields: { title: { "en-US": "Hello" } } }` — locale-keyed
- CDA (returned by delivery client): `{ fields: { title: "Hello" } }` — locale unwrapped using the requested locale

**Publish flow:** Entities exist in two states inside `StoredEntry` / `StoredAsset` / `StoredContentType`:

- `props` — the latest draft (always present)
- `publishedProps` — snapshot taken at publish time (only present when published)

The delivery client reads exclusively from `publishedProps`. The management client always reads from `props`.

**Link resolution:** The delivery client resolves `{ sys: { type: 'Link', linkType: 'Entry', id: '...' } }` objects in fields up to `include` levels deep (default 1). See `packages/contentful-mock/src/delivery/transformers.ts`.

**Error types:** `ContentfulError` (packages/core/src/utils/ContentfulError.ts) is thrown for 404, 409, and 422 conditions.

## Source layout

```
packages/
  core/src/
    index.ts                       Public exports of core (everything delivery/management use)
    store/MemoryStore.ts           In-memory CRUD + state machine for entries, assets, content types
    store/types.ts                 Store types (EntryProps, AssetProps, ContentTypeProps, etc.)
    query/QueryEngine.ts           Filter + sort + paginate CMA-stored entries/assets
    query/operators.ts             Individual operator implementations ([lt], [match], [near], etc.)
    utils/sys.ts                   Helpers to generate sys objects (makeEntrySys, bumpVersion, etc.)
    utils/collection.ts            makeCollection helper for Array responses
    utils/ContentfulError.ts       Error class with status/statusText/details
  contentful-mock/src/
    index.ts                       Public exports (delivery clients only; nothing from core)
    delivery/createDeliveryClient.ts   Mock CDA factory
    delivery/transformers.ts       CMA format → CDA format (toCdaEntry, toCdaAsset, resolveLinks)
  contentful-management-mock/src/
    index.ts                       Public exports (management clients only; nothing from core)
    management/plain/PlainClient.ts     Mock CMA plain client (entry/asset/contentType namespaces)
    management/chained/ChainedClient.ts Mock CMA chained client (space → env → entity)
  test-utils/src/index.ts          Private (never published) test factories: createStore, makeEntry,
                                   makeAsset, makeContentType, SPACE/ENV/LOCALE. Consumed as TS source.
  */tests/                         Vitest tests; import factories from @tallio/contentful-mock-test-utils
examples/node-esm                  ESM + CJS consumer smoke test of the built packages
examples/react-app                 React app tested against the delivery mock
```

Shared config is at the root: `tsconfig.base.json` and `tsconfig.eslint.base.json` use `${configDir}`, so each package's `tsconfig*.json` is a single `extends`. Each package's `vitest.config.ts` extends `vitest.config.base.ts` with `mergeConfig`. The examples are linted and type-checked too.

Code shared by delivery and management belongs in core and must be exported from `packages/core/src/index.ts`.

**No re-exports from core.** `@tallio/contentful-mock` and `@tallio/contentful-management-mock` must not re-export anything from `@tallio/contentful-mock-core`. Users install core themselves and import `MemoryStore`, `ContentfulError` and the store types from it.