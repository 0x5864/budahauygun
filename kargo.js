const byId = id => document.getElementById(id)
const tryFmt = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const money = tl => tryFmt.format(tl).replace(/,00$/, '')

const state = {
  channel: 'all',
  distance: 'interCity',
  desi: 3,
  customMode: false,
  descending: false
}

function renderStaticFilters() {
  const chEl = byId('channel')
  for (const c of kargoChannels) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = c.id
    btn.textContent = c.label
    btn.onclick = () => { state.channel = c.id; refresh() }
    chEl.append(btn)
  }

  const distEl = byId('distance')
  for (const d of kargoDistances) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = d.id
    btn.textContent = d.label
    btn.onclick = () => { state.distance = d.id; refresh() }
    distEl.append(btn)
  }

  const presetEl = byId('presets')
  for (const p of kargoPresets) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = String(p.desi)
    btn.textContent = p.label
    btn.onclick = () => {
      state.desi = p.desi
      state.customMode = false
      byId('dimW').value = ''
      byId('dimL').value = ''
      byId('dimH').value = ''
      byId('dimKg').value = ''
      refresh()
    }
    presetEl.append(btn)
  }
}

function updateSort() {
  const btn = byId('sortPrice')
  btn.setAttribute('aria-pressed', 'true')
  btn.dataset.direction = state.descending ? 'down' : 'up'
  btn.setAttribute('aria-label', 'Gönderi fiyatı' + (state.descending ? ', azalan' : ', artan'))
}
byId('sortPrice').onclick = () => { state.descending = !state.descending; updateSort(); refresh() }

function renderSavings(items) {
  const box = byId('kargoSavings')
  const branches = items.filter(i => i.channel === 'branch').sort((a, b) => a.price - b.price)
  if (branches.length < 2) {
    box.hidden = true
    return
  }
  const cheapest = branches[0]
  const priciest = branches[branches.length - 1]
  const diff = Math.round(priciest.price - cheapest.price)
  const distLabel = state.distance === 'inCity' ? 'şehir içi' : 'şehirler arası'
  box.hidden = false
  box.innerHTML = `<strong>${state.desi} desi ${distLabel} gönderide ${money(diff)} fark:</strong> Bireysel şube gönderiminde en hesaplı <b>${cheapest.provider} (${money(cheapest.price)})</b>, en yüksek liste fiyatı ${priciest.provider} (${money(priciest.price)}). İkinci el satış yapıyorsan platform koduyla çok daha ucuza gönderebilirsin.`
}

function refresh() {
  for (const b of byId('channel').children) b.setAttribute('aria-pressed', String(b.value === state.channel))
  for (const b of byId('distance').children) b.setAttribute('aria-pressed', String(b.value === state.distance))
  for (const b of byId('presets').children) b.setAttribute('aria-pressed', String(!state.customMode && Number(b.value) === state.desi))

  byId('desiBadge').textContent = `Hesaplanan: ${state.desi} desi`

  const computed = kargoCatalog
    .filter(c => state.channel === 'all' || c.channel === state.channel)
    .map(c => ({ ...c, price: computeKargoPrice(c, state.desi, state.distance) }))

  renderSavings(computed)

  computed.sort((a, b) => state.descending ? b.price - a.price : a.price - b.price)

  const distLabel = state.distance === 'inCity' ? 'Şehir içi' : 'Şehirler arası'
  byId('heading').textContent = `${state.desi} desi · ${distLabel} · ${computed.length} seçenek`

  const list = byId('offers')
  list.replaceChildren()
  for (const item of computed) {
    const card = document.createElement('article')
    const h3 = document.createElement('h3')
    const logo = new Image()
    logo.alt = ''
    logo.src = 'logos/kargo/' + item.logo
    h3.append(logo, item.provider)

    const badge = document.createElement('small')
    badge.textContent = item.channel === 'branch' ? 'Bireysel şube' : '2. El platform'
    if (item.channel === 'marketplace') badge.className = 'badge-ac'
    h3.append(badge)

    const campaign = document.createElement('p')
    campaign.className = 'campaign'
    campaign.textContent = item.name

    const price = document.createElement('strong')
    price.textContent = item.price === 0 ? 'Ücretsiz' : money(item.price)
    if (item.price > 0) {
      const unit = document.createElement('small')
      unit.textContent = '/' + state.desi + ' desi'
      price.append(unit)
    }

    const specs = document.createElement('p')
    specs.className = 'tv-specs'
    specs.textContent = `${item.taxNote} · ${item.channel === 'branch' ? distLabel : 'Türkiye geneli'}`

    const payment = document.createElement('p')
    payment.className = 'payment'
    payment.textContent = item.note

    const link = document.createElement('a')
    link.href = item.url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.textContent = 'İncele ↗'
    link.setAttribute('aria-label', item.provider + ' sitesini incele')

    card.append(h3, campaign, price, specs, payment, link)
    list.append(card)
  }
}

for (const id of ['dimW', 'dimL', 'dimH', 'dimKg']) {
  byId(id).oninput = () => {
    const w = byId('dimW').valueAsNumber
    const l = byId('dimL').valueAsNumber
    const h = byId('dimH').valueAsNumber
    const kg = byId('dimKg').valueAsNumber
    if ((w > 0 && l > 0 && h > 0) || kg > 0) {
      state.desi = Math.min(30, calcDesi(w, l, h, kg))
      state.customMode = true
      refresh()
    }
  }
}

byId('clear').onclick = () => {
  state.channel = 'all'
  state.distance = 'interCity'
  state.desi = 3
  state.customMode = false
  state.descending = false
  for (const id of ['dimW', 'dimL', 'dimH', 'dimKg']) byId(id).value = ''
  updateSort()
  refresh()
}

renderStaticFilters()
updateSort()
refresh()
