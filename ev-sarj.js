const byId = id => document.getElementById(id)
const tryFmt = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const money = tl => tryFmt.format(tl).replace(/,00$/, '')
const moneyInt = tl => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(Math.round(tl))

const state = {
  chargeType: 'DC',
  kwh: 50,
  isTeslaOwner: false,
  descending: false
}

const pickedIds = new Set()
const tray = byId('tray')
const matrix = byId('matrix')

function renderStaticFilters() {
  const typeEl = byId('chargeType')
  for (const t of evChargeTypes) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = t.id
    btn.textContent = t.label
    btn.onclick = () => { state.chargeType = t.id; refresh() }
    typeEl.append(btn)
  }

  const kwhEl = byId('kwh')
  for (const k of evKwhPresets) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = String(k.kwh)
    btn.textContent = k.label
    btn.onclick = () => { state.kwh = k.kwh; refresh() }
    kwhEl.append(btn)
  }

  const provEl = byId('provider')
  for (const name of [...new Set(evCatalog.map(p => p.provider))].sort((a, b) => a.localeCompare(b, 'tr'))) {
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.value = name
    const sample = evCatalog.find(p => p.provider === name)
    const logo = new Image()
    logo.src = 'logos/ev/' + sample.logo
    logo.alt = ''
    label.append(input, logo, name)
    provEl.append(label)
  }
}

let currentComputed = []

function updatePicking() {
  const picked = currentComputed.filter(p => pickedIds.has(p.id))
  const count = picked.length
  tray.hidden = !count
  document.body.classList.toggle('picking', Boolean(count))
  byId('chosen').textContent = count + ' / 4 tarife seçildi'
  byId('compare').disabled = count < 2
  const drop = byId('drop')
  drop.replaceChildren(new Option('Seçilen tarifeyi çıkar', ''))
  for (const p of picked) drop.add(new Option(p.provider + ' · ' + p.name, p.id))
  for (const input of document.querySelectorAll('#offers .pick input')) {
    const selected = pickedIds.has(input.value)
    input.checked = selected
    input.disabled = !selected && count >= 4
    input.closest('article').classList.toggle('picked', selected)
  }
}

function togglePick(id, checked) {
  if (checked && pickedIds.size < 4) pickedIds.add(id)
  else if (!checked) pickedIds.delete(id)
  updatePicking()
}

byId('drop').onchange = e => { if (e.target.value !== '') togglePick(e.target.value, false) }
byId('empty').onclick = () => { pickedIds.clear(); updatePicking() }
byId('dismiss').onclick = () => matrix.close()

function renderMatrix() {
  const selected = currentComputed.filter(p => pickedIds.has(p.id))
  if (selected.length < 2) return
  const table = document.createElement('table')
  const head = table.createTHead().insertRow()
  function cell(row, value, heading = false, best = false) {
    const el = document.createElement(heading ? 'th' : 'td')
    el.textContent = value
    if (heading) el.scope = row === head ? 'col' : 'row'
    if (best) el.className = 'best'
    row.append(el)
    return el
  }
  cell(head, 'Özellik', true)
  for (const p of selected) {
    const th = cell(head, p.provider + ' · ' + p.name, true)
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.textContent = 'Çıkar'
    remove.onclick = () => { togglePick(p.id, false); if (pickedIds.size < 2) matrix.close(); else renderMatrix() }
    th.append(document.createElement('br'), remove)
  }
  const body = table.createTBody()
  const rows = [
    ['kWh birim fiyatı', p => money(p.kwhPrice) + '/kWh', p => p.kwhPrice, 'min'],
    [`${state.kwh} kWh şarj maliyeti`, p => moneyInt(p.sessionTry), p => p.sessionTry, 'min'],
    ['100 km tahmini maliyet (18 kWh)', p => moneyInt(p.per100KmTry), p => p.per100KmTry, 'min'],
    ['Şarj türü', p => p.type === 'DC' ? 'DC Hızlı (CCS2)' : 'AC Yavaş (Type 2)'],
    ['Güç aralığı', p => p.power],
    ['Not', p => p.note]
  ]
  for (const [label, format, metric, direction] of rows) {
    const row = body.insertRow()
    cell(row, label, true)
    const best = metric ? Math[direction](...selected.map(metric)) : null
    for (const p of selected) cell(row, format(p), false, Boolean(metric && metric(p) === best))
  }
  const links = body.insertRow()
  cell(links, 'Ağı incele', true)
  for (const p of selected) {
    const td = cell(links, '')
    const a = document.createElement('a')
    a.href = p.url
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = 'İncele ↗'
    td.append(a)
  }
  byId('grid').replaceChildren(table)
}

byId('compare').onclick = () => { if (pickedIds.size >= 2) { renderMatrix(); matrix.showModal() } }

function updateSort() {
  const btn = byId('sortPrice')
  btn.setAttribute('aria-pressed', 'true')
  btn.dataset.direction = state.descending ? 'down' : 'up'
  btn.setAttribute('aria-label', 'kWh fiyatı' + (state.descending ? ', azalan' : ', artan'))
}
byId('sortPrice').onclick = () => { state.descending = !state.descending; updateSort(); refresh() }

function renderSavings(items) {
  const box = byId('evSavings')
  if (items.length < 2) {
    box.hidden = true
    return
  }
  const byPrice = [...items].sort((a, b) => a.kwhPrice - b.kwhPrice)
  const cheapest = byPrice[0]
  const priciest = byPrice[byPrice.length - 1]
  const diffSession = Math.round(priciest.sessionTry - cheapest.sessionTry)
  const diffYear = diffSession * 48 // ayda 4 şarj = yılda 48 şarj
  box.hidden = false
  box.innerHTML = `<strong>${state.kwh} kWh şarjda tek seferde ${moneyInt(diffSession)} fark:</strong> En uygun seçenek <b>${cheapest.provider} (${money(cheapest.kwhPrice)}/kWh · ${moneyInt(cheapest.sessionTry)})</b>, en yüksek tarife ${priciest.provider} (${money(priciest.kwhPrice)}/kWh · ${moneyInt(priciest.sessionTry)}). Ayda 4 şarjda yılda <b>${moneyInt(diffYear)}</b> tasarruf edilir.`
}

function refresh() {
  for (const b of byId('chargeType').children) b.setAttribute('aria-pressed', String(b.value === state.chargeType))
  for (const b of byId('kwh').children) b.setAttribute('aria-pressed', String(Number(b.value) === state.kwh))

  const selectedProviders = [...byId('provider').querySelectorAll(':checked')].map(i => i.value)
  const bill = byId('bill')
  const limit = bill.value !== '' ? Number(bill.value) : Infinity

  const matching = evCatalog
    .filter(p => {
      if (state.chargeType !== 'all' && p.type !== state.chargeType) return false
      if (p.teslaOnly && !state.isTeslaOwner) return false
      if (p.nonTeslaOnly && state.isTeslaOwner) return false
      return true
    })
    .map(p => ({ ...p, ...computeEvSession(p, state.kwh) }))

  renderSavings(matching)

  const visible = matching.filter(p =>
    (!selectedProviders.length || selectedProviders.includes(p.provider)) &&
    bill.validity.valid && p.kwhPrice <= limit
  )

  visible.sort((a, b) => state.descending ? b.kwhPrice - a.kwhPrice : a.kwhPrice - b.kwhPrice)
  currentComputed = visible

  const typeLabel = evChargeTypes.find(t => t.id === state.chargeType)?.label || 'Tümü'
  byId('heading').textContent = `${typeLabel} · ${state.kwh} kWh · ${visible.length} tarife`

  const list = byId('offers')
  list.replaceChildren()
  if (!visible.length) {
    list.textContent = bill.validity.valid
      ? 'Bu filtrelere uygun tarife yok. Filtreleri temizleyerek tekrar dene.'
      : 'Sıfır veya daha büyük bir TL tutarı gir.'
    return
  }

  for (const p of visible) {
    const card = document.createElement('article')
    const h3 = document.createElement('h3')
    const logo = new Image()
    logo.alt = ''
    logo.src = 'logos/ev/' + p.logo
    h3.append(logo, p.provider)

    const badge = document.createElement('small')
    badge.textContent = p.type === 'DC' ? 'DC Hızlı' : 'AC Yavaş'
    if (p.type === 'AC') badge.className = 'badge-ac'
    h3.append(badge)

    const campaign = document.createElement('p')
    campaign.className = 'campaign'
    campaign.textContent = `${p.name} · ${p.power}`

    const price = document.createElement('strong')
    price.textContent = money(p.kwhPrice)
    const unit = document.createElement('small')
    unit.textContent = '/kWh'
    price.append(unit)

    const specs = document.createElement('p')
    specs.className = 'tv-specs'
    specs.textContent = `${state.kwh} kWh şarj ≈ ${moneyInt(p.sessionTry)} · 100 km ≈ ${moneyInt(p.per100KmTry)}`

    const payment = document.createElement('p')
    payment.className = 'payment'
    payment.textContent = p.note

    const link = document.createElement('a')
    link.href = p.url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.textContent = 'İncele ↗'
    link.setAttribute('aria-label', p.provider + ' ' + p.name + ' incele')

    const pick = document.createElement('label')
    pick.className = 'pick'
    const cb = document.createElement('input')
    cb.type = 'checkbox'
    cb.value = p.id
    cb.onchange = () => togglePick(p.id, cb.checked)
    pick.append(cb, 'Karşılaştır')

    card.append(h3, campaign, price, specs, payment, link, pick)
    list.append(card)
  }
  updatePicking()
}

byId('provider').oninput = refresh
byId('bill').oninput = refresh
byId('evBrand').onchange = e => {
  state.isTeslaOwner = e.target.value === 'tesla'
  refresh()
}

byId('clear').onclick = () => {
  state.chargeType = 'DC'
  state.kwh = 50
  state.isTeslaOwner = false
  state.descending = false
  byId('evBrand').querySelector('[value="all"]').checked = true
  for (const f of document.querySelectorAll('#provider :checked')) f.checked = false
  byId('bill').value = ''
  updateSort()
  refresh()
}

renderStaticFilters()
updateSort()
refresh()
