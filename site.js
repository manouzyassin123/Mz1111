import { configured, db } from "./firebase-init.js";
import { collection, getDocs, query, orderBy, doc, onSnapshot, updateDoc, increment } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
$("menuToggle").addEventListener("click",()=>document.querySelector("nav").classList.toggle("open"));
const demoGames = [{"name": "Ghost of Yōtei", "description": "10 videos"}, {"name": "Uncharted 4: A Thief's End", "description": "11 videos"}, {"name": "Phantom Blade Zero", "description": "37 videos"}, {"name": "The Last of Us Part I", "description": "11 videos"}, {"name": "Call of Duty: Modern Warfare 4", "description": "8 videos"}, {"name": "Grand Theft Auto V", "description": "26 videos"}, {"name": "God of War", "description": "18 videos"}, {"name": "Black Myth: Wukong", "description": "19 videos"}, {"name": "Ghost of Tsushima Director's Cut", "description": "19 videos"}, {"name": "Resonance: A Plague Tale Legacy", "description": "14 videos"}, {"name": "Grand Theft Auto VI", "description": "1 video"}, {"name": "Red Dead Redemption 2", "description": "33 videos"}, {"name": "Assassin's Creed Black Flag Resynced", "description": "11 videos"}, {"name": "The Last of Us Part II Remastered", "description": "23 videos"}].map((g,i)=>({id:String(i),name:g.name,playlistUrl:"",coverUrl:"",description:g.description}));
function youtubeId(url){try{return new URL(url).searchParams.get("list")}catch{return null}}

function hsl2rgb(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0),f(8),f(4)].map(v=>Math.round(v*255))}
function rgb2hsl([r,g,b]){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return[h,s,l]}
function vivid(rgb,fallbackHue){const[h,s]=rgb2hsl(rgb);return hsl2rgb(s<.18?fallbackHue:h,92,56)}
function setCardColor(c,rgb){const lum=.299*rgb[0]+.587*rgb[1]+.114*rgb[2];c.style.setProperty("--gc",`rgb(${rgb.join(",")})`);c.style.setProperty("--gc-rgb",rgb.join(","));c.style.setProperty("--gc-ink",lum>135?"#0a0f0b":"#fff")}
function dominant(url){return new Promise(res=>{const im=new Image();im.crossOrigin="anonymous";im.onload=()=>{try{const cv=document.createElement("canvas");cv.width=cv.height=24;const x=cv.getContext("2d");x.drawImage(im,0,0,24,24);const d=x.getImageData(0,0,24,24).data;let r=0,g=0,b=0,w=0;for(let i=0;i<d.length;i+=4){const R=d[i],G=d[i+1],B=d[i+2],mx=Math.max(R,G,B),mn=Math.min(R,G,B),sat=mx?(mx-mn)/mx:0,lum=(R+G+B)/3,wt=sat*sat*(lum>35&&lum<235?1:.2)+.01;r+=R*wt;g+=G*wt;b+=B*wt;w+=wt}let c=[r/w,g/w,b/w];const m=Math.max(...c);if(m>0){const k=Math.min(230/m,2.4);c=c.map(v=>Math.min(255,Math.round(v*k)))}res(c)}catch{res(null)}};im.onerror=()=>res(null);im.src=url})}
// ---- game covers: local images in /covers matched by game name (works even if the admin has no cover URL) ----
const COVERS={"ghostofyotei":"/covers/ghost-of-yotei.jpg","uncharted4athiefsend":"/covers/uncharted-4.jpg","phantombladezero":"/covers/phantom-blade-zero.jpg","callofduty":"/covers/call-of-duty.webp","callofdutymodernwarfare4":"/covers/call-of-duty.webp","grandtheftautov":"/covers/gta-v.jpg","godofwar":"/covers/god-of-war.jpg","blackmythwukong":"/covers/black-myth-wukong.avif","ghostoftsushimadirectorscut":"/covers/ghost-of-tsushima.jpg","resonanceaplaguetalelegacy":"/covers/resonance.webp","grandtheftautovi":"/covers/gta-vi.jpg","reddeadredemption2":"/covers/red-dead-redemption-2.webp","reddeadredemptionii":"/covers/red-dead-redemption-2.webp","thelastofuspartiiremastered":"/covers/the-last-of-us-2.webp"};
const normName=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const coverOf=g=>COVERS[normName(g&&g.name)]||(g&&g.coverUrl)||"";
// ---- game title logos: transparent images in /logos matched by game name (replace the text title) ----
const LOGOS={"grandtheftautov":"gta-v","ghostofyotei":"ghost-of-yotei","grandtheftautovi":"gta-vi","reddeadredemption2":"red-dead-redemption-2","reddeadredemptionii":"red-dead-redemption-2","godofwar":"god-of-war","callofdutymodernwarfare4":"call-of-duty-mw4","callofduty":"call-of-duty-mw4","uncharted4athiefsend":"uncharted-4","phantombladezero":"phantom-blade-zero","thelastofuspartiiremastered":"tlou-2-remastered","thelastofusparti":"tlou-1","thelastofuspartiremastered":"tlou-1","thelastofuspart1":"tlou-1","blackmythwukong":"black-myth-wukong","ghostoftsushimadirectorscut":"ghost-of-tsushima","resonanceaplaguetalelegacy":"resonance","assassinscreedblackflagresynced":"ac-black-flag"};
const logoOf=g=>{const k=normName(g&&g.name);const v=LOGOS[k];return v?"/logos/"+v+".webp":""};
function renderGames(games){
  $("gameCount").textContent = `${games.length} GAMES`;
  $("gameGrid").innerHTML = games.length ? games.map((g,i)=>{
    const n=String(i+1).padStart(2,"0");
    const tag="div";
    const link=g.playlistUrl?``:"";
    const cv=coverOf(g);const bg=cv?`<img class="gc-img" src="${escapeAttr(cv)}" alt="" loading="lazy" onerror="this.remove()">`:"";
    const lg=logoOf(g);return `<${tag} class="gcard${g.playlistUrl?"":" gcard-off"}"${link} data-name="${escapeAttr((g.name+" "+(g.description||"")).toLowerCase())}" style="--h:${(i*47)%360}">
      <div class="gc-bg"><div class="gc-fallback"><b>${escapeHtml(g.name.slice(0,1).toUpperCase())}</b></div>${bg}</div>
      <div class="gc-shade"></div><div class="gc-shine"></div>
      <span class="cover-number">${n}</span>
      <div class="gc-body"><h3>${escapeHtml(g.name)}</h3>${g.description?`<p>${escapeHtml(g.description)}</p>`:""}
      </div>
      ${g.playlistUrl?`<a class="gc-btn" data-gid="${escapeAttr(g.id||"")}" data-name="${escapeAttr(g.name)}" data-logo="${escapeAttr(lg)}" href="${escapeAttr(g.playlistUrl)}" target="_blank" rel="noreferrer">▶ WATCH GAME</a>`:`<span class="gc-btn">COMING SOON</span>`}</${tag}>`}).join("") : `<div class="empty-state">No games added yet. Check back soon.</div>`;
  document.querySelectorAll(".gcard").forEach((c,i)=>{
    const g=games[i];setCardColor(c,hsl2rgb((i*47)%360,92,56));
    if(g&&coverOf(g))dominant(coverOf(g)).then(rgb=>{if(rgb)setCardColor(c,vivid(rgb,(i*47)%360))});
    c.addEventListener("pointerenter",()=>{document.body.style.setProperty("--aura",c.style.getPropertyValue("--gc-rgb"));document.body.classList.add("aura-on")});
    c.addEventListener("pointerleave",()=>document.body.classList.remove("aura-on"));
    c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      c.style.setProperty("--rx",((.5-y)*10).toFixed(2)+"deg");c.style.setProperty("--ry",((x-.5)*12).toFixed(2)+"deg");c.style.setProperty("--mx",x*100+"%");c.style.setProperty("--my",y*100+"%")});
    c.addEventListener("pointerleave",()=>{c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")});
  });
  applyGameFilter();
}
// ---- Watch inside the site (YouTube embed modal) + view counter ----
function countView(gid){
  if(!gid||!configured)return;
  try{const k="v_"+gid;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,"1")}catch(_){}
  updateDoc(doc(db,"games",gid),{views:increment(1)}).catch(()=>{});
}
let pm=null,pmToken=0;
function closePlayer(){if(!pm)return;pmToken++;pm.classList.remove("open");pm.querySelector(".pm-frame").innerHTML="";pm.querySelector(".pm-eps").innerHTML="";document.body.classList.remove("pm-lock")}
function playIn(frame,title,src){frame.innerHTML=`<iframe src="${src}" title="${escapeAttr(title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`}
async function loadEpisodes(listId,title,token){
  const box=pm.querySelector(".pm-eps"),frame=pm.querySelector(".pm-frame");
  let items=[];
  try{const r=await fetch("/api/playlist?list="+encodeURIComponent(listId));if(r.ok)items=(await r.json()).items||[]}catch(_){}
  if(token!==pmToken||!items.length){pm.classList.remove("has-eps");return}
  pm.classList.add("has-eps");
  box.innerHTML=`<div class="eps-head">EPISODES <b>${items.length}</b></div><div class="eps-list">`+items.map((v,i)=>`<button type="button" class="ep${i===0?" on":""}" data-v="${escapeAttr(v.id)}"><span class="ep-n">${String(i+1).padStart(2,"0")}</span><img src="https://i.ytimg.com/vi/${escapeAttr(v.id)}/mqdefault.jpg" alt="" loading="lazy"><span class="ep-t">${escapeHtml(v.title)}</span></button>`).join("")+`</div>`;
  box.querySelectorAll(".ep").forEach(b=>b.addEventListener("click",()=>{
    box.querySelectorAll(".ep.on").forEach(x=>x.classList.remove("on"));b.classList.add("on");
    playIn(frame,title,`https://www.youtube.com/embed/${encodeURIComponent(b.dataset.v)}?list=${encodeURIComponent(listId)}&autoplay=1&rel=0`);
    if(matchMedia("(max-width:760px)").matches)pm.querySelector(".pm-box").scrollIntoView({block:"start"});
  }));
}
function setPmColor(rgb){if(!pm)return;if(rgb){pm.style.setProperty("--acc-rgb",rgb);pm.style.setProperty("--acc","rgb("+rgb+")");pm.classList.add("tinted")}else{pm.style.removeProperty("--acc-rgb");pm.style.removeProperty("--acc");pm.classList.remove("tinted")}}
function ensurePm(){
  if(!pm){pm=document.createElement("div");pm.className="pm";
    pm.innerHTML='<div class="pm-back"></div><div class="pm-box"><div class="pm-bar"><img class="pm-logo" alt="" decoding="async"><b class="pm-title"></b><button class="pm-close" type="button" aria-label="Close">✕</button></div><div class="pm-body"><div class="pm-frame"></div><div class="pm-eps"></div></div></div>';
    document.body.appendChild(pm);
    pm.querySelector(".pm-close").addEventListener("click",closePlayer);
    document.addEventListener("keydown",e=>{if(e.key==="Escape")closePlayer()})}
  return pm;
}
function openPlayer(title,listId,rgb,logo){
  ensurePm();
  pm.querySelector(".pm-title").textContent=title;pm.classList.remove("has-eps");pm.querySelector(".pm-eps").innerHTML="";setPmColor(rgb);{const lg=pm.querySelector(".pm-logo");if(logo){lg.onerror=()=>pm.classList.remove("has-logo");lg.alt=title;lg.src=logo;pm.classList.add("has-logo")}else{pm.classList.remove("has-logo");lg.removeAttribute("src")}}
  playIn(pm.querySelector(".pm-frame"),title,`https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}&autoplay=1&rel=0`);
  pm.classList.add("open");document.body.classList.add("pm-lock");
  loadEpisodes(listId,title,++pmToken);
}
// ---- confirmation popup (shows the game LOGO) before opening the videos ----
let cf=null,cfGo=null;
function closeConfirm(){if(cf)cf.classList.remove("open");cfGo=null;if(!(pm&&pm.classList.contains("open")))document.body.classList.remove("pm-lock")}
function openConfirm(a){
  const card=a.closest(".gcard"),name=a.dataset.name||"Game",logo=a.dataset.logo||"";
  const rgb=(card&&card.style.getPropertyValue("--gc-rgb"))||"",cover=card&&card.querySelector(".gc-img");
  const desc=card&&card.querySelector(".gc-body p");
  if(!cf){cf=document.createElement("div");cf.className="cf";
    cf.innerHTML='<div class="cf-back"></div><div class="cf-box" role="dialog" aria-modal="true"><div class="cf-bg"></div><button class="cf-x" type="button" aria-label="Close">✕</button><div class="cf-body"><div class="cf-kicker">YOU ARE ABOUT TO WATCH</div><div class="cf-logo"></div><div class="cf-desc"></div><div class="cf-actions"><button class="cf-go" type="button">CONTINUE <i>▶</i></button><button class="cf-no" type="button">CANCEL</button></div></div></div>';
    document.body.appendChild(cf);
    cf.querySelector(".cf-x").addEventListener("click",closeConfirm);
    cf.querySelector(".cf-no").addEventListener("click",closeConfirm);
    cf.querySelector(".cf-go").addEventListener("click",()=>{const f=cfGo;closeConfirm();if(f)f()});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&cf.classList.contains("open"))closeConfirm()})}
  cf.style.setProperty("--gc-rgb",rgb||"83,252,24");
  cf.querySelector(".cf-bg").style.backgroundImage=cover&&cover.src?`url("${cover.src}")`:"none";
  const L=cf.querySelector(".cf-logo");
  L.innerHTML=logo?`<img src="${escapeAttr(logo)}" alt="${escapeAttr(name)}" decoding="async">`:`<span class="cf-name">${escapeHtml(name)}</span>`;
  const im=L.querySelector("img");if(im)im.onerror=()=>{L.innerHTML=`<span class="cf-name">${escapeHtml(name)}</span>`};
  const D=cf.querySelector(".cf-desc");D.textContent=desc?desc.textContent:"";D.hidden=!desc;
  const id=youtubeId(a.getAttribute("href"));
  cfGo=()=>{countView(a.dataset.gid);openPlayer(name,id,rgb,logo)};
  cf.classList.add("open");document.body.classList.add("pm-lock");
  setTimeout(()=>{const b=cf.querySelector(".cf-go");b&&b.focus({preventScroll:true})},60);
}
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a.gc-btn[data-gid]");if(!a)return;
  const id=youtubeId(a.getAttribute("href"));
  if(id){e.preventDefault();openConfirm(a)}else countView(a.dataset.gid)});
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function escapeAttr(s=""){return escapeHtml(s)}
function loadGames(){
  if(!configured){renderGames(demoGames);return}
  onSnapshot(query(collection(db,"games"),orderBy("order","asc")),snap=>renderGames(snap.docs.map(d=>({id:d.id,...d.data()}))),e=>{console.warn(e);renderGames(demoGames)});
}
loadGames();

// ---- LIVE STATUS: AUTO-detected from Kick (Cloudflare function). Admin can force LIVE/OFFLINE (settings/live.mode) ----
let playerShown=false;
var barLive=null;
function liveBar(data){barLive=data||null;try{renderBar()}catch(_){}}
function renderBar(){
  const b=$("liveBar");if(!b)return;
  const live=!!(barLive&&barLive.isLive),ev=!!gta.enabled;
  b.hidden=!(live||ev);if(b.hidden)return;
  b.classList.toggle("gta",ev);b.setAttribute("href",live?"#live":"#gta6");
  $("lbTag").textContent=live?"LIVE NOW":(gta.title||"GTA VI");
  $("lbTitle").textContent=live?(barLive.title||"MNZ IS LIVE"):(gta.tagline||"");
  const g=$("lbGame"),cat=live&&barLive.category;g.textContent=cat||"";g.hidden=!cat;
  $("lbCount").hidden=!ev;$("lbCta").textContent=live?"WATCH ▶":"EVENT ▶";
}
function showLive(data){liveBar(data);
  const state=$("liveState");
  try{localStorage.setItem("snn_live",data&&data.isLive?"1":"0")}catch(e){}
  if(data&&data.isLive){
    state.className="live-state online";state.innerHTML='<i class="dot"></i> LIVE NOW';
    const title=data.title||"MNZ IS LIVE";
    $("streamTitle").textContent=title;
    $("streamDescription").textContent=data.category?`Playing ${data.category} on Kick.`:"MNZ is live now on Kick.";
    if(!playerShown){
      const SRC="https://player.kick.com/snnsei?autoplay=true&muted=false";
      $("playerWrap").innerHTML=`<iframe src="${SRC}" title="MNZ Kick live stream" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;playerShown=true;
      // phones start the video MUTED (browser rule). One tap on this button reloads the player asking for sound ON.
      if(matchMedia("(pointer:coarse)").matches){const bt=document.createElement("button");bt.type="button";bt.className="snd-btn";bt.textContent="🔊 TAP FOR SOUND";
        bt.onclick=()=>{const f=$("playerWrap").querySelector("iframe");if(f)f.src=SRC+"&_="+Date.now();bt.remove()};$("playerWrap").appendChild(bt)}
    }
    document.body.classList.add("is-live");
  }else{
    state.className="live-state offline";state.innerHTML='<i class="dot"></i> OFFLINE';
    document.body.classList.remove("is-live");
    if(playerShown||!$("playerTitle")){$("playerWrap").innerHTML=`<div class="player-placeholder"><div class="play-icon">▶</div><strong id="playerTitle">MNZ IS OFFLINE</strong><span id="playerMessage">Follow on Kick and come back for the next stream.</span><a class="button button-small" href="https://kick.com/snnsei" target="_blank" rel="noreferrer">OPEN KICK</a></div>`;playerShown=false}
    else{$("playerTitle").textContent="MNZ IS OFFLINE";$("playerMessage").textContent="Follow on Kick and come back for the next stream."}
    $("streamTitle").textContent="MNZ";$("streamDescription").textContent="Follow the channel on Kick and turn on notifications so you never miss a stream.";
  }
}
let fsLive=null,apiLive=null;
function compute(){
  if(fsLive&&!fsLive.mode)return fsLive.isLive?{isLive:true,title:fsLive.title,category:fsLive.category}:null; // old doc (before AUTO existed)
  const mode=(fsLive&&fsLive.mode)||"auto";
  if(mode==="on")return{isLive:true,title:fsLive.title,category:fsLive.category};
  if(mode==="off")return null;
  return apiLive&&apiLive.isLive?{...apiLive,title:(fsLive&&fsLive.title)||apiLive.title,category:(fsLive&&fsLive.category)||apiLive.category}:null;
}
const refresh=()=>showLive(compute());
async function pollKick(){
  try{const r=await fetch("/api/kick-status",{cache:"no-store"});apiLive=r.ok?await r.json():null}catch{apiLive=null}
  refresh();
}
if(configured){onSnapshot(doc(db,"settings","live"),s=>{fsLive=s.exists()?s.data():null;refresh()},()=>{fsLive=null;refresh()})}
refresh();pollKick();setInterval(pollKick,45000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)pollKick()});

// ---- ABOUT clip: if clip.mp4 exists in the site folder, play it right here ----
(async()=>{try{const r=await fetch("clip.mp4",{method:"HEAD"});if(r.ok&&(r.headers.get("content-type")||"").includes("video")){
  const box=document.getElementById("clipBox");box.innerHTML='<div class="clip-card clip-video"><span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span><video src="clip.mp4" poster="hero.png" autoplay muted loop controls playsinline preload="auto"></video></div><a class="text-link" href="https://kick.com/snnsei/clips/clip_01M7JG445PAX2BDVNG0BP4FFS3" target="_blank" rel="noreferrer">OPEN ON KICK</a>'}}catch(e){}})();


// ---- TOURNAMENTS (managed from admin) ----
const dh=n=>(Number(n)||0).toLocaleString("en-US")+" DH";
function fmtDate(d){try{const x=new Date(d+"T12:00:00");return isNaN(x)?"":x.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}).toUpperCase()}catch{return""}}
function renderTournaments(list){
  const open=list.filter(x=>x.status!=="finished"),done=list.filter(x=>x.status==="finished");
  $("tourCount").textContent=`${list.length} EVENT${list.length===1?"":"S"}`;
  const badge={open:"REGISTRATION OPEN",live:"LIVE NOW",upcoming:"COMING SOON"};
  $("tourOpen").innerHTML=open.length?open.map(x=>`<article class="tcard ${x.status==="live"?"is-live":""}"><div class="tc-top"><span class="tc-badge b-${escapeAttr(x.status||"open")}">${badge[x.status]||"REGISTRATION OPEN"}</span>${x.date?`<span class="tc-date">${fmtDate(x.date)}</span>`:""}</div><h3>${escapeHtml(x.name)}</h3><div class="tc-game">${escapeHtml(x.game||"")}</div>${x.description?`<p>${escapeHtml(x.description)}</p>`:""}<div class="tc-meta"><div><span>PRIZE POOL</span><b>${dh(x.prize)}</b></div><div><span>PLAYERS</span><b>${Number(x.players)||"TBA"}</b></div></div><a class="button button-small tc-btn" href="${escapeAttr(x.link||"https://discord.gg/QS9g8xdZk")}" target="_blank" rel="noreferrer">${x.status==="live"?"WATCH / JOIN":"JOIN THE BRACKET"}</a></article>`).join(""):`<div class="tour-next"><div class="tour-trophy">${trophy()}</div><div><b>${done.length?"NEXT CUP COMING SOON":"No tournaments announced yet"}</b><span>New cups are added here. Join the Discord for early bracket drops.</span></div></div>`;
  $("tourDone").parentElement.style.display=done.length?"":"none";
  $("tourDone").className="tour-grid"+(done.length===1?" single":"");$("tourDone").innerHTML=done.map(x=>`<article class="tcard done"><div class="tc-top"><span class="tc-badge b-done">FINISHED</span>${x.date?`<span class="tc-date">${fmtDate(x.date)}</span>`:""}</div><h3>${escapeHtml(x.name)}</h3><div class="tc-game">${escapeHtml(x.game||"")}</div><div class="tc-winner"><i>${trophy()}</i><div><span>CHAMPION</span><b>${escapeHtml(x.winner||"TBA")}</b></div></div><div class="tc-meta"><div><span>PRIZE WON</span><b>${dh(x.prize)}</b></div><div><span>PLAYERS</span><b>${Number(x.players)||"—"}</b></div></div></article>`).join("");
  const prize=done.reduce((a,x)=>a+(Number(x.prize)||0),0),players=list.reduce((a,x)=>a+(Number(x.players)||0),0),champs=done.filter(x=>x.winner).length;
  $("tourStats").innerHTML=[[list.length,"TOURNAMENTS HOSTED"],[dh(prize),"PRIZE POOL AWARDED"],[players,"PLAYERS COMPETED"],[champs,"CHAMPIONS CROWNED"]].map(([v,l])=>`<div class="ts"><b>${v}</b><span>${l}</span></div>`).join("");
}
function trophy(){return '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'}
if(configured){onSnapshot(query(collection(db,"tournaments"),orderBy("date","desc")),s=>renderTournaments(s.docs.map(d=>({id:d.id,...d.data()}))),e=>{console.warn(e);renderTournaments([])})}else renderTournaments([]);


// ---- SPECIAL EVENT: GTA VI countdown (managed from admin: settings/gta6) ----
const GTA_DEFAULT={enabled:false,targetMs:Date.parse("2026-11-18T12:00:00+01:00"),title:"GTA VI",tagline:"LAUNCH NIGHT — LIVE ON KICK",dateLabel:"19 NOVEMBER 2026"};
let gta={...GTA_DEFAULT};
const p2=n=>String(n).padStart(2,"0");
function gtaTarget(){return Number(gta.targetMs)||GTA_DEFAULT.targetMs}
function gtaTick(){
  const sec=$("gta6");if(!sec)return;
  let ms=gtaTarget()-Date.now();const done=ms<=0;if(done)ms=0;
  const t=Math.floor(ms/1000);
  $("gD").textContent=p2(Math.floor(t/86400));$("gH").textContent=p2(Math.floor(t%86400/3600));
  $("gM").textContent=p2(Math.floor(t%3600/60));$("gS").textContent=p2(t%60);
  sec.classList.toggle("is-done",done);
  const lc=$("lbCount");if(lc)lc.textContent=done?"STARTING NOW":`${p2(Math.floor(t/86400))}D ${p2(Math.floor(t%86400/3600))}H ${p2(Math.floor(t%3600/60))}M ${p2(t%60)}S`;
  $("gtaStatus").textContent=done?"IT'S TIME — THE STREAM STARTS ON KICK!":"THE STREAM STARTS ON KICK WHEN THE COUNTDOWN HITS ZERO";
}
function gtaRender(){
  const sec=$("gta6");if(!sec)return;
  sec.hidden=!gta.enabled;$("navGta").hidden=!gta.enabled;
  $("gtaTitle").textContent=gta.title||GTA_DEFAULT.title;$("gtaTag").textContent=gta.tagline||"";
  $("gtaDate").textContent=gta.dateLabel||"";
  gtaTick();renderBar();
}
gtaRender();setInterval(gtaTick,1000);
if(configured){onSnapshot(doc(db,"settings","gta6"),d=>{gta={...GTA_DEFAULT,...(d.exists()?d.data():{})};gtaRender()},e=>console.warn(e))}

{const w=document.querySelector(".gta-wrap");if(w){let q=0,ex=0,ey=0;w.addEventListener("pointermove",e=>{ex=e.clientX;ey=e.clientY;if(q)return;q=requestAnimationFrame(()=>{q=0;const r=w.getBoundingClientRect();w.style.setProperty("--mx",(ex-r.left)+"px");w.style.setProperty("--my",(ey-r.top)+"px")})},{passive:true})}}

// ---- games: search + card size ----
function applyGameFilter(){
  const q=($("gameSearch")&&$("gameSearch").value||"").trim().toLowerCase();
  const cards=[...document.querySelectorAll("#gameGrid .gcard")];let shown=0;
  cards.forEach(c=>{const ok=!q||(c.dataset.name||"").includes(q);c.hidden=!ok;if(ok)shown++});
  $("gameCount").textContent=q?`${shown} / ${cards.length} GAMES`:`${cards.length} GAMES`;
  const none=$("gameNone");if(none)none.hidden=!(q&&cards.length&&!shown);
}
{
  const grid=$("gameGrid"),box=$("gameSize"),inp=$("gameSearch");
  const setSize=v=>{if(!grid)return;grid.dataset.size=v;box.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.size===v));try{localStorage.setItem("gsize",v)}catch(_){}};
  if(box){box.addEventListener("click",e=>{const b=e.target.closest("button");if(b)setSize(b.dataset.size)});let v=null;try{v=localStorage.getItem("gsize")}catch(_){}if(v==="s"||v==="m"||v==="l")setSize(v)}
  if(inp)inp.addEventListener("input",applyGameFilter);
}


// ---- LATEST YOUTUBE VIDEOS ----
(function(){
  const grid=$("ytGrid");if(!grid)return;
  const ago=d=>{const t=Date.parse(d);if(!t)return"";const m=Math.floor((Date.now()-t)/6e4);if(m<60)return Math.max(m,1)+"m ago";const h=Math.floor(m/60);if(h<24)return h+"h ago";const dd=Math.floor(h/24);if(dd<30)return dd+"d ago";const mo=Math.floor(dd/30);return mo<12?mo+"mo ago":Math.floor(mo/12)+"y ago"};
  fetch("/api/latest-videos").then(r=>r.ok?r.json():Promise.reject()).then(j=>{
    const items=(j.items||[]).slice(0,6);if(!items.length)throw 0;
    grid.innerHTML=items.map(v=>`<a class="yt-card" href="https://www.youtube.com/watch?v=${escapeAttr(v.id)}" data-vid="${escapeAttr(v.id)}" data-title="${escapeAttr(v.title)}" target="_blank" rel="noreferrer"><span class="yt-thumb"><img src="https://i.ytimg.com/vi/${escapeAttr(v.id)}/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play">▶</span></span><span class="yt-info"><b>${escapeHtml(v.title)}</b><small>${ago(v.published)}</small></span></a>`).join("");
  }).catch(()=>{grid.remove()});
  grid.addEventListener("click",e=>{
    const a=e.target.closest("a.yt-card");if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    ensurePm();
    pm.querySelector(".pm-title").textContent=a.dataset.title;
    setPmColor("");pm.classList.remove("has-logo");
    pm.classList.remove("has-eps");pm.querySelector(".pm-eps").innerHTML="";pmToken++;
    playIn(pm.querySelector(".pm-frame"),a.dataset.title,`https://www.youtube.com/embed/${encodeURIComponent(a.dataset.vid)}?autoplay=1&rel=0`);
    pm.classList.add("open");document.body.classList.add("pm-lock");
  });
})();


// ---- CONTACT SUPPORT (managed from admin: settings/contact) ----
if(configured){
  const okUrl=u=>/^(https?:\/\/|mailto:)/i.test(u||"");
  onSnapshot(doc(db,"settings","contact"),d=>{
    if(!d.exists())return;const c=d.data();
    const b=$("contactBtn");
    if(b&&okUrl(c.link)){b.href=c.link;if(/^mailto:/i.test(c.link)){b.removeAttribute("target")}else{b.target="_blank"}}
    if(b&&c.label)b.textContent=c.label;
    if(c.title&&$("contactTitle"))$("contactTitle").textContent=c.title;
    if(c.text&&$("contactText"))$("contactText").textContent=c.text;
  },e=>console.warn(e));
}

/* ===== Smart header: hides when scrolling down, shows when scrolling up / mouse near the top ===== */
(()=>{
  const bar=document.querySelector(".topbar");if(!bar)return;
  let last=scrollY,ticking=false;
  const show=()=>bar.classList.remove("bar-hide");
  const hide=()=>{
    const nav=bar.querySelector("nav");
    if(nav&&nav.classList.contains("open"))return;      // mobile menu open
    if(bar.matches(":hover")||bar.contains(document.activeElement))return;
    bar.classList.add("bar-hide");
  };
  addEventListener("scroll",()=>{
    if(ticking)return;ticking=true;
    requestAnimationFrame(()=>{
      const y=scrollY,d=y-last;
      if(y<90)show();
      else if(d>6)hide();       // going down -> hide
      else if(d<-6)show();      // going up -> show
      last=y;ticking=false;
    });
  },{passive:true});
  // mouse near the top edge (or stopping over the bar) brings it back
  addEventListener("mousemove",e=>{if(e.clientY<70)show()},{passive:true});
  bar.addEventListener("mouseenter",show);
  bar.addEventListener("focusin",show);
})();

/* close the mobile menu after tapping a link */
document.querySelectorAll(".topbar nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".topbar nav").classList.remove("open")));


// ================= v10.40 =================
// --- GOLD mode: background turns gold while the DONATE section is on screen
(function(){
  const d=document.getElementById("donate");if(!d)return;
  const bg=document.createElement("div");bg.className="gold-bg";document.body.prepend(bg);
  if(!("IntersectionObserver" in window))return;
  new IntersectionObserver(es=>es.forEach(e=>document.body.classList.toggle("gold-mode",e.isIntersecting)),{rootMargin:"-35% 0px -35% 0px",threshold:0}).observe(d);
})();

// --- Button ripple (works on phone + PC)
document.addEventListener("pointerdown",e=>{
  const b=e.target.closest&&e.target.closest("button,.button,a.gc-btn,.lb-cta,.nav-donate,.topbar nav a,.gt-size *");
  if(!b||b.disabled)return;
  const cs=getComputedStyle(b);if(cs.position==="static")b.style.position="relative";
  b.style.overflow="hidden";
  const r=b.getBoundingClientRect(),sz=Math.max(r.width,r.height),x=document.createElement("span");
  x.className="btn-rip";x.style.cssText=`width:${sz}px;height:${sz}px;left:${e.clientX-r.left-sz/2}px;top:${e.clientY-r.top-sz/2}px`;
  b.appendChild(x);setTimeout(()=>x.remove(),650);
},{passive:true});

// --- PHONE = same effects as PC (no mouse on phones)
(function(){
  if(!matchMedia("(hover:none)").matches)return;
  // tap a game card -> WATCH GAME slides to the middle + pulses (same as PC hover), S / M / L
  const grid=document.getElementById("gameGrid");
  if(grid)document.addEventListener("click",e=>{
    const card=e.target.closest&&e.target.closest("#gameGrid .gcard");
    grid.querySelectorAll(".gcard.tap-on").forEach(c=>{if(c!==card)c.classList.remove("tap-on")});
    if(!card||e.target.closest("a.gc-btn"))return;
    card.classList.toggle("tap-on");
  });
  // the card in the middle of the screen glows like a hovered card on PC
  if("IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("focus",e.isIntersecting)),{rootMargin:"-38% 0px -38% 0px",threshold:0});
    const sel=".gcard,.tcard,.yt-card,.st-card,.contact-card,.tour-cta,.video-panel";
    const watch=()=>document.querySelectorAll(sel).forEach(n=>{if(!n.__w){n.__w=1;io.observe(n)}});
    watch();new MutationObserver(watch).observe(document.body,{childList:true,subtree:true});
  }
})();


// ---- LATEST YOUTUBE SHORTS ----
(function(){
  const sec=$("shorts"),grid=$("shortsGrid");if(!sec||!grid)return;
  fetch("/api/latest-shorts").then(r=>r.ok?r.json():Promise.reject()).then(j=>{
    const items=(j.items||[]).slice(0,6);if(!items.length)throw 0;
    grid.innerHTML=items.map(v=>`<a class="sh-card" href="https://www.youtube.com/shorts/${escapeAttr(v.id)}" data-vid="${escapeAttr(v.id)}" data-title="${escapeAttr(v.title)}" target="_blank" rel="noreferrer"><span class="sh-thumb"><img src="https://i.ytimg.com/vi/${escapeAttr(v.id)}/hqdefault.jpg" alt="" loading="lazy"><span class="yt-play">▶</span><span class="sh-badge">SHORT</span></span><span class="sh-title">${escapeHtml(v.title)}</span></a>`).join("");
    sec.hidden=false;
  }).catch(()=>{sec.remove()});
  grid.addEventListener("click",e=>{
    const a=e.target.closest("a.sh-card");if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    ensurePm();
    pm.querySelector(".pm-title").textContent=a.dataset.title;
    setPmColor("");pm.classList.remove("has-logo");
    pm.classList.remove("has-eps");pm.querySelector(".pm-eps").innerHTML="";pmToken++;
    playIn(pm.querySelector(".pm-frame"),a.dataset.title,`https://www.youtube.com/embed/${encodeURIComponent(a.dataset.vid)}?autoplay=1&rel=0&playsinline=1`);
    pm.classList.add("open");document.body.classList.add("pm-lock");
  });
})();

// ---- keep --hh = real height of the sticky menu (used by the pinned mobile player) ----
{const tb=document.querySelector(".topbar");if(tb){const set=()=>document.documentElement.style.setProperty("--hh",tb.offsetHeight+"px");set();addEventListener("resize",set,{passive:true});if(window.ResizeObserver)new ResizeObserver(set).observe(tb)}}

// (v10.63: the mobile live player is pinned with pure CSS, no JS needed)

