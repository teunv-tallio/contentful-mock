# Node ESM example

A plain Node.js ES module (`"type": "module"`, `module: NodeNext`) that imports the
built `@tallio/contentful-mock` and `@tallio/contentful-management-mock` packages.
It checks that their `dist/` output type-checks and loads under Node's native ESM
loader (and through `require`), without a bundler or Vitest in between, and that
both mocks can share one `MemoryStore`.

```bash
# from the repo root (builds the packages first via turbo)
pnpm install
pnpm turbo run test --filter=contentful-mock-node-esm-example
```
