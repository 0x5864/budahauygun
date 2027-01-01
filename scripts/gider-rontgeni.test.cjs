const test = require('node:test')
const assert = require('node:assert/strict')
const { analyzeFixedExpenses } = require('../gider-rontgeni.js')

test('fixed expense analyzer calculates totals, cashback cap, and actionable savings', () => {
  const res = analyzeFixedExpenses({
    mobile: 650,
    internet: 1050,
    tv: 350,
    digitalIds: ['netflix', 'spotify', 'youtube']
  })
  assert.ok(res.totalMonthly > 2600)
  assert.equal(res.totalYearly, Number((res.totalMonthly * 12).toFixed(2)))
  assert.ok(res.totalYearlySave > 10000)
  assert.ok(res.actions.some(a => a.id === 'mobile'))
  assert.ok(res.actions.some(a => a.id === 'internet'))
  assert.ok(res.actions.some(a => a.id === 'cashback' && a.monthlySave === 250))
  assert.ok(res.actions.some(a => a.id === 'family'))
})

test('zero or already-optimal expenses return zero savings without errors', () => {
  const res = analyzeFixedExpenses({ mobile: 250, internet: 650, tv: 0, digitalIds: [] })
  assert.equal(res.totalMonthly, 900)
  assert.equal(res.totalYearlySave, 0)
  assert.equal(res.actions.length, 0)
})
