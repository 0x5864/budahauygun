const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {
  evCheckedOn,
  evAvgKwhPer100Km,
  evCatalog,
  computeEvSession
} = require('../ev-sarj-catalog.js')

const root = path.resolve(__dirname, '..')

test('EV charging catalog has unique IDs, valid kWh prices, and existing logos', () => {
  assert.match(evCheckedOn, /^\d{4}-\d{2}-\d{2}$/)
  assert.equal(evAvgKwhPer100Km, 18)
  assert.ok(evCatalog.length >= 20)
  const ids = new Set()
  for (const plan of evCatalog) {
    assert.ok(plan.id && !ids.has(plan.id), `duplicate id: ${plan.id}`)
    ids.add(plan.id)
    assert.ok(plan.provider && plan.name && plan.power)
    assert.ok(['AC', 'DC'].includes(plan.type))
    assert.ok(typeof plan.kwhPrice === 'number' && plan.kwhPrice > 0)
    assert.match(plan.url, /^https:\/\//)
    assert.ok(fs.existsSync(path.join(root, 'logos', 'ev', plan.logo)), `missing logo ${plan.logo}`)
  }
})

test('EV session and 100km cost math is accurate', () => {
  const tesla = evCatalog.find(p => p.id === 'tesla-dc-owner')
  const zes = evCatalog.find(p => p.id === 'zes-dc-2')
  const tRes = computeEvSession(tesla, 50)
  const zRes = computeEvSession(zes, 50)
  assert.equal(tRes.sessionTry, 520)
  assert.equal(zRes.sessionTry, 824.5)
  assert.ok(zRes.sessionTry - tRes.sessionTry > 300)
})
