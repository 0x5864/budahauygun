const esimCheckedOn = '2027-01-01'
const esimUsdTry = 51.70 // TCMB 31.12.2026 / 01.01.2027 referans kuru

const esimRegions = [
  { id: 'europe', label: 'Avrupa (AB + İngiltere)' },
  { id: 'usa', label: 'ABD' },
  { id: 'uk', label: 'Birleşik Krallık' }
]

const esimDurations = [3, 5, 7, 15, 30]
const esimDataTiers = [1, 3, 5, 10, 20]

// pricingModel:
// - 'fixed-usd': fixed USD price for the package (validDays >= tripDays, gb >= minGb)
// - 'payg-usd': per-GB USD pay-as-you-go (e.g. Roamless FLEX $1.95/GB, balance never expires)
// - 'daily-try': Turkish operator daily roaming fee in TRY (tripDays * dailyTry)
const esimCatalog = [
  // --- MobiMatter (Sparks) ---
  {
    id: 'mm-eu-us-5gb',
    provider: 'MobiMatter',
    logo: 'mobimatter.svg',
    kind: 'esim',
    regions: ['europe', 'usa', 'uk'],
    name: 'Sparks Avrupa & ABD · 5 GB',
    gb: 5,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 7.49,
    calls: 'Sadece veri',
    note: '30 gün geçerli, hotspot paylaşımı destekli. Avrupa, İngiltere ve ABD’de geçerli.',
    url: 'https://mobimatter.com/'
  },
  {
    id: 'mm-eu-us-10gb',
    provider: 'MobiMatter',
    logo: 'mobimatter.svg',
    kind: 'esim',
    regions: ['europe', 'usa', 'uk'],
    name: 'Sparks Avrupa & ABD · 10 GB',
    gb: 10,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 12.49,
    calls: 'Sadece veri',
    note: '30 gün geçerli, hotspot destekli. Yüksek veri ihtiyacı için en ekonomik seçeneklerden.',
    url: 'https://mobimatter.com/'
  },
  {
    id: 'mm-eu-us-20gb',
    provider: 'MobiMatter',
    logo: 'mobimatter.svg',
    kind: 'esim',
    regions: ['europe', 'usa', 'uk'],
    name: 'Sparks Avrupa & ABD · 20 GB',
    gb: 20,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 19.99,
    calls: 'Sadece veri',
    note: '30 gün geçerli, hotspot destekli. Uzun seyahatler ve uzaktan çalışma için ideal.',
    url: 'https://mobimatter.com/'
  },

  // --- Roamless (Pay-As-You-Go FLEX) ---
  {
    id: 'roamless-flex',
    provider: 'Roamless',
    logo: 'roamless.svg',
    kind: 'esim',
    regions: ['europe', 'usa', 'uk'],
    name: 'Roamless FLEX (Kullandığın Kadar Öde)',
    gb: 999,
    validDays: 365,
    pricingModel: 'payg-usd',
    usdPerGb: 1.95,
    calls: 'Veri + uygulama içi arama',
    note: 'GB başına $1,95. Kalan bakiye hiç silinmez, sonraki seyahatlerde ve tek eSIM ile 180+ ülkede geçerlidir.',
    url: 'https://roamless.com/'
  },

  // --- Saily ---
  {
    id: 'saily-eu-1gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['europe'],
    name: 'Saily Avrupa · 1 GB',
    gb: 1,
    validDays: 7,
    pricingModel: 'fixed-usd',
    usd: 4.99,
    calls: 'Sadece veri',
    note: '40+ Avrupa ülkesinde 7 gün geçerli, dahili reklam/izleyici engelleyici.',
    url: 'https://saily.com/esim-europe/'
  },
  {
    id: 'saily-eu-3gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['europe'],
    name: 'Saily Avrupa · 3 GB',
    gb: 3,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 12.49,
    calls: 'Sadece veri',
    note: '40+ Avrupa ülkesinde 30 gün geçerli, tek kurulum.',
    url: 'https://saily.com/esim-europe/'
  },
  {
    id: 'saily-eu-5gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['europe'],
    name: 'Saily Avrupa · 5 GB',
    gb: 5,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 19.49,
    calls: 'Sadece veri',
    note: '40+ Avrupa ülkesinde 30 gün geçerli, hotspot destekli.',
    url: 'https://saily.com/esim-europe/'
  },
  {
    id: 'saily-eu-10gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['europe'],
    name: 'Saily Avrupa · 10 GB',
    gb: 10,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 35.99,
    calls: 'Sadece veri',
    note: '40+ Avrupa ülkesinde 30 gün geçerli, hotspot destekli.',
    url: 'https://saily.com/esim-europe/'
  },
  {
    id: 'saily-us-1gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['usa'],
    name: 'Saily ABD · 1 GB',
    gb: 1,
    validDays: 7,
    pricingModel: 'fixed-usd',
    usd: 3.99,
    calls: 'Sadece veri',
    note: 'ABD genelinde 7 gün geçerli, hızlı kurulum.',
    url: 'https://saily.com/esim-united-states/'
  },
  {
    id: 'saily-us-3gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['usa'],
    name: 'Saily ABD · 3 GB',
    gb: 3,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 8.99,
    calls: 'Sadece veri',
    note: 'ABD genelinde 30 gün geçerli, hotspot destekli.',
    url: 'https://saily.com/esim-united-states/'
  },
  {
    id: 'saily-us-5gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['usa'],
    name: 'Saily ABD · 5 GB',
    gb: 5,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 13.99,
    calls: 'Sadece veri',
    note: 'ABD genelinde 30 gün geçerli, hotspot destekli.',
    url: 'https://saily.com/esim-united-states/'
  },
  {
    id: 'saily-us-10gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['usa'],
    name: 'Saily ABD · 10 GB',
    gb: 10,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 22.99,
    calls: 'Sadece veri',
    note: 'ABD genelinde 30 gün geçerli, hotspot destekli.',
    url: 'https://saily.com/esim-united-states/'
  },
  {
    id: 'saily-us-20gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['usa'],
    name: 'Saily ABD · 20 GB',
    gb: 20,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 36.99,
    calls: 'Sadece veri',
    note: 'ABD genelinde 30 gün geçerli, yoğun kullanım için.',
    url: 'https://saily.com/esim-united-states/'
  },
  {
    id: 'saily-uk-1gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['uk'],
    name: 'Saily Birleşik Krallık · 1 GB',
    gb: 1,
    validDays: 7,
    pricingModel: 'fixed-usd',
    usd: 4.49,
    calls: 'Sadece veri',
    note: 'Birleşik Krallık’ta 7 gün geçerli.',
    url: 'https://saily.com/esim-united-kingdom/'
  },
  {
    id: 'saily-uk-3gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['uk'],
    name: 'Saily Birleşik Krallık · 3 GB',
    gb: 3,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 8.99,
    calls: 'Sadece veri',
    note: 'Birleşik Krallık’ta 30 gün geçerli.',
    url: 'https://saily.com/esim-united-kingdom/'
  },
  {
    id: 'saily-uk-5gb',
    provider: 'Saily',
    logo: 'saily.svg',
    kind: 'esim',
    regions: ['uk'],
    name: 'Saily Birleşik Krallık · 5 GB',
    gb: 5,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 12.99,
    calls: 'Sadece veri',
    note: 'Birleşik Krallık’ta 30 gün geçerli.',
    url: 'https://saily.com/esim-united-kingdom/'
  },

  // --- Airalo ---
  {
    id: 'airalo-eu-1gb',
    provider: 'Airalo',
    logo: 'airalo.svg',
    kind: 'esim',
    regions: ['europe', 'uk'],
    name: 'Eurolink Avrupa · 1 GB',
    gb: 1,
    validDays: 7,
    pricingModel: 'fixed-usd',
    usd: 5.0,
    calls: 'Sadece veri',
    note: 'Avrupa ve İngiltere’de 7 gün geçerli bölgesel eSIM.',
    url: 'https://www.airalo.com/europe-esim'
  },
  {
    id: 'airalo-eu-3gb',
    provider: 'Airalo',
    logo: 'airalo.svg',
    kind: 'esim',
    regions: ['europe', 'uk'],
    name: 'Eurolink Avrupa · 3 GB',
    gb: 3,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 13.0,
    calls: 'Sadece veri',
    note: 'Avrupa ve İngiltere’de 30 gün geçerli bölgesel eSIM.',
    url: 'https://www.airalo.com/europe-esim'
  },
  {
    id: 'airalo-eu-5gb',
    provider: 'Airalo',
    logo: 'airalo.svg',
    kind: 'esim',
    regions: ['europe', 'uk'],
    name: 'Eurolink Avrupa · 5 GB',
    gb: 5,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 20.0,
    calls: 'Sadece veri',
    note: 'Avrupa ve İngiltere’de 30 gün geçerli, uygulama içi bakiye yükleme.',
    url: 'https://www.airalo.com/europe-esim'
  },
  {
    id: 'airalo-eu-10gb',
    provider: 'Airalo',
    logo: 'airalo.svg',
    kind: 'esim',
    regions: ['europe', 'uk'],
    name: 'Eurolink Avrupa · 10 GB',
    gb: 10,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 20.0,
    calls: 'Sadece veri',
    note: 'Avrupa ve İngiltere’de 30 gün geçerli 10 GB bölgesel paket.',
    url: 'https://www.airalo.com/europe-esim'
  },
  {
    id: 'airalo-eu-20gb',
    provider: 'Airalo',
    logo: 'airalo.svg',
    kind: 'esim',
    regions: ['europe', 'uk'],
    name: 'Eurolink Avrupa · 20 GB',
    gb: 20,
    validDays: 30,
    pricingModel: 'fixed-usd',
    usd: 37.0,
    calls: 'Sadece veri',
    note: 'Avrupa ve İngiltere’de 30 gün geçerli 20 GB bölgesel paket.',
    url: 'https://www.airalo.com/europe-esim'
  },

  // --- Holafly (Sınırsız) ---
  {
    id: 'holafly-eu-5d',
    provider: 'Holafly',
    logo: 'holafly.svg',
    kind: 'esim',
    regions: ['europe', 'uk'],
    name: 'Holafly Avrupa Sınırsız · 5 Gün',
    gb: 999,
    unlimited: true,
    validDays: 5,
    pricingModel: 'fixed-usd',
    usd: 20.5,
    calls: 'Sadece veri',
    note: '5 gün boyunca sınırsız veri + günlük 1 GB hotspot paylaşımı.',
    url: 'https://esim.holafly.com/esim-europe/'
  },
  {
    id: 'holafly-eu-7d',
    provider: 'Holafly',
    logo: 'holafly.svg',
    kind: 'esim',
    regions: ['europe', 'uk'],
    name: 'Holafly Avrupa Sınırsız · 7 Gün',
    gb: 999,
    unlimited: true,
    validDays: 7,
    pricingModel: 'fixed-usd',
    usd: 27.5,
    calls: 'Sadece veri',
    note: '7 gün boyunca sınırsız veri + toplam 7 GB hotspot paylaşımı.',
    url: 'https://esim.holafly.com/esim-europe/'
  },
  {
    id: 'holafly-eu-15d',
    provider: 'Holafly',
    logo: 'holafly.svg',
    kind: 'esim',
    regions: ['europe', 'uk'],
    name: 'Holafly Avrupa Sınırsız · 15 Gün',
    gb: 999,
    unlimited: true,
    validDays: 15,
    pricingModel: 'fixed-usd',
    usd: 51.5,
    calls: 'Sadece veri',
    note: '15 gün boyunca sınırsız veri + toplam 15 GB hotspot paylaşımı.',
    url: 'https://esim.holafly.com/esim-europe/'
  },
  {
    id: 'holafly-us-5d',
    provider: 'Holafly',
    logo: 'holafly.svg',
    kind: 'esim',
    regions: ['usa'],
    name: 'Holafly ABD Sınırsız · 5 Gün',
    gb: 999,
    unlimited: true,
    validDays: 5,
    pricingModel: 'fixed-usd',
    usd: 20.5,
    calls: 'Sadece veri',
    note: 'ABD’de 5 gün sınırsız veri (AT&T / T-Mobile şebekesi) + hotspot.',
    url: 'https://esim.holafly.com/esim-usa/'
  },
  {
    id: 'holafly-us-7d',
    provider: 'Holafly',
    logo: 'holafly.svg',
    kind: 'esim',
    regions: ['usa'],
    name: 'Holafly ABD Sınırsız · 7 Gün',
    gb: 999,
    unlimited: true,
    validDays: 7,
    pricingModel: 'fixed-usd',
    usd: 27.5,
    calls: 'Sadece veri',
    note: 'ABD’de 7 gün sınırsız veri + toplam 7 GB hotspot paylaşımı.',
    url: 'https://esim.holafly.com/esim-usa/'
  },
  {
    id: 'holafly-us-15d',
    provider: 'Holafly',
    logo: 'holafly.svg',
    kind: 'esim',
    regions: ['usa'],
    name: 'Holafly ABD Sınırsız · 15 Gün',
    gb: 999,
    unlimited: true,
    validDays: 15,
    pricingModel: 'fixed-usd',
    usd: 50.5,
    calls: 'Sadece veri',
    note: 'ABD’de 15 gün sınırsız veri + toplam 15 GB hotspot paylaşımı.',
    url: 'https://esim.holafly.com/esim-usa/'
  },

  // --- Türk Operatörleri (Günlük Roaming) ---
  {
    id: 'tt-roaming-daily',
    provider: 'Türk Telekom',
    logo: 'turk-telekom.png',
    kind: 'roaming',
    regions: ['europe', 'usa', 'uk'],
    name: 'Tarifen Yurt Dışında (Günlük)',
    gb: 999,
    validDays: 30,
    pricingModel: 'daily-try',
    dailyTry: 449,
    calls: 'Kendi numaran (Arama + SMS + Veri)',
    note: '1. Bölge günlük 449 TL (2. Bölge 479 TL). Yalnızca kullanım yapılan gün ücretlendirilir; yurt içi tarifen geçerli olur.',
    url: 'https://bireysel.turktelekom.com.tr/mobil/yurt-disi/tarifen-yurt-disinda'
  },
  {
    id: 'turkcell-roaming-daily',
    provider: 'Turkcell',
    logo: 'turkcell.png',
    kind: 'roaming',
    regions: ['europe', 'usa', 'uk'],
    name: 'Tarifen Yurt Dışında Geçerli (Günlük)',
    gb: 999,
    validDays: 30,
    pricingModel: 'daily-try',
    dailyTry: 500,
    calls: 'Kendi numaran (Arama + SMS + Veri)',
    note: 'Standart günlük 500 TL (bazı Platinum tarifelerde ücretsiz gün hakkı bulunabilir). Kullanılmayan günlerde ücret alınmaz.',
    url: 'https://www.turkcell.com.tr/paket-ve-tarifeler/yurt-disi'
  },
  {
    id: 'vodafone-roaming-daily',
    provider: 'Vodafone',
    logo: 'vodafone.png',
    kind: 'roaming',
    regions: ['europe', 'usa', 'uk'],
    name: 'Her Şey Dahil Pasaport (Günlük)',
    gb: 999,
    validDays: 30,
    pricingModel: 'daily-try',
    dailyTry: 599,
    calls: 'Kendi numaran (Arama + SMS + Veri)',
    note: 'Günlük 599 TL (bazı Red tarifelerde Avrupa’da ücretsiz gün hakkı bulunabilir). Kullanım yapılan günlerde ücretlendirilir.',
    url: 'https://www.vodafone.com.tr/yurt-disi'
  }
]

function computeEsimTripCost(plan, tripDays, targetGb) {
  if (plan.pricingModel === 'daily-try') {
    const totalTry = Math.round(plan.dailyTry * tripDays)
    return { totalTry, usdTotal: null, detail: `${tripDays} gün × ₺${plan.dailyTry}/gün` }
  }
  if (plan.pricingModel === 'payg-usd') {
    const usdTotal = Number((plan.usdPerGb * targetGb).toFixed(2))
    const totalTry = Math.round(usdTotal * esimUsdTry)
    return { totalTry, usdTotal, detail: `${targetGb} GB × $${plan.usdPerGb.toFixed(2)}/GB` }
  }
  const totalTry = Math.round(plan.usd * esimUsdTry)
  return { totalTry, usdTotal: plan.usd, detail: `$${plan.usd.toFixed(2)} (Kur: ₺${esimUsdTry.toFixed(2)})` }
}

if (typeof module !== 'undefined') {
  module.exports = {
    esimCheckedOn,
    esimUsdTry,
    esimRegions,
    esimDurations,
    esimDataTiers,
    esimCatalog,
    computeEsimTripCost
  }
}
