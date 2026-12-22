// node scripts/catalog-audit.cjs [YYYY-MM-DD]  |  Node 20+
const fs = require('node:fs')
const path = require('node:path')
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8').replace(/\r\n/g,'\n')

// Parse only literal JSON declarations. Never execute catalog scripts.
function field(source,key) {
  const match = source.match(new RegExp('^const '+key+'\\s*=\\s*(.*)$','m'))
  if (!match) throw Error('Eksik alan '+key)
  const raw = match[1] === '[' ? source.slice(match.index).split(/\n\]\s*;?(?:\n|$)/,1)[0].split('=').slice(1).join('=')+']' : match[1].replace(/;$/,'')
  return JSON.parse(raw)
}
function day(value) {
  if(typeof value!=='string') return NaN
  const iso=value.replace(/^(\d\d)\.(\d\d)\.(\d{4})$/,'$3-$2-$1')
  const n=Date.parse(iso+'T00:00:00Z')
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===iso ? n/86400000 : NaN
}
const amount=n=>Number.isFinite(n)&&n>=0&&Number.isSafeInteger(Math.round(n*100))&&Math.abs(n*100-Math.round(n*100))<1e-7
function audit(mobile,home,date) {
  const today=day(date)
  if(!Number.isFinite(today)) throw Error('Geçersiz kontrol tarihi')
  const issues=[]
  function report(id,reason,error=false){issues.push({id,reason,error})}
  function freshness(id,value){
    const age=today-day(value)
    if(!Number.isFinite(age)||age<0) report(id,'Geçersiz veya ileri kontrol tarihi',true)
    else if(age>7) report(id,'Kontrol 7 günden eski')
  }
  const plans=field(mobile,'catalogData'), internet=field(home,'catalog')
  const operators=field(mobile,'networks')
  const hosts=['turkcell.com.tr','vodafone.com.tr','turktelekom.com.tr','bimcell.com.tr','pttcell.com.tr','teknosacell.com']
  const fees=field(mobile,'fees')
  if(fees.year!==new Date(today*86400000).getUTCFullYear()) report('fees','Resmî ücret yılı kontrol edilmeli')
  if(![fees.annual,fees.newLine].every(n=>Number.isSafeInteger(n)&&n>0)) report('fees','Geçersiz kuruş tutarı',true)
  freshness('internet',field(home,'checkedOn'))
  for(const [type,rows] of [['mobil',plans],['ev',internet]]){
    if(!Array.isArray(rows)||!rows.length)throw Error('Boş katalog '+type)
    const seen=new Set()
    for(const t of rows){
      const id=type+'/'+t.id
      if(!/^[\w-]+$/.test(String(t.id??''))||seen.has(id)) report(id,'Eksik, geçersiz veya tekrar eden ID',true)
      seen.add(id)
      const price=type==='mobil'?t.p:t.price
      if(!amount(price)||price===0)report(id,'Geçersiz fiyat',true)
      let url
      try{url=new URL(type==='mobil'?t.source:t.url)}catch{}
      if(url?.protocol!=='https:'||url.username||url.password)report(id,'Geçersiz HTTPS kaynağı',true)
      if(type==='mobil'){
        const host=hosts[t.op]
        if(!Number.isInteger(t.op)||!operators[t.op]||!host||!(url?.hostname===host||url?.hostname.endsWith('.'+host)))report(id,'Operatör ve kaynak uyuşmuyor',true)
        if(!Number.isFinite(t.g)||t.g<0||typeof t.pre!=='boolean'||typeof t.existing!=='boolean'||(t.pre&&t.days!==undefined&&!(Number.isInteger(t.days)&&t.days>0)))report(id,'Geçersiz kota, hat veya süre',true)
        if(t.pre&&t.days===undefined)report(id,'Paket süresi eksik, arayüz 30 gün varsayıyor')
        if(!t.closed)freshness(id,t.date)
        const h=t.history
        if(!Array.isArray(h)||!h.length||h.at(-1)?.p!==price||h.some((x,i)=>!amount(x?.p)||!x.p||!(day(x.date)<=day(t.date))||(i&&(day(x.date)<day(h[i-1].date)||x.p===h[i-1].p))))report(id,'Fiyat geçmişi tutarsız',true)
        continue
      }
      if(url&&/(^|\.)(enuygunfinans\.com|hangi\.net)$/.test(url.hostname))report(id,'Aracı kaynak, operatörden teyit gerekli')
      if(t.until==null)report(id,'Bitiş tarihi belirtilmemiş')
      else {
        const left=day(t.until)-today
        if(!Number.isFinite(left))report(id,'Geçersiz bitiş tarihi',true)
        else if(left<0)report(id,'Süresi dolmuş')
        else if(left<=14)report(id,'14 gün içinde bitiyor '+t.until)
      }
      if(t.months!=null&&(!Number.isInteger(t.months)||t.months<0)||!amount(t.extra??0))report(id,'Geçersiz taahhüt veya ek ücret',true)
      if(t.monthlyModem!==undefined&&(!amount(t.monthlyModem)||t.monthlyModem===0||t.type!=='Fiber'))report(id,'Geçersiz aylık modem bedeli',true)
      if(t.existingExtra!==undefined&&(!amount(t.existingExtra)||!amount(t.extra)||t.existingExtra>t.extra||t.logo!=='superonline'||!['ADSL','VDSL'].includes(t.type)||t.months))report(id,'Geçersiz mevcut müşteri ek ücreti',true)
      if(t.months&&/taahhütsüz/i.test(t.name))report(id,'İlan adı ve taahhüt çelişiyor')
      const p=t.periods
      if(!Array.isArray(p)||p.some(x=>!Array.isArray(x)||x.length!==2||!Number.isInteger(x[0])||x[0]<1||!amount(x[1])))report(id,'Geçersiz ödeme dönemi',true)
      else if(p.length){
        if(p[0][1]!==0&&p[0][1]!==price)report(id,'İlan fiyatı ve ilk dönem farklı')
        if(p.reduce((sum,x)=>sum+x[0],0)!==(t.months||12))report(id,'Ödeme dönemi süresi kontrol edilmeli')
      }
    }
  }
  for(const name of ['Turkcell','Vodafone','Türk Telekom','BİMcell','PTTCell','TeknosaCell']){
    const active=plans.filter(t=>!t.closed&&operators[t.op]===name)
    if(!active.length)report(name,'Aktif mobil kayıt yok')
    else if(!active.some(t=>t.pre))report(name,'Faturasız kayıt yok')
  }
  return {mobile:plans.length,home:internet.length,issues}
}
module.exports={audit}
if(require.main===module){
  const date=process.argv[2]??new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'})
  const result=audit(read('tarifeler.js'),read('internet-catalog.js'),date)
  console.log(date,'Mobil',result.mobile,'Ev interneti (ham)',result.home)
  const groups=new Map()
  for(const {id,reason,error} of result.issues){
    const key=(error?'HATA ':'İNCELE ')+reason
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(id)
    if(error)process.exitCode=1
  }
  for(const [key,ids] of groups)console.log(key,ids.length,ids.join(', '))
}
