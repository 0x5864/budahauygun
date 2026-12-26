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
      left: direction * Math.max(90, group.clientWidth - 100),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    })
    rail.append(button)
    return button
  })
  function update() {
    arrows[0].hidden = group.scrollLeft <= 1
    arrows[1].hidden = group.scrollWidth - group.clientWidth - group.scrollLeft <= 1
  }
  group.addEventListener('scroll', update, {passive:true})
  new ResizeObserver(update).observe(group)
  document.fonts.ready.then(update)
  update()
}
