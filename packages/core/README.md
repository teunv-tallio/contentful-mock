# @tallio/contentful-mock-core

> **Internal package.** Don't depend on it directly.

Shared internals of [`@tallio/contentful-mock`](https://github.com/teunv-tallio/contentful-mock/tree/master/packages/contentful-mock) and [`@tallio/contentful-management-mock`](https://github.com/teunv-tallio/contentful-mock/tree/master/packages/contentful-management-mock): the in-memory `MemoryStore`, the query engine, `ContentfulError` and the `sys` helpers.

It is published only because both packages depend on it at runtime, so they share one copy of `MemoryStore`. Its API can change in any release. Import `MemoryStore`, `ContentfulError` and the store types from one of the two public packages instead.
