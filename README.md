# Contentful mock

In-memory mocks for the [Contentful Delivery API](https://www.contentful.com/developers/docs/references/content-delivery-api/) and [Contentful Management API](https://www.contentful.com/developers/docs/references/content-management-api/) clients. Use them in tests or local development without hitting real Contentful endpoints.

## Packages

| Package                                                                     | Mocks                                                                                            |                                                         |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| [`@tallio/contentful-mock`](packages/contentful-mock)                       | [`contentful`](https://www.npmjs.com/package/contentful) (CDA + Preview)                         | [README](packages/contentful-mock/README.md)            |
| [`@tallio/contentful-management-mock`](packages/contentful-management-mock) | [`contentful-management`](https://www.npmjs.com/package/contentful-management) (plain + chained) | [README](packages/contentful-management-mock/README.md) |
| [`@tallio/contentful-mock-core`](packages/core)                             | Internal: shared store and query engine. Don't use directly.                                     | [README](packages/core/README.md)                       |

Install only the mock for the SDK you use:

```bash
npm install --save-dev @tallio/contentful-mock             # Delivery API
npm install --save-dev @tallio/contentful-management-mock  # Management API
```

## Using both mocks together

The same `MemoryStore` instance is passed to both clients, so publishing via the management API makes content immediately available via the delivery API:

```ts
import { MemoryStore, createDeliveryClient } from '@tallio/contentful-mock'
import { createPlainClient } from '@tallio/contentful-management-mock'

const store = new MemoryStore()
const mgmt = createPlainClient({ store })
const delivery = createDeliveryClient({ store, space: 'space', environment: 'master' })

const params = { spaceId: 'space', environmentId: 'master' }
const entry = await mgmt.entry.create(
  { ...params, contentTypeId: 'ct' },
  {
    fields: { title: { 'en-US': 'Draft' } },
  },
)

// Not yet published — delivery throws 404
await delivery.getEntry(entry.sys.id) // throws ContentfulError { status: 404 }

await mgmt.entry.publish({ ...params, entryId: entry.sys.id })
const fetched = await delivery.getEntry(entry.sys.id) // ✓
console.log(fetched.fields.title) // 'Draft'
```

## Repository layout

```
packages/
  core/                         @tallio/contentful-mock-core (internal)
  contentful-mock/              @tallio/contentful-mock
  contentful-management-mock/   @tallio/contentful-management-mock
  test-utils/                   shared test factories (private, not published)
examples/
  node-esm/                     Plain Node ESM/CJS consumer smoke test
  react-app/                    React app tested against the delivery mock
```

This is a [pnpm](https://pnpm.io) workspace with [Turborepo](https://turborepo.com).

## Development

```bash
pnpm install
pnpm build       # Build all packages (CJS + ESM + types)
pnpm test        # Run all tests
pnpm lint        # ESLint
pnpm typecheck   # tsc --noEmit
pnpm format      # Prettier
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for the workflow and [DEPLOYING.md](DEPLOYING.md) for releases.
