const byId = id => document.getElementById(id)
const tryFmt = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 })
const money = tl => tryFmt.format(Math.round(tl))

const STORAGE_KEY = 'bdu_trafik_quotes_v1'
const state = {
  vehicleId: 'otomobil',
  provinceId: 'istanbul',
  step: 4,
  owner: 'personal',
  fuel: 'ice'
}

function loadQuotes() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(raw) ? raw.filter(q => q && typeof q.company === 'string' && typeof q.price === 'number' && q.price > 0) : []
  } catch {
    return []
  }
}

let quotes = loadQuotes()
function saveQuotes() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes)) } catch {}
}

function renderFilters() {
  const vehicleEl = byId('vehicle')
  vehicleEl.replaceChildren()
  for (const v of trafikVehicles) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = v.id
    btn.textContent = v.label
    btn.setAttribute('aria-pressed', String(state.vehicleId === v.id))
    btn.onclick = () => { state.vehicleId = v.id; refresh() }
    vehicleEl.append(btn)
  }

  const provEl = byId('province')
  provEl.replaceChildren()
  for (const p of trafikProvinces) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = p.id
    btn.innerHTML = `${p.label} <small>${p.badge}</small>`
    btn.setAttribute('aria-pressed', String(state.provinceId === p.id))
    btn.onclick = () => { state.provinceId = p.id; refresh() }
    provEl.append(btn)
  }

  const stepEl = byId('steps')
  stepEl.replaceChildren()
  for (const s of [...trafikSteps].reverse()) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = String(s.step)
    btn.innerHTML = `<b>${s.step}. Basamak</b><span>${s.rateLabel}</span>`
    btn.title = s.desc
    btn.setAttribute('aria-pressed', String(state.step === s.step))
    btn.onclick = () => { state.step = s.step; refresh() }
    stepEl.append(btn)
  }
}

function renderSummary(result) {
  const { ceiling, vehicle, province, stepInfo } = result
  byId('ceilingPrice').textContent = money(ceiling)
  byId('ceilingMonthly').textContent = 'Aylık karşılığı ≈ ' + money(ceiling / 12) + '/ay'
  byId('ceilingMeta').textContent = [
    province.label,
    vehicle.label,
    stepInfo.step + '. Basamak (' + stepInfo.rateLabel + ')',
    state.owner === 'corporate' ? 'Kurumsal (+%20)' : 'Bireysel',
    state.fuel === 'electric' ? 'Elektrikli (-%10)' : 'İçten yanmalı / Hibrit'
  ].join(' · ')

  const nextStep = Math.min(8, state.step + 1)
  const prevStep = Math.max(0, state.step - 1)
  const nextCalc = calcTrafikCeiling({ ...state, step: nextStep })
  const prevCalc = calcTrafikCeiling({ ...state, step: prevStep })

  const stepHint = byId('stepImpact')
  const parts = []
  if (nextStep > state.step) {
    const diff = ceiling - nextCalc.ceiling
    parts.push(`Hasarsız 1 yıl sonra (${nextStep}. basamak): ${money(nextCalc.ceiling)} (−${money(diff)})`)
  } else {
    parts.push('En yüksek indirim basamağındasın (%50 indirim).')
  }
  if (prevStep < state.step) {
    const diff = prevCalc.ceiling - ceiling
    parts.push(`1 kusurlu hasarda (${prevStep}. basamak): ${money(prevCalc.ceiling)} (+${money(diff)})`)
  } else {
    parts.push('En yüksek risk basamağındasın (%200 artırım).')
  }
  stepHint.replaceChildren(...parts.map(text => {
    const li = document.createElement('li')
    li.textContent = text
    return li
  }))

  byId('limitMaterialVehicle').textContent = money(trafikLimits2026.materialPerVehicle)
  byId('limitMaterialAccident').textContent = money(trafikLimits2026.materialPerAccident)
  byId('limitBodilyPerson').textContent = money(trafikLimits2026.deathPerPerson)
  byId('limitBodilyAccident').textContent = money(vehicle.bodilyPerAccident)
}

function renderStepTable() {
  const tbody = byId('stepTableBody')
  tbody.replaceChildren()
  for (const s of [...trafikSteps].reverse()) {
    const row = tbody.insertRow()
    if (s.step === state.step) row.className = 'is-active'
    const calc = calcTrafikCeiling({ ...state, step: s.step })
    const cells = [
      s.step + '. Basamak',
      s.desc,
      s.rateLabel,
      money(calc.ceiling),
      money(calc.ceiling / 12) + '/ay'
    ]
    for (const text of cells) {
      const td = row.insertCell()
      td.textContent = text
    }
  }
}

function renderQuotes(ceiling) {
  const list = byId('offers')
  const heading = byId('heading')
  const sorted = [...quotes].sort((a, b) => a.price - b.price)
  heading.textContent = sorted.length
    ? `Aldığın teklifler · ${sorted.length} teklif`
    : 'Aldığın teklifleri tavan fiyatla kıyasla'

  list.replaceChildren()
  if (!sorted.length) {
    const empty = document.createElement('p')
    empty.className = 'empty-quotes'
    empty.textContent = 'Henüz teklif eklemedin. Acenteden veya sigorta şirketinden aldığın fiyatı yukarıdan ekle; yasal tavan fiyata göre ne kadar uygun olduğunu hemen hesaplayalım.'
    list.append(empty)
    return
  }

  const bestPrice = sorted[0].price
  for (const q of sorted) {
    const card = document.createElement('article')
    if (q.price === bestPrice && sorted.length > 1) card.classList.add('picked')

    const diff = ceiling - q.price
    const pct = Math.round((Math.abs(diff) / ceiling) * 100)
    const isOver = q.price > ceiling

    const h3 = document.createElement('h3')
    h3.textContent = q.company
    const badge = document.createElement('small')
    if (isOver) {
      badge.textContent = 'Tavanın üstünde!'
      badge.className = 'badge-warn'
    } else if (diff === 0) {
      badge.textContent = 'Tam tavan fiyat'
    } else {
      badge.textContent = `Tavanın %${pct} altında`
    }
    h3.append(badge)

    const campaign = document.createElement('p')
    campaign.className = 'campaign'
    campaign.textContent = q.note || 'Zorunlu Trafik Sigortası (12 ay · Standart SEDDK teminatları)'

    const price = document.createElement('strong')
    price.textContent = money(q.price)
    const unit = document.createElement('small')
    unit.textContent = '/yıl'
    price.append(unit)

    const specs = document.createElement('p')
    specs.className = 'tv-specs'
    specs.textContent = isOver
      ? `Yasal tavanı ${money(-diff)} aşıyor · Aylık ≈ ${money(q.price / 12)}`
      : `Tavana göre ${money(diff)} daha uygun · Aylık ≈ ${money(q.price / 12)}`

    const payment = document.createElement('p')
    payment.className = 'payment'
    const vsBest = q.price === bestPrice
      ? (sorted.length > 1 ? 'En uygun teklif · Teminatlar tüm şirketlerde yasal olarak aynıdır.' : 'Teminatlar tüm şirketlerde yasal olarak aynıdır.')
      : `En ucuz tekliften ${money(q.price - bestPrice)} daha pahalı.`
    payment.textContent = vsBest

    const removeBtn = document.createElement('button')
    removeBtn.type = 'button'
    removeBtn.className = 'quote-remove'
    removeBtn.textContent = 'Kaldır'
    removeBtn.onclick = () => {
      quotes = quotes.filter(item => item.id !== q.id)
      saveQuotes()
      renderQuotes(ceiling)
    }

    card.append(h3, campaign, price, specs, payment, removeBtn)
    list.append(card)
  }
}

function refresh() {
  for (const btn of byId('vehicle').children) btn.setAttribute('aria-pressed', String(btn.value === state.vehicleId))
  for (const btn of byId('province').children) btn.setAttribute('aria-pressed', String(btn.value === state.provinceId))
  for (const btn of byId('steps').children) btn.setAttribute('aria-pressed', String(Number(btn.value) === state.step))
  const result = calcTrafikCeiling(state)
  renderSummary(result)
  renderStepTable()
  renderQuotes(result.ceiling)
}

byId('owner').onchange = e => {
  state.owner = e.target.value
  refresh()
}
byId('fuel').onchange = e => {
  state.fuel = e.target.value
  refresh()
}

byId('clear').onclick = () => {
  state.vehicleId = 'otomobil'
  state.provinceId = 'istanbul'
  state.step = 4
  state.owner = 'personal'
  state.fuel = 'ice'
  byId('owner').querySelector('[value="personal"]').checked = true
  byId('fuel').querySelector('[value="ice"]').checked = true
  refresh()
}

byId('quoteForm').onsubmit = e => {
  e.preventDefault()
  const company = byId('quoteCompany').value.trim()
  const price = Math.round(byId('quotePrice').valueAsNumber)
  const note = byId('quoteNote').value.trim()
  if (!company || !price || price <= 0) return
  quotes.push({ id: String(Date.now()) + Math.random().toString(16).slice(2), company, price, note })
  saveQuotes()
  byId('quoteCompany').value = ''
  byId('quotePrice').value = ''
  byId('quoteNote').value = ''
  byId('quoteCompany').focus()
  refresh()
}

renderFilters()
refresh()
