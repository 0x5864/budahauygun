const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {
  kargoCheckedOn,
  kargoCatalog,
  calcDesi,
  computeKargoPrice
} = require('../kargo-catalog.js')

const root = path.resolve(__dirname, '..')

test('kargo catalog has unique IDs, valid fields, and existing logos', () => {
  assert.match(kargoCheckedOn, /^\d{4}-\d{2}-\d{2}$/)
  assert.ok(kargoCatalog.length >= 8)
  const ids = new Set()
  for (const item of kargoCatalog) {
    assert.ok(item.id && !ids.has(item.id), `duplicate id: ${item.id}`)
    ids.add(item.id)
    assert.ok(item.provider && item.name)
    assert.ok(['branch', 'marketplace'].includes(item.channel))
    assert.match(item.url, /^https:\/\//)
    assert.ok(fs.existsSync(path.join(root, 'logos', 'kargo', item.logo)), `missing logo ${item.logo}`)
  }
})

test('desi calculation and PTT/marketplace pricing are accurate', () => {
  assert.equal(calcDesi(30, 20, 15, 1), 3) // 9000 / 3000 = 3
  assert.equal(calcDesi(30, 20, 15, 5), 5) // kg > volumetric

  const ptt = kargoCatalog.find(c => c.id === 'ptt')
  assert.equal(computeKargoPrice(ptt, 1, 'inCity'), 165)
  assert.equal(computeKargoPrice(ptt, 1, 'interCity'), 230)
  assert.equal(computeKargoPrice(ptt, 5, 'interCity'), 360)

  const gardrops = kargoCatalog.find(c => c.id === 'gardrops')
  assert.equal(computeKargoPrice(gardrops, 5, 'interCity'), 0)

  const sahibinden = kargoCatalog.find(c => c.id === 'sahibinden')
  assert.equal(computeKargoPrice(sahibinden, 2, 'interCity'), 0)
  assert.equal(computeKargoPrice(sahibinden, 5, 'interCity'), 40)
})
