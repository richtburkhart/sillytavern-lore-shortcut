const context=()=>window.SillyTavern?.getContext?.();
const id='st-lab-lore';
const make=(type,text)=>Object.assign(document.createElement('button'),{type,id:'',textContent:text});
const button=make('button','Lore'); button.id=id; button.className='qr--button'; button.setAttribute('aria-haspopup','dialog');
const menu=document.createElement('dialog'); menu.id=id+'-menu'; menu.setAttribute('aria-labelledby',id+'-title');
const heading=document.createElement('h2'); heading.id=id+'-title'; heading.textContent='Lore';
const help=document.createElement('p'); help.textContent='Keep discoveries in this chat’s Memory Book. Review drafts before saving. Generate Draft uses your memory model only when you tap it.';
const create=make('button','Create or update a topic'), review=make('button','Review suggestions'), close=make('button','Close');
const status=document.createElement('p');status.setAttribute('role','status');
menu.append(heading,help,create,review,close,status);
let open=false,scheduled=false,epoch=0,lastChat=null;
function scope(c=context()) {
  const chat=c?.chatId, book=c?.chatMetadata?.world_info;
  return typeof chat==='string'&&chat&&typeof book==='string'&&book ? {chat, book} : null;
}
const same=(a,b)=>!!a&&a.chat===b?.chat&&a.book===b.book;
function pending(data, chat) {
  const entries=Object.values(data?.entries||{});
  const report=entries.find(x=>x?.comment==='Memory Assistance (STMB SidePrompt)')
    ??entries.find(x=>x?.comment==='Clip Review (STMB SidePrompt)');
  const row=report?.STMB_clipReview;
  if(!row||row.chatId!==chat)return 0;
  const topics=new Set((Array.isArray(row.topicSuggestions)?row.topicSuggestions:[])
    .map(x=>typeof x?.topic==='string'?x.topic.trim().toLowerCase():'').filter(Boolean));
  const updates=new Set((Array.isArray(row.candidates)?row.candidates:[])
    .filter(x=>x?.type==='topical'&&typeof x.proposedContent==='string'&&x.proposedContent.trim()
      &&x.uid!=null&&entries.some(e=>!e.disable&&String(e.uid??e.id??'')===String(x.uid)))
    .map(x=>String(x.uid)));
  return topics.size+updates.size;
}
function badge(n){const label=n?'Lore · '+n:'Lore'; if(button.textContent!==label)button.textContent=label;button.setAttribute('aria-label',n?'Lore, '+n+' pending proposals':'Lore');}
async function refresh() {
  const current=scope(), seq=++epoch;
  if(!same(current,lastChat))badge(0);
  lastChat=current;
  if(!current)return;
  try{
    const data=await context().loadWorldInfo(current.book);
    if(seq===epoch&&same(current,scope()))badge(pending(data,current.chat));
  }catch{if(seq===epoch)badge(0);}
}
function place(){
  const note=document.getElementById('st-lab-director-note');
  if(note&&note.nextElementSibling!==button)note.after(button);
  if(!note&&button.isConnected)button.remove();
  button.disabled=!scope()||!document.getElementById('stmb-menu-item');
}
function schedule(){
  if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;place();});}
}
function nextControl(selector, check){
  return new Promise(resolve=>{
    const read=()=>[...document.querySelectorAll(selector)].find(x=>x.closest('dialog[open]'));
    let t;
    const finish=target=>{observer.disconnect();clearTimeout(t);resolve(target??null);};
    const observer=new MutationObserver(()=>{const x=read();if(x||!check())finish(x);});
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    t=setTimeout(()=>finish(read()),2500);
    const x=read();if(x)finish(x);
  });
}
async function launch(selector){
  const current=scope();
  const native=document.getElementById('stmb-menu-item');
  if(open||!current||!native)return;
  open=true;
  menu.close();
  try{
    native.click();
    const action=await nextControl(selector,()=>same(current,scope()));
    if(same(current,scope())&&action)action.click();
    else if(same(current,scope())){menu.showModal();status.textContent='Couldn’t open that control. Try Extensions → Memory Books.';}
  } finally {open=false;}
}
create.onclick=()=>launch('#stmb-topical-clip');
review.onclick=()=>launch('#stmb-clip-review-suggestions');
close.onclick=()=>menu.close();
button.onclick=()=>{if(!open&&!button.disabled){status.textContent='';menu.showModal();void refresh();}};
function start(){
  const c=context();if(!c?.eventSource||!c.eventTypes)return;
  document.body.append(menu);
  const obs=new MutationObserver(schedule);
  obs.observe(document.body,{childList:true,subtree:true});
  c.eventSource.on(c.eventTypes.CHAT_CHANGED,()=>{if(menu.open)menu.close();badge(0);place();void refresh();});
  if(c.eventTypes.WORLDINFO_UPDATED)c.eventSource.on(c.eventTypes.WORLDINFO_UPDATED,name=>{if(name===scope()?.book)void refresh();});
  if(c.eventTypes.WORLDINFO_SETTINGS_UPDATED)c.eventSource.on(c.eventTypes.WORLDINFO_SETTINGS_UPDATED,()=>{place();void refresh();});
  window.addEventListener('focus',()=>void refresh());
  place();void refresh();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
