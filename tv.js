const byId = id => document.getElementById(id)
const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const money = cents => currency.format(cents / 100)
const cents = id => Math.round(byId(id).valueAsNumber * 100) || 0

const categoryMeta = [
  { id: 'super-lig', label: 'Süper Lig', icon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l3 2.5-1.2 3.5h-3.6L9 9.5Z"/></svg>' },
  { id: 'avrupa-spor', label: 'Avrupa & Spor', icon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h12v4a6 6 0 0 1-12 0V4Z"/><path d="M6 6H4a2 2 0 0 0 0 4h2M18 6h2a2 2 0 0 1 0 4h-2M12 14v5M8 20h8"/></svg>' },
  { id: 'film-dizi', label: 'Film & Dizi', icon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 10h4M17 10h4M3 14h4M17 14h4"/></svg>' },
  { id: 'canli-tv', label: 'Canlı TV', icon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="13" rx="2"/><path d="M8 2l4 4 4-4M8 22h8"/></svg>' },
  { id: 'belgesel-cocuk', label: 'Belgesel & Çocuk', icon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>' }
]
const categoryLabel = id => categoryMeta.find(c => c.id === id)?.label || id

function computeTvCosts(row) {
  if (row.annualPrice != null) {
    const total = Math.round(row.annualPrice * 100)
    return { monthly: Math.round(total / 12), annual: total, termTotal: total }
  }
  if (row.periods && row.periods.length) {
    let termTotal = 0
    let firstYear = 0
    let counted = 0
    for (const [m, p] of row.periods) {
      const pCents = Math.round(p * 100)
      termTotal += m * pCents
      const take = Math.min(m, 12 - counted)
      if (take > 0) {
        firstYear += take * pCents
        counted += take
      }
    }
    const monthly = counted > 0 ? Math.round(firstYear / counted) : Math.round(row.price * 100)
    const annual = counted === 12 ? firstYear : monthly * 12
    return { monthly, annual, termTotal }
  }
  const monthly = Math.round(row.price * 100)
  return { monthly, annual: monthly * 12, termTotal: null }
}

const plans = tvCatalog.map(row => ({ ...row, ...computeTvCosts(row) }))

function billingText(plan) {
  if (plan.billing === 'annual') return 'Yıllık peşin'
  if (plan.billing === 'committed') return plan.months === 7 ? 'Sezonluk (7 taksit)' : plan.months + ' ay taahhüt'
  return 'Taahhütsüz aylık'
}

function termTotalLabel(plan) {
  if (plan.billing === 'annual') return 'Yıllık toplam ' + money(plan.annual)
  if (plan.termTotal != null && plan.months) return plan.months + ' ay toplamı ' + money(plan.termTotal)
  return 'Taahhüt yok'
}

const activeCategories = new Set()
const gauges = byId('gauges')
for (const cat of categoryMeta) {
  const button = document.createElement('button')
  button.type = 'button'
  button.value = cat.id
  button.innerHTML = `${cat.icon}<b>${cat.label}</b>`
  button.onclick = () => {
    if (activeCategories.has(cat.id)) activeCategories.delete(cat.id)
    else activeCategories.add(cat.id)
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    refresh()
  }
  gauges.append(button)
}

for (const name of [...new Set(plans.map(plan => plan.provider))].sort((a, b) => a.localeCompare(b, 'tr'))) {
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.value = name
  const logo = new Image()
  logo.src = 'logos/tv/' + plans.find(plan => plan.provider === name).logo + '.png'
  logo.alt = ''
  label.append(input, logo, name)
  byId('provider').append(label)
}

const pickedPlans = new Set()
const tray = byId('tray')
const matrix = byId('matrix')

function updatePicking() {
  const count = pickedPlans.size
  tray.hidden = !count
  document.body.classList.toggle('picking', Boolean(count))
  byId('chosen').textContent = count + ' / 4 paket seçildi'
  byId('compare').disabled = count < 2
  const drop = byId('drop')
  drop.replaceChildren(new Option('Seçilen paketi çıkar', ''))
  for (const p of pickedPlans) drop.add(new Option(p.provider + ' · ' + p.name, String(plans.indexOf(p))))
  for (const input of document.querySelectorAll('#offers .pick input')) {
    const selected = pickedPlans.has(plans[Number(input.value)])
    input.checked = selected
    input.disabled = !selected && count >= 4
    input.closest('article').classList.toggle('picked', selected)
  }
}

function togglePick(plan, checked) {
  if (checked && pickedPlans.size < 4) pickedPlans.add(plan)
  else if (!checked) pickedPlans.delete(plan)
  updatePicking()
}

byId('drop').onchange = e => { if (e.target.value !== '') togglePick(plans[Number(e.target.value)], false) }
byId('empty').onclick = () => { pickedPlans.clear(); updatePicking() }
byId('dismiss').onclick = () => matrix.close()

function renderMatrix() {
  const selected = [...pickedPlans]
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
    remove.setAttribute('aria-label', p.provider + ' ' + p.name + ' paketini çıkar')
    remove.onclick = () => { togglePick(p, false); if (pickedPlans.size < 2) matrix.close(); else renderMatrix() }
    th.append(document.createElement('br'), remove)
  }
  const body = table.createTBody()
  const rows = [
    ['Aylık ortalama', p => money(p.monthly), p => p.monthly, 'min'],
    ['12 ay tahmini toplam', p => money(p.annual), p => p.annual, 'min'],
    ['Yayın türü', p => p.delivery],
    ['Ödeme / taahhüt', billingText],
    ['Dönem toplamı', termTotalLabel],
    ['İçerikler', p => p.categories.map(categoryLabel).join(', ')],
    ['Paket notu', p => p.note]
  ]
  for (const [label, format, metric, direction] of rows) {
    const row = body.insertRow()
    cell(row, label, true)
    const values = metric ? selected.map(metric) : []
    const best = metric && new Set(values).size > 1 ? Math[direction](...values) : null
    for (const p of selected) cell(row, format(p), false, Boolean(best !== null && metric(p) === best))
  }
  const links = body.insertRow()
  cell(links, 'Paketi incele', true)
  for (const p of selected) {
    const td = cell(links, '')
    if (p.url) {
      const a = document.createElement('a')
      a.href = p.url
      a.target = '_blank'
      a.rel = 'noopener noreferrer'
      a.textContent = 'İncele ↗'
      td.append(a)
    } else {
      td.textContent = '—'
    }
  }
  byId('grid').replaceChildren(table)
}

byId('compare').onclick = () => { if (pickedPlans.size >= 2) { renderMatrix(); matrix.showModal() } }

let sortKey = 'price'
let descending = false

function updateSort() {
  for (const button of byId('sort').children) {
    const active = button.dataset.key === sortKey
    button.setAttribute('aria-pressed', String(active))
    button.dataset.direction = active ? (descending ? 'down' : 'up') : ''
    const label = button.dataset.key === 'price' ? 'Aylık fiyat' : 'Yıllık toplam'
    button.setAttribute('aria-label', label + (active ? (descending ? ', azalan' : ', artan') : ''))
  }
}

function refresh() {
  for (const button of gauges.children) {
    button.setAttribute('aria-pressed', String(activeCategories.has(button.value)))
  }
  const selections = Object.fromEntries(['provider', 'type', 'term'].map(id => [id,
    [...byId(id).querySelectorAll(':checked')].map(input => input.value)]))
  const matches = (key, value) => !selections[key].length || selections[key].includes(String(value))
  const bill = byId('bill')
  const capped = bill.value !== ''
  const limit = capped ? cents('bill') : Infinity

  const offers = plans.filter(plan =>
    (!activeCategories.size || [...activeCategories].every(cat => plan.categories.includes(cat))) &&
    matches('provider', plan.provider) &&
    matches('type', plan.delivery) &&
    matches('term', plan.billing)
  )
  const visible = offers.filter(plan => bill.validity.valid && plan.monthly <= limit)

  if (sortKey === 'annual') {
    visible.sort((a, b) => descending ? b.annual - a.annual : a.annual - b.annual)
  } else {
    visible.sort((a, b) => descending ? b.monthly - a.monthly : a.monthly - b.monthly)
  }

  const headingParts = activeCategories.size
    ? [...activeCategories].map(categoryLabel).join(' + ')
    : 'Tüm televizyon paketleri'
  byId('heading').textContent = headingParts + ' · ' + visible.length + ' paket'

  const list = byId('offers')
  list.replaceChildren()
  if (!visible.length) {
    list.textContent = bill.validity.valid
      ? 'Bu filtrelere uygun paket yok. Filtreleri temizleyerek tekrar dene.'
      : 'Sıfır veya daha büyük bir TL tutarı gir.'
    return
  }

  for (const plan of visible) {
    const card = document.createElement('article')
    const title = document.createElement('h3')
    if (plan.logo) {
      const logo = new Image()
      logo.alt = ''
      logo.src = 'logos/tv/' + plan.logo + '.png'
      title.append(logo)
    }
    title.append(plan.provider)
    const badge = document.createElement('small')
    badge.textContent = plan.delivery === 'Kutusuz / Uygulama' ? 'Kutusuz' : plan.delivery
    title.append(badge)

    const campaign = document.createElement('p')
    campaign.className = 'campaign'
    campaign.textContent = plan.name

    const price = document.createElement('strong')
    price.textContent = money(plan.monthly).replace(/,00$/, '')
    const unit = document.createElement('small')
    unit.textContent = '/ay'
    price.append(unit)
    price.title = 'Aylık ortalama'

    const specs = document.createElement('p')
    specs.className = 'tv-specs'
    specs.textContent = [billingText(plan), ...plan.categories.map(categoryLabel)].join(' · ')

    const payment = document.createElement('div')
    payment.className = 'payment'
    const headline = plan.billing !== 'free' ? termTotalLabel(plan) : '12 ay tahmini ' + money(plan.annual)
    if (plan.note) {
      const details = document.createElement('details')
      const summary = document.createElement('summary')
      summary.textContent = headline
      const noteP = document.createElement('p')
      noteP.textContent = plan.note
      details.append(summary, noteP)
      payment.replaceChildren(details)
    } else {
      const line = document.createElement('p')
      line.className = 'cost-summary'
      line.textContent = headline
      payment.replaceChildren(line)
    }

    card.append(title, campaign, price, specs, payment)

    if (plan.url) {
      const link = document.createElement('a')
      link.href = plan.url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.textContent = 'İncele ↗'
      link.setAttribute('aria-label', plan.provider + ' ' + plan.name + ' incele')
      card.append(link)
    }

    const pick = document.createElement('label')
    pick.className = 'pick'
    const checkbox = document.createElement('input')
    checkbox.type = 'checkbox'
    checkbox.value = String(plans.indexOf(plan))
    checkbox.setAttribute('aria-label', plan.provider + ' ' + plan.name + ' karşılaştırmak için seç')
    checkbox.onchange = () => togglePick(plan, checkbox.checked)
    pick.append(checkbox, 'Karşılaştır')
    card.append(pick)

    list.append(card)
  }
  updatePicking()
}

const filters = document.querySelector('.filters')
filters.oninput = event => {
  const group = event.target.closest('#type, #term')
  if (group && event.target.checked) {
    for (const field of group.querySelectorAll('input:checked')) {
      if (field !== event.target) field.checked = false
    }
  }
  refresh()
}
byId('provider').oninput = refresh

for (const button of byId('sort').children) {
  button.onclick = () => {
    descending = sortKey === button.dataset.key && !descending
    sortKey = button.dataset.key
    updateSort()
    refresh()
  }
}

byId('clear').onclick = () => {
  activeCategories.clear()
  for (const field of document.querySelectorAll('#provider :checked, .filters :checked')) field.checked = false
  byId('bill').value = ''
  sortKey = 'price'
  descending = false
  updateSort()
  refresh()
}

const providerParam = new URLSearchParams(location.search).get('platform')
if (providerParam) {
  const match = plans.find(plan => plan.logo === providerParam)
  if (match) {
    for (const field of byId('provider').querySelectorAll('input')) {
      field.checked = field.value === match.provider
    }
  }
}

updateSort()
refresh()
