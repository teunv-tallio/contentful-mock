# Contributing

Thanks for your interest in improving the `@tallio` Contentful mocks!

## Setup

```bash
git clone <repo-url>
cd contentful-mock
corepack enable   # or install pnpm 10 another way
pnpm install
```

Requires Node.js 22 or newer (`engines.node` in each `package.json`).

## Repository layout

This is a [pnpm](https://pnpm.io) workspace orchestrated with [Turborepo](https://turborepo.com):

- `packages/core`: `MemoryStore`, query engine, `ContentfulError`, `sys` helpers (`@tallio/contentful-mock-core`, installed by users next to the mocks)
- `packages/contentful-mock`: delivery/preview mock (`@tallio/contentful-mock`)
- `packages/contentful-management-mock`: plain and chained management mocks (`@tallio/contentful-management-mock`)
- `packages/test-utils`: shared test factories (`@tallio/contentful-mock-test-utils`, private, never published)
- `examples/*`: private consumers, linted, type-checked and run in CI

Shared config lives at the root: `tsconfig.base.json` / `tsconfig.eslint.base.json` (each package's `tsconfig*.json` only extends them), `vitest.config.base.ts` (each package's `vitest.config.ts` extends it with `mergeConfig`), `.eslintrc.cjs` and `.prettierrc`.

## Workflow

1. Create a branch from `master`.
2. Make your change in the right package's `src/`, with tests in that package's `tests/`. Shared factories (`createStore`, `makeEntry`, ...) come from `@tallio/contentful-mock-test-utils`.
3. Run the checks before pushing:

```bash
pnpm format      # Prettier (whole repo; `pnpm format:check` to only check)
pnpm lint        # ESLint
pnpm typecheck   # tsc --noEmit
pnpm test        # Vitest (all packages + examples)
pnpm build       # tsup (CJS + ESM + .d.ts)
```

Turbo builds dependencies first, so the delivery and management packages always test against the current core build.

To work on one package: `pnpm turbo run test --filter=@tallio/contentful-mock`.
To run a single test file: `cd packages/contentful-mock && pnpm exec vitest run tests/delivery/entries.test.ts` (build core first with `pnpm turbo run build --filter=@tallio/contentful-mock-core`).

## Guidelines

- The mock should behave like the real Contentful APIs. When in doubt, compare against the official `contentful` / `contentful-management` packages and add a test for the behaviour.
- Keep CMA (locale-keyed fields, read from `props`) and CDA (locale-unwrapped fields, read from `publishedProps`) concerns separate. See `CLAUDE.md` for the architecture.
- Code used by both mocks belongs in `packages/core` and must be exported from its `src/index.ts`.
- Don't re-export anything from `@tallio/contentful-mock-core` in `@tallio/contentful-mock` or `@tallio/contentful-management-mock`. Users install core themselves and import `MemoryStore`, `ContentfulError` and the store types from it. ESLint (`no-restricted-syntax`) rejects such re-exports.
- Throw `ContentfulError` for 404, 409 and 422 conditions.
- Bug fixes should include a regression test.
- Use one import statement per module, with type-only names inlined (`import { QueryEngine, type MemoryStore } from '@tallio/contentful-mock-core'`). This is enforced by ESLint (`import/no-duplicates`): `pnpm lint` reports duplicates, and `pnpm exec eslint --fix` merges them. Check the result: the autofix can produce invalid code for multi-line `import type { ... }` lists.

## Changesets

If your change affects a published package, add a changeset:

```bash
pnpm changeset
```

Pick the affected packages and the bump type, and describe the change for the changelog. Commit the generated file in `.changeset/` with your PR. Changes that only touch tests, docs, CI or examples don't need one. See [DEPLOYING.md](DEPLOYING.md).

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, ...), matching the existing history. Messages are checked by [commitlint](https://commitlint.js.org/) in a Husky `commit-msg` hook (installed automatically by `pnpm install`), so non-conforming commits are rejected. You can check manually with `echo "feat: x" | pnpm exec commitlint`.
- Keep pull requests focused, and describe what changed and why.
- All tests and lint checks must pass.

## License

By contributing you agree that your contributions are licensed under the [MIT License](LICENSE).
