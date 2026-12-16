{
const $=id=>document.getElementById(id);
const I={terminal:"M3 4h18v16H3zM7 9l3 3-3 3M12 15h5",globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18",code:"M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16",folder:"M3 5h7l2 3h9v11H3z",gem:"M7 3h10l4 6-9 12L3 9zM3 9h18M9 9l3 12 3-12",spark:"M12 2v20M2 12h20M5 5l14 14M19 5L5 19",chat:"M3 4h18v13H11l-5 4v-4H3zM8 10h.5M12 10h.5M16 10h.5",phone:"M7 2h10v20H7zM11 18h2",record:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",game:"M6 7h12l4 11h-4l-3-4H9l-3 4H2zM8 9v3M6.5 10.5h3M16 10.5h.5",camera:"M3 7h5l2-3h4l2 3h5v13H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",mic:"M9 3h6v11H9zM5 11v3l3 4h8l3-4v-3M12 18v4",speaker:"M4 9h4l6-5v16l-6-5H4zM17 9v6M20 6v12",moon:"M19 15A9 9 0 1 1 10 3a7 7 0 0 0 9 12z",lock:"M5 11h14v10H5zM8 11V6l2-3h4l2 3v5M12 15v3",play:"M6 3l14 9-14 9z",pause:"M7 4v16M17 4v16",pauseb:"M6 4h4v16H6zM14 4h4v16h-4z",prev:"M19 4L8 12l11 8zM5 4v16",next:"M5 4l11 8-11 8zM19 4v16",sun:"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2",partly:"M8 4a4 4 0 0 0-3 7M8 1v1M2 5l1 1M14 5l-1 1M6 20h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9z",cloud:"M6 19h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9z",rain:"M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9zM8 17l-1 4M13 17l-1 4M18 17l-1 4",storm:"M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9zM13 14l-3 4h4l-3 5"};
const BTN=[["Terminal","terminal"],["Navegador","globe"],["VS Code","code"],["Archivos","folder"],["Obsidian","gem"],["Claude","spark"],["Discord","chat"],["WhatsApp","phone"],["OBS","record"],["Steam","game"],["Captura","camera"],["Micrófono","mic"],["Salida","speaker"],["Luz noche","moon"],["Bloquear","lock"]];
const WEEK=[["Hoy","partly",19,9,40],["Jue","rain",18,10,70],["Vie","rain",17,10,80],["Sáb","storm",17,11,85],["Dom","cloud",19,9,30],["Lun","partly",20,8,20],["Mar","sun",21,7,5]];
const ic=(n,s="")=>`<svg class="ic" style="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const CORES=[32,18,64,22,12,41,9,27,55,16,30,73,20,11,36,24,8,47,19,28,14,60,21,17];
const WS=[[1,[["Ghostty","nvim agente.py",1],["Ghostty","lazygit"],["btop","monitor"]]],[2,[["Zen","Documentación"],["Zen","Omarchy themes"]]],[3,[["VS Code","style.css"],["Chromium","Vista previa"]]],[4,[["Obsidian","Índice"]]],[5,[["Discord","General"],["WhatsApp","Chats"]]]];
const PAGES=["Botones","Sistema","Audio","Clima","Escritorios"],K=["botones","sistema","audio","clima","escritorios"],HOSTS=["PC","Servidor","MacBook"];
const st={p:0,vol:62,play:true,h:0};
const z=n=>String(n).padStart(2,"0");
const now=()=>{const d=new Date();return z(d.getHours())+":"+z(d.getMinutes())};
const day=o=>new Date().toLocaleDateString("es-CO",o||{weekday:"short",day:"numeric",month:"short"}).replace(/[.,]/g,"");
/* historial de ejemplo: caminata suave alrededor del valor */
const hist=(v,n,k)=>Array.from({length:n},(_,i)=>i==n-1?v:Math.max(2,Math.min(99,v+9*Math.sin(i*.55+k)+6*Math.sin(i*1.7+k*2)+(i%11==k%11?16:0))));
const graph=(v,w,h,k,c="#b9a7ec")=>{const a=hist(v,48,k),p=a.map((y,i)=>(i*w/47).toFixed(1)+" "+(h-4-y/100*(h-10)).toFixed(1));return`<svg viewBox="0 0 ${w} ${h}" style="height:${h}px"><path d="M0 ${h}L${p.join("L")}L${w} ${h}Z" fill="${c}" fill-opacity=".2"/><path d="M${p.join("L")}" stroke="${c}" stroke-width="3"/></svg>`};

const s=(k,i,html,cls="",tag="div")=>{const r=ESC[k].p[i];return`<${tag} class="s ${cls}" style="left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px">${html}</${tag}>`};
const g=(v,w,h,k,c)=>graph(v,w,h,k,c).replace("<svg",'<svg class="g"');
const met=(i,t,v,d,k,hot)=>s("sistema",i,g(v,430,84,k,hot?"#ff7a66":"#8fb1ff")+`<span class="d">${t}</span><div class="big" style="font-size:88px">${v}%</div><div class="d" style="position:absolute;right:20px;top:14px;text-align:right;font-size:28px">${d}</div>`,hot?"hot":"");
const onda=()=>{let d="";for(let i=0;i<110;i++){const x=i/109,h=st.play?5+44*(Math.exp(-((x-.2)**2)/.02)+.7*Math.exp(-((x-.55)**2)/.03)+.4*Math.exp(-((x-.85)**2)/.02))*(.5+.5*Math.abs(Math.sin(i*2.3))):4;d+=`M${6+i*11} ${72-h}V${72+h}`}return`<svg class="a" style="left:0;bottom:-8px" width="1220" height="144"><path d="${d}" stroke="#a9c4ff" stroke-width="5"/></svg>`};
const P=[
()=>BTN.map((b,i)=>s("botones",i,ic(b[1])+`<span>${b[0]}</span>`,"b","button")).join(""),
()=>s("sistema",0,g(23,760,200,3,"#8fb1ff")+'<span class="d">CPU</span><div class="big" style="font-size:230px;margin-left:-10px">23%</div><div class="d" style="position:absolute;right:26px;top:16px;text-align:right;line-height:44px">54 °C<br>líquido 31 °C<br>3 d 4 h</div>')+met(1,"GPU",41,"61 °C<br>148 W",5)+met(2,"RAM",38,"24 GB<br>de 64",8)+met(3,"VRAM",52,"8,3 GB<br>de 16",2)+met(4,"Disco",96,"70 GB<br>libres",4,1)+
 s("sistema",5,`<span class="d">Núcleos</span><div style="display:flex;align-items:flex-end;gap:9px;height:146px">${CORES.map(c=>`<i style="flex:1;height:${c}%;background:${c>58?"#ff7a66":"#8fb1ff"}"></i>`).join("")}</div>`)+
 s("sistema",6,'<span class="d">Red</span><div class="big" style="font-size:66px;margin:8px 0">↓ 12,4</div><span class="d">MB/s · ↑ 1,8</span>')+
 s("sistema",7,[["chromium",34],["nvim",12],["hyprland",6]].map(p=>`<div style="display:flex;justify-content:space-between;line-height:58px"><span>${p[0]}</span><span>${p[1]}%</span></div>`).join("")),
()=>s("audio",0,'<svg viewBox="0 0 440 440" style="position:absolute;inset:0" fill="none"><circle cx="220" cy="205" r="120" fill="#ff7a66"/><path d="M0 235Q55 205 110 235T220 235T330 235T440 235V440H0Z" fill="#16244d"/><path d="M0 290Q55 265 110 290T220 290T330 290T440 290M0 345Q55 320 110 345T220 345T330 345T440 345" stroke="#8fb1ff" stroke-width="5"/></svg>')+
 s("audio",1,`<span class="d">${st.play?"Reproduciendo":"En pausa"}</span><div class="big" style="font-size:104px;white-space:nowrap">Nivel del agua</div><div class="d" style="font-size:36px;margin:6px 0 16px">Artista de ejemplo · 1:12 / 3:23</div><div class="ctl"><button data-c="prev" aria-label="Anterior">${ic("prev")}</button><button class="m" data-c="play" aria-label="Reproducir o pausar">${ic(st.play?"pause":"play")}</button><button data-c="next" aria-label="Siguiente">${ic("next")}</button></div>${onda()}`)+
 `<div class="vol" data-vol><i style="width:${st.vol}%"></i></div><div class="a" style="left:1680px;top:618px;font-size:84px;font-weight:300">${st.vol}</div><div class="a" style="left:154px;top:738px;font-size:32px;color:#9db0dc">Volumen</div>`,
()=>s("clima",0,`<div class="big" data-time style="font-size:330px;letter-spacing:-.06em;margin-left:-8px">${now()}</div><div style="font-size:46px;margin-top:8px">${day({weekday:"long",day:"numeric",month:"long"})}</div>`)+s("clima",1,`<div style="display:flex;justify-content:space-between;align-items:center"><div class="big" style="font-size:190px">17°</div>${ic("partly","width:150px;height:150px")}</div><div style="font-size:34px;line-height:52px;margin-top:14px">Parcialmente nublado<br><span class="d">Sensación 16°<br>Humedad 72 %<br>Viento 9 km/h</span></div>`)+
 WEEK.map((d,i)=>s("clima",i+2,`<div class="d" style="font-size:28px">${d[0]}</div><div class="big" style="font-size:74px">${d[2]}°</div><div class="d" style="font-size:26px">${d[3]}° · ${d[4]} %</div>${ic(d[1],"position:absolute;right:10px;top:10px;width:58px;height:58px")}`,"",).replace("padding","padding")).join(""),
()=>WS.map((w,i)=>s("escritorios",i,`<button style="display:block;width:100%;text-align:left;text-shadow:inherit"><span class="big" style="font-size:150px;${i?"":"color:#ff9a88"}">${w[0]}</span></button>${w[1].map(x=>`<button class="w ${x[2]?"f":""}"><b class="ell">${x[0]}</b><span class="ell">${x[1]}</span></button>`).join("")}`)).join("")
];
const draw=()=>{$("stage").innerHTML=`<div class="M"><header><div class="brand">marea</div><div class="hosts">${HOSTS.map((h,i)=>`<button data-h="${i}" class="${i==st.h?"on":""}">${h}</button>`).join("")}</div><div class="clk"><small>${day()}</small><span data-time>${now()}</span></div></header><div class="pg" style="background-image:url(img/${K[st.p]}.webp)">${P[st.p]()}</div><div class="tabs">${PAGES.map((p,i)=>`<button data-p="${i}" class="${i==st.p?"on":""}">${p}</button>`).join("")}</div></div>`};
const go=p=>{st.p=(p+5)%5;draw()};
const fit=()=>{const v=$("view"),s=Math.min(v.clientWidth/1920,v.clientHeight/1200);$("stage").style.transform=`translate(${(v.clientWidth-1920*s)/2}px,${(v.clientHeight-1200*s)/2}px) scale(${s})`};
const hash=()=>{const m=/^#marea-([1-5])$/.exec(location.hash);if(m)st.p=m[1]-1;draw()};
$("full").onclick=()=>{const r=$("view").requestFullscreen;if(r)r.call($("view")).catch(()=>{})};
let x0=null,sw=false;
$("view").onpointerdown=e=>{x0=e.clientX;sw=false};
$("view").onpointerup=e=>{if(x0!=null&&Math.abs(e.clientX-x0)>50){sw=true;go(st.p+(e.clientX<x0?1:-1))}x0=null};
$("view").onpointercancel=()=>{x0=null};
$("stage").onclick=e=>{if(sw){sw=false;return}
 const b=e.target.closest("button"),v=e.target.closest("[data-vol]");
 if(v){const r=v.getBoundingClientRect();st.vol=Math.round(100*(e.clientX-r.left)/r.width);return draw()}
 if(!b)return;
 if(b.dataset.p)return go(+b.dataset.p);
 if(b.dataset.h){st.h=+b.dataset.h;return draw()}
 if(b.dataset.c=="play"){st.play=!st.play;return draw()}
 if(b.matches(".b")){b.classList.add("hit");setTimeout(()=>b.classList.remove("hit"),400)}};
addEventListener("keydown",e=>{if(e.key=="ArrowRight")go(st.p+1);if(e.key=="ArrowLeft")go(st.p-1)});
setInterval(()=>document.querySelectorAll("[data-time]").forEach(n=>{n.textContent=now()}),5000);
addEventListener("hashchange",hash);const obs=new ResizeObserver(fit);obs.observe($("view"));hash();fit();
}
