// Plain Node.js ES module consuming the built packages (dist/index.js).
// Guards against ESM-only load failures such as issue #1, where a named import
// from a CommonJS dependency crashed the package at import time. It also checks
// that both packages load through their CommonJS entry points and that one
// MemoryStore can be shared between the delivery and management mocks.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { MemoryStore, createDeliveryClient } from '@tallio/contentful-mock'
import { createPlainClient } from '@tallio/contentful-management-mock'

const store = new MemoryStore()
const plain = createPlainClient({ store })
const params = { spaceId: 'space', environmentId: 'master' }

const entry = await plain.entry.create(
  { ...params, contentTypeId: 'post' },
  { fields: { title: { 'en-US': 'Hello' } } },
)

// entry.patch uses fast-json-patch, the dependency that broke the ESM build.
const patched = await plain.entry.patch({ ...params, entryId: entry.sys.id }, [
  { op: 'replace', path: '/fields/title/en-US', value: 'Patched' },
])
assert.equal(patched.fields.title['en-US'], 'Patched')

await plain.entry.publish({ ...params, entryId: entry.sys.id }, patched)

const delivery = createDeliveryClient({ store, space: 'space', environment: 'master' })
const published = await delivery.getEntry(entry.sys.id)
assert.equal(published.fields.title, 'Patched')

// CommonJS entry points
const require = createRequire(import.meta.url)
const cjsDelivery = require('@tallio/contentful-mock')
const cjsManagement = require('@tallio/contentful-management-mock')
assert.equal(typeof cjsDelivery.createDeliveryClient, 'function')
assert.equal(typeof cjsManagement.createChainedClient, 'function')

console.log('ESM consumer OK')
