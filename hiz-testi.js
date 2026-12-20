const el = id => document.getElementById(id)
const scale = [0,1,5,10,25,50,100,250,500,1000]
const number = new Intl.NumberFormat('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1})
const start = el('start')
let active = null

for (let i = 1; i < scale.length; i++) {
  const angle = Math.PI * i / (scale.length - 1)
  const x = r => 170 - r * Math.cos(angle)
  const y = r => 170 - r * Math.sin(angle)
  el('ticks').insertAdjacentHTML('beforeend', `<path d="M${x(143)} ${y(143)} L${x(136)} ${y(136)}" stroke="#8190a6" stroke-width="2"/><text x="${x(120)}" y="${y(120)+4}">${scale[i] === 1000 ? '1G' : scale[i]}</text>`)
}

function display(speed) {
  const i = scale.findIndex(limit => limit >= speed)
  const position = i < 0 ? 1 : i === 0 ? 0 :
    (i - 1 + (speed - scale[i-1]) / (scale[i] - scale[i-1])) / (scale.length - 1)
  el('value').textContent = number.format(speed)
  el('needle').style.transform = 'rotate(' + position * 180 + 'deg)'
  el('arc').style.strokeDasharray = position * 100 + ' 100'
}

async function request(direction, bytes, signal) {
  const upload = direction === 'up'
  const path = upload ? '__up?' : '__down?bytes=' + bytes + '&'
  const response = await fetch('https://speed.cloudflare.com/' + path + 'r=' + Math.random(), {
    method:upload ? 'POST' : 'GET', body:upload ? new Uint8Array(bytes) : undefined,
    cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal
  })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  const data = await response.arrayBuffer()
  if (!upload && data.byteLength !== bytes) throw new Error('Incomplete download')
  const received = response.headers.get('cf-meta-upload-bytes')
  if (upload && received && Number(received) !== bytes) throw new Error('Incomplete upload')
}

async function latency(signal) {
  el('status').textContent = 'Gecikme ölçülüyor…'
  await request('down',0,signal)
  const times = []
  for (let i = 0; i < 5; i++) {
    const begin = performance.now()
    await request('down',0,signal)
    times.push(performance.now() - begin)
  }
  el('ping').textContent = Math.round(times.sort((a,b) => a-b)[2]) + ' ms'
}

async function measure(direction, signal) {
  el('status').textContent = direction === 'down' ? 'İndirme ölçülüyor…' : 'Yükleme ölçülüyor…'
  display(0)
  let total = 0
  let elapsed = 0
  let size = 50000
  for (let round = 0; round < 16; round++) {
    const begin = performance.now()
    await Promise.all(Array.from({length:4},() => request(direction,size,signal)))
    const duration = Math.max(1,performance.now()-begin)
    if (round > 0) {
      elapsed += duration
      total += size * 4
      const speed = total * 8 / (elapsed * 1000)
      display(speed)
      el(direction).textContent = number.format(speed) + ' Mbps'
      if (elapsed >= 3500 || total >= 31800000) return speed
    }
    size = Math.min((31800000-total)/4,2000000,Math.max(25000,Math.round(size * 550 / duration)))
  }
  return total * 8 / (elapsed * 1000)
}

start.onclick = async () => {
  if (active) {
    active.abort()
    return
  }
  active = new AbortController()
  const signal = active.signal
  const timer = setTimeout(() => active.abort('timeout'),45000)
  start.textContent = 'Testi durdur'
  el('results').hidden = false
  for (const id of ['down','up','ping']) el(id).textContent = '—'
  display(0)
  try {
    await latency(signal)
    const download = await measure('down',signal)
    await measure('up',signal)
    display(download)
    el('status').textContent = 'Test tamamlandı · İndirme hızı'
  } catch {
    const stopped = signal.aborted && signal.reason !== 'timeout'
    active.abort()
    display(0)
    el('results').hidden = true
    el('status').textContent = stopped ? 'Test durduruldu.' : 'Ölçüm tamamlanamadı. Bağlantını kontrol edip tekrar dene.'
  } finally {
    clearTimeout(timer)
    active = null
    start.textContent = 'Tekrar dene'
  }
}
