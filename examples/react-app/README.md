# React example

A minimal React app that fetches one entry.

- **App code** ([src/contentful.ts](src/contentful.ts)) uses the real `contentful` client.
- **Tests** ([tests/App.test.tsx](tests/App.test.tsx)) `vi.mock` that module and swap in
  `createDeliveryClient` from `@tallio/contentful-mock`, seeded with an in-memory entry.

## Setup

```bash
# from the repo root
pnpm install
pnpm turbo run test --filter=contentful-mock-react-example   # runs against the mock, no network

cd examples/react-app
cp .env.example .env     # add real credentials to use `pnpm dev`
pnpm dev
```
