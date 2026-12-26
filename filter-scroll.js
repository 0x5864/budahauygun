// Keep the original option groups and their keyboard navigation intact.
for (const group of document.querySelectorAll('#provider, #gauges, .filter-options, .boxes')) {
  const rail = document.createElement('div')
  rail.className = 'option-rail'
  group.before(rail)
  rail.append(group)
  const arrows = [-1, 1].map(direction => {
    const button = document.createElement('button')
    button.type = 'button'
    const title = group.getAttribute('aria-label') ||
      document.getElementById(group.getAttribute('aria-labelledby'))?.textContent
    button.setAttribute('aria-label', (title || 'Seçenekler') + (direction < 0 ? ' sola kaydır' : ' sağa kaydır'))
    button.textContent = direction < 0 ? '‹' : '›'
    button.onclick = () => group.scrollBy({
      left: direction * group.clientWidth,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    })
    rail.append(button)
    return button
  })
  function update() {
    arrows[0].disabled = group.scrollLeft <= 1
    arrows[1].disabled = group.scrollWidth - group.clientWidth - group.scrollLeft <= 1
  }
  function layout() {
    const width = rail.clientWidth
    if (!width) return
    rail.classList.remove('scrolling')
    const overflow = group.scrollWidth > group.clientWidth + 1
    if (overflow) {
      // Leave two permanent arrow slots and display only whole options.
      const widest = Math.max(...Array.from(group.children, item => item.offsetWidth))
      const available = width - 80
      const count = Math.max(1, Math.floor(available / (widest + 8)))
      rail.style.setProperty('--step', (available / count - 8) + 'px')
      rail.classList.add('scrolling')
    }
    for (const arrow of arrows) arrow.hidden = !overflow
    update()
  }
  group.addEventListener('scroll', update, {passive:true})
  new ResizeObserver(layout).observe(rail)
  document.fonts.ready.then(layout)
  layout()
}
