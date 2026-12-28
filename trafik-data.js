const trafikCheckedOn = '2026-12-28'
const trafikPeriodLabel = 'Aralık 2026'

// SEDDK Aralık 2026 baz (İzmir / %0 il katsayısı, 4. basamak, gerçek kişi, içten yanmalı) tavan primleri (TL)
const trafikVehicles = [
  {
    id: 'otomobil',
    label: 'Otomobil',
    base4: 18954,
    bodilyPerAccident: 18000000,
    note: 'Hususi otomobil (gerçek kişi, içten yanmalı referans).'
  },
  {
    id: 'kamyonet',
    label: 'Kamyonet',
    base4: 24534,
    bodilyPerAccident: 36000000,
    note: 'Eşya taşımada kullanılan kamyonet grubu.'
  },
  {
    id: 'motosiklet',
    label: 'Motosiklet',
    base4: 7650,
    bodilyPerAccident: 10800000,
    note: 'Motosiklet ve yük motosikleti grubu.'
  }
]

// SEDDK Yönetmelik Ek-3 il risk grupları
const trafikProvinces = [
  { id: 'istanbul', label: 'İstanbul', offset: 0.06, badge: '+%6' },
  { id: 'ankara-group', label: 'Ankara · Bursa · Kocaeli', offset: 0.03, badge: '+%3' },
  { id: 'izmir-group', label: 'İzmir · Kayseri · Erzurum · Yalova', offset: 0, badge: '%0' },
  { id: 'other', label: 'Diğer iller (ortalama)', offset: -0.03, badge: '≈ -%3' }
]

// SEDDK resmî 0-8 hasarsızlık basamak katsayıları
const trafikSteps = [
  { step: 8, factor: 0.50, rateLabel: '%50 indirim', desc: 'En iyi sürücü (5+ yıl hasarsız)' },
  { step: 7, factor: 0.60, rateLabel: '%40 indirim', desc: '3-4 yıl hasarsız' },
  { step: 6, factor: 0.80, rateLabel: '%20 indirim', desc: '2 yıl hasarsız' },
  { step: 5, factor: 0.95, rateLabel: '%5 indirim', desc: '1 yıl hasarsız' },
  { step: 4, factor: 1.00, rateLabel: 'Baz (%0)', desc: 'İlk kez poliçe (başlangıç)' },
  { step: 3, factor: 1.45, rateLabel: '%45 artırım', desc: '1 kusurlu hasar' },
  { step: 2, factor: 1.90, rateLabel: '%90 artırım', desc: '2 kusurlu hasar' },
  { step: 1, factor: 2.35, rateLabel: '%135 artırım', desc: '3 kusurlu hasar' },
  { step: 0, factor: 3.00, rateLabel: '%200 artırım', desc: 'En riskli sürücü grubu' }
]

// SEDDK 1 Ocak - 31 Aralık 2026 zorunlu teminat limitleri (TL)
const trafikLimits2026 = {
  materialPerVehicle: 400000,
  materialPerAccident: 800000,
  healthPerPerson: 3600000,
  deathPerPerson: 3600000
}

function calcTrafikCeiling({ vehicleId, provinceId, step, owner = 'personal', fuel = 'ice' }) {
  const vehicle = trafikVehicles.find(v => v.id === vehicleId) || trafikVehicles[0]
  const province = trafikProvinces.find(p => p.id === provinceId) || trafikProvinces[0]
  const stepInfo = trafikSteps.find(s => s.step === Number(step)) || trafikSteps.find(s => s.step === 4)
  const ownerFactor = owner === 'corporate' ? 1.20 : 1.00
  const fuelFactor = fuel === 'electric' ? 0.90 : 1.00
  const ceiling = Math.round(vehicle.base4 * (1 + province.offset) * stepInfo.factor * ownerFactor * fuelFactor)
  return { ceiling, vehicle, province, stepInfo, ownerFactor, fuelFactor }
}

if (typeof module !== 'undefined') {
  module.exports = {
    trafikCheckedOn,
    trafikPeriodLabel,
    trafikVehicles,
    trafikProvinces,
    trafikSteps,
    trafikLimits2026,
    calcTrafikCeiling
  }
}
