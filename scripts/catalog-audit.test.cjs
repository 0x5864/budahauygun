const {audit}=require('./catalog-audit.cjs')
const assert=require('node:assert/strict')
const test=require('node:test')
const base={id:'sample',source:'https://www.turkcell.com.tr/',op:0,g:5,p:100,existing:false,pre:false,date:'21.12.2026',history:[{date:'21.12.2026',p:100}]}
const plan={id:1,price:100,months:12,periods:[[12,100]],until:'2027-01-30',url:'https://www.turk.net/'}
function check(m={},h={},date='2026-12-21'){
  const result=audit('const networks=["Turkcell"]\nconst fees={"year":2026,"annual":32381,"newLine":102381}\nconst catalogData='+JSON.stringify([base,{...base,id:'second',...m}]),'const checkedOn="2026-12-21"\nconst catalog='+JSON.stringify([{...plan,...h}]),date)
  return result.issues.filter(x=>x.id.includes('/')||x.id==='fees')
}
test('Temiz kayıt ve ücretsiz ilk dönem',()=>assert.deepEqual(check({},{periods:[[2,0],[10,100]]}),[]))
test('Kimlik, geçmiş, kaynak ve geçersiz tarih',()=>{
  for(const m of [{id:'sample'},{p:101},{source:'https://turkcell.com.tr.example.org'},{date:'31.11.2026'},{history:[...base.history,...base.history]}])
    assert.ok(check(m).some(x=>x.error))
})
test('Çelişki ve eksik dönem',()=>{
  assert.equal(check({},{name:'Taahhütsüz',periods:[[6,90]]}).length,3)
  assert.ok(check({},{periods:[[6,-1]]}).some(x=>x.error))
})
test('Bitiş günü dahil, ertesi gün geçmiş ve ücret yılı değişmiş',()=>{
  const h={until:'2026-12-31'}
  assert.ok(check({},h,h.until).some(x=>x.reason.includes('14 gün')))
  const next=check({},h,'2027-01-01')
  assert.ok(next.some(x=>x.reason.includes('dolmuş')))
  assert.ok(next.some(x=>x.id==='fees'))
})
