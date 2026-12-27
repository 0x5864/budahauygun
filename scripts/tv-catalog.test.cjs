const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { tvCheckedOn, tvCatalog } = require('../tv-catalog.js')

const root = path.resolve(__dirname, '..')
const validDeliveries = new Set(['Uydu / Kablo', 'Kutusuz / Uygulama'])
const validBillings = new Set(['committed', 'annual', 'free'])
const validCategories = new Set(['super-lig', 'avrupa-spor', 'film-dizi', 'canli-tv', 'belgesel-cocuk'])

test('tv catalog has unique IDs, valid fields, and existing logos', () => {
  assert.match(tvCheckedOn, /^\d{4}-\d{2}-\d{2}$/)
  assert.ok(tvCatalog.length >= 20, 'expected at least 20 TV plans')
  const ids = new Set()
  for (const plan of tvCatalog) {
    assert.ok(plan.id && !ids.has(plan.id), `duplicate or empty id: ${plan.id}`)
    ids.add(plan.id)
    assert.ok(plan.provider && plan.name, `missing provider/name on ${plan.id}`)
    assert.ok(validDeliveries.has(plan.delivery), `invalid delivery on ${plan.id}`)
    assert.ok(validBillings.has(plan.billing), `invalid billing on ${plan.id}`)
    assert.ok(typeof plan.price === 'number' && plan.price > 0, `invalid price on ${plan.id}`)
    assert.ok(Array.isArray(plan.categories) && plan.categories.length > 0, `missing categories on ${plan.id}`)
    for (const cat of plan.categories) {
      assert.ok(validCategories.has(cat), `invalid category ${cat} on ${plan.id}`)
    }
    assert.match(plan.url, /^https:\/\//, `non-https url on ${plan.id}`)
    assert.ok(fs.existsSync(path.join(root, 'logos', 'tv', plan.logo + '.png')), `missing logo for ${plan.id}`)
    if (plan.billing === 'annual') {
      assert.ok(typeof plan.annualPrice === 'number' && plan.annualPrice > 0, `missing annualPrice on ${plan.id}`)
    }
  }
})
