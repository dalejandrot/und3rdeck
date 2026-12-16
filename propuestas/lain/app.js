{
const $=id=>document.getElementById(id);
const I={terminal:"M3 4h18v16H3zM7 9l3 3-3 3M12 15h5",globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18",code:"M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16",folder:"M3 5h7l2 3h9v11H3z",gem:"M7 3h10l4 6-9 12L3 9zM3 9h18M9 9l3 12 3-12",spark:"M12 2v20M2 12h20M5 5l14 14M19 5L5 19",chat:"M3 4h18v13H11l-5 4v-4H3zM8 10h.5M12 10h.5M16 10h.5",phone:"M7 2h10v20H7zM11 18h2",record:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",game:"M6 7h12l4 11h-4l-3-4H9l-3 4H2zM8 9v3M6.5 10.5h3M16 10.5h.5",camera:"M3 7h5l2-3h4l2 3h5v13H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",mic:"M9 3h6v11H9zM5 11v3l3 4h8l3-4v-3M12 18v4",speaker:"M4 9h4l6-5v16l-6-5H4zM17 9v6M20 6v12",moon:"M19 15A9 9 0 1 1 10 3a7 7 0 0 0 9 12z",lock:"M5 11h14v10H5zM8 11V6l2-3h4l2 3v5M12 15v3",play:"M6 3l14 9-14 9z",pause:"M7 4v16M17 4v16",pauseb:"M6 4h4v16H6zM14 4h4v16h-4z",prev:"M19 4L8 12l11 8zM5 4v16",next:"M5 4l11 8-11 8zM19 4v16",sun:"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2",partly:"M8 4a4 4 0 0 0-3 7M8 1v1M2 5l1 1M14 5l-1 1M6 20h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9z",cloud:"M6 19h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9z",rain:"M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9zM8 17l-1 4M13 17l-1 4M18 17l-1 4",storm:"M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9zM13 14l-3 4h4l-3 5"};
const BTN=[["Terminal","terminal"],["Navegador","globe"],["VS Code","code"],["Archivos","folder"],["Obsidian","gem"],["Claude","spark"],["Discord","chat"],["WhatsApp","phone"],["OBS","record"],["Steam","game"],["Captura","camera"],["Micrófono","mic"],["Salida","speaker"],["Luz noche","moon"],["Bloquear","lock"]];
const WEEK=[["Hoy","partly",19,9,40],["Jue","rain",18,10,70],["Vie","rain",17,10,80],["Sáb","storm",17,11,85],["Dom","cloud",19,9,30],["Lun","partly",20,8,20],["Mar","sun",21,7,5]];
const ic=(n,s="")=>`<svg class="ic" style="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const CORES=[32,18,64,22,12,41,9,27,55,16,30,73,20,11,36,24,8,47,19,28,14,60,21,17];
const WS=[[1,[["Ghostty","nvim agente.py",1],["Ghostty","lazygit"],["btop","monitor"]]],[2,[["Zen","Documentación"],["Zen","Omarchy themes"]]],[3,[["VS Code","style.css"],["Chromium","Vista previa"]]],[4,[["Obsidian","Índice"]]],[5,[["Discord","General"],["WhatsApp","Chats"]]]];
const PAGES=["Botones","Sistema","Audio","Clima","Escritorios"], HOSTS=["PC","Servidor","MacBook"], BG=["poste","cables","audio","clima","estacion"], WIRED=[0,1,0,0,1];
const st={p:0,vol:62,play:true,h:0};
const z=n=>String(n).padStart(2,"0");
const now=()=>{const d=new Date();return z(d.getHours())+":"+z(d.getMinutes())};
const day=o=>new Date().toLocaleDateString("es-CO",o||{weekday:"short",day:"numeric",month:"short"}).replace(/[.,]/g,"");
/* historial de ejemplo: caminata suave alrededor del valor */
const hist=(v,n,k)=>Array.from({length:n},(_,i)=>i==n-1?v:Math.max(2,Math.min(99,v+9*Math.sin(i*.55+k)+6*Math.sin(i*1.7+k*2)+(i%11==k%11?16:0))));
const graph=(v,w,h,k,c="#b9a7ec")=>{const a=hist(v,48,k),p=a.map((y,i)=>(i*w/47).toFixed(1)+" "+(h-4-y/100*(h-10)).toFixed(1));return`<svg viewBox="0 0 ${w} ${h}" style="height:${h}px"><path d="M0 ${h}L${p.join("L")}L${w} ${h}Z" fill="${c}" fill-opacity=".2"/><path d="M${p.join("L")}" stroke="${c}" stroke-width="3"/></svg>`};
const win=(t,r,x,y,w,h,body)=>`<div class="nw" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><h3><span>${t}</span><span>${r}</span></h3>${body}</div>`;
const met=(t,v,d,x,y,w,h,k,c)=>win(t,"",x,y,w,h,graph(v,w-4,h*.42,k,c)+`<b style="top:52px;font-size:124px;line-height:126px">${v}%</b><p style="right:${x>1300?20:56}px;top:64px;text-align:right;line-height:40px">${d}</p>`);
/* cable de Botones: la misma curva con la que se dibujó el fondo */
const wire=(r,x)=>{const t=(x-330)/1610,y=66+r*304;return(1-t)**2*y+2*t*(1-t)*(y+60)+t*t*(y-10)};
const strands=()=>{let s="";for(let k=0;k<6;k++){let p=[];for(let i=0;i<=160;i++){const x=i/160,e=Math.sin(Math.PI*x),a=e*(70*Math.exp(-((x-.2)**2)/.012)+52*Math.exp(-((x-.46)**2)/.02)+30*Math.exp(-((x-.75)**2)/.02));p.push((x*1920).toFixed(0)+" "+(130+(k-2.5)*13+a*Math.sin(i*(.75+k*.06)+k*1.1)*(st.play?1:.04)).toFixed(1))}s+=`<path d="M${p.join("L")}" stroke-width="${[5,2,3,2,4,2][k]}" stroke="${k==2?"#d0102f":"#17121d"}"/>`}return`<svg class="a" style="left:0;top:530px" width="1920" height="260" fill="none">${s}</svg>`};
const P=[
()=>BTN.map((b,i)=>{const x=700+i%5*272,r=Math.floor(i/5);return`<button class="hang" style="left:${x-134}px;top:${wire(r,x).toFixed(0)}px">${ic(b[1])}<span>${b[0]}</span></button>`}).join(""),
()=>win("navi:cpu","24 núcleos",40,14,880,560,graph(23,876,250,3)+'<b style="top:50px;font-size:236px;line-height:250px">23%</b><p style="right:64px;top:76px;text-align:right;font-size:38px;line-height:50px">54 °C<br>refrigerante 31 °C<br>encendido 3 d 4 h</p>')+
 met("navi:gpu",41,"61 °C<br>148 W",886,60,510,300,5)+met("navi:ram",38,"24 GB<br>de 64 GB",1362,14,518,290,8)+
 met("navi:vram",52,"8,3 GB<br>de 16 GB",950,338,470,282,2)+met("navi:disco",96,"70 GB libres<br>de 1,8 TB",1390,290,490,300,4,"#ff4a63")+
 win("núcleos","",40,600,880,330,`<div class="a" style="left:30px;right:60px;bottom:20px;height:230px;display:flex;align-items:flex-end;justify-content:space-between">${CORES.map(c=>`<i style="position:relative;width:4px;height:${c}%;background:#b9a7ec"><i style="position:absolute;left:-7px;top:-9px;width:18px;height:18px;border-radius:50%;background:${c>58?"#ff4a63":"#e6e0f2"}"></i></i>`).join("")}</div>`)+
 win("red","",896,646,480,284,'<b style="top:60px;font-size:96px;line-height:110px;white-space:nowrap">↓ 12,4</b><p style="left:22px;top:176px;line-height:44px">MB/s de bajada<br>↑ 1,8 MB/s de subida</p>')+
 win("procesos","",1352,616,528,314,`<div style="padding:14px 20px;font-size:38px;line-height:76px">${[["chromium",34],["nvim",12],["hyprland",6]].map(p=>`<div style="display:flex;justify-content:space-between"><span>${p[0]}</span><span>${p[1]} %</span></div>`).join("")}</div>`),
()=>`<div class="a" style="left:850px;top:0;font-size:34px;color:#5d5368">${st.play?"Reproduciendo":"En pausa"}</div>
 <div class="a" style="left:836px;top:26px;font-size:250px;font-weight:200;line-height:260px">Duvet</div>
 <div class="a" style="left:850px;top:290px;font-size:44px">Bôa · tema de apertura</div>
 <div class="ctl a" style="left:836px;top:366px"><button data-c="prev" aria-label="Anterior">${ic("prev")}</button><button class="m" data-c="play" aria-label="Reproducir o pausar">${ic(st.play?"pause":"play")}</button><button data-c="next" aria-label="Siguiente">${ic("next")}</button></div>
 <div class="a" style="left:1400px;right:40px;top:428px;text-align:right;font-size:44px">1:12 <span style="color:#5d5368">/ 3:23</span><div style="height:4px;background:#aaa1b6;margin-top:12px"><div style="width:35%;height:4px;background:#d0102f;position:relative"><i class="a" style="right:-11px;top:-9px;width:22px;height:22px;border-radius:50%;background:#d0102f"></i></div></div></div>
 ${strands()}
 <div class="vol" data-vol><i style="width:${st.vol}%"></i><span class="a" style="left:40px;top:48px;font-size:44px;color:${st.vol>14?"#eeebf0":"#17121d"}">Volumen</span><span class="a" style="right:40px;top:0;font-size:120px;font-weight:200;line-height:146px;color:${st.vol>88?"#eeebf0":"#17121d"}">${st.vol}</span></div>`,
()=>`<div class="a" style="left:46px;top:386px;font:400 30px var(--navi);color:#5d5368">present day</div><div class="a" style="left:230px;top:376px;font-size:40px">${day({weekday:"long",day:"numeric",month:"long"})}</div>
 <div class="a" data-time style="left:30px;top:408px;font-size:290px;font-weight:200;line-height:290px">${now()}</div>
 <div class="a" style="left:760px;top:470px;font:400 30px var(--navi);color:#5d5368">present<br>time</div>
  <div class="a" style="left:46px;right:40px;top:680px;font-size:38px;line-height:72px;white-space:nowrap"><span style="color:#d0102f;font-size:72px;font-weight:400;vertical-align:-8px">17°</span> &nbsp;parcialmente nublado · sensación 16° · humedad 72 % · viento 9 km/h</div>
 <div class="a" style="left:40px;right:0;top:772px;display:flex">${WEEK.map(d=>`<div style="flex:1;position:relative;height:180px"><div style="font-size:34px;line-height:40px;color:#5d5368">${d[0]}</div><div style="font-size:84px;font-weight:300;line-height:84px">${d[2]}°<span style="font-size:42px;color:#5d5368"> ${d[3]}°</span></div><div style="font-size:30px;margin-top:2px;color:#5d5368">lluvia ${d[4]} %</div>${ic(d[1],"position:absolute;right:30px;top:22px;width:72px;height:72px")}</div>`).join("")}</div>`,
()=>WS.map((w,i)=>`<div class="ly ${i?"":"on"}" style="top:${20+i*186}px"><button class="num">${w[0]}</button>${w[1].map((x,k)=>`<button class="win ${x[2]?"f":""}" style="left:${270+k*400+i*36}px"><b class="ell">${x[0]}</b><span class="ell">${x[1]}</span></button>`).join("")}</div>`).join("")
];
const SH=["none","linear-gradient(rgba(18,12,25,.55),rgba(18,12,25,.55))","none","none","linear-gradient(#120c19,rgba(18,12,25,.62) 14%,rgba(18,12,25,.68))"];
const draw=()=>{$("stage").innerHTML=`<div class="L ${WIRED[st.p]?"w":""}"><header><div class="brand">lain</div><div class="hosts">${HOSTS.map((h,i)=>`<button data-h="${i}" class="${i==st.h?"on":""}">${h}</button>`).join("")}</div><div class="clk"><small>${day()}</small><span data-time>${now()}</span></div></header><div class="pg" style="background-image:${SH[st.p]=="none"?"":SH[st.p]+","}url(img/${BG[st.p]}.webp)">${P[st.p]()}</div><div class="tabs">${PAGES.map((p,i)=>`<button data-p="${i}" class="${i==st.p?"on":""}"><small>layer:0${i+1}</small>${p}</button>`).join("")}</div></div>`};
const go=p=>{st.p=(p+5)%5;draw()};
const fit=()=>{const v=$("view"),s=Math.min(v.clientWidth/1920,v.clientHeight/1200);$("stage").style.transform=`translate(${(v.clientWidth-1920*s)/2}px,${(v.clientHeight-1200*s)/2}px) scale(${s})`};
const hash=()=>{const m=/^#layer-([1-5])$/.exec(location.hash);if(m)st.p=m[1]-1;draw()};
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
 if(b.matches(".hang")){b.classList.add("hit");setTimeout(()=>b.classList.remove("hit"),400)}};
addEventListener("keydown",e=>{if(e.key=="ArrowRight")go(st.p+1);if(e.key=="ArrowLeft")go(st.p-1)});
setInterval(()=>document.querySelectorAll("[data-time]").forEach(n=>{n.textContent=now()}),5000);
addEventListener("hashchange",hash);const obs=new ResizeObserver(fit);obs.observe($("view"));hash();fit();
}
