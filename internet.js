const byId = id => document.getElementById(id)
const form = document.querySelector('form')
const currency = new Intl.NumberFormat('tr-TR', {style:'currency', currency:'TRY'})
const money = cents => currency.format(cents / 100)
const cents = id => Math.round(byId(id).valueAsNumber * 100)

function showOffers(compare) {
  const speed = byId('speed').valueAsNumber
  const plans = []
  if ([16,35,100].includes(speed)) {
    plans.push({
      name:'Millenicom · Tek Fiyat', total:69900 * 12,
      note:'Taahhütsüz. Aylık 699 TL kampanya fiyatı.',
      url:'https://www.milleni.com.tr/eviniz-icin/basvuru/internet/tek-fiyat-' + speed
    })
  }
  if (speed === 100) {
    plans.push({
      name:'Netspeed · Tek Fiyat', total:54990 * 4 + 89990 * 8,
      note:'12 ay kalma sözüyle ilk 4 ay 549,90 TL, sonraki 8 ay 899,90 TL.',
      url:'https://www.netspeed.com.tr/'
    })
  }
  if (compare && byId('custom').value) {
    plans.push({name:'Eklediğin teklif', total:cents('custom') * 12, note:'Girdiğin aylık ortalamaya göre.'})
  }
  plans.sort((a,b) => a.total - b.total)
  byId('result').textContent = ''
  byId('heading').textContent = byId('speed').checkValidity() ? speed + ' Mbps’ye kadar teklifler' : 'Paket hızını gir'
  const list = byId('offers')
  list.replaceChildren()
  if (!plans.length) {
    list.textContent = 'Bu hızda kayıtlı teklif yok. Aynı hızda aldığın bir teklifi yukarıdan ekleyebilirsin.'
    return
  }
  if (compare) {
    const diff = cents('bill') * 12 - plans[0].total
    byId('result').textContent = diff === 0 ? 'Aylık bedelin listedeki en düşük fiyatla aynı.' :
      'Listedeki en düşük fiyata göre ayda ortalama ' + money(Math.abs(diff)/12) +
      ', yılda ' + money(Math.abs(diff)) + (diff > 0 ? ' fazla' : ' daha az') + ' ödüyorsun.'
  }
  for (const plan of plans) {
    const card = document.createElement('article')
    card.textContent = plan.name
    const price = document.createElement('strong')
    price.textContent = money(plan.total/12) + ' / ay ortalama'
    const note = document.createElement('p')
    note.textContent = plan.note + ' 12 aylık toplam ' + money(plan.total)
    card.append(price,note)
    if (plan.url) {
      const link = document.createElement('a')
      link.href = plan.url
      link.textContent = 'Kampanyayı incele ↗'
      link.target = '_blank'
      link.rel = 'noopener'
      card.append(link)
    }
    list.append(card)
  }
}
form.oninput = () => showOffers(false)
form.onsubmit = event => {
  event.preventDefault()
  showOffers(true)
  if (matchMedia('(max-width:700px)').matches) byId('result').scrollIntoView({block:'nearest'})
}
showOffers(false)
