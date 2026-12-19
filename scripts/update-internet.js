const assert = require('node:assert/strict')
const fs = require('node:fs')
const today = new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})
const netspeed = 'https://www.netspeed.com.tr/kampanyalar/kampanya-detay'
const enuygun = 'https://www.enuygunfinans.com/internet-baglantilari/'

async function download(url) {
  const response = await fetch(url,{signal:AbortSignal.timeout(30000), headers:{"Accept-Language":"tr-TR"}}).catch(error => { throw new Error(url + " " + (error.cause?.message || error.message)) })
  assert(response.ok, url + ' HTTP ' + response.status)
  return response.text()
}

function enuygunRows(html) {
  const data = JSON.parse(html.match(/id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)[1])
  const rows = data.props.pageProps.landing.body.find(block =>
    block.ComponentUiDynamicComponentCreditCardsResponse?.data?.[0]?.internet_label
  ).ComponentUiDynamicComponentCreditCardsResponse.data
  assert(rows.length >= 50 && new Set(rows.map(row => row.id)).size === rows.length)
  return rows.map(x => ({
    id:Number(x.id), provider:x.provider.name, logo:x.provider.slug, name:x.name,
    speed:x.speed, type:x.internet_type || '', months:x.commitment, individual:x.individual,
    gift:x.modemGift, price:x.price, periods:x.prices.map(p => [p.month,p.price]),
    url:enuygun + x.provider.slug + '/' + x.slug + '/', until:x.lastApplyDate,
    limit:x.quota == null ? 'Limitsiz' : String(x.quota)
  }))
}

// Use the itemized schedule for overlapping offers, including setup and modem fees.
const overlap = new Map([
  ['so-yalin-vdsl-50',23],['ml-tek-fiyat-100',130],['vf-fiber-200',157],
  ['so-online-fiber-1000',243],['ml-fibermill-1000',245],['ml-tek-fiyat-taahhutlu-100',246],
  ['tt-12ay-avantaj-50',237],['tt-12ay-avantaj-200',239],['tt-12ay-avantaj-500',240]
])
function addHangi(rows,html) {
  const data = JSON.parse(html.match(/const VERI = (.*?);\s*$/m)[1])
  const ids = ['ml-tek-fiyat-16','ml-tek-fiyat-35','ml-tek-fiyat-taahhutlu-16',
    'ml-tek-fiyat-taahhutlu-35','kn-fiber-net-35','so-kablo-100','so-taahhutsuz-200',
    'so-taahhutsuz-500','so-ultrafiber-2g','so-ultrafiber-5g','so-ultrafiber-10g']
  for (const id of [...ids,...overlap.keys()]) {
    const x = data.find(item => item.id === id)
    if (!x) continue
    const periods = [1,2,3].map(n => [x['k'+n+'s'],x['k'+n+'u']]).filter(([n]) => n)
    const extra = x.kur + x.mo * 12
    assert.equal(periods.reduce((sum,[n,p]) => sum+n*p,extra), x.toplam)
    const detail = 'https://hangi.net/tarifeler/' + x.dts + '/'
    const match = rows.find(row => row.id === overlap.get(id))
    if (match) {
      assert.equal(match.speed,x.hiz)
      Object.assign(match,{periods,extra,price:periods[0][1],detail})
    } else {
      const [provider,logo] = {ML:['Millenicom','millenicom'],KN:['Türksat Kablo','turksat-kablonet'],
        SO:['Turkcell Superonline','superonline']}[x.kod] || [x.op,x.slug]
      rows.push({id,provider,logo,name:x.ad,speed:x.hiz,months:x.ta,periods,extra,
        price:periods[0][1],url:detail,type:/fiber/i.test(x.ad) ? 'Fiber' : ''})
    }
  }
  assert(rows.some(row => row.detail))
}

function netspeedRow(html) {
  const text = html.replace(/<[^>]*>/g,'').replace(/\s+/g,' ')
  const amount = pattern => Number(text.match(pattern)[1].replaceAll('.','').replace(',','.'))
  const price = amount(/İlk 4 ay ([\d.,]+) ₺/)
  const next = amount(/Sonraki 8 ay ([\d.,]+) ₺/)
  const extra = amount(/aktivasyonu ve kurulum.*?vergiler dahil ([\d.,]+) TL/)
  assert(text.includes('100 Mbps'))
  return {id:'netspeed',provider:'Netspeed',logo:'netspeed',name:'Ultimate Fiber 100',
    speed:100,months:12,price,periods:[[4,price],[8,next]],extra,url:netspeed}
}

async function update() {
  const [page,h,n] = await Promise.all([download(enuygun+'tarife-karsilastir/'),
    download('https://hangi.net/tarifeler/'),download(netspeed)])
  const rows = enuygunRows(page)
  addHangi(rows,h)
  rows.push(netspeedRow(n))
  for (const row of rows) {
    assert(row.provider && row.name && /^[a-z0-9-]+$/.test(row.logo))
    assert(Number.isInteger(row.speed) && row.speed > 0 && Number.isFinite(row.price) && row.price > 0)
    assert(row.extra == null || (Number.isFinite(row.extra) && row.extra >= 0))
    assert(row.periods.every(([m,p]) => Number.isInteger(m) && m > 0 && Number.isFinite(p) && p >= 0))
    assert(!row.periods.length || row.periods.reduce((sum,[m]) => sum+m,0) >= 12)
    assert(!row.until || /^\d{4}-\d{2}-\d{2}$/.test(row.until))
  }
  const active = rows.filter(row => !row.until || row.until >= today)
  assert(active.length >= 40)
  const output = 'const checkedOn = "' + today + '"\nconst catalog = [\n  ' +
    active.map(row => JSON.stringify(row)).join(',\n  ') + '\n]\n'
  fs.writeFileSync('internet-catalog.js.tmp',output)
  fs.renameSync('internet-catalog.js.tmp','internet-catalog.js')
  console.log(today,active.length,'offers')
}
update().catch(error => {console.error(error); console.error("::error::" + error.stack.split("\n").slice(0,3).join(" ")); process.exitCode = 1})
