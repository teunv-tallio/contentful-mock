---
'@tallio/contentful-mock': minor
'@tallio/contentful-management-mock': minor
'@tallio/contentful-mock-core': minor
---

Initial release of the split packages, replacing `@tallio-be/contentful-mock`. Delivery/preview mocks live in `@tallio/contentful-mock`, the plain and chained management mocks in `@tallio/contentful-management-mock`, and both share `@tallio/contentful-mock-core`. Install core next to the mock you use: `MemoryStore`, `ContentfulError` and the store types are imported from it, and the mock packages don't re-export them.
