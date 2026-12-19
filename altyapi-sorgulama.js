for (const card of document.querySelectorAll('article')) {
  const key = 'altyapi.opened.' + card.id
  const mark = card.querySelector('small')
  try {
    mark.hidden = sessionStorage.getItem(key) !== '1'
  } catch {}
  function opened() {
    mark.hidden = false
    try {
      sessionStorage.setItem(key,'1')
    } catch {}
  }
  const link = card.querySelector('.query')
  link.addEventListener('click',opened)
  link.addEventListener('auxclick',event => {
    if (event.button === 1) opened()
  })
}
