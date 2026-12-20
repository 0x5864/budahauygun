const byId = id => document.getElementById(id)
const form = document.querySelector('form')
const currency = new Intl.NumberFormat('tr-TR', {style:'currency', currency:'TRY'})
const money = cents => currency.format(cents / 100)
const cents = id => Math.round(byId(id).valueAsNumber * 100) || 0
const plans = []

const today = new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})
byId('checked').textContent = 'Son fiyat kontrolü ' + checkedOn.split('-').reverse().join('.')

function catalogPlan(row) {
  const conflict = row.months && row.name.includes('Taahhütsüz')
  const term = conflict ? 'unknown' : row.months === 12 ? 'year' : String(row.months || 'free')
  const warning = conflict ? ' İlan adı ve taahhüt bilgisi çelişiyor. Sağlayıcıdan doğrula.' : ''
  const periods = row.periods.length ? row.periods : [[12,row.price]]
  const mismatch = periods[0][1] !== row.price && periods[0][1] !== 0
  let remaining = 12
  let total = 0
  for (const [months,price] of periods) {
    const count = Math.min(remaining,months)
    total += count * Math.round(price * 100)
    remaining -= count
  }
  let note = periods.map(([months,price]) => (row.periods.length ? months + ' ay ' : '') + money(price * 100) + '/ay').join(', sonra ') + '.'
  if (mismatch) {
    total = Math.round(row.price * 100) * 12
    note += ' Ödeme planı ilanla farklı. Hesapta ilan fiyatı ' + money(row.price * 100) + '/ay kullanıldı.'
  }
  if (row.extra) {
    total += Math.round(row.extra * 100)
    note += ' İlk yıl ek ücretleri dahil (' + money(row.extra * 100) + ').'
  }
  plans.push({...row,term,total,note:note + warning})
}
const coverageOperators = new Set([
  'turk-telekom','superonline','turknet','vodafone','digiturk','turksat-kablonet','millenicom'
])
const speeds = [35,50,100,200,500,1000]
const speedTier = speed => Math.min(1000,Math.max(35,speed))
const speedLabel = speed => speed === 35 ? '35 Mbps’ye kadar' : speed === 1000 ? '1000+ Mbps' : speed + ' Mbps'
for (const row of catalog) {
  if (!speeds.includes(speedTier(row.speed))) continue
  if (!coverageOperators.has(row.logo)) continue
  if (!row.until || row.until >= today) catalogPlan(row)
}

const activeSpeeds = new Set([100])
const gauges = byId('gauges')
for (const [index,speed] of speeds.entries()) {
  const button = document.createElement('button')
  button.type = 'button'
  button.value = speed
  button.setAttribute('aria-label',speedLabel(speed))
  const angle = [10,25,55,90,130,165][index]
  const color = ['#342154','#51317f','#673995','#943baa','#c33785','#dc3057'][index]
  button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 64 36" fill="none" stroke-linecap="round">
    <path id="arc-${speed}" d="M5 31 A27 27 0 0 1 59 31" stroke="var(--arc,#dfe7ed)" stroke-width="4" pathLength="180"/>
    <use href="#arc-${speed}" stroke-dasharray="${angle} 180" style="--arc:${color}"/>
    <path d="M32 31H6" transform="rotate(${angle} 32 31)" stroke="${color}" stroke-width="3"/>
    <circle cx="32" cy="31" r="3.5" fill="${color}"/>
  </svg><b>${speed === 1000 ? '1.000+' : speed}</b><span>${speed === 35 ? 'Mbps’ye kadar' : 'Mbps'}</span>`
  button.onclick = () => {
    if (activeSpeeds.has(speed)) activeSpeeds.delete(speed)
    else activeSpeeds.add(speed)
    button.scrollIntoView({block:'nearest',inline:'nearest'})
    refresh()
  }
  gauges.append(button)
}
for (const name of [...new Set(plans.map(plan => plan.provider))].sort((a,b) => a.localeCompare(b,'tr'))) {
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.value = name
  const logo = new Image()
  logo.src = 'logos/internet/' + plans.find(plan => plan.provider === name).logo + '.png'
  logo.alt = ''
  label.append(input,logo,name)
  byId('provider').append(label)
}

function showOffers(compare) {
  const selectedSpeeds = speeds.filter(speed => activeSpeeds.has(speed))
  for (const button of gauges.children) {
    button.setAttribute('aria-pressed',String(activeSpeeds.has(Number(button.value))))
  }
  const selections = Object.fromEntries(['provider','type','term'].map(id => [id,
    [...byId(id).querySelectorAll(':checked')].map(input => input.value)]))
  const restricted = Object.values(selections).some(values => values.length)
  const matches = (key,value) => !selections[key].length || selections[key].includes(String(value))
  const capped = byId('limit').checked && byId('bill').validity.valid
  const exit = byId('exit').validity.valid ? cents('exit') : 0
  const offers = plans.filter(plan =>
    (!activeSpeeds.size || activeSpeeds.has(speedTier(plan.speed))) &&
    matches('provider',plan.provider) && matches('type',plan.type) && matches('term',plan.term === 'unknown' ? 'unknown' : plan.months ? 'committed' : 'free'))
  if (!restricted && byId('custom').validity.valid && cents('custom')) {
    offers.push({speed:selectedSpeeds.length === 1 ? selectedSpeeds[0] : null, name:'Eklediğin teklif', total:cents('custom') * 12, note:'Girdiğin aylık ortalamaya göre.'})
  }
  const limit = capped ? cents('bill') : Infinity
  const visible = offers.filter(plan => Math.round((plan.total + exit)/12) <= limit)
  visible.sort((a,b) => a.total - b.total)
  const result = byId('result')
  result.textContent = ''
  byId('heading').textContent = (selectedSpeeds.length ? selectedSpeeds.map(speedLabel).join(', ') : 'Tüm hızlar') + ' · ' + visible.length + ' teklif'
  const list = byId('offers')
  list.replaceChildren()
  if (!visible.length) {
    list.textContent = restricted || capped ? 'Bu filtrelere uygun teklif yok. Filtreleri temizleyerek tekrar dene.' : 'Bu hızda kayıtlı teklif yok. Yukarıdan kendi teklifini ekleyebilirsin.'
    return
  }
  const bill = cents('bill') * 12
  if (compare) {
    const diff = bill - visible[0].total - exit
    result.textContent = diff === 0 ? 'En ucuz teklifle ilk yıl maliyetin aynı.' :
      (diff > 0 ? 'En ucuz teklifle' : 'Mevcut paketinde') + ' ilk yıl ' + money(Math.abs(diff)) +
      ' daha az ödersin. Aylık ortalama fark ' + money(Math.abs(diff)/12) + '.'
  }
  if (sortKey === 'price' && descending) visible.reverse()
  if (sortKey === 'speed') visible.sort((a,b) => {
    if (!a.speed || !b.speed) return Number(!a.speed) - Number(!b.speed)
    return descending ? b.speed - a.speed : a.speed - b.speed
  })
  for (const plan of visible) {
    const card = document.createElement('article')
    const total = plan.total + exit
    const identity = document.createElement('div')
    identity.className = 'identity'
    if (plan.logo) {
      const image = new Image()
      image.alt = ''
      image.className = plan.logo
      image.onerror = () => image.remove()
      image.src = 'logos/internet/' + plan.logo + '.png'
      identity.append(image)
    }
    identity.append(plan.provider || plan.name)
    const termText = plan.term === 'year' ? '12 ay' : plan.term === 'unknown' ? 'Belirsiz' :
      plan.term === 'free' ? 'Yok' : plan.term ? plan.term + ' ay' : '—'
    if (plan.type) {
      const type = document.createElement('small')
      type.textContent = plan.type
      identity.append(type)
    }
    const name = document.createElement('h3')
    name.textContent = plan.provider ? plan.name : 'Kendi teklifin'
    card.append(identity,name)
    for (const [title,value] of [['Hız',plan.speed ? plan.speed + ' Mbps' : '—'],
      ['Taahhüt',termText],['Aylık ortalama',money(total/12)]]) {
      const cell = document.createElement('div')
      const caption = document.createElement('small')
      caption.textContent = title
      const amount = document.createElement('b')
      amount.textContent = value
      cell.append(caption,amount)
      card.append(cell)
    }
    const details = document.createElement('div')
    details.className = 'payment'
    const toggle = document.createElement('button')
    toggle.type = 'button'
    const warning = plan.note.includes('çelişiyor') || plan.note.includes('ilanla farklı')
    function setOpen(open) {
      details.hidden = !open
      toggle.setAttribute('aria-expanded',String(open))
      toggle.textContent = open ? 'Detayı kapat −' : 'Ödeme planı +'
    }
    setOpen(warning)
    toggle.onclick = () => setOpen(details.hidden)
    const note = document.createElement('p')
    note.textContent = [plan.individual === false && 'Kurumsal',plan.gift && 'Modem hediyeli',
      plan.note,exit && 'Cayma bedeli ' + money(exit) + ' dahil.'].filter(Boolean).join(' · ')
    details.append(note)
    if (plan.individual === false) name.textContent += ' · Kurumsal'
    const annual = document.createElement('p')
    annual.textContent = 'İlk yıl toplamı ' + money(total)
    if (compare) annual.textContent += total === bill ? ' · Aynı maliyet' :
      ' · ' + money(Math.abs(total-bill)) + (total < bill ? ' tasarruf' : ' ek maliyet')
    card.append(annual,toggle)
    if (plan.url) {
      const link = document.createElement('a')
      link.href = plan.url
      link.textContent = 'Paketi incele ↗'
      link.target = '_blank'
      link.rel = 'noopener'
      card.append(link)
      if (plan.detail) {
        const source = link.cloneNode()
        source.href = plan.detail
        source.textContent = 'Ödeme planı ↗'
        details.append(source)
      }
    }
    card.append(details)
    list.append(card)
  }
}
let submitted = false
function refresh() {
  showOffers(submitted && form.matches(':valid'))
}
form.oninput = refresh
const filters = document.querySelector('.filters')
filters.oninput = refresh
byId('provider').oninput = refresh
function clearOptions() {
  for (const field of document.querySelectorAll('#provider :checked,.filters :checked')) field.checked = false
}
let sortKey = 'price'
let descending = false
function updateSort() {
  for (const button of byId('sort').children) {
    const active = button.dataset.key === sortKey
    button.setAttribute('aria-pressed',String(active))
    button.dataset.direction = active ? (descending ? 'down' : 'up') : ''
    const label = button.dataset.key === 'price' ? 'Fiyat' : 'Hız'
    button.setAttribute('aria-label',label + (active ? (descending ? ', azalan' : ', artan') : ''))
  }
}
for (const button of byId('sort').children) {
  button.onclick = () => {
    descending = sortKey === button.dataset.key && !descending
    sortKey = button.dataset.key
    updateSort()
    refresh()
  }
}
updateSort()
byId('clear').onclick = () => {
  clearOptions()
  activeSpeeds.clear()
  byId('limit').checked = false
  sortKey = 'price'
  descending = false
  updateSort()
  refresh()
}
byId('custom').oninput = clearOptions
form.onsubmit = event => {
  event.preventDefault()
  submitted = true
  refresh()
  if (matchMedia('(max-width:700px)').matches) byId('heading').scrollIntoView({block:'nearest'})
}
const operator = new URLSearchParams(location.search).get('operator')
const selected = plans.find(plan => plan.logo === operator)
if (selected) {
  activeSpeeds.clear()
  for (const field of byId('provider').querySelectorAll('input')) {
    field.checked = field.value === selected.provider
  }
}
refresh()
