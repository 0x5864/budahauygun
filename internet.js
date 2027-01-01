const byId = id => document.getElementById(id)
const currency = new Intl.NumberFormat('tr-TR', {style:'currency', currency:'TRY'})
const money = cents => currency.format(cents / 100)
const cents = id => Math.round(byId(id).valueAsNumber * 100) || 0
const plans = []

const today = new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})

// Only link to reviewed operator domains. Enuygun IDs and Hangi.net slugs are stable across refreshes.
function operatorPage({logo,id,speed}) {
  const tt = 'https://bireysel.turktelekom.com.tr/evde-internet/yeni-musteri-kampanyalari/'
  const so = 'https://www.superonline.net/ev-interneti/'
  const cable = 'https://www.turksatkablo.com.tr/tumkampanyalar-detay.aspx?q='
  switch (logo) {
    case 'turk-telekom':
      if (id >= 110 && id <= 116) return tt + 'onlinea-ozel-efsane-indirim-kampanyasi-' + speed + 'mbps'
      if (id >= 235 && id <= 241) return tt + 'onlineda-12-ay-avantaj-kampanyasi-' + speed + '-mbps'
      if (id >= 132 && id <= 138) return 'https://kurumsal.turktelekom.com.tr/iste-internet/yeni-musteri-kampanyalari/tekno-is-yerim-kampanyasi-' + speed + (speed === 500 ? 'mbps' : '-mbps')
      break
    case 'millenicom': {
      const slug = {130:'tek-fiyat-100',189:'fibermill-200',245:'fibermill-1000',246:'tek-fiyat-taahhutlu-100'}[id] ||
        (/^ml-tek-fiyat-(taahhutlu-)?(16|35)$/.test(id) && id.slice(3))
      if (slug) return 'https://www.milleni.com.tr/eviniz-icin/basvuru/internet/' + slug
      break
    }
    case 'superonline':
      if ([14,158,20,22,23,200].includes(id)) return so + 'adsl-vdsl-internet/taahhutsuz-yalin-' +
        (speed <= 16 ? 'adsl' : 'vdsl') + '-hiz-keyfi/' + speed + '-mbps-ye-kadar'
      if ([242,243].includes(id)) return so + 'fiber-internet/onlinea-ozel-fiber-hizlari-kampanyasi'
      if (id === 244) return so + 'fiber-internet/2-ay-ucretsiz-fiber-1000-mbps-hiz-firsati-kampanyasi/1000-mbps'
      if (id === 'so-kablo-100') return so + 'kablo-internet/taahhutsuz-kablo-internet-hiz-keyfi/100-mbps-ye-kadar'
      if (String(id).startsWith('so-taahhutsuz-')) return so + 'fiber-internet/taahhutsuz-fiberde-super-teklif/' + speed + '-mbps-ye-kadar'
      if (String(id).startsWith('so-ultrafiber-')) return 'https://www.superonline.net/kampanya/ultrafiber/'
      break
    case 'turksat-kablonet':
      if (id === 'kn-fiber-net-35') return 'https://www.turksatkablo.com.tr/TK-Detay%2C1077%2Ckampanyadetayi'
      if (id === 109) return cable + 'aWQ9MTk2NCZiaW5hX2lkPSZkYWlyZV9ubz0mQkJLPSZzZWJla2VUdXJ1SWQ9JmFkcmVzPQ%3D%3D-HuLqErarwOs%3D'
      if (id === 201) return cable + 'aWQ9MTk2NyZiaW5hX2lkPSZkYWlyZV9ubz0mQkJLPSZzZWJla2VUdXJ1SWQ9JmFkcmVzPQ%3D%3D-qjO3uuhxRzo%3D'
      if (id >= 206 && id <= 213) return cable + 'aWQ9MTk1NiZiaW5hX2lkPSZkYWlyZV9ubz0mQkJLPSZzZWJla2VUdXJ1SWQ9JmFkcmVzPQ%3D%3D-wad%2F31jS21I%3D'
      break
    case 'turknet':
      if ([88,247].includes(id)) return 'https://www.turk.net/gigafiber'
      break
    case 'digiturk':
      if (id === 214) return 'https://www.digiturk.com.tr/paket-detayi/kutusuz-tv-ve-internet-paketleri/internetli-eglencenin-ve-avrupanin-yildizi-paketi-kutusuz-faturali-taahhutlu'
      if (id === 222) return 'https://www.digiturk.com.tr/paket-detayi/tv-ve-internet-paketleri/internetli-eglencenin-ve-avrupanin-yildizi-paketi-faturali-taahhutlu'
      break
  }
}

const providerLists = {
  'turk-telekom':'https://bireysel.turktelekom.com.tr/evde-internet/yeni-musteri-kampanyalari/tum-yeni-musteri-kampanyalari',
  'turksat-kablonet':'https://www.turksatkablo.com.tr/tumkampanyalar.aspx',
  superonline:'https://www.superonline.net/ev-interneti/tum-kampanyalar',
  millenicom:'https://www.milleni.com.tr/eviniz-icin',
  vodafone:'https://www.vodafone.com.tr/net/fiber-internet',
  turknet:'https://www.turk.net/tarifelerimiz',
  digiturk:'https://www.digiturk.com.tr/tv-ve-internet-paketleri'
}

function commitmentLabel(plan){
  if(plan.commitment===null)return plan.months||plan.disputed?'Taahhüt toplamı doğrulanamadı':'Taahhüt yok'
  return plan.months+' ay toplamı '+money(plan.commitment)
}
function pricePlan(plan, eligibleExisting) {
  const fees = internetCosts(plan, eligibleExisting)
  const periods = plan.periods.length ? plan.periods : [[12,plan.price]]
  let note = periods.map(([months,price]) => (plan.periods.length ? months + ' ay ' : '') + money(price * 100) + '/ay').join(', sonra ') + '.'
  if (fees.mismatch) note += ' Ödeme planı ilanla farklı. Hesapta ilan fiyatı ' + money(plan.price * 100) + '/ay kullanıldı.'
  if (fees.conflict) note += ' İlan adı ve taahhüt bilgisi çelişiyor. Sağlayıcıdan doğrula.'
  if (plan.existingExtra != null) {
    note += fees.existing ? ' Mevcut müşteriye kurulum ve aktivasyon ücretsiz.' :
      ' Yeni müşteri için toplam ' + money(fees.extra) + ' kurulum ve aktivasyon 12 taksitle dahil. Damga vergisi hariç.'
    note += ' Modem dahil. Fiyat değişebilir.'
  } else if (fees.extra) {
    note += ' İlk yıl ek ücretleri dahil (' + money(fees.extra) + ').'
  }
  if (fees.modem) note += ' FTTH modem bedeli ' + money(fees.modem) + '/ay toplamlara dahil.'
  if (plan.logo === 'turk-telekom' && plan.individual === false) {
    note += ' Yeni kurumsal abone, yalın internet.'
    if (!fees.modem) note += plan.speed === 100 ? ' İşyerine kadar fiberde 85 TL/ay modem ayrıca alınır.' : ' İsteğe bağlı modem hariç.'
  }
  plan.total = fees.total
  plan.commitment = fees.commitment
  plan.firstYearExtras = fees.extra + fees.modem * 12
  plan.disputed = fees.conflict || fees.mismatch
  plan.note = note
  plan.term = fees.conflict ? 'unknown' : plan.months === 12 ? 'year' : String(plan.months || 'free')
}
function catalogPlan(row) {
  const plan = {...row}
  pricePlan(plan, false)
  if (plan.total !== null) plans.push(plan)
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
  const color = '#155784'
  button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 64 36" fill="none" stroke-linecap="round">
    <path id="arc-${speed}" d="M5 31 A27 27 0 0 1 59 31" stroke="var(--arc,#d8e0e5)" stroke-width="4" pathLength="180"/>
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
  label.append(input,logo,name === 'Turkcell Superonline' ? 'Superonline' : name)
  byId('provider').append(label)
}


const pickedPlans = new Set()
const tray = byId('tray'), matrix = byId('matrix')
function updatePicking(){
  const count = pickedPlans.size
  tray.hidden = !count
  document.body.classList.toggle('picking',Boolean(count))
  byId('chosen').textContent = count + ' / 4 tarife seçildi'
  byId('compare').disabled = count < 1
  byId('compare').textContent = count === 1 ? 'Detayları gör →' : 'Karşılaştır →'
  const drop = byId('drop')
  drop.replaceChildren(new Option('Seçilen tarifeyi çıkar',''))
  for(const p of pickedPlans) drop.add(new Option(p.provider+' · '+p.name,String(plans.indexOf(p))))
  for(const input of document.querySelectorAll('#offers .pick input')){
    const selected = pickedPlans.has(plans[Number(input.value)])
    input.checked = selected
    input.disabled = !selected && count >= 4
    input.closest('article').classList.toggle('picked',selected)
  }
}
function togglePick(plan, checked){
  if(checked && pickedPlans.size < 4) pickedPlans.add(plan)
  else if(!checked) pickedPlans.delete(plan)
  updatePicking()
}
byId('drop').onchange = e => {if(e.target.value !== '') togglePick(plans[Number(e.target.value)],false)}
byId('empty').onclick = () => {pickedPlans.clear();updatePicking()}
byId('dismiss').onclick = () => matrix.close()
function renderMatrix(){
  const selected = [...pickedPlans]
  byId('matrixTitle').textContent = selected.length === 1 ? 'Tarife detayı' : 'Tarife karşılaştırması'
  const table = document.createElement('table')
  const head = table.createTHead().insertRow()
  function cell(row, value, heading=false, best=false){
    const el = document.createElement(heading?'th':'td')
    el.textContent = value
    if(heading) el.scope = row === head?'col':'row'
    if(best) el.className = 'best'
    row.append(el)
    return el
  }
  cell(head,'Özellik',true)
  for(const p of selected){
    const th = cell(head,p.provider+' · '+p.name,true)
    const remove = document.createElement('button')
    remove.type='button';remove.textContent='Çıkar'
    remove.setAttribute('aria-label',p.provider+' '+p.name+' tarifesini çıkar')
    remove.onclick=()=>{togglePick(p,false);if(pickedPlans.size<1)matrix.close();else renderMatrix()}
    th.append(document.createElement('br'),remove)
  }
  const body=table.createTBody()
  const rows=[
    ['Aylık ortalama',p=>money(p.total/12),p=>p.total,'min'],
    ['İlk 12 ay toplamı',p=>money(p.total),p=>p.total,'min'],
    ['İndirme hızı',p=>p.speed+' Mbps',p=>p.speed,'max'],
    ['Bağlantı türü',p=>p.type||'Belirtilmemiş'],
    ['Taahhüt',p=>p.term==='unknown'?'Belirsiz':p.months?p.months+' ay':'Taahhütsüz'],
    ['Müşteri türü',p=>p.individual===false?'Kurumsal':'Bireysel'],
    ['İlk yıl ek ücretleri',p=>p.firstYearExtras || p.existingExtra != null ? money(p.firstYearExtras) : 'Belirtilmemiş'],
    ['Modem hediyesi',p=>p.gift?'Var':'Belirtilmemiş'],
    ['Taahhüt boyunca tahmini tutar',commitmentLabel],
    ['Ödeme planı',p=>p.note]
  ]
  for(const [label,format,metric,direction] of rows){
    const row=body.insertRow();cell(row,label,true)
    const values = metric ? selected.map(metric) : []
    const best = new Set(values).size > 1 ? Math[direction](...values) : null
    for(const p of selected) cell(row,format(p),false,best !== null && metric(p) === best)
  }
  const links=body.insertRow();cell(links,'Tarifeyi incele',true)
  for(const p of selected){
    const td=cell(links,'');const url=operatorPage(p)||providerLists[p.logo]
    if(url){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='İncele ↗';td.append(a)}
    else td.textContent='—'
  }
  byId('grid').replaceChildren(table)
}
byId('compare').onclick=()=>{if(pickedPlans.size>=1){renderMatrix();matrix.showModal()}}

function customerType() {
  return byId('customer').querySelector('input:checked').value
}
function matchesCustomer(plan, customer) {
  return customer === 'business' ? plan.individual === false : plan.individual !== false
}
function refresh() {
  const customer = customerType()
  const selectedSpeeds = speeds.filter(speed => activeSpeeds.has(speed))
  for (const button of gauges.children) {
    button.setAttribute('aria-pressed',String(activeSpeeds.has(Number(button.value))))
  }
  const selections = Object.fromEntries(['provider','type','term'].map(id => [id,
    [...byId(id).querySelectorAll(':checked')].map(input => input.value)]))
  const matches = (key,value) => !selections[key].length || selections[key].includes(String(value))
  const bill = byId('bill')
  const capped = bill.value !== ''
  const offers = plans.filter(plan =>
    matchesCustomer(plan, customer) &&
    (!activeSpeeds.size || activeSpeeds.has(speedTier(plan.speed))) &&
    matches('provider',plan.provider) && matches('type',plan.type) && matches('term',plan.term === 'unknown' ? 'unknown' : plan.months ? 'committed' : 'free'))
  const existing = byId('existingDsl')
  byId('dslChoice').hidden = !offers.some(plan => plan.existingExtra != null)
  for (const plan of plans) {
    if (plan.existingExtra != null) pricePlan(plan, existing.checked)
  }
  const limit = capped ? cents('bill') : Infinity
  const visible = offers.filter(plan => bill.validity.valid && Math.round(plan.total/12) <= limit)
  visible.sort((a,b) => a.total - b.total)
  byId('heading').textContent = (selectedSpeeds.length ? selectedSpeeds.map(speedLabel).join(', ') : 'Tüm hızlar') + ' · ' + visible.length + ' teklif'
  const list = byId('offers')
  list.replaceChildren()
  if (!visible.length) {
    list.textContent = bill.validity.valid ? 'Bu filtrelere uygun teklif yok. Filtreleri temizleyerek tekrar dene.' : 'Sıfır veya daha büyük bir TL tutarı gir.'
    return
  }
  if (sortKey === 'price' && descending) visible.reverse()
  if (sortKey === 'speed') visible.sort((a,b) => {
    if (!a.speed || !b.speed) return Number(!a.speed) - Number(!b.speed)
    return descending ? b.speed - a.speed : a.speed - b.speed
  })
  for (const plan of visible) {
    const card = document.createElement('article')
    const total = plan.total
    const title = document.createElement('h3')
    if (plan.logo) {
      const logo = new Image()
      logo.alt = ''
      logo.src = 'logos/internet/' + plan.logo + '.png'
      title.append(logo)
    }
    title.append(plan.provider || 'Kendi teklifin')
    const badge = document.createElement('small')
    if (plan.type) {
      badge.textContent = plan.type
    } else {
      badge.textContent = 'Belirtilmemiş'
      badge.className = 'badge-muted'
    }
    title.append(badge)
    const campaign = document.createElement('p')
    campaign.className = 'campaign'
    campaign.textContent = plan.name
    const term = plan.term === 'unknown' ? 'Taahhüt belirsiz' : plan.months ?
      plan.months + ' ay taahhüt' : plan.term === 'free' ? 'Taahhütsüz' : ''
    const specs = document.createElement('p')
    if (plan.speed) specs.className = "has-speed"
    specs.textContent = [plan.speed && plan.speed + ' Mbps',term,
      plan.individual === false && 'Kurumsal',plan.gift && 'Modem hediyeli'].filter(Boolean).join(' · ')
    const price = document.createElement('strong')
    price.textContent = money(total/12).replace(/,00$/, '')
    const unit = document.createElement('small')
    unit.textContent = '/ay'
    price.append(unit)
    price.title = 'Aylık ortalama'
    const payment = document.createElement('div')
    payment.className = 'payment'
    const isWarning = Boolean(plan.disputed || (plan.commitment === null && plan.months))
    if (isWarning) payment.classList.add('is-warning')
    const headline = plan.months ? commitmentLabel(plan) : '12 ay tahmini ' + money(total)
    const schedule = plan.periods?.length > 1 || plan.firstYearExtras || plan.existingExtra != null || plan.individual === false || plan.disputed ? plan.note : ''
    const detail = operatorPage(plan)
    const url = detail || providerLists[plan.logo]
    const extraParts = [schedule, url && !detail ? 'Operatörün paket listesi' : ''].filter(Boolean)
    if (extraParts.length) {
      const details = document.createElement('details')
      const summary = document.createElement('summary')
      summary.textContent = headline
      const noteP = document.createElement('p')
      noteP.textContent = extraParts.join(' · ')
      details.append(summary, noteP)
      payment.replaceChildren(details)
    } else {
      const line = document.createElement('p')
      line.className = 'cost-summary'
      line.textContent = headline
      payment.replaceChildren(line)
    }
    card.append(title,campaign,price,specs,payment)
    if (url) {
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.textContent = 'İncele ↗'
      link.setAttribute('aria-label',plan.provider + ' ' + (detail ? plan.name : 'paketleri') + ' incele')
      card.append(link)
    }
    const pick = document.createElement("label")
    pick.className = "pick"
    const checkbox = document.createElement("input")
    checkbox.type = "checkbox"
    checkbox.value = String(plans.indexOf(plan))
    checkbox.setAttribute("aria-label",plan.provider+" "+plan.name+" karşılaştırmak için seç")
    checkbox.onchange = () => togglePick(plan,checkbox.checked)
    pick.append(checkbox,"Karşılaştır")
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
byId('existingDsl').onchange = refresh
function pruneCustomerSelection() {
  const customer = customerType()
  for (const plan of pickedPlans) {
    if (!matchesCustomer(plan, customer)) pickedPlans.delete(plan)
  }
}
byId('customer').onchange = () => {
  pruneCustomerSelection()
  refresh()
}
function clearOptions() {
  byId('customer').querySelector('[value="personal"]').checked = true
  byId('existingDsl').checked = false
  pruneCustomerSelection()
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
  byId('bill').value = ''
  sortKey = 'price'
  descending = false
  updateSort()
  refresh()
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
