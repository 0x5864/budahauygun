const byId = id => document.getElementById(id)
const tryFmt = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 })
const money = tl => tryFmt.format(Math.round(tl))

const state = {
  region: 'europe',
  days: 7,
  minGb: 5
}

const pickedIds = new Set()
const tray = byId('tray')
const matrix = byId('matrix')

function renderStaticFilters() {
  const regionEl = byId('region')
  for (const r of esimRegions) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = r.id
    btn.textContent = r.label
    btn.onclick = () => { state.region = r.id; refresh() }
    regionEl.append(btn)
  }

  const daysEl = byId('days')
  for (const d of esimDurations) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = String(d)
    btn.textContent = d + ' gün'
    btn.onclick = () => { state.days = d; refresh() }
    daysEl.append(btn)
  }

  const gbEl = byId('gauges')
  for (const gb of esimDataTiers) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = String(gb)
    btn.textContent = gb === 20 ? '20 GB+ / Sınırsız' : gb + ' GB+'
    btn.onclick = () => { state.minGb = gb; refresh() }
    gbEl.append(btn)
  }

  const provEl = byId('provider')
  for (const name of [...new Set(esimCatalog.map(p => p.provider))].sort((a, b) => a.localeCompare(b, 'tr'))) {
    const label = document.createElement('label')
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.value = name
    const sample = esimCatalog.find(p => p.provider === name)
    const logo = new Image()
    logo.src = 'logos/esim/' + sample.logo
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
  byId('chosen').textContent = count + ' / 4 paket seçildi'
  byId('compare').disabled = count < 2
  const drop = byId('drop')
  drop.replaceChildren(new Option('Seçilen paketi çıkar', ''))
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

function quotaText(p) {
  if (p.unlimited) return 'Sınırsız veri'
  if (p.pricingModel === 'payg-usd') return state.minGb + ' GB (kullandığın kadar)'
  if (p.kind === 'roaming') return 'Yurt içi tarifen geçerli'
  return p.gb + ' GB'
}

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
    [`Toplam tutar (${state.days} gün)`, p => money(p.totalTry), p => p.totalTry, 'min'],
    ['Günlük ortalama', p => money(p.totalTry / state.days) + '/gün', p => p.totalTry / state.days, 'min'],
    ['Tür', p => p.kind === 'esim' ? 'eSIM' : 'Operatör Roaming'],
    ['İnternet hakkı', quotaText],
    ['Geçerlilik', p => p.pricingModel === 'payg-usd' ? 'Süresiz bakiye' : p.kind === 'roaming' ? 'Günlük yenilenir' : p.validDays + ' gün'],
    ['Arama / SMS', p => p.calls],
    ['Fiyat detayı', p => p.detail],
    ['Not', p => p.note]
  ]
  for (const [label, format, metric, direction] of rows) {
    const row = body.insertRow()
    cell(row, label, true)
    const best = metric ? Math[direction](...selected.map(metric)) : null
    for (const p of selected) cell(row, format(p), false, Boolean(metric && metric(p) === best))
  }
  const links = body.insertRow()
  cell(links, 'Paketi incele', true)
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

let descending = false
function updateSort() {
  const btn = byId('sortPrice')
  btn.setAttribute('aria-pressed', 'true')
  btn.dataset.direction = descending ? 'down' : 'up'
  btn.setAttribute('aria-label', 'Toplam fiyat' + (descending ? ', azalan' : ', artan'))
}
byId('sortPrice').onclick = () => { descending = !descending; updateSort(); refresh() }

function renderSavingsBanner(allMatching) {
  const box = byId('esimSavings')
  const esims = allMatching.filter(p => p.kind === 'esim').sort((a, b) => a.totalTry - b.totalTry)
  const roamings = allMatching.filter(p => p.kind === 'roaming').sort((a, b) => a.totalTry - b.totalTry)
  if (!esims.length || !roamings.length) {
    box.hidden = true
    return
  }
  const bestEsim = esims[0]
  const minRoam = roamings[0]
  const maxRoam = roamings[roamings.length - 1]
  const saveMin = Math.max(0, minRoam.totalTry - bestEsim.totalTry)
  const saveMax = Math.max(0, maxRoam.totalTry - bestEsim.totalTry)
  const pct = Math.round((saveMax / maxRoam.totalTry) * 100)
  box.hidden = false
  box.innerHTML = `<strong>Bu seyahatte %${pct}’e kadar tasarruf:</strong> En uygun eSIM (<b>${bestEsim.provider} · ${money(bestEsim.totalTry)}</b>), operatör günlük yurt dışı kullanımına (${money(minRoam.totalTry)}–${money(maxRoam.totalTry)}) göre <b>${money(saveMin)} – ${money(saveMax)}</b> daha hesaplı.`
}

function refresh() {
  for (const b of byId('region').children) b.setAttribute('aria-pressed', String(b.value === state.region))
  for (const b of byId('days').children) b.setAttribute('aria-pressed', String(Number(b.value) === state.days))
  for (const b of byId('gauges').children) b.setAttribute('aria-pressed', String(Number(b.value) === state.minGb))

  const selectedProviders = [...byId('provider').querySelectorAll(':checked')].map(i => i.value)
  const selectedKinds = [...byId('type').querySelectorAll(':checked')].map(i => i.value)
  const bill = byId('bill')
  const limit = bill.value !== '' ? Number(bill.value) : Infinity

  const regionMatching = esimCatalog
    .filter(p => p.regions.includes(state.region) && p.validDays >= state.days && p.gb >= state.minGb)
    .map(p => ({ ...p, ...computeEsimTripCost(p, state.days, state.minGb) }))

  renderSavingsBanner(regionMatching)

  const visible = regionMatching.filter(p =>
    (!selectedProviders.length || selectedProviders.includes(p.provider)) &&
    (!selectedKinds.length || selectedKinds.includes(p.kind)) &&
    bill.validity.valid && p.totalTry <= limit
  )

  visible.sort((a, b) => descending ? b.totalTry - a.totalTry : a.totalTry - b.totalTry)
  currentComputed = visible

  const regionLabel = esimRegions.find(r => r.id === state.region)?.label || ''
  byId('heading').textContent = `${regionLabel} · ${state.days} gün · ${state.minGb} GB+ · ${visible.length} seçenek`

  const list = byId('offers')
  list.replaceChildren()
  if (!visible.length) {
    list.textContent = bill.validity.valid
      ? 'Bu filtrelere uygun paket yok. Gün, GB veya bütçe filtresini genişleterek tekrar dene.'
      : 'Sıfır veya daha büyük bir TL tutarı gir.'
    return
  }

  for (const p of visible) {
    const card = document.createElement('article')
    const title = document.createElement('h3')
    const logo = new Image()
    logo.alt = ''
    logo.src = 'logos/esim/' + p.logo
    title.append(logo, p.provider)
    const badge = document.createElement('small')
    badge.textContent = p.kind === 'esim' ? 'eSIM' : 'Operatör'
    if (p.kind === 'roaming') badge.className = 'badge-roaming'
    title.append(badge)

    const campaign = document.createElement('p')
    campaign.className = 'campaign'
    campaign.textContent = p.kind === 'roaming' ? `${p.name} · ${state.days} gün` : p.name

    const price = document.createElement('strong')
    price.textContent = money(p.totalTry)
    const unit = document.createElement('small')
    unit.textContent = '/' + state.days + ' gün'
    price.append(unit)
    price.title = 'Tahmini toplam seyahat maliyeti'

    const specs = document.createElement('p')
    specs.className = 'tv-specs'
    specs.textContent = [quotaText(p), p.calls].join(' · ')

    const payment = document.createElement('p')
    payment.className = 'payment'
    payment.textContent = [p.detail, p.note].join(' · ')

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

    card.append(title, campaign, price, specs, payment, link, pick)
    list.append(card)
  }
  updatePicking()
}

byId('provider').oninput = refresh
document.querySelector('.filters').oninput = event => {
  const group = event.target.closest('#type')
  if (group && event.target.checked) {
    for (const f of group.querySelectorAll('input:checked')) if (f !== event.target) f.checked = false
  }
  refresh()
}

byId('clear').onclick = () => {
  state.region = 'europe'
  state.days = 7
  state.minGb = 5
  for (const f of document.querySelectorAll('#provider :checked, #type :checked')) f.checked = false
  byId('bill').value = ''
  descending = false
  updateSort()
  refresh()
}

renderStaticFilters()
updateSort()
refresh()
