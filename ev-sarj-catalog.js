const evCheckedOn = '2027-01-01'
const evAvgKwhPer100Km = 18

const evChargeTypes = [
  { id: 'all', label: 'Tümü' },
  { id: 'DC', label: 'DC Hızlı Şarj (CCS2)' },
  { id: 'AC', label: 'AC Yavaş Şarj (Type 2)' }
]

const evKwhPresets = [
  { kwh: 25, label: '25 kWh (~140 km)' },
  { kwh: 40, label: '40 kWh (~220 km)' },
  { kwh: 50, label: '50 kWh (%20→%80)' },
  { kwh: 70, label: '70 kWh (~390 km)' }
]

const evCatalog = [
  // --- Astor Şarj ---
  {
    id: 'astor-ac',
    provider: 'Astor Şarj',
    logo: 'astor.svg',
    type: 'AC',
    name: 'AC Yavaş Şarj (Type 2)',
    kwhPrice: 8.99,
    power: '22 kW’a kadar',
    teslaOnly: false,
    note: 'Lokasyona göre ₺8,99 – ₺9,49/kWh aralığında; en ekonomik AC tarifelerinden.',
    url: 'https://www.astorsarj.com.tr/'
  },
  {
    id: 'astor-dc-std',
    provider: 'Astor Şarj',
    logo: 'astor.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Standart)',
    kwhPrice: 10.90,
    power: '60–180 kW',
    teslaOnly: false,
    note: 'Seçili istasyonlarda ₺10,90/kWh; yüksek güçlü noktalarda ₺12,49/kWh’ye kadar çıkabilir.',
    url: 'https://www.astorsarj.com.tr/'
  },
  {
    id: 'astor-dc-high',
    provider: 'Astor Şarj',
    logo: 'astor.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Yüksek Güç / Otoyol)',
    kwhPrice: 12.49,
    power: '180–300 kW',
    teslaOnly: false,
    note: 'Yüksek güçlü otoyol ve ana arter DC istasyonları.',
    url: 'https://www.astorsarj.com.tr/'
  },

  // --- Ovolt (eski Sharz.net) ---
  {
    id: 'ovolt-ac',
    provider: 'Ovolt',
    logo: 'ovolt.svg',
    type: 'AC',
    name: 'AC Yavaş Şarj (eski Sharz.net)',
    kwhPrice: 9.49,
    power: '22 kW’a kadar',
    teslaOnly: false,
    note: 'Sharz.net ağı Ovolt çatısında birleşti. Lokasyona göre ₺9,49 – ₺9,99/kWh.',
    url: 'https://www.ovolt.com.tr/'
  },
  {
    id: 'ovolt-dc-std',
    provider: 'Ovolt',
    logo: 'ovolt.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Taban Tarife)',
    kwhPrice: 10.49,
    power: '60–180 kW',
    teslaOnly: false,
    note: 'Taban DC tarife ₺10,49/kWh; yüksek güçlü lokasyonlarda ₺11,99/kWh.',
    url: 'https://www.ovolt.com.tr/'
  },
  {
    id: 'ovolt-dc-high',
    provider: 'Ovolt',
    logo: 'ovolt.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Yüksek Güç)',
    kwhPrice: 11.99,
    power: '180+ kW',
    teslaOnly: false,
    note: 'Yüksek hızlı DC istasyonları için üst tarife bandı.',
    url: 'https://www.ovolt.com.tr/'
  },

  // --- Eşarj ---
  {
    id: 'esarj-ac',
    provider: 'Eşarj',
    logo: 'esarj.svg',
    type: 'AC',
    name: 'AC Yavaş Şarj (Type 2)',
    kwhPrice: 9.90,
    power: '22 kW’a kadar',
    teslaOnly: false,
    note: 'Enerjisa Eşarj şehir içi ve AVM AC noktaları.',
    url: 'https://esarj.com/'
  },
  {
    id: 'esarj-dc-adv',
    provider: 'Eşarj',
    logo: 'esarj.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Avantajlı Noktalar)',
    kwhPrice: 9.90,
    power: '60–120 kW',
    teslaOnly: false,
    note: 'Eşarj’ın seçili avantajlı DC istasyonlarında uygulanan başlangıç tarifesi.',
    url: 'https://esarj.com/'
  },
  {
    id: 'esarj-dc-high',
    provider: 'Eşarj',
    logo: 'esarj.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Yüksek Güç / Otoyol)',
    kwhPrice: 14.90,
    power: '180–360 kW',
    teslaOnly: false,
    note: 'Yüksek hızlı otoyol ve yoğun DC istasyonlarında uygulanan üst tarife.',
    url: 'https://esarj.com/'
  },

  // --- Beefull ---
  {
    id: 'beefull-ac',
    provider: 'Beefull',
    logo: 'beefull.svg',
    type: 'AC',
    name: 'AC Yavaş Şarj (Type 2)',
    kwhPrice: 9.90,
    power: '22 kW’a kadar',
    teslaOnly: false,
    note: 'AVM, site ve şehir içi Beefull AC şarj noktaları.',
    url: 'https://beefull.com/'
  },
  {
    id: 'beefull-dc',
    provider: 'Beefull',
    logo: 'beefull.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (CCS2)',
    kwhPrice: 13.99,
    power: '60–180 kW',
    teslaOnly: false,
    note: 'Dinlenme tesisleri ve ana güzergâhlardaki DC istasyonları.',
    url: 'https://beefull.com/'
  },

  // --- Trugo (Togg) ---
  {
    id: 'trugo-ac',
    provider: 'Trugo',
    logo: 'trugo.svg',
    type: 'AC',
    name: 'AC Yavaş Şarj (Type 2)',
    kwhPrice: 9.95,
    power: '22 kW’a kadar',
    teslaOnly: false,
    note: 'Tüm marka elektrikli araçlara açık sabit AC tarife.',
    url: 'https://trugo.com.tr/'
  },
  {
    id: 'trugo-dc-city',
    provider: 'Trugo',
    logo: 'trugo.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Şehir İçi / Seçili)',
    kwhPrice: 12.00,
    power: '180 kW',
    teslaOnly: false,
    note: 'Seçili şehir içi Trugo DC istasyonlarında uygulanan başlangıç tarifesi.',
    url: 'https://trugo.com.tr/'
  },
  {
    id: 'trugo-dc-highway',
    provider: 'Trugo',
    logo: 'trugo.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Standart / Otoyol)',
    kwhPrice: 14.98,
    power: '180–300 kW',
    teslaOnly: false,
    note: '81 ilde yüksek hızlı Trugo DC ağı. Togg araçlarda Autocharge destekli.',
    url: 'https://trugo.com.tr/'
  },

  // --- WAT Mobilite ---
  {
    id: 'wat-ac',
    provider: 'WAT Mobilite',
    logo: 'wat.svg',
    type: 'AC',
    name: 'AC Yavaş Şarj (Type 2)',
    kwhPrice: 9.99,
    power: '22 kW’a kadar',
    teslaOnly: false,
    note: 'Lokasyona göre ₺9,99 – ₺10,99/kWh aralığında (Koç Holding iştiraki).',
    url: 'https://www.watmobilite.com/'
  },
  {
    id: 'wat-dc-std',
    provider: 'WAT Mobilite',
    logo: 'wat.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Standart)',
    kwhPrice: 11.99,
    power: '60–120 kW',
    teslaOnly: false,
    note: 'Seçili noktalarda ₺11,99/kWh; yüksek güçlü istasyonlarda ₺14,49/kWh.',
    url: 'https://www.watmobilite.com/'
  },
  {
    id: 'wat-dc-high',
    provider: 'WAT Mobilite',
    logo: 'wat.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (Yüksek Güç)',
    kwhPrice: 14.49,
    power: '180–360 kW',
    teslaOnly: false,
    note: 'Otoyol ve yüksek güçlü hızlı şarj noktaları.',
    url: 'https://www.watmobilite.com/'
  },

  // --- Tesla Supercharger ---
  {
    id: 'tesla-dc-owner',
    provider: 'Tesla Supercharger',
    logo: 'tesla.svg',
    type: 'DC',
    name: 'Supercharger (Tesla Sahipleri)',
    kwhPrice: 10.40,
    power: '250 kW’a kadar',
    teslaOnly: true,
    note: 'Yalnızca Tesla araç sahipleri için geçerli Supercharger tarifesi.',
    url: 'https://www.tesla.com/tr_tr/supercharger'
  },
  {
    id: 'tesla-dc-other',
    provider: 'Tesla Supercharger',
    logo: 'tesla.svg',
    type: 'DC',
    name: 'Supercharger (Diğer EV Markaları)',
    kwhPrice: 13.00,
    power: '250 kW’a kadar',
    teslaOnly: false,
    nonTeslaOnly: true,
    note: 'Tüm markalara açık Supercharger noktalarında Tesla uygulaması üzerinden CCS2 şarj.',
    url: 'https://www.tesla.com/tr_tr/supercharger'
  },

  // --- Voltrun ---
  {
    id: 'voltrun-ac',
    provider: 'Voltrun',
    logo: 'voltrun.svg',
    type: 'AC',
    name: 'AC Yavaş Şarj (Type 2)',
    kwhPrice: 10.90,
    power: '22 kW’a kadar',
    teslaOnly: false,
    note: 'Şehir içi AVM, otopark ve iş merkezi AC istasyonları.',
    url: 'https://www.voltrun.com/'
  },
  {
    id: 'voltrun-dc',
    provider: 'Voltrun',
    logo: 'voltrun.svg',
    type: 'DC',
    name: 'DC Hızlı Şarj (CCS2)',
    kwhPrice: 13.90,
    power: '60–180 kW',
    teslaOnly: false,
    note: 'Voltrun hızlı şarj noktaları. Şarj sonrası bekleme/işgaliye süresi kontrol edilmelidir.',
    url: 'https://www.voltrun.com/'
  },

  // --- ZES ---
  {
    id: 'zes-ac',
    provider: 'ZES',
    logo: 'zes.svg',
    type: 'AC',
    name: 'AC Yavaş Şarj (Type 2)',
    kwhPrice: 10.99,
    power: '22 kW’a kadar',
    teslaOnly: false,
    note: 'Zorlu Energy Solutions yaygın şehir içi AC ağı.',
    url: 'https://zes.net/'
  },
  {
    id: 'zes-dc-1',
    provider: 'ZES',
    logo: 'zes.svg',
    type: 'DC',
    name: 'DC-1 Hızlı Şarj (Orta Güç)',
    kwhPrice: 12.99,
    power: '60–120 kW',
    teslaOnly: false,
    note: 'Standart ZES DC-1 hızlı şarj soketleri.',
    url: 'https://zes.net/'
  },
  {
    id: 'zes-dc-2',
    provider: 'ZES',
    logo: 'zes.svg',
    type: 'DC',
    name: 'DC-2 / HPC (Yüksek Güç)',
    kwhPrice: 16.49,
    power: '180–360 kW',
    teslaOnly: false,
    note: 'En yüksek hızlı ZES HPC soketleri. Misafir kullanımda başlangıç provizyonu alınabilir.',
    url: 'https://zes.net/'
  }
]

function computeEvSession(plan, kwh) {
  const sessionTry = Number((plan.kwhPrice * kwh).toFixed(2))
  const per100KmTry = Number((plan.kwhPrice * evAvgKwhPer100Km).toFixed(2))
  return { sessionTry, per100KmTry }
}

if (typeof module !== 'undefined') {
  module.exports = {
    evCheckedOn,
    evAvgKwhPer100Km,
    evChargeTypes,
    evKwhPresets,
    evCatalog,
    computeEvSession
  }
}
