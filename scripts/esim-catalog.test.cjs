const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {
  esimCheckedOn,
  esimUsdTry,
  esimRegions,
  esimCatalog,
  computeEsimTripCost
} = require('../esim-catalog.js')

const root = path.resolve(__dirname, '..')
const validRegions = new Set(esimRegions.map(r => r.id))

test('esim catalog has unique IDs, valid fields, and existing logos', () => {
  assert.match(esimCheckedOn, /^\d{4}-\d{2}-\d{2}$/)
  assert.ok(esimUsdTry > 30 && esimUsdTry < 100)
  assert.ok(esimCatalog.length >= 25)
  const ids = new Set()
  for (const plan of esimCatalog) {
    assert.ok(plan.id && !ids.has(plan.id), `duplicate id: ${plan.id}`)
    ids.add(plan.id)
    assert.ok(plan.provider && plan.name)
    assert.ok(['esim', 'roaming'].includes(plan.kind))
    assert.ok(Array.isArray(plan.regions) && plan.regions.length > 0)
    for (const r of plan.regions) assert.ok(validRegions.has(r), `invalid region ${r}`)
    assert.match(plan.url, /^https:\/\//)
    assert.ok(fs.existsSync(path.join(root, 'logos', 'esim', plan.logo)), `missing logo ${plan.logo}`)
  }
})

test('trip cost calculation distinguishes eSIM fixed, payg, and daily roaming', () => {
  const mm = esimCatalog.find(p => p.id === 'mm-eu-us-5gb')
  const roamless = esimCatalog.find(p => p.id === 'roamless-flex')
  const tcell = esimCatalog.find(p => p.id === 'turkcell-roaming-daily')

  const mmCost = computeEsimTripCost(mm, 7, 5)
  const roamCost = computeEsimTripCost(roamless, 7, 5)
  const tcellCost = computeEsimTripCost(tcell, 7, 5)

  assert.equal(mmCost.totalTry, Math.round(7.49 * esimUsdTry))
  assert.equal(roamCost.totalTry, Math.round(5 * 1.95 * esimUsdTry))
  assert.equal(tcellCost.totalTry, 3500)
  assert.ok(mmCost.totalTry < tcellCost.totalTry / 5, 'eSIM should be drastically cheaper than 7-day roaming')
})
