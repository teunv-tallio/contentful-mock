# @tallio/contentful-mock-core

The shared in-memory store behind [`@tallio/contentful-mock`](https://github.com/teunv-tallio/contentful-mock/tree/master/packages/contentful-mock) (delivery) and [`@tallio/contentful-management-mock`](https://github.com/teunv-tallio/contentful-mock/tree/master/packages/contentful-management-mock) (management).

Install it next to the mock you use:

```bash
npm install --save-dev @tallio/contentful-mock @tallio/contentful-mock-core
# and/or
npm install --save-dev @tallio/contentful-management-mock @tallio/contentful-mock-core
```

The mock packages don't re-export anything from this package. Import these from here:

- `MemoryStore`: the in-memory database you pass to every mock client (`store.seed()`, `store.reset()`, ...)
- `ContentfulError`: the error thrown for 404, 409 and 422 conditions
- the store types: `EntryProps`, `AssetProps`, `ContentTypeProps`, `SeedData`, `MemoryStoreOptions`, ...

```ts
import { MemoryStore, ContentfulError, type SeedData } from '@tallio/contentful-mock-core'
import { createDeliveryClient } from '@tallio/contentful-mock'

const store = new MemoryStore()
const client = createDeliveryClient({ store })
```

It also exports the building blocks the mocks are made of (`QueryEngine`, `makeCollection`, the `sys` helpers). Those are meant for the mock packages; prefer the clients in your own code.
