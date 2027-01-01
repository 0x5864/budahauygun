const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {
  subCheckedOn,
  subCategories,
  subPlanTypes,
  subCashbackCards,
  subCatalog,
  calcCardCashbackForList
} = require('../abonelik-catalog.js')

const root = path.resolve(__dirname, '..')
const validCats = new Set(subCategories.filter(c => c.id !== 'all').map(c => c.id))
const validTypes = new Set(subPlanTypes.filter(t => t.id !== 'all').map(t => t.id))

test('digital subscriptions catalog has unique IDs, valid fields, and existing logos', () => {
  assert.match(subCheckedOn, /^\d{4}-\d{2}-\d{2}$/)
  assert.ok(subCatalog.length >= 30)
  const ids = new Set()
  for (const plan of subCatalog) {
    assert.ok(plan.id && !ids.has(plan.id), `duplicate id: ${plan.id}`)
    ids.add(plan.id)
    assert.ok(plan.provider && plan.name && plan.serviceId)
    assert.ok(validCats.has(plan.category), `invalid category ${plan.category}`)
    assert.ok(validTypes.has(plan.planType), `invalid planType ${plan.planType}`)
    assert.ok(typeof plan.monthly === 'number' && plan.monthly > 0)
    assert.ok(plan.people >= 1)
    assert.match(plan.url, /^https:\/\//)
    assert.ok(fs.existsSync(path.join(root, 'logos', 'subs', plan.logo)), `missing logo ${plan.logo}`)
  }
})

test('cashback basket calculation enforces monthly caps and excludes ineligible services', () => {
  const netflix = subCatalog.find(p => p.id === 'netflix-premium')
  const spotify = subCatalog.find(p => p.id === 'spotify-bireysel')
  const chatgpt = subCatalog.find(p => p.id === 'chatgpt-plus')

  // Papara cap is 150 TL/mo, ChatGPT is ineligible
  const papara = calcCardCashbackForList([netflix, spotify, chatgpt], 'papara')
  assert.equal(papara.cashbackMonthly, 150)

  // ON Dijital cap is 250 TL/mo
  const on = calcCardCashbackForList([netflix, spotify, chatgpt], 'on-dijital')
  assert.equal(on.cashbackMonthly, 250)

  // Only ineligible service => 0 cashback
  const aiOnly = calcCardCashbackForList([chatgpt], 'on-dijital')
  assert.equal(aiOnly.cashbackMonthly, 0)
  assert.equal(aiOnly.netMonthly, chatgpt.monthly)
})
