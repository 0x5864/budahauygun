const {test}=require('node:test')
const assert=require('node:assert/strict')
const {internetCosts}=require('../internet-cost.js')
const {audit}=require('./catalog-audit.cjs')
const base={name:'Yalın internet',price:640,months:18,periods:[[6,640],[12,1280]]}
test('İlk yıl ve 18 ay toplamı birbirinden ayrılır',()=>{
  const {total,commitment}=internetCosts(base)
  assert.equal(total,1152000)
  assert.equal(commitment,1920000)
})
test('FTTH modem bedeli her ay eklenir, paket fiyatına karışmaz',()=>{
  const row={...base,price:700,periods:[[6,700],[12,1400]],monthlyModem:85}
  const {total,commitment,modem}=internetCosts(row)
  assert.equal(total,1362000)
  assert.equal(commitment,2253000)
  assert.equal(modem,8500)
  assert.equal(row.price,700)
  assert.equal(internetCosts({...base,price:1235,months:12,periods:[[12,1235]],monthlyModem:85}).total,1584000)
})
test('Yeni ve uygun mevcut müşterinin kurulum ve aktivasyon farkı',()=>{
  const row={name:'Taahhütsüz Yalın VDSL',price:950,periods:[],months:null,extra:1800,existingExtra:0}
  const fresh=internetCosts(row),current=internetCosts(row,true)
  assert.equal(fresh.total,1320000)
  assert.equal(current.total,1140000)
  assert.equal(fresh.commitment,null)
  assert.equal(current.commitment,null)
  assert.equal(fresh.conflict,false)
  assert.equal(internetCosts(row,false).total,1320000)
  assert.deepEqual(internetCosts({...base,extra:1200},true),internetCosts({...base,extra:1200}))
})
test('Kurumsal 18 aylık sabit ücret ve modem',()=>{
  for(const [price,monthlyModem,expected] of [[1109,0,19962],[1159,0,20862],[1259,85,24192],[1409,85,26892],[1559,85,29592]]){
    const c=internetCosts({...base,price,periods:[[18,price]],monthlyModem})
    assert.equal(c.total,(price+monthlyModem)*1200)
    assert.equal(c.commitment,expected*100)
  }
})
test('Çelişkili ve eksik planlar kesin taahhüt toplamı vermez',()=>{
  assert.equal(internetCosts({...base,price:999}).commitment,null)
  assert.equal(internetCosts({...base,periods:[[12,640]]}).commitment,null)
  assert.equal(internetCosts({...base,name:'Taahhütsüz'}).commitment,null)
  assert.equal(internetCosts({...base,periods:[[6,640]]}).total,null)
})
test('Ücretsiz dönem ve kuruş hassasiyeti korunur',()=>{
  const row={...base,months:12,price:799.9,periods:[[2,0],[10,799.9]],extra:130.25}
  assert.equal(internetCosts(row).total,812925)
  assert.equal(internetCosts(row).commitment,812925)
})
test('Katalog denetimi negatif veya uygunsuz ek ücretleri reddeder',()=>{
  function errors(fields) {
    const item={...base,id:1,url:'https://www.superonline.net/',type:'VDSL',logo:'superonline',months:null,periods:[],extra:1800,...fields}
    const mobile='const networks=["Turkcell"]\nconst fees={"year":2026,"annual":32381,"newLine":102381}\nconst catalogData=[{}]'
    const home='const checkedOn="2026-12-22"\nconst catalog='+JSON.stringify([item])
    return audit(mobile,home,'2026-12-22').issues.filter(x=>x.id==='ev/1'&&x.error)
  }
  assert.equal(errors({existingExtra:0}).length,0)
  for(const f of [{existingExtra:1900},{existingExtra:-1},{monthlyModem:85},{type:'Fiber',monthlyModem:-1}]){
    assert.ok(errors(f).length)
  }
})
