// Keep the original option groups and their keyboard navigation intact.
for (const group of document.querySelectorAll('#provider, #gauges, .filter-options, .boxes')) {
  const rail = document.createElement('div')
  rail.className = 'option-rail'
  group.before(rail)
  rail.append(group)
  const arrows = [-1, 1].map(direction => {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.dir = direction < 0 ? 'prev' : 'next'
    const title = group.getAttribute('aria-label') ||
      document.getElementById(group.getAttribute('aria-labelledby'))?.textContent
    button.setAttribute('aria-label', (title || 'Seçenekler') + (direction < 0 ? ' sola kaydır' : ' sağa kaydır'))
    button.onclick = () => group.scrollBy({
      left: direction * group.clientWidth,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    })
    rail.append(button)
    return button
  })
  function isSelected(item) {
    if (item.getAttribute('aria-pressed') === 'true') return true
    const input = item.querySelector('input')
    return Boolean(input && input.checked)
  }
  function update() {
    const leftEdge = group.scrollLeft
    const rightEdge = leftEdge + group.clientWidth
    const canPrev = leftEdge > 1
    const canNext = group.scrollWidth - rightEdge > 1
    arrows[0].disabled = !canPrev
    arrows[1].disabled = !canNext
    rail.dataset.canPrev = String(canPrev)
    rail.dataset.canNext = String(canNext)
    if (!rail.classList.contains('scrolling')) {
      arrows[1].removeAttribute('data-more')
      arrows[1].removeAttribute('data-selected-hidden')
      return
    }
    const gr = group.getBoundingClientRect()
    let hiddenRight = 0
    let hiddenSelected = 0
    for (const item of group.children) {
      const r = item.getBoundingClientRect()
      const offRight = r.right > gr.right + 2
      const offLeft = r.left < gr.left - 2
      if (offRight) hiddenRight++
      if ((offRight || offLeft) && isSelected(item)) hiddenSelected++
    }
    if (hiddenRight > 0) {
      arrows[1].dataset.more = '+' + hiddenRight
    } else {
      arrows[1].removeAttribute('data-more')
    }
    if (hiddenSelected > 0) {
      arrows[1].dataset.selectedHidden = String(hiddenSelected)
    } else {
      arrows[1].removeAttribute('data-selected-hidden')
    }
  }
  function layout() {
    const width = rail.clientWidth
    if (!width) return
    rail.classList.remove('scrolling')
    const overflow = group.scrollWidth > group.clientWidth + 1
    if (overflow) {
      // Leave permanent arrow slots (wider right slot for +N indicator) and display only whole options.
      const widest = Math.max(...Array.from(group.children, item => item.offsetWidth))
      const available = width - 98
      const count = Math.max(1, Math.floor(available / (widest + 8)))
      rail.style.setProperty('--step', (available / count - 8) + 'px')
      rail.classList.add('scrolling')
    }
    for (const arrow of arrows) arrow.hidden = !overflow
    update()
  }
  group.addEventListener('scroll', update, { passive: true })
  group.addEventListener('change', update)
  group.addEventListener('click', () => requestAnimationFrame(update))
  new MutationObserver(update).observe(group, { attributes: true, subtree: true, attributeFilter: ['aria-pressed'] })
  new ResizeObserver(layout).observe(rail)
  document.fonts.ready.then(layout)
  layout()
}
