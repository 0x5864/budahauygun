const rontgenBenchmarks = {
  mobile: { label: 'Mobil telefon', bestMonthly: 298, href: 'mobil.html', cta: 'Mobil tarifeleri incele →' },
  internet: { label: 'Ev interneti', bestMonthly: 729, href: 'ev-interneti.html', cta: 'Ev interneti paketlerini incele →' },
  tv: { label: 'Televizyon paketi', bestMonthly: 117, href: 'televizyon.html', cta: 'TV paketlerini incele →' }
}

const rontgenDigitalItems = [
  { id: 'netflix', label: 'Netflix Standart', monthly: 389.99, cashbackEligible: true },
  { id: 'spotify', label: 'Spotify Bireysel', monthly: 115.00, cashbackEligible: true, familyMonthlyPerPerson: 33.17 },
  { id: 'youtube', label: 'YouTube Premium', monthly: 119.99, cashbackEligible: true, familyMonthlyPerPerson: 40.00 },
  { id: 'disney', label: 'Disney+ Reklamsız', monthly: 449.90, cashbackEligible: true },
  { id: 'amazon', label: 'Amazon Prime', monthly: 99.90, cashbackEligible: true },
  { id: 'max', label: 'Max Standart', monthly: 259.90, cashbackEligible: true },
  { id: 'icloud', label: 'iCloud+ 200 GB', monthly: 169.99, cashbackEligible: false },
  { id: 'chatgpt', label: 'ChatGPT Plus', monthly: 999.99, cashbackEligible: false },
  { id: 'gemini', label: 'Google AI Pro', monthly: 869.99, cashbackEligible: false }
]

const ON_CASHBACK_RATE = 0.50
const ON_CASHBACK_CAP = 250

function analyzeFixedExpenses({ mobile = 0, internet = 0, tv = 0, digitalIds = [] }) {
  const m = Math.max(0, Number(mobile) || 0)
  const net = Math.max(0, Number(internet) || 0)
  const t = Math.max(0, Number(tv) || 0)
  const selectedDigital = rontgenDigitalItems.filter(d => digitalIds.includes(d.id))
  const digitalMonthly = Number(selectedDigital.reduce((s, d) => s + d.monthly, 0).toFixed(2))

  const totalMonthly = Number((m + net + t + digitalMonthly).toFixed(2))
  const totalYearly = Number((totalMonthly * 12).toFixed(2))

  const actions = []

  if (m > rontgenBenchmarks.mobile.bestMonthly) {
    const saveMo = Number((m - rontgenBenchmarks.mobile.bestMonthly).toFixed(2))
    actions.push({
      id: 'mobile',
      title: 'Mobil hattında daha uygun tarife var',
      monthlySave: saveMo,
      yearlySave: Number((saveMo * 12).toFixed(2)),
      detail: `Mevcut ₺${Math.round(m)}/ay ödemen yerine 10 GB+ tarifelerde ₺${rontgenBenchmarks.mobile.bestMonthly}/ay seviyesinden başlayan seçenekler bulunuyor.`,
      href: rontgenBenchmarks.mobile.href,
      cta: rontgenBenchmarks.mobile.cta
    })
  }

  if (net > rontgenBenchmarks.internet.bestMonthly) {
    const saveMo = Number((net - rontgenBenchmarks.internet.bestMonthly).toFixed(2))
    actions.push({
      id: 'internet',
      title: 'Ev internetinde ilk yıl ortalamasını düşürebilirsin',
      monthlySave: saveMo,
      yearlySave: Number((saveMo * 12).toFixed(2)),
      detail: `Mevcut ₺${Math.round(net)}/ay ödemen yerine 100 Mbps fiber paketlerde ilk yıl ortalaması ₺${rontgenBenchmarks.internet.bestMonthly}/ay seviyesinden başlıyor.`,
      href: rontgenBenchmarks.internet.href,
      cta: rontgenBenchmarks.internet.cta
    })
  }

  if (t > rontgenBenchmarks.tv.bestMonthly) {
    const saveMo = Number((t - rontgenBenchmarks.tv.bestMonthly).toFixed(2))
    actions.push({
      id: 'tv',
      title: 'Televizyon paketinde kutusuz yıllık seçenekler daha ekonomik',
      monthlySave: saveMo,
      yearlySave: Number((saveMo * 12).toFixed(2)),
      detail: `Mevcut ₺${Math.round(t)}/ay TV giderin yerine kutusuz yıllık paketler ₺${rontgenBenchmarks.tv.bestMonthly}/ay ortalamadan başlıyor.`,
      href: rontgenBenchmarks.tv.href,
      cta: rontgenBenchmarks.tv.cta
    })
  }

  const eligibleSum = selectedDigital.filter(d => d.cashbackEligible).reduce((s, d) => s + d.monthly, 0)
  const cashbackMo = Math.min(ON_CASHBACK_CAP, Number((eligibleSum * ON_CASHBACK_RATE).toFixed(2)))
  if (cashbackMo > 0) {
    actions.push({
      id: 'cashback',
      title: 'Dijital aboneliklerden cashback iadesi alabilirsin',
      monthlySave: cashbackMo,
      yearlySave: Number((cashbackMo * 12).toFixed(2)),
      detail: `ON Dijital (%50 · aylık max ₺250) veya Papara (%50 · aylık max ₺150) ile seçili platformlardan her ay nakit iade alabilirsin.`,
      href: 'dijital-abonelikler.html',
      cta: 'Cashback eşleştiriciyi aç →'
    })
  }

  const familyCandidates = selectedDigital.filter(d => d.familyMonthlyPerPerson)
  if (familyCandidates.length) {
    const famSaveMo = Number(familyCandidates.reduce((s, d) => s + (d.monthly - d.familyMonthlyPerPerson), 0).toFixed(2))
    actions.push({
      id: 'family',
      title: 'Aile / ortak planlarla kişi başı maliyeti %65’e kadar düşür',
      monthlySave: famSaveMo,
      yearlySave: Number((famSaveMo * 12).toFixed(2)),
      detail: `${familyCandidates.map(d => d.label).join(' ve ')} için aynı hanede aile planına geçerek kişi başı çok daha az ödeyebilirsin.`,
      href: 'dijital-abonelikler.html',
      cta: 'Aile planlarını gör →'
    })
  }

  actions.sort((a, b) => b.yearlySave - a.yearlySave)
  const totalMonthlySave = Number(actions.reduce((s, a) => s + a.monthlySave, 0).toFixed(2))
  const totalYearlySave = Number((totalMonthlySave * 12).toFixed(2))
  const savePct = totalMonthly > 0 ? Math.min(95, Math.round((totalMonthlySave / totalMonthly) * 100)) : 0

  return {
    breakdown: { mobile: m, internet: net, tv: t, digital: digitalMonthly },
    totalMonthly,
    totalYearly,
    totalMonthlySave,
    totalYearlySave,
    savePct,
    actions
  }
}

if (typeof module !== 'undefined') {
  module.exports = { rontgenBenchmarks, rontgenDigitalItems, analyzeFixedExpenses }
}

if (typeof document !== 'undefined') {
  const byId = id => document.getElementById(id)
  const money = tl => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(Math.round(tl))

  const selectedDigital = new Set(['netflix', 'spotify', 'youtube'])

  function renderDigitalChips() {
    const el = byId('digitalChips')
    el.replaceChildren()
    for (const item of rontgenDigitalItems) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.value = item.id
      btn.textContent = `${item.label} (${money(item.monthly)})`
      btn.setAttribute('aria-pressed', String(selectedDigital.has(item.id)))
      btn.onclick = () => {
        if (selectedDigital.has(item.id)) selectedDigital.delete(item.id)
        else selectedDigital.add(item.id)
        refresh()
      }
      el.append(btn)
    }
  }

  function refresh() {
    for (const b of byId('digitalChips').children) {
      b.setAttribute('aria-pressed', String(selectedDigital.has(b.value)))
    }
    const res = analyzeFixedExpenses({
      mobile: byId('inMobile').valueAsNumber || 0,
      internet: byId('inInternet').valueAsNumber || 0,
      tv: byId('inTv').valueAsNumber || 0,
      digitalIds: [...selectedDigital]
    })

    byId('curMonthly').textContent = money(res.totalMonthly)
    byId('curYearly').textContent = `Yıllık toplam ${money(res.totalYearly)}`
    byId('curBreakdown').textContent = [
      res.breakdown.mobile > 0 && `Mobil ${money(res.breakdown.mobile)}`,
      res.breakdown.internet > 0 && `İnternet ${money(res.breakdown.internet)}`,
      res.breakdown.tv > 0 && `TV ${money(res.breakdown.tv)}`,
      res.breakdown.digital > 0 && `Dijital ${money(res.breakdown.digital)}`
    ].filter(Boolean).join(' · ') || 'Henüz gider girilmedi'

    byId('saveYearly').textContent = money(res.totalYearlySave)
    byId('saveMonthly').textContent = res.totalMonthlySave > 0
      ? `Aylık ≈ ${money(res.totalMonthlySave)} (%${res.savePct} tasarruf potansiyeli)`
      : 'Giderlerin mevcut en uygun referansların altında görünüyor.'

    const shareText = `BuDahaUygun Sabit Gider Röntgeni’nde mevcut aboneliklerimle yılda ${money(res.totalYearlySave)} tasarruf potansiyeli çıktı. Sen de 30 saniyede kontrol et: https://0x5864.github.io/budahauygun/gider-rontgeni.html`
    byId('waShare').href = 'https://wa.me/?text=' + encodeURIComponent(shareText)
    byId('copyShare').onclick = async () => {
      try {
        await navigator.clipboard.writeText(shareText)
        byId('copyShare').textContent = 'Kopyalandı ✓'
        setTimeout(() => { byId('copyShare').textContent = 'Özeti kopyala' }, 1800)
      } catch {}
    }

    const list = byId('offers')
    list.replaceChildren()
    byId('heading').textContent = res.actions.length
      ? `Önerilen tasarruf adımları · ${res.actions.length} fırsat`
      : 'Önerilen tasarruf adımları'

    if (!res.actions.length) {
      const p = document.createElement('p')
      p.className = 'empty-quotes'
      p.textContent = 'Harika! Girdiğin tutarlar mevcut piyasa referanslarına göre oldukça dengeli görünüyor.'
      list.append(p)
      return
    }

    for (const act of res.actions) {
      const card = document.createElement('article')
      const h3 = document.createElement('h3')
      h3.textContent = act.title
      const badge = document.createElement('small')
      badge.textContent = `−${money(act.monthlySave)}/ay`
      badge.className = 'badge-cashback'
      h3.append(badge)

      const price = document.createElement('strong')
      price.textContent = money(act.yearlySave)
      const unit = document.createElement('small')
      unit.textContent = '/yıl'
      price.append(unit)

      const detail = document.createElement('p')
      detail.className = 'payment'
      detail.textContent = act.detail

      const link = document.createElement('a')
      link.href = act.href
      link.textContent = act.cta

      card.append(h3, price, detail, link)
      list.append(card)
    }
  }

  for (const id of ['inMobile', 'inInternet', 'inTv']) {
    byId(id).oninput = refresh
  }
  for (const btn of document.querySelectorAll('[data-fill]')) {
    btn.onclick = () => {
      const [targetId, val] = btn.dataset.fill.split(':')
      byId(targetId).value = val
      refresh()
    }
  }
  byId('clear').onclick = () => {
    byId('inMobile').value = '650'
    byId('inInternet').value = '1050'
    byId('inTv').value = '350'
    selectedDigital.clear()
    selectedDigital.add('netflix')
    selectedDigital.add('spotify')
    selectedDigital.add('youtube')
    refresh()
  }

  renderDigitalChips()
  refresh()
}
