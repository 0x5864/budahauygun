const test = require('node:test')
const assert = require('node:assert/strict')
const {
  trafikCheckedOn,
  trafikVehicles,
  trafikProvinces,
  trafikSteps,
  trafikLimits2026,
  calcTrafikCeiling
} = require('../trafik-data.js')

test('trafik ceiling matches official Dec 2026 SEDDK reference values', () => {
  assert.match(trafikCheckedOn, /^\d{4}-\d{2}-\d{2}$/)
  assert.equal(trafikSteps.length, 9)
  assert.equal(trafikLimits2026.materialPerVehicle, 400000)
  assert.equal(trafikLimits2026.deathPerPerson, 3600000)

  const ist4 = calcTrafikCeiling({ vehicleId: 'otomobil', provinceId: 'istanbul', step: 4 })
  assert.ok(Math.abs(ist4.ceiling - 20092) <= 2, `Istanbul step 4 got ${ist4.ceiling}`)

  const ist8 = calcTrafikCeiling({ vehicleId: 'otomobil', provinceId: 'istanbul', step: 8 })
  assert.ok(Math.abs(ist8.ceiling - 10046) <= 2, `Istanbul step 8 got ${ist8.ceiling}`)

  const ist0 = calcTrafikCeiling({ vehicleId: 'otomobil', provinceId: 'istanbul', step: 0 })
  assert.ok(Math.abs(ist0.ceiling - 60275) <= 5, `Istanbul step 0 got ${ist0.ceiling}`)

  const ank4 = calcTrafikCeiling({ vehicleId: 'otomobil', provinceId: 'ankara-group', step: 4 })
  assert.equal(ank4.ceiling, 19523)

  const izm4 = calcTrafikCeiling({ vehicleId: 'otomobil', provinceId: 'izmir-group', step: 4 })
  assert.equal(izm4.ceiling, 18954)

  const ev = calcTrafikCeiling({ vehicleId: 'otomobil', provinceId: 'istanbul', step: 4, fuel: 'electric' })
  assert.ok(ev.ceiling < ist4.ceiling)

  const corp = calcTrafikCeiling({ vehicleId: 'otomobil', provinceId: 'istanbul', step: 4, owner: 'corporate' })
  assert.ok(corp.ceiling > ist4.ceiling)
})

test('all vehicle and province combinations produce positive ceilings', () => {
  for (const v of trafikVehicles) {
    for (const p of trafikProvinces) {
      for (const s of trafikSteps) {
        const res = calcTrafikCeiling({ vehicleId: v.id, provinceId: p.id, step: s.step })
        assert.ok(res.ceiling > 0, `invalid ceiling for ${v.id}/${p.id}/${s.step}`)
      }
    }
  }
})
