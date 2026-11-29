# @tallio/contentful-mock

An in-memory mock for the [Contentful Delivery API](https://www.contentful.com/developers/docs/references/content-delivery-api/) (and Preview API) client from the [`contentful`](https://www.npmjs.com/package/contentful) package. Use it in tests or local development without hitting real Contentful endpoints.

Need the Management API as well? See [`@tallio/contentful-management-mock`](https://github.com/teunv-tallio/contentful-mock/tree/master/packages/contentful-management-mock). Both packages accept the same `MemoryStore`, so content written with the management mock can be read with this one.

## Features

- Full CDA query engine: field filters, operators (`[eq]`, `[ne]`, `[lt]`, `[lte]`, `[gt]`, `[gte]`, `[in]`, `[nin]`, `[exists]`, `[match]`, `[near]`, `[within]`), `limit`/`skip`, `order`, `include` link resolution
- Preview client that returns draft content
- TypeScript-first with strict types

## Installation

```bash
npm install --save-dev @tallio/contentful-mock @tallio/contentful-mock-core
```

Also install [`@tallio/contentful-mock-core`](https://github.com/teunv-tallio/contentful-mock/tree/master/packages/core). It provides `MemoryStore`, `ContentfulError` and the store types (`EntryProps`, `SeedData`, ...); this package does not re-export them.

`contentful` is an optional peer dependency. Install it if you use its types or want to compare against the real client:

```bash
npm install contentful
```

## Quick start

```ts
import { createDeliveryClient } from '@tallio/contentful-mock'
import { MemoryStore } from '@tallio/contentful-mock-core'

const store = new MemoryStore()

// Seed content
store.seed('my-space', 'master', {
  entries: [
    {
      sys: {
        id: 'entry-1',
        type: 'Entry',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1,
        publishedVersion: 1,
        publishedAt: new Date().toISOString(),
        firstPublishedAt: new Date().toISOString(),
        space: { sys: { type: 'Link', linkType: 'Space', id: 'my-space' } },
        environment: { sys: { type: 'Link', linkType: 'Environment', id: 'master' } },
        contentType: { sys: { type: 'Link', linkType: 'ContentType', id: 'blogPost' } },
      },
      fields: {
        title: { 'en-US': 'Hello World' },
        body: { 'en-US': 'This is the body.' },
      },
    },
  ],
})

const client = createDeliveryClient({
  store,
  space: 'my-space',
  environment: 'master',
  locale: 'en-US',
})

const entry = await client.getEntry('entry-1')
console.log(entry.fields.title) // 'Hello World'

const entries = await client.getEntries({ content_type: 'blogPost' })
console.log(entries.total) // 1
```

### Shared store round-trip

The same `MemoryStore` instance is passed to both clients, so publishing via the management API makes content immediately available via the delivery API:

```ts
import { createDeliveryClient } from '@tallio/contentful-mock'
import { MemoryStore } from '@tallio/contentful-mock-core'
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

## Seeding data

`store.seed(spaceId, environmentId, data)` bulk-loads entries, assets, and content types. Any entity whose `sys.publishedVersion` is set is treated as published.

```ts
store.seed('space', 'master', {
  contentTypes: [/* ContentTypeProps[] */],
  entries: [/* EntryProps[] */],
  assets: [/* AssetProps[] */],
})
```

Call `store.reset()` between tests to clear all data.

## API reference

### `MemoryStore`

| Method                                                                       | Description                              |
| ---------------------------------------------------------------------------- | ---------------------------------------- |
| `seed(spaceId, envId, data)`                                                 | Bulk-load entries, assets, content types |
| `reset()`                                                                    | Clear all data                           |
| `createEntry / getEntry / updateEntry / deleteEntry`                         | CRUD for entries                         |
| `publishEntry / unpublishEntry / archiveEntry / unarchiveEntry`              | State changes                            |
| `createAsset / getAsset / updateAsset / deleteAsset`                         | CRUD for assets                          |
| `publishAsset / unpublishAsset / archiveAsset / unarchiveAsset`              | State changes                            |
| `createContentType / getContentType / updateContentType / deleteContentType` | CRUD for content types                   |
| `publishContentType / unpublishContentType`                                  | Publish state                            |

### `createDeliveryClient(options)`

```ts
interface MockDeliveryClientOptions {
  store: MemoryStore
  space?: string // default: 'mock-space'
  environment?: string // default: 'master'
  locale?: string // default: 'en-US'
}
```

| Method                         | Description                                                             |
| ------------------------------ | ----------------------------------------------------------------------- |
| `getEntry(id, query?)`         | Fetch a single published entry. Throws 404 if not found or unpublished. |
| `getEntries(query?)`           | List published entries with optional filtering.                         |
| `getEntriesWithCursor(query?)` | Like `getEntries` but returns `nextPage()` for cursor pagination.       |
| `parseEntries(data)`           | Identity transform — returns input unchanged.                           |
| `getAsset(id, query?)`         | Fetch a single published asset.                                         |
| `getAssets(query?)`            | List published assets.                                                  |
| `getAssetsWithCursor(query?)`  | Cursor-paginated assets.                                                |
| `createAssetKey(expiresAt)`    | Returns `{ policy: 'mock-policy', secret: 'mock-secret' }`.             |
| `getContentType(id)`           | Fetch a published content type.                                         |
| `getContentTypes(query?)`      | List published content types.                                           |

## Query operators

The delivery client and management `getMany` methods accept Contentful-style query parameters:

| Operator   | Example                                    | Description                               |
| ---------- | ------------------------------------------ | ----------------------------------------- |
| _(none)_   | `'fields.title': 'Hello'`                  | Exact equality                            |
| `[ne]`     | `'fields.title[ne]': 'Hello'`              | Not equal                                 |
| `[lt]`     | `'fields.count[lt]': '10'`                 | Less than                                 |
| `[lte]`    | `'fields.count[lte]': '10'`                | Less than or equal                        |
| `[gt]`     | `'fields.count[gt]': '10'`                 | Greater than                              |
| `[gte]`    | `'fields.count[gte]': '10'`                | Greater than or equal                     |
| `[exists]` | `'fields.tags[exists]': 'true'`            | Field exists (or not, with `false`)       |
| `[in]`     | `'fields.tags[in]': 'a,b,c'`               | Value in comma-separated list             |
| `[nin]`    | `'fields.tags[nin]': 'a,b'`                | Value NOT in list                         |
| `[match]`  | `'fields.title[match]': 'hello'`           | Fuzzy full-text search (Fuse.js)          |
| `[near]`   | `'fields.location[near]': '40.7,-74.0,10'` | Within `N` km of `lat,lon`                |
| `[within]` | `'fields.location[within]': '0,0,60,60'`   | Within bounding box `lat1,lon1,lat2,lon2` |

Pagination:

| Param    | Description                                                               |
| -------- | ------------------------------------------------------------------------- |
| `limit`  | Max results (default 100, max 1000)                                       |
| `skip`   | Offset (default 0)                                                        |
| `order`  | Comma-separated field paths; prefix `-` for descending (`-sys.createdAt`) |
| `select` | Comma-separated paths to project (not yet applied in this mock)           |
| `locale` | Locale to use for field values                                            |

## Link resolution (`include`)

Pass `include: N` (0–10) to the delivery client to resolve linked entries and assets:

```ts
const entry = await delivery.getEntry('parent-entry-id', { include: 2 })
// Fields containing Link objects are replaced with the resolved entry/asset
console.log(entry.fields.author.fields.name)
```

Circular links are automatically detected and skipped.

## Error handling

All errors thrown are instances of `ContentfulError`:

```ts
import { ContentfulError } from '@tallio/contentful-mock-core'

try {
  await delivery.getEntry('missing')
} catch (err) {
  if (err instanceof ContentfulError) {
    console.log(err.status) // 404
    console.log(err.statusText) // 'Not Found'
    console.log(err.message) // 'The resource could not be found.'
  }
}
```

| Status | Scenario                                                        |
| ------ | --------------------------------------------------------------- |
| `404`  | Entity not found or not published                               |
| `409`  | Duplicate ID on create                                          |
| `422`  | Invalid state transition (e.g. unpublish a non-published entry) |
