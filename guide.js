;(()=>{
const shared=(params.get('liste')||'').split(',').slice(0,3).map(id=>offers.find(t=>t.id===id)).filter(Boolean)
if(selected||operator>=0)return
const root=el('assistant'),panel=el('journey')
root.hidden=false
const questions=['Hattınla ilgili planın ne?','Ne kadar internet gerekiyor?','Aylık bütçen ne kadar?','Senin için neler önemli?','Hangi operatörleri düşünüyorsun?']
const kinds={all:'Henüz karar vermedim',port:'Numaramı taşıyacağım',stay:'Operatörümde kalacağım',new:'Yeni hat alacağım'}
const benefits={'Sosyal':'Sınırsız Sosyal','Eğlence':'Sınırsız Eğlence','TikTok':'Sınırsız TikTok'}
const uses=['Mesajlaşma','Günlük kullanım','Sosyal medya','Video','Yoğun kullanım','İnternet paylaşımı']
const defaults=()=>({kind:'all',current:'',ageBand:'',minGB:'',mins:'',sms:'',term:'',type:'',budget:'',paid:'',quote:'',quota:'',ops:[],extras:[]})
let state=defaults(),step=0,mode='find'
const field=(id,title,required=false,max=99999)=>`<label>${title}<input type="number" min="0.01" max="${max}" step="0.01" inputmode="decimal" data-field="${id}" value="${state[id]}" ${required?'required':''}></label>`
function options(id,values,large=false){
 return '<div class="'+(large?'choices':'compact')+'">'+values.map(([v,label,note])=>{
  const active=Array.isArray(state[id])?state[id].includes(String(v)):state[id]===String(v)
  return `<button type="button" data-key="${id}" data-value="${v}" aria-pressed="${active}">${label}${note?'<small>'+note+'</small>':''}</button>`
 }).join('')+'</div>'
}
const operators=networks.map((n,i)=>[i,`<img width="23" height="22" alt="" src="logos/${slugs[i]}.png">${n}`])
function form(){
 switch(step){
 case 0:return (mode==='find'?'':'<p>'+ (mode==='offer'?'Yenileme teklifini üçüncü adımda gireceksin. Önce hangi alternatifleri karşılaştıralım?':'Üçüncü adımda faturanı girerek yıllık farkı görebilirsin.')+'</p>')+options('kind',[['port',kinds.port,'Numaram aynı kalsın'],['new',kinds.new,'Yeni numara alacağım'],['stay',kinds.stay,'Mevcut hat teklifleri'],['all',kinds.all,'Tüm işlemleri göster']],true)+
 (state.kind==='new'?'':'<h3>Şu anki operatörün</h3>'+options('current',[['','Belirtmedim'],...operators]))+
 '<h3>Yaş aralığın</h3>'+options('ageBand',Array.from(el('ageBand').options,o=>[o.value,o.text]))+'<small>Yaşını seçmezsen yaş sınırı olan tarifeleri önermeyiz.</small>'
 case 1:return options('minGB',[5,10,20,30,50,80].map((v,i)=>[v,v+' GB',uses[i]]),true)+field('minGB','En az internet (GB)',false,9999)+'<small>Kullanım örnekleri yaklaşık değerlerdir. Boş bırakırsan kota sınırı uygulanmaz.</small>'
 case 2:return options('budget',[['','Sınır yok'],...[250,350,450,550,650,750,1000].map(v=>[v,v+' TL'])])+field('budget','Aylık üst sınır (TL)')+field('paid','Şu anki toplam aylık faturan (TL)',mode!=='find')+
 (mode==='offer'?field('quote','Yenileme teklifinin tüm ücretler dahil aylık tutarı (TL)',true)+field('quota','Teklifteki internet (GB)',true,9999):'')+'<small>Aylık üst sınırı yıllık maliyetin 12’ye bölünmüş haliyle karşılaştırıyoruz.</small>'
 case 3:return '<h3>Hat tipi</h3>'+options('type',[['','Fark etmez'],['Faturalı','Faturalı'],['Faturasız','Faturasız']])+
 '<h3>Taahhüt</h3>'+options('term',[['','Fark etmez'],[0,'Taahhütsüz'],[12,'12 ay']])+
 '<h3>En az konuşma</h3>'+options('mins',[['','Fark etmez'],[500,'500 dk'],[1000,'1.000 dk'],[1500,'1.500 dk'],[3000,'3.000 dk']])+
 '<h3>En az SMS</h3>'+options('sms',[['','Fark etmez'],[100,'100 SMS'],[250,'250 SMS'],[1000,'1.000 SMS']])+
 '<h3>Tercih ettiğin avantajlar</h3>'+options('extras',Object.keys(benefits).map(v=>[v,'Sınırsız '+v]))+'<small>Bu tercihler sıralamayı etkiler. Sınırsız kullanım yalnızca kampanyadaki uygulamaları kapsar.</small>'
 case 4:return '<p>Birden çok operatör seçebilirsin. Seçmezsen hepsini değerlendiririz.</p>'+options('ops',operators.filter(([i])=>state.current===''||(state.kind==='stay'?String(i)===state.current:state.kind!=='port'||String(i)!==state.current)))+'<button data-action="all">Tümü</button>'
 }
}
const cost=t=>annualCost(t,state.kind)
const bonus=t=>state.extras.some(x=>t.name.includes(benefits[x]))
function pool(){
 const get=id=>id==='budget'?'':id==='minGB'&&mode==='offer'?Math.max(+state.minGB,+state.quota):state[id]??''
 return offers.filter(t=>(!t.eligibility||state.ageBand!=='')&&(!state.ops.length||state.ops.includes(String(t.op)))&&fits(t,get))
 .sort((a,b)=>cost(a)-cost(b))
}
const within=t=>!state.budget||cost(t)<=Math.round(+state.budget*100)*12
function count(){
 const all=pool(),n=all.filter(within).length
 el('liveCount').textContent=n+' uygun tarife'+(all.length&&!n?' · En düşük ortalama '+money(Math.ceil(cost(all[0])/12)):'')
}
function draw(){
 root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 if(step===5)return results()
 panel.innerHTML=`<b>Adım ${step+1} / 5</b><progress aria-label="İlerleme" value="${step+1}" max="5"></progress><h2>${questions[step]}</h2>${form()}<div class="foot"><button data-action="back">${step?'← Geri':'Sıfırla'}</button><span role="status" id="liveCount"></span><button class="primary" data-action="next">${step===4?'Önerileri gör':'Devam'} →</button></div>`
 count()
}
function card(t,title,score){
 const yearly=cost(t),delta=Math.round(+state.paid*100)*12-yearly
 return `<a class="pick" href="?tarife=${t.id}&islem=${state.kind}"><b>${title}</b><h3>${company(t)} · ${t.name} · ${t.g} GB</h3>${t.minutes} dk · ${termOf(t)}<strong>${money(yearly/12)}</strong>Aylık ortalama · ${money(yearly)} / yıl<small>${access(t)} · ${t.p} TL / ${period(t)}</small>${state.paid?'<p>Yılda '+money(Math.abs(delta))+(delta>=0?' daha az':' daha fazla')+'</p>':''}${score?'<small>Uyum '+score+'/100'+(bonus(t)?' · Tercih edilen avantaj var':'')+'</small>':''}<small>Koşulları incele ↗</small></a>`
}
function results(){
 const all=pool(),rows=all.filter(within),near=all.find(t=>!within(t))
 const score=t=>Math.round(60*cost(rows[0])/cost(t)+20*(Math.max(+state.minGB,+state.quota)||t.g)/t.g+(!state.extras.length||bonus(t)?20:0))
 const ranked=[...rows].sort((a,b)=>score(b)-score(a))
 const picks=[]
 function take(t,label){if(t&&!picks.some(x=>x.t===t))picks.push({t,label})}
 take(ranked[0],'En iyi eşleşme'+(ranked[0]===rows[0]?' · En ekonomik':''))
 take(rows[0],'En ekonomik')
 take([...rows].sort((a,b)=>b.g-a.g)[0],'En fazla internet')
 for(const t of ranked)if(picks.length<3)take(t,'Diğer uygun seçenek')
 const ids=picks.map(x=>x.t.id)
 const link=location.href.split(/[?#]/)[0]+'?liste='+ids.join(',')+'&hat='+state.kind
 const best=rows[0]
 const quote=mode==='offer'?'<p>Teklifin yıllık maliyeti '+money(+state.quote*1200)+' · Fatura değişimi %'+((state.quote/state.paid-1)*100).toFixed(1)+' · '+money(state.quote*100/state.quota)+'/GB</p>'+(best?'<p>En düşük maliyetli uygun tarifeye göre teklifin yılda '+money(Math.abs(state.quote*1200-cost(best)))+(state.quote*1200>=cost(best)?' daha pahalı.':' daha ucuz.')+'</p>':''):''
 panel.innerHTML=`<h2>${rows.length} uygun tarife</h2>${quote}<div class="compact">${questions.map((q,i)=>'<button data-edit="'+i+'">'+[kinds[state.kind],state.minGB?state.minGB+' GB':'İnternet',state.budget?state.budget+' TL':'Bütçe','Tercihler',state.ops.map(i=>networks[i]).join(', ')||'Operatörler'][i]+' ✎</button>').join('')}</div>
 <div class="picks">${picks.map(({t,label})=>card(t,label,score(t))).join('')}</div>
 ${near?card(near,'Bütçenin aylık '+money(cost(near)/12-state.budget*100)+' üzerinde'):''}
 ${!all.length?'<p>Seçimlerine uyan tarife yok. Kotayı veya hat tercihini değiştirebilirsin.</p>':''}
 <small>Uyum puanı en ucuz uygun tarifenin fiyatına yakınlığa 60, istediğin kotaya yakınlığa 20, seçtiğin avantajlardan en az birine 20 puan verir. Belirtmediğin tercih tam puan alır.</small>
 <small>365 günlük tahmin, telsiz ücreti dahil. 28 günlük paketlerde 14, 30 günlüklerde 13 alım hesaplanır. Yeni hat masrafı yalnızca yeni hat seçiminde eklenir. Cayma bedeli dahil değildir. Güncel ücretin 12 ay sabit kaldığı varsayılır.</small>
 <div class="compact"><button data-action="reset">Yeniden başla</button>${ids.length?'<button data-action="copy">Bağlantıyı kopyala</button><button data-action="save">Cihaza kaydet</button><a class="share" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(link)+'">WhatsApp’ta paylaş ↗</a>':''}</div><small id="shareStatus"></small>`
 if(ids.length)el('shareStatus').dataset.link=link
}
panel.oninput=e=>{
 const input=e.target
 if(!input.dataset.field)return
 state[input.dataset.field]=input.value
 panel.querySelectorAll('[data-key="'+input.dataset.field+'"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.value===input.value))
 count()
}
root.onclick=async e=>{
 const b=e.target.closest('button')
 if(!b)return
 const previous=step
 const {action,key,value,edit}=b.dataset
 if(action==='save'){
  const status=el('shareStatus')
  try{localStorage.setItem('bdu-list',new URL(status.dataset.link).search);status.textContent='Tarifeler bu cihazda kaydedildi.'}
  catch{status.textContent='Cihaza kaydedilemedi. Bağlantıyı kopyalayabilirsin.'}
  return
 }
 if(action==='copy'){
  const status=el('shareStatus')
  try{await navigator.clipboard.writeText(status.dataset.link);status.textContent='Bağlantı kopyalandı. Fatura bilgilerin paylaşılmadı.'}catch{status.textContent=status.dataset.link}
  return
 }
 if(b.dataset.mode){mode=b.dataset.mode;step=0;state=defaults()}
 if(key){
  if(Array.isArray(state[key]))state[key]=state[key].includes(value)?state[key].filter(x=>x!==value):[...state[key],value]
  else state[key]=value
  if(key==='current'||key==='kind')state.ops=[]
  if(state.kind==='new')state.current=''
 }else if(action==='all')state.ops=[]
 else if(action==='reset'||action==='back'&&!step){state=defaults();step=0;mode='find'}
 else if(action==='back')step--
 else if(edit!==undefined)step=+edit
 else if(action==='next'){
  if([...panel.querySelectorAll('input')].some(x=>!x.reportValidity()))return

  step++
 }
 draw()
 if(!key&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const offset=step<previous?-18:18
  panel.animate?.([{opacity:.55,translate:offset+'px 0'},{opacity:1,translate:'0 0'}],{duration:290,easing:'cubic-bezier(.22,1,.36,1)'})
  const progress=panel.querySelector('progress')
  if(progress&&previous<5){
   progress.value=previous+1
   requestAnimationFrame(()=>requestAnimationFrame(()=>progress.value=step+1))
  }
 }
 if(!key){panel.focus();panel.scrollIntoView({block:'start'})}
 else [...panel.querySelectorAll('[data-key]')].find(x=>x.dataset.key===key&&x.dataset.value===value)?.focus({preventScroll:true})
}
if(shared.length){
 state.kind=Object.hasOwn(kinds,params.get('hat'))?params.get('hat'):'all'
 el('modes').hidden=true
 panel.innerHTML='<h2>Paylaşılan tarifeler</h2><div class="picks">'+shared.map(t=>card(t,'Tarife detayı')).join('')+'</div><a href="./">Kendi tarifeni bul →</a>'
 }else{
 draw()
 try{
  const saved=localStorage.getItem('bdu-list')
  if(saved&&saved.startsWith('?liste=')){
   const a=document.createElement('a')
   a.href=saved
   a.textContent='Kaydettiğim tarifeler →'
   root.append(a)
  }
 }catch{}
}
})()
