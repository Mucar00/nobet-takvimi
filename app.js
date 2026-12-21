const names=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const weekdays=["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"];
let view=new Date(); view.setDate(1);
let selected=new Date(view.getFullYear(),view.getMonth(),view.getDate());
let records=JSON.parse(localStorage.getItem("nobet-records")||"{}");
const pad=n=>String(n).padStart(2,"0");
const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const save=()=>localStorage.setItem("nobet-records",JSON.stringify(records));
const el=id=>document.getElementById(id);
function render(){
 const y=view.getFullYear(),m=view.getMonth();
 el("heading").textContent=`${names[m].toLocaleUpperCase("tr-TR")} ${y}`;
 el("week").innerHTML=weekdays.map(x=>`<div>${x}</div>`).join("");
 const offset=(new Date(y,m,1).getDay()+6)%7, total=new Date(y,m+1,0).getDate();
 let html="";
 for(let i=0;i<offset;i++) html+='<div class="empty"></div>';
 for(let d=1;d<=total;d++){
  const date=new Date(y,m,d), k=key(date), on=!!records[k]?.on, sel=key(selected)===k;
  html+=`<button class="day ${on?"on":""} ${sel?"selected":""}" data-day="${d}"><span class="num">${d}</span>${on?'<span class="tag">NÖBET</span>':""}</button>`;
 }
 el("calendar").innerHTML=html;
 el("calendar").querySelectorAll("[data-day]").forEach(b=>b.addEventListener("click",()=>{
   const d=Number(b.dataset.day), date=new Date(y,m,d), k=key(date);
   selected=date;
   records[k]??={on:false,note:""};
   records[k].on=!records[k].on;
   save();render();
 }));
 el("count").textContent=Object.entries(records).filter(([k,v])=>k.startsWith(`${y}-${pad(m+1)}-`)&&v.on).length;
 el("selected-title").textContent=`${selected.getDate()} ${names[selected.getMonth()]} ${selected.getFullYear()} – Not`;
 el("note").value=records[key(selected)]?.note||"";
}
el("note").addEventListener("input",e=>{
 const k=key(selected);records[k]??={on:false,note:""};records[k].note=e.target.value;save();
});
el("toggle").addEventListener("click",()=>{
 const k=key(selected);records[k]??={on:false,note:""};records[k].on=!records[k].on;save();render();
});
el("clear").addEventListener("click",()=>{
 const k=key(selected);if(records[k])records[k].note="";save();render();
});
el("prev").addEventListener("click",()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);selected=new Date(view.getFullYear(),view.getMonth(),1);render()});
el("next").addEventListener("click",()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);selected=new Date(view.getFullYear(),view.getMonth(),1);render()});
render();
if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});
