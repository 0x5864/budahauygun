const kargoCheckedOn = '2027-01-01'

const kargoChannels = [
  { id: 'all', label: 'Tümü' },
  { id: 'branch', label: 'Bireysel Şube' },
  { id: 'marketplace', label: '2. El Platformlar' }
]

const kargoDistances = [
  { id: 'inCity', label: 'Şehir içi' },
  { id: 'interCity', label: 'Şehirler arası' }
]

const kargoPresets = [
  { desi: 1, label: 'Zarf / Küçük (1 desi)' },
  { desi: 3, label: 'Ayakkabı kutusu (3 desi)' },
  { desi: 5, label: 'Orta koli (5 desi)' },
  { desi: 10, label: 'Büyük koli (10 desi)' },
  { desi: 15, label: 'Çok büyük (15 desi)' }
]

function calcDesi(widthCm, lengthCm, heightCm, weightKg) {
  const w = Number(widthCm) || 0
  const l = Number(lengthCm) || 0
  const h = Number(heightCm) || 0
  const kg = Number(weightKg) || 0
  const volumetric = w > 0 && l > 0 && h > 0 ? (w * l * h) / 3000 : 0
  const raw = Math.max(volumetric, kg)
  return raw > 0 ? Math.max(1, Math.ceil(raw)) : 1
}

function interpolatePrice(points, desi) {
  const sorted = [...points].sort((a, b) => a[0] - b[0])
  if (desi <= sorted[0][0]) return sorted[0][1]
  for (let i = 1; i < sorted.length; i++) {
    const [d0, p0] = sorted[i - 1]
    const [d1, p1] = sorted[i]
    if (desi <= d1) {
      const ratio = (desi - d0) / (d1 - d0)
      return Math.round(p0 + ratio * (p1 - p0))
    }
  }
  const [dPrev, pPrev] = sorted[sorted.length - 2]
  const [dLast, pLast] = sorted[sorted.length - 1]
  const perExtra = (pLast - pPrev) / (dLast - dPrev)
  return Math.round(pLast + (desi - dLast) * perExtra)
}

const kargoCatalog = [
  {
    id: 'ptt',
    provider: 'PTT Kargo',
    logo: 'ptt.svg',
    channel: 'branch',
    name: 'Standart Bireysel Şube Gönderisi',
    taxNote: 'KDV dahil resmî tarife',
    inCity: [[1, 165], [2, 180], [3, 185], [4, 210], [5, 230], [7, 260], [10, 320], [15, 425]],
    interCity: [[1, 230], [2, 260], [3, 280], [4, 330], [5, 360], [7, 415], [10, 500], [15, 630]],
    note: 'Türkiye genelinde en yaygın şube ağı. Gerçek ağırlık ile desi değerinden yüksek olanı esas alınır.',
    url: 'https://www.ptt.gov.tr/'
  },
  {
    id: 'dhl-mng',
    provider: 'DHL eCommerce (MNG)',
    logo: 'dhl-mng.svg',
    channel: 'branch',
    name: 'Bireysel Standart Kargo (eski MNG)',
    taxNote: 'KDV ve PEHB dahil ortalama',
    inCity: [[1, 158], [5, 230], [10, 311], [20, 597]],
    interCity: [[1, 270], [5, 452], [10, 628], [20, 1065]],
    note: 'MNG Kargo operasyonları DHL eCommerce adıyla devam ediyor. Şehirler arası tutar uzak hat referansıdır.',
    url: 'https://www.mngkargo.com.tr/'
  },
  {
    id: 'aras',
    provider: 'Aras Kargo',
    logo: 'aras.svg',
    channel: 'branch',
    name: 'Bireysel Standart Şube Gönderisi',
    taxNote: 'KDV (%20) dahil tahmini',
    inCity: [[1, 196], [5, 271], [10, 385], [15, 498]],
    interCity: [[1, 312], [5, 498], [10, 695], [15, 890]],
    note: 'Şube liste fiyatları mesafe grubuna göre değişir; KDV dahil tahmini aralık gösterilir.',
    url: 'https://www.araskargo.com.tr/'
  },
  {
    id: 'yurtici',
    provider: 'Yurtiçi Kargo',
    logo: 'yurtici.svg',
    channel: 'branch',
    name: 'Bireysel Standart Şube Gönderisi',
    taxNote: 'KDV ve %2,35 PEHB dahil tahmini',
    inCity: [[1, 278], [5, 373], [10, 515], [15, 660]],
    interCity: [[1, 453], [5, 610], [10, 820], [15, 1040]],
    note: 'Hızlı teslimat ve geniş şube ağı. Şehirler arası fiyat uzak hat (1000 km+) referansıdır.',
    url: 'https://www.yurticikargo.com/'
  },
  {
    id: 'surat',
    provider: 'Sürat Kargo',
    logo: 'surat.svg',
    channel: 'branch',
    name: 'Bireysel Standart Şube Gönderisi',
    taxNote: 'KDV ve PEHB dahil tahmini',
    inCity: [[1, 251], [5, 385], [10, 540], [15, 710]],
    interCity: [[1, 559], [5, 958], [10, 1290], [15, 1620]],
    note: 'Mesafe 5 gruba ayrılır; şehirler arası tutar 1000 km+ uzun hat üst sınırıdır, yakın hatlarda daha düşüktür.',
    url: 'https://www.suratkargo.com.tr/'
  },
  {
    id: 'gardrops',
    provider: 'Gardrops',
    logo: 'gardrops.svg',
    channel: 'marketplace',
    name: 'Gardrops · PTT Anlaşmalı Gönderi',
    taxNote: '2. el satış platformu koduyla',
    fixedByDesi: () => 0,
    note: 'Gardrops üzerinden yapılan satışlarda PTT Kargo iş birliğiyle alıcı ve satıcıya ek kargo ücreti çıkmaz.',
    url: 'https://www.gardrops.com/'
  },
  {
    id: 'sahibinden',
    provider: 'Sahibinden Param Güvende',
    logo: 'sahibinden.svg',
    channel: 'marketplace',
    name: 'Param Güvende (PTT / Yurtiçi)',
    taxNote: 'Satıcı hak edişinden kesinti',
    fixedByDesi: desi => (desi <= 2 ? 0 : desi <= 7 ? 40 : desi <= 10 ? 60 : 130),
    note: '0–2 desi ücretsiz, 2–7 desi ₺40, 7–10 desi ₺60, 10–30 desi ₺130. Yalnızca Param Güvende ilanlarında geçerli.',
    url: 'https://www.sahibinden.com/'
  },
  {
    id: 'dolap',
    provider: 'Dolap',
    logo: 'dolap.svg',
    channel: 'marketplace',
    name: 'Dolap Anlaşmalı Kargo',
    taxNote: '2. el satış platformu koduyla',
    fixedByDesi: desi => (desi <= 1 ? 50.99 : desi <= 5 ? 135.99 : 199.99),
    note: 'Küçük (0–1,99 desi) ₺39,99–₺50,99; Orta (2–5,99 desi) ₺135,99; Büyük (6+ desi) ₺199,99’dan başlar.',
    url: 'https://dolap.com/'
  }
]

function computeKargoPrice(carrier, desi, distance) {
  if (typeof carrier.fixedByDesi === 'function') {
    return carrier.fixedByDesi(desi)
  }
  const table = distance === 'inCity' ? carrier.inCity : carrier.interCity
  return interpolatePrice(table, desi)
}

if (typeof module !== 'undefined') {
  module.exports = {
    kargoCheckedOn,
    kargoChannels,
    kargoDistances,
    kargoPresets,
    kargoCatalog,
    calcDesi,
    computeKargoPrice
  }
}
