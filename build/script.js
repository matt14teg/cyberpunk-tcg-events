<script>
{
const SNAP=/*SNAP*/"";
const STORES=/*STORES*/[];
const TITLES=/*TITLES*/[];
const ORGS=/*ORGS*/[];
const EVENTS=/*EVENTS*/[];
const FMT=[
 {k:"Night City Brawl",c:"var(--brawl)"},
 {k:"Weekly Play",c:"var(--weekly)"},
 {k:"Night City Showdown",c:"var(--show)"},
 {k:"Prerelease",c:"var(--pre)"},
 {k:"Casual and demo",c:"var(--casual)"},
 {k:"Other",c:"var(--other)"}];
const CODE={B:"Night City Brawl",W:"Weekly Play",S:"Night City Showdown",P:"Prerelease",C:"Casual and demo",D:"Casual and demo",O:"Other"};
const RAW={C:"Casual side event",D:"Demo event",O:"Other event"};
const FC=Object.fromEntries(FMT.map(f=>[f.k,f.c]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const keyOf=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const hav=(a,b,c,d)=>{const r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 7917.6*Math.asin(Math.sqrt(x))};
const where=s=>esc(s.city)+(s.state?", "+esc(s.state):"")+(s.co!=="US"&&s.co!=="CA"?" ("+esc(s.co)+")":"");
const dtxt=s=>s.dist==null?"unknown":s.dist.toLocaleString("en-US")+" mi";

const stores=STORES.map((s,i)=>({i,id:s[0],name:s[1],city:s[2],state:s[3],co:s[4],ll:s[5],dist:null}));
const events=EVENTS.map(r=>{const [s,id,dt,ti,oi,price,pl,code]=r;const st=stores[s];
 const date=new Date(dt[0],dt[1]-1,dt[2],dt[3],dt[4]);const h=dt[3]%12||12;
 return {st,id,date,key:keyOf(date),time:h+":"+pad(dt[4])+" "+(dt[3]<12?"AM":"PM")+" CT",title:TITLES[ti],org:oi<0?st.name:ORGS[oi],
  price,free:!price,players:pl,fmt:CODE[code]||"Other",raw:RAW[code]||CODE[code]}}).sort((a,b)=>a.date-b.date);
stores.forEach(s=>{s.ev=events.filter(e=>e.st===s)});

const today=new Date();const todayKey=keyOf(today);
const $=id=>document.getElementById(id);
$("snap").textContent=SNAP;$("nst").textContent=stores.length;
[...new Set(stores.map(s=>s.state).filter(Boolean))].sort().forEach(s=>{const o=document.createElement("option");o.value=s;o.textContent=s;$("st").append(o)});

const HOME={label:"Plano, TX",lat:33.0198,lng:-96.6989};
const DEF={q:"",dist:"100",st:"",from:"",to:"",free:false,fmts:FMT.map(f=>f.k),store:"",loc:HOME};
let F;try{F={...DEF,...JSON.parse(localStorage.getItem("ctcg-filters-v2")||"{}")}}catch(e){F={...DEF}}
F.fmts=F.fmts.filter(k=>FC[k]);if(!F.loc||typeof F.loc.lat!=="number")F.loc=HOME;
const save=()=>{try{localStorage.setItem("ctcg-filters-v2",JSON.stringify(F))}catch(e){}};
const setDist=()=>{stores.forEach(s=>{s.dist=s.ll?Math.round(hav(F.loc.lat,F.loc.lng,s.ll[0],s.ll[1])):null})};
const locMsg=(h,err)=>{$("locmsg").innerHTML=h;$("locmsg").classList.toggle("err",!!err)};
const showLoc=()=>locMsg(`Distances from <b>${esc(F.loc.label)}</b>`);
setDist();

$("fmts").innerHTML=FMT.map(f=>`<button type="button" class="chip" style="--c:${f.c}" data-f="${esc(f.k)}"><i></i>${esc(f.k)}</button>`).join("");
const syncUI=()=>{$("q").value=F.q;$("dist").value=F.dist;$("st").value=F.st;$("from").value=F.from;$("to").value=F.to;$("free").checked=F.free;
 document.querySelectorAll(".chip").forEach(b=>b.setAttribute("aria-pressed",F.fmts.includes(b.dataset.f)));showLoc()};

const match=e=>{
 if(e.key<todayKey)return false;
 if(F.from&&e.key<F.from)return false; if(F.to&&e.key>F.to)return false;
 if(+F.dist&&!F.store&&(e.st.dist==null||e.st.dist>+F.dist))return false;
 if(F.st&&e.st.state!==F.st)return false;
 if(F.free&&!e.free)return false;
 if(!F.fmts.includes(e.fmt))return false;
 if(F.store&&e.st.id!==F.store)return false;
 if(F.q){const q=F.q.toLowerCase();if(!(e.title+" "+e.org+" "+e.st.name+" "+e.st.city+" "+e.st.state).toLowerCase().includes(q))return false}
 return true};

const gcal=e=>{const s=e.date,en=new Date(s.getTime()+3*3600e3);const f=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"T"+pad(d.getHours())+pad(d.getMinutes())+"00";
 const p=new URLSearchParams({action:"TEMPLATE",text:e.title,dates:f(s)+"/"+f(en),ctz:"America/Chicago",location:e.st.name+", "+e.st.city+", "+e.st.state,details:"Cyberpunk TCG – "+e.raw+"\nhttps://melee.gg/Tournament/View/"+e.id+"\n(End time assumed: 3 hours)"});
 return "https://calendar.google.com/calendar/render?"+p};
const money=p=>p?"$"+(Number.isInteger(p)?p:p.toFixed(2)):"Free";
const MAIN=new Set(["Night City Brawl","Weekly Play","Night City Showdown","Prerelease"]);

const evHTML=e=>`<article class="ev"><time>${esc(e.time)}</time><div>
 <h4><span class="tag" style="--c:${FC[e.fmt]}">${esc(MAIN.has(e.fmt)?e.fmt:e.raw)}</span>${esc(e.title)}</h4>
 <div class="m">${esc(e.st.name)} · ${where(e.st)} · ${dtxt(e.st)}</div>
 <div class="m">${money(e.price)} · ${e.players} registered${e.org!==e.st.name?" · hosted by "+esc(e.org):""}</div>
 <div class="lk"><a href="https://melee.gg/Tournament/View/${e.id}" target="_blank" rel="noopener">Register on melee.gg</a><a href="${esc(gcal(e))}" target="_blank" rel="noopener">Add to Google Calendar</a></div>
</div></article>`;

let month=null, selKey=null;
const view=()=>{const h=location.hash.slice(1);return ["calendar","list","stores"].includes(h)?h:"calendar"};

function render(){
 const list=events.filter(match);
 const v=view();
 ["calendar","list","stores"].forEach(x=>{$(x).hidden=x!==v;const a=$("v-"+x);if(x===v)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 const nStores=new Set(list.map(e=>e.st)).size;
 const storeName=F.store?stores.find(s=>s.id===F.store)?.name:"";
 $("sub").textContent=`${events.filter(e=>e.key>=todayKey).length} upcoming events at ${stores.length} stores, from melee.gg`;
 $("sum").innerHTML=`<b>${list.length}</b> events at <b>${nStores}</b> stores match`+(+F.dist&&!F.store?` within ${(+F.dist).toLocaleString("en-US")} mi of ${esc(F.loc.label)}`:"")+(storeName?` · only <b>${esc(storeName)}</b> <button class="btn" id="clrstore" type="button">Show all stores</button>`:"");
 if(storeName)$("clrstore").onclick=()=>{F.store="";save();render()};
 if(v==="calendar")renderCal(list);
 if(v==="list")renderList(list);
 if(v==="stores")renderStores(list);
}

function renderCal(list){
 const by={};list.forEach(e=>(by[e.key]=by[e.key]||[]).push(e));
 if(!month){const first=list[0]?list[0].date:today;month=new Date(first.getFullYear(),first.getMonth(),1)}
 if(!selKey||!by[selKey])selKey=(list.find(e=>e.date.getMonth()===month.getMonth()&&e.date.getFullYear()===month.getFullYear())||{key:selKey||todayKey}).key;
 $("mname").textContent=month.toLocaleDateString("en-US",{month:"long",year:"numeric"});
 const start=new Date(month);start.setDate(1-month.getDay());
 let h=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>`<div class="dow">${d}</div>`).join("");
 for(let i=0;i<42;i++){const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);const k=keyOf(d);const ev=by[k]||[];
  if(i>=35&&d.getMonth()!==month.getMonth())break;
  const cls=["day",d.getMonth()!==month.getMonth()?"out":"",k<todayKey?"past":"",k===todayKey?"today":"",k===selKey?"sel":""].join(" ");
  h+=`<button type="button" class="${cls}" data-k="${k}" aria-label="${esc(d.toDateString())}, ${ev.length} events"><span class="n"><span>${d.getDate()}</span>${ev.length?`<span>${ev.length}</span>`:""}</span>`+
   ev.slice(0,3).map(e=>`<span class="t" style="--c:${FC[e.fmt]}">${esc(e.st.name)}</span>`).join("")+
   (ev.length>3?`<span class="more">+${ev.length-3} more</span>`:"")+
   `<span class="dots">${ev.slice(0,6).map(e=>`<i style="--c:${FC[e.fmt]}"></i>`).join("")}</span></button>`}
 $("grid").innerHTML=h;
 const sel=by[selKey]||[];const sd=new Date(selKey+"T12:00:00");
 $("dayp").innerHTML=`<h3>${esc(sd.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}))}</h3>`+
  (sel.length?sel.slice(0,80).map(evHTML).join("")+(sel.length>80?`<p class="m">${sel.length-80} more. Narrow the distance to see them.</p>`:""):`<p class="m">No matching events this day. Pick a day with a count, or widen the filters.</p>`);
}

function renderList(list){
 if(!list.length){$("list").innerHTML=`<div class="empty">No events match. Try a wider distance or more formats.</div>`;return}
 const g=[];list.forEach(e=>{const l=g[g.length-1];if(l&&l.k===e.key)l.ev.push(e);else g.push({k:e.key,d:e.date,ev:[e]})});
 let n=0;const out=[];for(const x of g){if(n>=600)break;n+=x.ev.length;out.push(x)}
 $("list").innerHTML=out.map(x=>`<div class="dayh">${esc(x.d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"}))}<small>${x.ev.length} event${x.ev.length>1?"s":""}</small></div><div class="grp">${x.ev.map(evHTML).join("")}</div>`).join("")+
  (out.length<g.length?`<div class="empty">Showing the first ${n} events. Narrow the distance or dates to see later ones.</div>`:"");
}

function renderStores(list){
 const m=new Map();list.forEach(e=>{if(!m.has(e.st))m.set(e.st,[]);m.get(e.st).push(e)});
 const rows=[...m].sort((a,b)=>(a[0].dist??1e9)-(b[0].dist??1e9));
 $("stbl").innerHTML=(rows.length>300?`<caption>Showing the 300 nearest of ${rows.length} stores. Narrow the distance to see the rest.</caption>`:"")+`<thead><tr><th>Store</th><th>Where</th><th>Distance</th><th>Next event</th><th>Events</th></tr></thead><tbody>`+
  (rows.length?rows.slice(0,300).map(([s,ev])=>`<tr><td><button type="button" data-store="${esc(s.id)}">${esc(s.name)}</button><br><a class="m" href="https://melee.gg/Location/View/${encodeURIComponent(s.id)}" target="_blank" rel="noopener">Store page on melee.gg</a></td>
  <td>${where(s)}</td><td class="num">${dtxt(s)}</td>
  <td>${esc(ev[0].date.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}))}, ${esc(ev[0].time)}<br><span class="tag" style="--c:${FC[ev[0].fmt]}">${esc(MAIN.has(ev[0].fmt)?ev[0].fmt:ev[0].raw)}</span></td><td class="num">${ev.length}</td></tr>`).join("")
  :`<tr><td colspan="5">No stores match.</td></tr>`)+`</tbody>`;
}

/* Location lookup: zips.txt (US "zip,lat,lng") and cities.txt ("name|ST|lat|lng"), fetched on first use */
const cache={};
const getTxt=async f=>cache[f]??=(await fetch(f).then(r=>{if(!r.ok)throw new Error(r.status);return r.text()})).split("\n");
const nrm=s=>s.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/\bsaint\b/g,"st").replace(/\bsainte\b/g,"ste").replace(/[.'’]/g,"").replace(/-/g," ").replace(/\s+/g," ").trim();
const SN={alabama:"AL",alaska:"AK",arizona:"AZ",arkansas:"AR",california:"CA",colorado:"CO",connecticut:"CT",delaware:"DE",florida:"FL",georgia:"GA",hawaii:"HI",idaho:"ID",illinois:"IL",indiana:"IN",iowa:"IA",kansas:"KS",kentucky:"KY",louisiana:"LA",maine:"ME",maryland:"MD",massachusetts:"MA",michigan:"MI",minnesota:"MN",mississippi:"MS",missouri:"MO",montana:"MT",nebraska:"NE",nevada:"NV","new hampshire":"NH","new jersey":"NJ","new mexico":"NM","new york":"NY","north carolina":"NC","north dakota":"ND",ohio:"OH",oklahoma:"OK",oregon:"OR",pennsylvania:"PA","rhode island":"RI","south carolina":"SC","south dakota":"SD",tennessee:"TN",texas:"TX",utah:"UT",vermont:"VT",virginia:"VA",washington:"WA","west virginia":"WV",wisconsin:"WI",wyoming:"WY",ontario:"ON",quebec:"QC","british columbia":"BC",alberta:"AB",manitoba:"MB",saskatchewan:"SK","nova scotia":"NS","new brunswick":"NB","newfoundland and labrador":"NL","prince edward island":"PE","district of columbia":"DC"};
const ABB=new Set(Object.values(SN));
async function lookup(q){
 q=q.trim();
 const z=q.match(/^(\d{5})(-\d{4})?$/);
 if(z){const L=await getTxt("zips.txt");const r=L.find(l=>l.startsWith(z[1]+","));if(!r)return null;const [,a,b]=r.split(",");return {label:"zip "+z[1],lat:+a,lng:+b}}
 let [c,s]=q.includes(",")?q.split(/,(?=[^,]*$)/):[q,""];c=nrm(c);s=(s||"").trim();if(s)s=SN[s.toLowerCase()]||s.toUpperCase();
 if(!s){const m=c.match(/^(.*) ([a-z]{2})$/);if(m&&ABB.has(m[2].toUpperCase())){c=m[1];s=m[2].toUpperCase()}}
 const L=await getTxt("cities.txt");const rows=L.map(l=>l.split("|")).filter(p=>!s||p[1]===s);
 const best=rows.find(p=>nrm(p[0])===c)||(c.length>2&&rows.find(p=>nrm(p[0]).startsWith(c)));
 return best?{label:best[0]+", "+best[1],lat:+best[2],lng:+best[3]}:null}
const setLoc=l=>{F.loc=l;F.store="";setDist();save();showLoc();month=null;selKey=null;render()};
$("locf").addEventListener("submit",async ev=>{ev.preventDefault();const q=$("locq").value;if(!q.trim())return;
 locMsg("Looking up "+esc(q)+"…");
 try{const l=await lookup(q);if(l){setLoc(l);$("locq").value=""}else locMsg(`Couldn't find "${esc(q)}". Try a 5-digit US zip, or a city with its state or province, like "Tulsa, OK".`,true)}
 catch(e){locMsg("Couldn't load the place list. Try again in a moment.",true)}});
$("geo").addEventListener("click",()=>{
 if(!navigator.geolocation){locMsg("This browser can't share your location here. Type a zip or city instead.",true);return}
 locMsg("Asking the browser for your location…");
 navigator.geolocation.getCurrentPosition(p=>setLoc({label:"your location",lat:+p.coords.latitude.toFixed(3),lng:+p.coords.longitude.toFixed(3)}),
  ()=>locMsg("Location isn't available here. Type a zip or city instead.",true),{timeout:10000,maximumAge:6e5})});

syncUI();
const upd=(k,v)=>{F[k]=v;save();render()};
$("q").addEventListener("input",e=>upd("q",e.target.value.trim()));
$("dist").addEventListener("change",e=>upd("dist",e.target.value));
$("st").addEventListener("change",e=>upd("st",e.target.value));
$("from").addEventListener("change",e=>upd("from",e.target.value));
$("to").addEventListener("change",e=>upd("to",e.target.value));
$("free").addEventListener("change",e=>upd("free",e.target.checked));
$("reset").addEventListener("click",()=>{F={...DEF,fmts:[...DEF.fmts],loc:F.loc};save();syncUI();month=null;selKey=null;render()});
$("fmts").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;const k=b.dataset.f;
 F.fmts=F.fmts.includes(k)?F.fmts.filter(x=>x!==k):[...F.fmts,k];b.setAttribute("aria-pressed",F.fmts.includes(k));save();render()});
$("prev").addEventListener("click",()=>{month=new Date(month.getFullYear(),month.getMonth()-1,1);selKey=null;render()});
$("next").addEventListener("click",()=>{month=new Date(month.getFullYear(),month.getMonth()+1,1);selKey=null;render()});
$("grid").addEventListener("click",e=>{const b=e.target.closest(".day");if(!b||b.classList.contains("past"))return;selKey=b.dataset.k;render();
 if(innerWidth<900)$("dayp").scrollIntoView({behavior:"smooth",block:"start"})});
$("stbl").addEventListener("click",e=>{const b=e.target.closest("button[data-store]");if(!b)return;F.store=b.dataset.store;save();syncUI();location.hash="list"});
addEventListener("hashchange",render);
render();
}
</script>
</body>
</html>
