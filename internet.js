const byId = id => document.getElementById(id)
const form = document.querySelector('form')
const currency = new Intl.NumberFormat('tr-TR', {style:'currency', currency:'TRY'})
const money = cents => currency.format(cents / 100)
const cents = id => Math.round(byId(id).valueAsNumber * 100) || 0
const plans = []

function add(speed, name, term, monthly, extra = 0, months = 0, intro = 0) {
  const total = (monthly * (12 - months) + intro * months + extra) * 100
  const schedule = months ? 'İlk ' + months + ' ay ' + intro + ' TL, sonra ' : ''
  const note = schedule + monthly + ' TL/ay.' + (extra ? ' İlk yıl ek ücretleri ' + extra + ' TL dahil.' : '')
  const path = speed === 1000 ? 'rehber/1000-mbps-internet/' : 'tarifeler/' + speed + '-mbps/'
  plans.push({speed, name, term, total, note, url:'https://hangi.net/' + path})
}

for (const speed of [16,35,100]) {
  add(speed, 'Millenicom · Tek Fiyat', 'free', 869, 0, 3, 699)
  add(speed, 'Millenicom · Tek Fiyat', 'year', 799)
}
add(35, 'Türksat Kablonet · Fiber Net', 'year', 799, 0, 6, 699)
add(50, 'Superonline · Yalın VDSL Hız Keyfi', 'free', 950, 1800)
plans.push({
  speed:100, name:'Netspeed · Ultimate Fiber 100', term:'year',
  total:54990 * 4 + 89990 * 8 + 125000,
  note:'İlk 4 ay 549,90 TL, sonra 899,90 TL/ay. 1.250 TL aktivasyon ve kurulum dahil.',
  url:'https://www.netspeed.com.tr/kampanyalar/kampanya-detay'
})
add(100, 'Superonline · Kablo İnternet Hız Keyfi', 'free', 750, 1200)
add(200, 'Vodafone Net · Vodafone Fiber', 'year', 889)
add(200, 'Superonline · Fiberde Süper Teklif', 'free', 1100, 1800)
add(500, 'Superonline · Fiberde Süper Teklif', 'free', 1350, 1800)
add(1000, 'Superonline · Online’a Özel Fiber Hızları', 'year', 950)
add(1000, 'Millenicom · FiberMill', 'free', 1399)
for (const [speed, price] of [[50,1145],[200,1235],[500,1450]]) {
  add(speed, 'Türk Telekom · Online’da 12 Ay Avantaj', 'year', price, 85 * 12)
}

for (const speed of [...new Set(plans.map(plan => plan.speed))].sort((a,b) => a-b)) {
  const button = document.createElement('button')
  button.textContent = speed + ' Mbps'
  button.value = speed
  button.onclick = () => {
    byId('speed').value = speed
    refresh()
  }
  byId('quick').append(button)
}

for (const plan of plans) plan.provider = plan.name.split(' · ')[0]
for (const name of [...new Set(plans.map(plan => plan.provider))].sort((a,b) => a.localeCompare(b,'tr'))) {
  byId('provider').add(new Option(name,name))
}

function showOffers(compare) {
  const faster = byId('scope').value === 'up'
  const provider = byId('provider').value
  const budget = byId('budget')
  const sort = byId('sort').value
  const speed = byId('speed').valueAsNumber
  const term = byId('term').value
  const exit = byId('exit').validity.valid ? cents('exit') : 0
  for (const button of byId('quick').children) {
    button.setAttribute('aria-pressed', String(Number(button.value) === speed))
  }
  const offers = plans.filter(plan => byId('speed').validity.valid &&
    (faster ? plan.speed >= speed : plan.speed === speed) &&
    (!provider || provider === plan.provider) && (!term || term === plan.term))
  if (!provider && !term && byId('custom').validity.valid && cents('custom') && byId('speed').validity.valid) {
    offers.push({speed, name:'Eklediğin teklif', total:cents('custom') * 12, note:'Girdiğin aylık ortalamaya göre.'})
  }
  const limit = budget.value ? cents('budget') : Infinity
  const visible = offers.filter(plan => Math.round((plan.total + exit)/12) <= limit)
  visible.sort((a,b) => a.total - b.total)
  const result = byId('result')
  result.textContent = ''
  byId('heading').textContent = byId('speed').validity.valid ? speed + (faster ? ' Mbps ve üstü · ' : ' Mbps · ') + visible.length + ' teklif' : 'Paket hızını gir'
  const list = byId('offers')
  list.replaceChildren()
  if (!budget.validity.valid) {
    list.textContent = 'Aylık üst sınır için sıfır veya pozitif bir tutar gir.'
    return
  }
  if (!visible.length) {
    list.textContent = term || provider || budget.value ? 'Bu filtrelere uygun teklif yok. Filtreleri temizleyerek tekrar dene.' : 'Bu hızda kayıtlı teklif yok. Yukarıdan kendi teklifini ekleyebilirsin.'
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
    card.textContent = plan.name + ' · ' + plan.speed + ' Mbps'
    const badge = document.createElement('small')
    badge.textContent = plan.term === 'year' ? '12 ay taahhüt' : plan.term ? 'Taahhütsüz' : 'Özel teklif'
    const price = document.createElement('strong')
    price.textContent = money(total/12) + ' / ay ortalama'
    const note = document.createElement('p')
    note.textContent = plan.note + (exit ? ' Cayma bedeli ' + money(exit) + ' dahil.' : '')
    const annual = document.createElement('p')
    annual.textContent = 'İlk yıl toplamı ' + money(total)
    if (compare) annual.textContent += total === bill ? ' · Aynı maliyet' :
      ' · ' + money(Math.abs(total-bill)) + (total < bill ? ' tasarruf' : ' ek maliyet')
    card.append(badge, price, note, annual)
    if (plan.url) {
      const link = document.createElement('a')
      link.href = plan.url
      link.textContent = plan.url.includes('netspeed.com.tr') ? 'Netspeed’de incele ↗' : 'Hangi.net’te bu hızdaki tarifeler ↗'
      link.target = '_blank'
      link.rel = 'noopener'
      card.append(link)
    }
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
byId('clear').onclick = () => {
  for (const field of filters.querySelectorAll('select,input')) field.value = ''
  refresh()
}
byId('custom').oninput = () => {
  byId('term').value = ''
  byId('provider').value = ''
}
form.onsubmit = event => {
  event.preventDefault()
  submitted = true
  refresh()
  if (matchMedia('(max-width:700px)').matches) byId('heading').scrollIntoView({block:'nearest'})
}
refresh()
