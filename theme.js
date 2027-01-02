(() => {
  const key = 'budahauygun.theme'
  const system = matchMedia('(prefers-color-scheme: dark)')
  const root = document.documentElement
  const color = document.querySelector('meta[name="theme-color"]')
  const lightColor = color?.content
  let choice, button
  try { choice = localStorage.getItem(key) } catch {}

  // Reuse each page's existing dark rules in their original cascade order.
  const darkRules = []
  for (const sheet of document.styleSheets) {
    if (sheet.href && new URL(sheet.href).origin !== location.origin) continue
    let rules
    try { rules = sheet.cssRules } catch { continue }
    for (const rule of rules) {
      if (rule instanceof CSSMediaRule && /^\(prefers-color-scheme:\s*dark\)$/.test(rule.conditionText)) {
        darkRules.push(rule.media)
      }
    }
  }

  function apply() {
    const dark = choice === 'dark' || (choice !== 'light' && system.matches)
    const media = dark ? 'all' : 'not all'
    root.dataset.theme = dark ? 'dark' : 'light'
    for (const rule of darkRules) rule.mediaText = media
    if (color) color.content = dark ? '#0c1522' : lightColor
    const logo = document.querySelector('header .brand picture source')
    if (logo) logo.media = media
    if (button) {
      button.title = dark ? 'Aydınlık moda geç' : 'Karanlık moda geç'
      button.setAttribute('aria-label', button.title)
    }
  }
  apply()
  system.addEventListener('change', apply)
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = event.newValue
      apply()
    }
  })
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return
    try { choice = localStorage.getItem(key) } catch {}
    apply()
  })
  document.addEventListener('DOMContentLoaded', () => {
    const burger = document.querySelector('header .pageMenus .nav-burger')
    if (!burger) return
    button = document.createElement('button')
    button.type = 'button'
    button.className = 'theme-toggle'
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path class="moon" d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z"/>
      <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
    </svg>`
    button.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem(key, choice) } catch {}
      apply()
    })
    burger.before(button)
    apply()
  })
})()
