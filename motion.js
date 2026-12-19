;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const pointer=matchMedia('(hover:hover) and (pointer:fine)')
 for(const card of document.querySelectorAll('.landing .choices a')){
  card.onpointermove=e=>{
   if(reduced.matches||!pointer.matches)return
   const rect=card.getBoundingClientRect()
   const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height
   card.style.setProperty('--x',x*100+'%')
   card.style.setProperty('--y',y*100+'%')
   card.style.setProperty('--rx',(0.5-y)*6+'deg')
   card.style.setProperty('--ry',(x-0.5)*7+'deg')
  }
  card.onpointerleave=()=>['--rx','--ry','--x','--y'].forEach(key=>card.style.removeProperty(key))
 }
 document.addEventListener('pointerdown',e=>{
  if(reduced.matches||e.button!==0||!e.target.closest('button:enabled,.landing .choices a,summary,.pick,.share'))return
  const ink=document.createElement('i')
  ink.className='tap-ink'
  ink.style.left=e.clientX+'px'
  ink.style.top=e.clientY+'px'
  document.body.append(ink)
  setTimeout(()=>ink.remove(),450)
 })
 const form=document.querySelector('.broadband form')
 if(form)form.addEventListener('submit',()=>{
  if(!reduced.matches)document.querySelector('#result').animate?.([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:360,easing:'ease-out'})
 })
})()
