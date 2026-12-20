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

for (const speed of speeds) {
  byId('speed').add(new Option(speedLabel(speed),speed,false,speed === 100))
  byId('scope').add(new Option(speedLabel(speed),String(speed)))
}
for (const name of [...new Set(plans.map(plan => plan.provider))].sort((a,b) => a.localeCompare(b,'tr'))) {
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.value = name
  label.append(input,name)
  byId('provider').append(label)
}

function showOffers(compare) {
  const all = byId('scope').value === 'all'
  const faster = byId('scope').value === 'up'
  const providers = [...document.querySelectorAll('#provider :checked')].map(input => input.value)
  const type = byId('type').value
  const audience = byId('audience').value
  const gift = byId('gift').value
  const restricted = providers.length || type || audience || gift
  const budget = byId('budget')
  const sort = byId('sort').value
  const speed = Number(byId('speed').value)
  const term = byId('term').value
  const exit = byId('exit').validity.valid ? cents('exit') : 0
  const offers = plans.filter(plan => byId('speed').validity.valid &&
    (all || (faster ? plan.speed >= speed : speedTier(plan.speed) === speed)) &&
    (!providers.length || providers.includes(plan.provider)) &&
    (!type || type === plan.type) && (!gift || gift === String(plan.gift)) &&
    (!audience || audience === String(plan.individual ?? true)) && (!term || term === plan.term))
  if (!restricted && !term && byId('custom').validity.valid && cents('custom') && byId('speed').validity.valid) {
    offers.push({speed, name:'Eklediğin teklif', total:cents('custom') * 12, note:'Girdiğin aylık ortalamaya göre.'})
  }
  const limit = budget.value ? cents('budget') : Infinity
  const visible = offers.filter(plan => Math.round((plan.total + exit)/12) <= limit)
  visible.sort((a,b) => a.total - b.total)
  const result = byId('result')
  result.textContent = ''
  byId('heading').textContent = byId('speed').validity.valid ? (all ? 'Tüm hızlar · ' : (faster ? speed + ' Mbps ve üstü' : speedLabel(speed)) + ' · ') + visible.length + ' teklif' : 'Paket hızını gir'
  const list = byId('offers')
  list.replaceChildren()
  if (!budget.validity.valid) {
    list.textContent = 'Aylık üst sınır için sıfır veya pozitif bir tutar gir.'
    return
  }
  if (!visible.length) {
    list.textContent = term || restricted || budget.value ? 'Bu filtrelere uygun teklif yok. Filtreleri temizleyerek tekrar dene.' : 'Bu hızda kayıtlı teklif yok. Yukarıdan kendi teklifini ekleyebilirsin.'
    return
  }
  const bill = cents('bill') * 12
  if (compare) {
    const diff = bill - visible[0].total - exit
    result.textContent = diff === 0 ? 'En ucuz teklifle ilk yıl maliyetin aynı.' :
      (diff > 0 ? 'En ucuz teklifle' : 'Mevcut paketinde') + ' ilk yıl ' + money(Math.abs(diff)) +
      ' daha az ödersin. Aylık ortalama fark ' + money(Math.abs(diff)/12) + '.'
  }
  if (sort === 'high') visible.reverse()
  if (sort === 'fast') visible.sort((a,b) => b.speed - a.speed)
  if (sort === 'slow') visible.sort((a,b) => a.speed - b.speed)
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
    card.append(identity)
    for (const [title,value] of [['Hız',plan.speed + ' Mbps'],['Limit',plan.limit || '—'],
      ['Taahhüt',termText],['Aylık ortalama',money(total/12)]]) {
      const cell = document.createElement('div')
      const caption = document.createElement('small')
      caption.textContent = title
      const amount = document.createElement('b')
      amount.textContent = value
      cell.append(caption,amount)
      card.append(cell)
    }
    const details = document.createElement('details')
    const summary = document.createElement('summary')
    summary.textContent = [plan.provider ? plan.name : 'Kendi teklifin',plan.type,
      plan.individual === false && 'Kurumsal',plan.gift && 'Modem hediyeli'].filter(Boolean).join(' · ')
    const note = document.createElement('p')
    note.textContent = plan.note + (exit ? ' Cayma bedeli ' + money(exit) + ' dahil.' : '')
    details.append(summary,note)
    if (plan.note.includes('çelişiyor') || plan.note.includes('ilanla farklı')) details.open = true
    const annual = document.createElement('p')
    annual.textContent = 'İlk yıl toplamı ' + money(total)
    if (compare) annual.textContent += total === bill ? ' · Aynı maliyet' :
      ' · ' + money(Math.abs(total-bill)) + (total < bill ? ' tasarruf' : ' ek maliyet')
    card.append(details,annual)
    if (plan.url) {
      const link = document.createElement('a')
      link.href = plan.url
      link.textContent = 'Tarife detayı ↗'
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
    list.append(card)
  }
}
let submitted = false
function refresh() {
  showOffers(submitted && form.matches(':valid'))
}
form.oninput = event => {
  if (event.target.id === 'speed') byId('scope').value = ''
  refresh()
}
byId('scope').oninput = event => {
  if (Number(event.target.value)) byId('speed').value = event.target.value
}
const filters = document.querySelector('.filters')
filters.oninput = refresh
byId('sort').onchange = refresh
const desktop = matchMedia('(min-width:801px)')
function setPanel() {
  byId('panel').open = desktop.matches
}
desktop.onchange = setPanel
setPanel()
byId('clear').onclick = () => {
  for (const field of filters.querySelectorAll('select,input')) {
    if (field.type === 'checkbox') field.checked = false
    else field.value = ''
  }
  byId('sort').value = ''
  refresh()
}
byId('custom').oninput = () => {
  byId('term').value = ''
  for (const field of filters.querySelectorAll('input:checked')) field.checked = false
  for (const field of filters.querySelectorAll('select')) field.value = ''
}
form.onsubmit = event => {
  event.preventDefault()
  submitted = true
  refresh()
  if (matchMedia('(max-width:700px)').matches) byId('heading').scrollIntoView({block:'nearest'})
}
const operator = new URLSearchParams(location.search).get('operator')
const selected = plans.find(plan => plan.logo === operator)
if (selected) {
  byId('scope').value = 'all'
  for (const field of byId('provider').querySelectorAll('input')) {
    field.checked = field.value === selected.provider
  }
}
refresh()
