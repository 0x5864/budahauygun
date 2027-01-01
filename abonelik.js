const byId = id => document.getElementById(id)
const tryFmt = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const money = tl => tryFmt.format(tl).replace(/,00$/, '')

const STORAGE_KEY = 'bdu_subs_basket_v1'
const isAiCloud = new URLSearchParams(location.search).get('grup') === 'ai-bulut'
const activeCatalog = subCatalog.filter(p =>
  isAiCloud ? (p.category === 'ai' || p.category === 'cloud') : (p.category === 'streaming' || p.category === 'music')
)
const activeCategories = subCategories.filter(c =>
  c.id === 'all' || (isAiCloud ? (c.id === 'ai' || c.id === 'cloud') : (c.id === 'streaming' || c.id === 'music'))
)
const activePlanTypes = subPlanTypes.filter(t =>
  t.id === 'all' || activeCatalog.some(p => p.planType === t.id)
)

const state = {
  category: 'all',
  planType: 'all',
  cardId: isAiCloud ? 'none' : 'on-dijital',
  descending: false
}

if (isAiCloud) {
  document.title = 'Yapay zekâ ve bulut depolama abonelikleri · BuDahaUygun'
  const intro = byId('intro')
  if (intro) {
    intro.querySelector('h1').innerHTML = 'Sana en uygun <em>yapay zekâ ve bulut planını bul</em>'
    intro.querySelector('p').textContent = 'ChatGPT, Claude, Gemini, Perplexity, Grok, GitHub Copilot, Midjourney, iCloud+ ve Google One fiyatlarını karşılaştır.'
  }
  const cbRow = byId('cashback')?.closest('.filter-row')
  if (cbRow) cbRow.remove()
  const noticeSum = document.querySelector('.notice-details summary')
  if (noticeSum) noticeSum.textContent = 'Fiyat kontrolü ve döviz kuru notları (01.01.2027)'
  const noticeP = document.querySelector('.notice-details .notice')
  if (noticeP) noticeP.textContent = 'App Store TR yerel fiyatları doğrudan TL listelerinden, USD bazlı araçlar (GitHub Copilot, Midjourney) 01.01.2027 TCMB referans kuru (1 USD = ₺51,70) üzerinden hesaplanmıştır. Türkiye’deki dijital cüzdan cashback kampanyaları şu an yapay zekâ ve bulut servislerini kapsamadığı için liste fiyatları gösterilir.'
  for (const a of document.querySelectorAll('.burger-primary a')) {
    if (a.getAttribute('href') === 'dijital-abonelikler.html') a.removeAttribute('aria-current')
    if (a.getAttribute('href') === 'dijital-abonelikler.html?grup=ai-bulut') a.setAttribute('aria-current', 'page')
  }
}

function loadBasket() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return new Set(Array.isArray(raw) ? raw.filter(id => activeCatalog.some(p => p.id === id)) : [])
  } catch {
    return new Set()
  }
}

const basket = loadBasket()
function saveBasket() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...basket])) } catch {}
}

function renderFilters() {
  const catEl = byId('category')
  for (const c of activeCategories) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = c.id
    btn.textContent = c.label
    btn.onclick = () => { state.category = c.id; refresh() }
    catEl.append(btn)
  }

  const typeEl = byId('planType')
  for (const t of activePlanTypes) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.value = t.id
    btn.textContent = t.label
    btn.onclick = () => { state.planType = t.id; refresh() }
    typeEl.append(btn)
  }

  const cardEl = byId('cashback')
  if (cardEl) {
    for (const c of subCashbackCards) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.value = c.id
      btn.textContent = c.label
      btn.title = c.note
      btn.onclick = () => { state.cardId = c.id; refresh() }
      cardEl.append(btn)
    }
  }
}

function singlePlanCashback(plan, card) {
  if (!card.rate || !card.eligibleServices.includes(plan.serviceId)) return 0
  return Math.min(card.monthlyCap, Number((plan.monthly * card.rate).toFixed(2)))
}

function renderBasketSummary() {
  const box = byId('subSummary')
  const selected = activeCatalog.filter(p => basket.has(p.id))
  if (!selected.length) {
    box.hidden = true
    return
  }
  box.hidden = false
  const calc = calcCardCashbackForList(selected, state.cardId)
  const bestCard = subCashbackCards
    .filter(c => c.id !== 'none')
    .map(c => calcCardCashbackForList(selected, c.id))
    .sort((a, b) => b.cashbackMonthly - a.cashbackMonthly)[0]

  const annualSave = calc.cashbackMonthly * 12
  let tip = ''
  if (calc.cashbackMonthly > 0) {
    tip = `Seçili kart (${calc.card.label.split(' ')[0]}) ile ayda <b>${money(calc.cashbackMonthly)}</b> (yılda <b>${money(annualSave)}</b>) nakit iade alırsın.`
  } else if (bestCard && bestCard.cashbackMonthly > 0) {
    tip = `İpucu: <b>${bestCard.card.label}</b> seçersen bu sepette ayda <b>${money(bestCard.cashbackMonthly)}</b> (yılda <b>${money(bestCard.cashbackMonthly * 12)}</b>) geri alabilirsin.`
  } else {
    tip = 'Seçili abonelikler için aktif kart cashback kampanyası bulunmuyor; aile veya yıllık planlarla tasarruf edebilirsin.'
  }

  box.innerHTML = `
    <div class="sub-sum-head">
      <div>
        <strong>Sepetin (${selected.length} abonelik):</strong>
        Liste <span>${money(calc.grossMonthly)}/ay</span> · Net <b>${money(calc.netMonthly)}/ay</b> (${money(calc.netMonthly * 12)}/yıl)
      </div>
      <button type="button" id="clearBasket" class="sub-clear-btn">Sepeti temizle</button>
    </div>
    <p class="sub-sum-tip">${tip}</p>
  `
  byId('clearBasket').onclick = () => { basket.clear(); saveBasket(); refresh() }
}

function updateSort() {
  const btn = byId('sortPrice')
  btn.setAttribute('aria-pressed', 'true')
  btn.dataset.direction = state.descending ? 'down' : 'up'
  btn.setAttribute('aria-label', 'Net fiyat' + (state.descending ? ', azalan' : ', artan'))
}
byId('sortPrice').onclick = () => { state.descending = !state.descending; updateSort(); refresh() }

function refresh() {
  for (const b of byId('category').children) b.setAttribute('aria-pressed', String(b.value === state.category))
  for (const b of byId('planType').children) b.setAttribute('aria-pressed', String(b.value === state.planType))
  const cbGroup = byId('cashback')
  if (cbGroup) {
    for (const b of cbGroup.children) b.setAttribute('aria-pressed', String(b.value === state.cardId))
  }

  const card = subCashbackCards.find(c => c.id === state.cardId) || subCashbackCards[0]
  const bill = byId('bill')
  const limit = bill.value !== '' ? Number(bill.value) : Infinity

  const visible = activeCatalog
    .filter(p =>
      (state.category === 'all' || p.category === state.category) &&
      (state.planType === 'all' || p.planType === state.planType)
    )
    .map(p => {
      const cb = singlePlanCashback(p, card)
      const net = Number((p.monthly - cb).toFixed(2))
      return { ...p, cb, net }
    })
    .filter(p => bill.validity.valid && p.net <= limit)

  visible.sort((a, b) => state.descending ? b.net - a.net : a.net - b.net)

  const catLabel = subCategories.find(c => c.id === state.category)?.label || 'Tümü'
  byId('heading').textContent = `${catLabel} · ${visible.length} abonelik`

  const list = byId('offers')
  list.replaceChildren()
  if (!visible.length) {
    list.textContent = bill.validity.valid
      ? 'Bu filtrelere uygun abonelik yok. Filtreleri temizleyerek tekrar dene.'
      : 'Sıfır veya daha büyük bir TL tutarı gir.'
    renderBasketSummary()
    return
  }

  for (const p of visible) {
    const el = document.createElement('article')
    if (basket.has(p.id)) el.classList.add('picked')

    const h3 = document.createElement('h3')
    const logo = new Image()
    logo.alt = ''
    logo.src = 'logos/subs/' + p.logo
    h3.append(logo, p.provider)

    const badge = document.createElement('small')
    if (p.cb > 0) {
      badge.textContent = `−${money(p.cb)} iade`
      badge.className = 'badge-cashback'
    } else if (p.people > 1) {
      badge.textContent = `${money(p.monthly / p.people)}/kişi`
    } else if (p.planType === 'annual') {
      badge.textContent = 'Yıllık peşin'
    } else if (p.planType === 'student') {
      badge.textContent = 'Öğrenci'
    } else {
      badge.textContent = 'Bireysel'
    }
    h3.append(badge)

    const campaign = document.createElement('p')
    campaign.className = 'campaign'
    campaign.textContent = p.name

    const price = document.createElement('strong')
    price.textContent = money(p.net)
    const unit = document.createElement('small')
    unit.textContent = '/ay'
    price.append(unit)
    if (p.cb > 0) {
      const orig = document.createElement('s')
      orig.className = 'orig-price'
      orig.textContent = money(p.monthly)
      price.append(orig)
    }

    const specs = document.createElement('p')
    specs.className = 'tv-specs'
    const specParts = []
    if (p.people > 1) specParts.push(`${p.people} kişi · kişi başı ${money(p.net / p.people)}/ay`)
    if (p.annualPrice) specParts.push(`Yıllık tek çekim ${money(p.annualPrice)}`)
    if (p.cb > 0) specParts.push(`${card.label.split(' ')[0]} ile %${Math.round(card.rate * 100)} iade`)
    if (!specParts.length) specParts.push(`Yıllık toplam ${money(p.net * 12)}`)
    specs.textContent = specParts.join(' · ')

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
    cb.checked = basket.has(p.id)
    cb.onchange = () => {
      if (cb.checked) basket.add(p.id)
      else basket.delete(p.id)
      saveBasket()
      el.classList.toggle('picked', cb.checked)
      renderBasketSummary()
    }
    pick.append(cb, 'Sepetime ekle')

    el.append(h3, campaign, price, specs, payment, link, pick)
    list.append(el)
  }
  renderBasketSummary()
}

byId('bill').oninput = refresh
byId('clear').onclick = () => {
  state.category = 'all'
  state.planType = 'all'
  state.cardId = isAiCloud ? 'none' : 'on-dijital'
  state.descending = false
  byId('bill').value = ''
  updateSort()
  refresh()
}

renderFilters()
updateSort()
refresh()
