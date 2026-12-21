const names=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const weekdays=["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
let selected=new Date();
let view=new Date(selected.getFullYear(),selected.getMonth(),1);
let records=JSON.parse(localStorage.getItem("nobet-records")||"{}");
const pad=n=>String(n).padStart(2,"0");
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const save=()=>localStorage.setItem("nobet-records",JSON.stringify(records));
const el=id=>document.getElementById(id);
const HOLD_MS=520;

function render(){
 const y=view.getFullYear(),m=view.getMonth();
 el("heading").textContent=`${names[m].toLocaleUpperCase("tr-TR")} ${y}`;
 el("week").innerHTML=weekdays.map(x=>`<div>${x}</div>`).join("");
 const offset=(new Date(y,m,1).getDay()+6)%7, total=new Date(y,m+1,0).getDate();
 let html="";
 for(let i=0;i<offset;i++) html+='<div class="empty"></div>';
 for(let d=1;d<=total;d++){
  const date=new Date(y,m,d), k=key(date), rec=records[k], on=!!rec?.on, sel=key(selected)===k, hasNote=!!rec?.note?.trim(), today=key(date)===key(new Date());
  html+=`<button class="day ${on?"on":""} ${sel?"selected":""} ${hasNote?"has-note":""} ${today?"today":""}" ${today?'aria-current="date"':""} data-day="${d}" aria-label="${d} ${names[m]}${on?", nöbet":""}${hasNote?", not var":""}"><span class="num">${d}</span>${on?'<span class="tag">NÖBET</span>':""}</button>`;
 }
 el("calendar").innerHTML=html;
 el("calendar").querySelectorAll("[data-day]").forEach(b=>{
  const date=new Date(y,m,Number(b.dataset.day));
  let timer=null, held=false, moved=false, origin=null;
  const cancel=()=>{clearTimeout(timer);timer=null;};
  b.addEventListener("pointerdown",e=>{
   if(!e.isPrimary || e.button!==0)return;
   cancel();held=false;moved=false;origin={x:e.clientX,y:e.clientY};
   timer=setTimeout(()=>{
    held=true;selected=date;updateSelection();openDutyMenu(date);
   },HOLD_MS);
  });
  b.addEventListener("pointermove",e=>{
   if(origin && Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>12){moved=true;cancel();}
  });
  ["pointerup","pointerleave","pointercancel"].forEach(evt=>b.addEventListener(evt,()=>{cancel();origin=null;if(evt==="pointercancel")moved=true;}));
  b.addEventListener("contextmenu",e=>e.preventDefault());
  b.addEventListener("click",e=>{
   if(held || moved){held=false;moved=false;if(e.detail!==0)return;}
   if(el("menu-overlay").classList.contains("show"))return;
   selected=date;updateSelection();
   if(records[key(date)]?.note?.trim())openNotePopup(date);
  });
  b.addEventListener("keydown",e=>{
   if(e.key==="ContextMenu"||(e.shiftKey&&e.key==="F10")){
    e.preventDefault();selected=date; updateSelection();openDutyMenu(date);
   }
  });
 });
 el("count").textContent=Object.entries(records).filter(([k,v])=>k.startsWith(`${y}-${pad(m+1)}-`)&&v.on).length;
 updateSelection();
}

function updateSelection(){
 el("calendar").querySelectorAll("[data-day]").forEach(b=>b.classList.toggle("selected",key(selected)===key(new Date(view.getFullYear(),view.getMonth(),Number(b.dataset.day)))));
 el("selected-title").textContent=`${selected.getDate()} ${names[selected.getMonth()]} ${selected.getFullYear()} – Not`;
 el("note").value=records[key(selected)]?.note||"";
}

function openNotePopup(date){
 const k=key(date);
 el("note-dialog-title").textContent=`${date.getDate()} ${names[date.getMonth()]} ${date.getFullYear()}`;
 el("note-preview").textContent=records[k]?.note||"";
 el("popup-note").value=records[k]?.note||"";
 el("note-preview").hidden=false;
 el("popup-note").hidden=true;
 el("edit-note").hidden=false;
 el("save-popup-note").hidden=true;
 el("note-overlay").classList.add("show");
}
el("edit-note").addEventListener("click",()=>{
 el("note-preview").hidden=true;
 el("popup-note").hidden=false;
 el("edit-note").hidden=true;
 el("save-popup-note").hidden=false;
 el("popup-note").focus();
});
el("save-popup-note").addEventListener("click",()=>{
 const k=key(selected);
 records[k]??={on:false,note:""};
 records[k].note=el("popup-note").value;
 save();
 el("note-overlay").classList.remove("show");
 render();
});
el("close-note").addEventListener("click",()=>el("note-overlay").classList.remove("show"));
el("note-overlay").addEventListener("click",e=>{if(e.target===el("note-overlay"))el("note-overlay").classList.remove("show");});

let menuOpenedAt=0;
function openDutyMenu(date){
 menuOpenedAt=performance.now();
 const k=key(date), isOn=!!records[k]?.on;
 el("menu-title").textContent=`${date.getDate()} ${names[date.getMonth()]} ${date.getFullYear()}`;
 el("duty-action").textContent=isOn?"Nöbeti kaldır":"Nöbet ekle";
 el("duty-action").classList.toggle("danger",isOn);
 el("duty-action").onclick=()=>{
  records[k]??={on:false,note:""};
  records[k].on=!records[k].on;
  save();
  el("menu-overlay").classList.remove("show");
  render();
 };
 el("menu-overlay").classList.add("show");
}
el("close-menu").addEventListener("click",()=>el("menu-overlay").classList.remove("show"));
el("menu-overlay").addEventListener("click",e=>{if(e.target===el("menu-overlay") && performance.now()-menuOpenedAt>350)el("menu-overlay").classList.remove("show");});

el("note").addEventListener("input",e=>{
 const k=key(selected);records[k]??={on:false,note:""};records[k].note=e.target.value;save();
 const b=el("calendar").querySelector('[data-day="'+selected.getDate()+'"]');if(b){b.classList.toggle("has-note",!!e.target.value.trim());b.setAttribute("aria-label",selected.getDate()+" "+names[selected.getMonth()]+(records[k].on?", nöbet":"")+(e.target.value.trim()?", not var":""));}
});
el("clear").addEventListener("click",()=>{
 const k=key(selected);if(records[k])records[k].note="";save();render();
});
el("prev").addEventListener("click",()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);selected=new Date(view.getFullYear(),view.getMonth(),1);render()});
el("next").addEventListener("click",()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);selected=new Date(view.getFullYear(),view.getMonth(),1);render()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){el("note-overlay").classList.remove("show");el("menu-overlay").classList.remove("show");}});
render();
if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});