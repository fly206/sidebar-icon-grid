import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

test('package.json and cordis.patch.yml use @fly206 scope and declare client module', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  assert.equal(pkg.name, '@fly206/sidebar-icon-grid')
  assert.equal(pkg.private, undefined)
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')

  const patch = fs.readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8')
  assert.ok(patch.includes("name: '@fly206/sidebar-icon-grid'"))
})

test('client.js registers matching module id and returns effect-cleaned plugin', () => {
  const code = fs.readFileSync(path.join(root, 'client.js'), 'utf8')
  let loaded = null
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(descriptor) {
          loaded = descriptor
        },
      },
    },
  }
  vm.runInNewContext(code, sandbox, { filename: 'client.js' })
  assert.equal(loaded?.id, '@fly206/sidebar-icon-grid')
  assert.equal(typeof loaded.factory, 'function')

  const plugin = loaded.factory(() => ({}))
  assert.deepEqual(Array.from(plugin.inject), ['slots'])
  assert.equal(typeof plugin.apply, 'function')

  // Running apply with a non-DOM ctx.effect stub verifies effects register
  // cleanly without requiring a browser DOM in unit tests.
  const registered = []
  plugin.apply({ effect(fn, label) { registered.push(label) } })
  assert.deepEqual(registered, ['sidebar-icon-grid stylesheet', 'sidebar-icon-grid tooltip'])
})
