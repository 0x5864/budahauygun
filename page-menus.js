{
 const menus=document.querySelectorAll('.pageMenus > details')
 document.addEventListener('click',e=>{
   for(const menu of menus)if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false
 })
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape')for(const menu of menus)if(menu.open){menu.open=false;menu.querySelector('summary').focus()}
 })
 const groups=document.querySelectorAll('.pageMenus .burger-group')
 for(const group of groups){
   group.addEventListener('toggle',()=>{
     if(!group.open)return
     for(const other of groups)if(other!==group)other.open=false
   })
 }
}
