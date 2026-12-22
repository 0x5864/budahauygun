'use strict';
const STORAGE_KEY='budahauygun:takip:v1';
const DAY=86400000;
const amount=n=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=999999&&Math.abs(n*100-Math.round(n*100))<1e-7;
const idOK=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
function epochDay(iso){
  if(typeof iso!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(iso))return NaN;
  const n=Date.parse(iso+'T00:00:00Z');
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===iso?n/DAY:NaN;
}
const isoDay=n=>new Date(n*DAY).toISOString().slice(0,10);
const trDate=s=>s.split('-').reverse().join('.');
function istanbulToday(now=new Date()){
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));
  return parts.year+'-'+parts.month+'-'+parts.day;
}
function field(text,key){
  const match=text.match(new RegExp('^const '+key+'\\s*=\\s*([^\\r\\n]*)','m'));
  if(!match)throw Error('Katalog okunamadı');
  const raw=match[1]==='['?text.slice(match.index).match(/^[^\r\n]*\[\r?\n([\s\S]*?)\r?\n\]/)?.[1]:null;
  return JSON.parse(raw!==null&&raw!==undefined?'['+raw+']':match[1].replace(/;$/,''));
}
function parseCatalog(text){
  const names=field(text,'networks'),plans=field(text,'catalogData');
  if(!Array.isArray(names)||!names.every(n=>typeof n==='string')||!Array.isArray(plans)||!plans.length)throw Error('Katalog geçersiz');
  const ids=new Set();
  for(const t of plans){
    if(!t||!idOK(t.id)||ids.has(t.id)||!Number.isInteger(t.op)||typeof names[t.op]!=='string'||typeof t.name!=='string')throw Error('Katalog kimliği geçersiz');
    ids.add(t.id);
  }
  return {names,plans};
}
const period=t=>t.pre?(t.days||30)+' gün':'ay';
const active=t=>!!t&&!t.closed&&amount(t.p)&&typeof t.pre==='boolean'&&(!t.pre||Number.isInteger(t.days||30)&&(t.days||30)>0)&&Number.isFinite(t.g)&&t.g>=0;
const fingerprint=t=>JSON.stringify([t.op,t.name,t.g,t.pre,period(t),t.months,t.minutes,t.sms,t.existing,t.eligibility??null,t.group??null,t.condition??null]);
const label=(t,names)=>names[t.op]+' · '+t.name+' · '+t.g+' GB · '+(t.pre?'Faturasız':'Faturalı');
function createWatch(t,names,target){
  if(!active(t)||!amount(target))throw Error('Geçersiz hedef');
  return {id:t.id,label:label(t,names),base:t.p,target,period:period(t),signature:fingerprint(t)};
}
function evaluate(w,t){
  if(!t)return {kind:'unavailable',text:'Katalogda bulunamadı. Teklifin kapandığı doğrulanmadı.'};
  if(!active(t))return {kind:'unavailable',text:t.closed?'Teklif kapanmış.':'Paket ücreti doğrulanamıyor.'};
  if(fingerprint(t)!==w.signature)return {kind:'unavailable',text:'Paketin içeriği veya koşulları değişmiş. Yeni koşulları kontrol edip tekrar takibe al.'};
  return {kind:t.p<=w.target?'reached':'pending',delta:Math.round((t.p-w.base)*100)/100,text:t.p<=w.target?'Katalogda hedefe ulaştı.':'Hedef fiyat henüz görülmedi.'};
}
function reminderInfo(r,today){
  const e=epochDay(r?.end),now=epochDay(today),lead=r?.lead;
  if(!Number.isFinite(e)||!Number.isFinite(now)||![7,14,30].includes(lead))return null;
  if(e<now)return {expired:true,left:e-now};
  return {expired:false,left:e-now,date:isoDay(Math.max(e-lead,now)),late:e-lead<now};
}
function calendar(r,today,now=new Date()){
  const info=reminderInfo(r,today);
  if(!info||info.expired)throw Error('Hatırlatma tarihi geçmiş');
  const compact=s=>s.replace(/-/g,'');
  const stamp=now.toISOString().replace(/[-:]|\.\d{3}/g,'');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//BuDahaUygun//Hatirlatma//TR','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:taahhut-'+compact(r.end)+'-'+r.lead+'@budahauygun','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+compact(info.date),'DTEND;VALUE=DATE:'+compact(isoDay(epochDay(info.date)+1)),'SUMMARY:Taahhut bitisini kontrol et','DESCRIPTION:Taahhut bitis tarihi: '+trDate(r.end),'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT0M','DESCRIPTION:Taahhut bitisini kontrol et','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
function readState(raw){
  try{
    const value=JSON.parse(raw),seen=new Set();
    const watches=(Array.isArray(value?.watches)?value.watches:[]).filter(w=>{
      if(!w||!idOK(w.id)||seen.has(w.id)||!amount(w.base)||!amount(w.target)||typeof w.label!=='string'||w.label.length>300||typeof w.period!=='string'||!(/^(ay|\d+ gün)$/).test(w.period)||typeof w.signature!=='string'||w.signature.length>5000)return false;
      seen.add(w.id);return true;
    }).slice(0,20);
    const r=value?.reminder,reminder=Number.isFinite(epochDay(r?.end))&&[7,14,30].includes(r?.lead)?{end:r.end,lead:r.lead}:null;
    return {watches,reminder};
  }catch{return {watches:[],reminder:null};}
}
if(typeof module!=='undefined')module.exports={amount,epochDay,istanbulToday,parseCatalog,period,createWatch,evaluate,reminderInfo,calendar,readState};
if(typeof document!=='undefined'){
  const $=id=>document.getElementById(id);
  const money=n=>new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(n)+' TL';
  let state=readState(null),data=null,storageOK=true;
  try{state=readState(localStorage.getItem(STORAGE_KEY));}catch{storageOK=false;}
  function persist(){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;}
    if(!storageOK)$('privacy').textContent='Tarayıcı kalıcı depolamaya izin vermiyor. Kayıtlar yalnız açık sayfada kullanılabilir; sayfayı kapatınca kaybolabilir. Takvim dosyası yine indirilebilir.';
    return storageOK;
  }
  if(!storageOK)$('privacy').textContent='Tarayıcı kalıcı depolamaya izin vermiyor; bu oturumdaki kayıtlar kapanınca kaybolabilir.';
  const node=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el;};
  const selected=()=>data?.plans.find(t=>t.id===$('plan').value);
  function official(url){
    try{const u=new URL(url);return u.protocol==='https:'&&['turkcell.com.tr','vodafone.com.tr','turktelekom.com.tr','bimcell.com.tr','pttcell.com.tr','teknosacell.com.tr'].some(d=>u.hostname===d||u.hostname.endsWith('.'+d))&&!u.username&&!u.password?u.href:null;}catch{return null;}
  }
  function renderSelection(){
    const t=selected();
    $('selectionDetails').textContent=t?money(t.p)+' / '+period(t)+' · '+(t.months?t.months+' ay taahhüt':'Taahhütsüz')+' · '+(t.condition||'Koşulları operatörden kontrol et.'):'';
    $('saveWatch').disabled=!active(t);
    $('periodHint').textContent=t?'Hedef '+period(t)+' başına paket ücreti. Hat ve diğer ek ücretler dahil değildir.':'Hedef, seçilen paketin kendi ücret dönemi içindir. Ek ücretler dahil değildir.';
  }
  function renderWatches(){
    const list=$('watches');list.replaceChildren();
    if(!state.watches.length)list.append(node('p','Henüz takip ettiğin tarife yok.','hint'));
    for(const w of state.watches){
      const card=node('article','','watch'),heading=node('div','','row');
      heading.append(node('strong',w.label));
      const remove=node('button','Kaldır','remove');remove.type='button';remove.setAttribute('aria-label',w.label+' takibini kaldır');
      remove.addEventListener('click',()=>{state.watches=state.watches.filter(x=>x.id!==w.id);persist();renderWatches();$('watchFeedback').textContent='Takip kaldırıldı.';});
      heading.append(remove);card.append(heading,node('p','Hedef '+money(w.target)+' / '+w.period+' · İlk kayıt '+money(w.base)+' / '+w.period));
      if(!data)card.append(node('p','Katalog okunamadı veya henüz yükleniyor. Fiyat karşılaştırması yapılamıyor.','status unavailable'));
      else{
        const t=data.plans.find(x=>x.id===w.id),result=evaluate(w,t);
        card.append(node('p',result.text,'status '+result.kind));
        if(result.kind!=='unavailable'){
          const change=result.delta===0?'İlk kayıtla aynı':(result.delta>0?'+':'−')+money(Math.abs(result.delta))+' değişim';
          card.append(node('strong',money(t.p)+' / '+period(t)),node('p',change+' · Son kaynak kontrolü: '+(t.date||'Belirtilmemiş')));
        }
        const href=official(t?.source);
        if(href){const link=node('a','Resmî teklif koşulları');link.href=href;link.target='_blank';link.rel='noopener noreferrer';card.append(link);}
      }
      list.append(card);
    }
  }
  async function refresh(){
    $('refresh').disabled=true;$('saveWatch').disabled=true;$('plan').disabled=true;
    const previous=$('plan').value;
    $('catalogStatus').textContent='Katalog kontrol ediliyor…';
    try{
      const response=await fetch('tarifeler.js',{cache:'no-store'});
      if(!response.ok)throw Error('HTTP '+response.status);
      data=parseCatalog(await response.text());
      $('plan').replaceChildren(new Option('Tarife seç',''));
      for(const t of data.plans.filter(active))$('plan').add(new Option(label(t,data.names)+' · '+money(t.p)+'/'+period(t),t.id));
      $('plan').value=previous;$('plan').disabled=false;
      $('catalogStatus').textContent=data.plans.filter(active).length+' teklif · Katalog yeniden okundu. Anlık operatör sorgusu değildir.';
    }catch{
      data=null;$('plan').replaceChildren(new Option('Katalog kullanılamıyor',''));
      $('catalogStatus').textContent='Katalog yüklenemedi. Kayıtların korunuyor; tekrar kontrol et.';
    }finally{$('refresh').disabled=false;renderSelection();renderWatches();}
  }
  $('plan').addEventListener('change',()=>{const t=selected();$('target').value=t?t.p:'';renderSelection();});
  $('refresh').addEventListener('click',refresh);
  $('watchForm').addEventListener('submit',event=>{
    event.preventDefault();const t=selected(),target=$('target').valueAsNumber;
    if(!active(t)||!amount(target))return;
    const existing=state.watches.find(w=>w.id===t.id);
    if(!existing&&state.watches.length>=20){$('watchFeedback').textContent='En fazla 20 tarife takip edebilirsin.';return;}
    const next=createWatch(t,data.names,target);
    if(existing&&existing.signature===next.signature)next.base=existing.base;
    state.watches=[...state.watches.filter(w=>w.id!==next.id),next];
    $('watchFeedback').textContent=persist()?'Takip kaydedildi.':'Takip yalnız bu oturumda kaydedildi.';
    renderWatches();
  });
  function renderReminder(){
    const r=state.reminder,info=reminderInfo(r,istanbulToday());
    $('removeReminder').hidden=!r;$('download').disabled=!info||info.expired;
    $('endDate').min=istanbulToday();
    if(!r||!info){$('reminderResult').textContent='Henüz hatırlatma eklemedin.';return;}
    $('endDate').value=r.end;$('lead').value=String(r.lead);
    $('reminderResult').textContent=info.expired?'Taahhüt bitiş tarihi '+trDate(r.end)+' geçti. Yeni tarih seçebilirsin.':
      'Bitiş: '+trDate(r.end)+' · '+(info.left===0?'Bugün bitiyor.':info.left+' gün kaldı.')+' Hatırlatma: '+trDate(info.date)+(info.late?' (seçilen süre geçtiği için bugün).':'.')+(!storageOK?' Yalnız bu oturumda saklandı.':'');
  }
  $('reminderForm').addEventListener('submit',event=>{
    event.preventDefault();const r={end:$('endDate').value,lead:Number($('lead').value)},info=reminderInfo(r,istanbulToday());
    if(!info||info.expired){$('reminderResult').textContent='Bugün veya ileri bir tarih seç.';return;}
    state.reminder=r;persist();renderReminder();
  });
  $('removeReminder').addEventListener('click',()=>{state.reminder=null;persist();$('endDate').value='';renderReminder();});
  $('download').addEventListener('click',()=>{
    try{
      const blob=new Blob([calendar(state.reminder,istanbulToday())],{type:'text/calendar;charset=utf-8'});
      const href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='taahhut-hatirlatma.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);
    }catch{$('reminderResult').textContent='Takvim dosyası oluşturulamadı. Geçerli bir gelecek tarihi seç.';}
  });
  renderReminder();renderWatches();refresh();
}
