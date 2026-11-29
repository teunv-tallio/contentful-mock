// Plain Node.js ES module consuming the built packages (dist/index.js).
// Guards against ESM-only load failures such as issue #1, where a named import
// from a CommonJS dependency crashed the package at import time. It also checks
// that all packages load through their CommonJS entry points, that one
// MemoryStore (from the core package) can be shared between the delivery and
// management mocks, and that the main packages don't re-export core.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createDeliveryClient } from '@tallio/contentful-mock'
import { MemoryStore } from '@tallio/contentful-mock-core'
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
const cjsCore = require('@tallio/contentful-mock-core')
assert.equal(typeof cjsCore.MemoryStore, 'function')

// MemoryStore, ContentfulError and the store types come only from the core package.
for (const mod of [cjsDelivery, cjsManagement]) {
  assert.equal('MemoryStore' in mod, false)
  assert.equal('ContentfulError' in mod, false)
}

console.log('ESM consumer OK')
