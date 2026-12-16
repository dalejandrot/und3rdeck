{
const $=id=>document.getElementById(id);
const I={terminal:"M3 4h18v16H3zM7 9l3 3-3 3M12 15h5",globe:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18",code:"M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16",folder:"M3 5h7l2 3h9v11H3z",gem:"M7 3h10l4 6-9 12L3 9zM3 9h18M9 9l3 12 3-12",spark:"M12 2v20M2 12h20M5 5l14 14M19 5L5 19",chat:"M3 4h18v13H11l-5 4v-4H3zM8 10h.5M12 10h.5M16 10h.5",phone:"M7 2h10v20H7zM11 18h2",record:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",game:"M6 7h12l4 11h-4l-3-4H9l-3 4H2zM8 9v3M6.5 10.5h3M16 10.5h.5",camera:"M3 7h5l2-3h4l2 3h5v13H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",mic:"M9 3h6v11H9zM5 11v3l3 4h8l3-4v-3M12 18v4",speaker:"M4 9h4l6-5v16l-6-5H4zM17 9v6M20 6v12",moon:"M19 15A9 9 0 1 1 10 3a7 7 0 0 0 9 12z",lock:"M5 11h14v10H5zM8 11V6l2-3h4l2 3v5M12 15v3",play:"M6 3l14 9-14 9z",pause:"M7 4v16M17 4v16",pauseb:"M6 4h4v16H6zM14 4h4v16h-4z",prev:"M19 4L8 12l11 8zM5 4v16",next:"M5 4l11 8-11 8zM19 4v16",sun:"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2",partly:"M8 4a4 4 0 0 0-3 7M8 1v1M2 5l1 1M14 5l-1 1M6 20h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9z",cloud:"M6 19h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9z",rain:"M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9zM8 17l-1 4M13 17l-1 4M18 17l-1 4",storm:"M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9zM13 14l-3 4h4l-3 5"};
const ic=(n,s="")=>`<svg class="ic" style="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const BTN=[["Terminal","terminal"],["Navegador","globe"],["VS Code","code"],["Archivos","folder"],["Obsidian","gem"],["Claude","spark"],["Discord","chat"],["WhatsApp","phone"],["OBS","record"],["Steam","game"],["Captura","camera"],["Micrófono","mic"],["Salida","speaker"],["Luz noche","moon"],["Bloquear","lock"]];
const SYS=[["CPU",23,"54 °C","24 núcleos","演算"],["GPU",41,"61 °C","148 W","映像"],["RAM",38,"24 GB","de 64 GB","記憶"],["VRAM",52,"8,3 GB","de 16 GB","画像"],["DISCO",67,"620 GB libres","de 1,8 TB","磁気"]];
const CORES=[32,18,64,22,12,41,9,27,55,16,30,73,20,11,36,24,8,47,19,28,14,60,21,17];
const WEEK=[["Hoy","partly",19,9,40],["Jue","rain",18,10,70],["Vie","rain",17,10,80],["Sáb","storm",17,11,85],["Dom","cloud",19,9,30],["Lun","partly",20,8,20],["Mar","sun",21,7,5]];
const WS=[[1,[["Ghostty","nvim agent/linux.py",1],["Ghostty","lazygit"],["btop","monitor"]]],[2,[["Zen","Documentación"],["Zen","Omarchy themes"]]],[3,[["VS Code","style.css"],["Chromium","Vista previa"]]],[4,[["Obsidian","Índice"]]],[5,[["Discord","General"],["WhatsApp","Chats"]]]];
const PAGES=[["Botones","操作"],["Sistema","監視"],["Audio","音響"],["Clima","時刻"],["Escritorios","作業"]];
const HOSTS=["PC","Servidor","MacBook"];
const st={t:"b",p:0,vol:62,play:true,h:0};
const now=()=>{const d=new Date(),z=n=>String(n).padStart(2,"0");return z(d.getHours())+":"+z(d.getMinutes())};
const day=()=>new Date().toLocaleDateString("es-CO",{weekday:"short",day:"numeric",month:"short"}).replace(/[.,]/g,"");
const spec=n=>Array.from({length:n},(_,i)=>{const x=i/n;return Math.max(6,Math.round((88*Math.exp(-((x-.16)**2)/.02)+62*Math.exp(-((x-.5)**2)/.03)+38*Math.exp(-((x-.8)**2)/.02))*(.62+.38*Math.abs(Math.sin(i*2.3)))))});

/* ---------- Bebop ---------- */
const C=["mus","red","cream","blue","dark"], MIX=[0,4,1,2,3, 2,3,4,0,1, 1,0,2,4,0];
const B=[
()=>`<div class="a" style="left:0;top:0;width:386px;bottom:0;background:url(img/sax.webp) 46% 50%/cover"></div>
 <div class="btns">${BTN.map((b,i)=>`<button class="${C[MIX[i]]}">${ic(b[1])}<span>${b[0]}</span></button>`).join("")}</div>`,
()=>SYS.map((s,i)=>`<div class="row" style="top:${i*192.5}px"><i class="${["red","blue","mus","red","blue"][i]}" style="width:${s[1]}%"></i><b>${s[0]}</b><u>${s[2]}<br>${s[3]}</u><s>${s[1]}%</s></div>`).join("")+
 `<div class="a" style="left:1296px;right:0;top:0;height:330px;background:#e8a93a url(img/avion.webp) 60% 45%/cover"></div>
 <div class="a red" style="left:1296px;right:0;top:336px;height:186px;padding:20px 28px"><div style="font-size:34px">Red</div><div class="an" style="font-size:76px;line-height:1.25;white-space:nowrap">↓ 12,4 MB/s</div><div class="a" style="right:28px;top:20px;font-size:34px">↑ 1,8 MB/s</div></div>
 <div class="a" style="left:1324px;right:28px;top:548px;font-size:34px;display:flex;justify-content:space-between"><span>Núcleos</span><span>Encendido 3 d 4 h</span></div>
 <div class="a" style="left:1324px;right:28px;top:600px;height:150px;display:flex;align-items:flex-end;gap:5px">${CORES.map(c=>`<i style="flex:1;height:${c*1.35}%;background:${c>58?"#d9553f":"#e8a93a"}"></i>`).join("")}</div>
 <div class="a" style="left:1324px;right:28px;top:776px;font-size:38px;line-height:56px">${[["chromium","34 %"],["nvim","12 %"],["hyprland","6 %"]].map(p=>`<div style="display:flex;justify-content:space-between"><span>${p[0]}</span><span style="color:#e8a93a">${p[1]}</span></div>`).join("")}</div>`,
()=>`<div class="a red" style="inset:0 0 226px 0"></div>
 <div class="vinyl spin" style="left:-120px;top:-70px;width:870px;height:870px"><div class="label" style="left:285px;top:285px;width:300px;height:300px"><div class="an" style="font-size:60px;margin-top:44px">TANK!</div><div style="font-size:30px;margin-top:76px">Seatbelts · 33⅓</div></div><div class="a" style="left:424px;top:424px;width:22px;height:22px;border-radius:50%;background:#d9553f"></div></div>
 <div class="shine" style="left:-120px;top:-70px;width:870px;height:870px"></div>
 <div class="a an" style="left:800px;top:8px;font-size:330px;line-height:370px;color:#12161e">TANK!</div>
 <div class="a" style="left:812px;top:392px;font:400 60px 'Bebas Neue'">Seatbelts · Cowboy Bebop</div>
 <div class="a" style="left:812px;right:40px;top:480px;height:16px;background:#a53c2a"><i class="a" style="left:0;top:0;bottom:0;width:38%;background:#12161e"></i></div>
 <div class="a" style="left:812px;right:40px;top:508px;display:flex;justify-content:space-between;font-size:34px"><span>1:20</span><span>3:30</span></div>
 <div class="ctl a" style="left:812px;right:0;top:564px;height:166px"><button class="dark" data-c="prev" aria-label="Anterior">${ic("prev")}</button><button class="mus" data-c="play" aria-label="Reproducir o pausar" style="flex:1.7">${ic(st.play?"pauseb":"play")}</button><button class="dark" data-c="next" aria-label="Siguiente">${ic("next")}</button></div>
 <div class="a" data-vol style="left:0;right:780px;bottom:0;height:220px;background:#d1c2a2;color:#12161e;overflow:hidden;cursor:pointer"><i class="a blue" style="left:0;top:0;bottom:0;width:${st.vol}%"></i><b class="a an" style="left:28px;top:0;font-size:110px;line-height:220px">VOLUMEN</b><b class="a an" style="right:30px;top:0;font-size:130px;line-height:220px">${st.vol}</b></div>
 <div class="a" style="right:20px;width:740px;bottom:0;height:200px;display:flex;align-items:flex-end;gap:6px">${spec(38).map(v=>`<i style="flex:1;height:${v}%;background:#e8a93a"></i>`).join("")}</div>`,
()=>`<div class="a" style="left:0;top:0;width:1290px;height:600px;background:url(img/jupiter.webp) 30% 50%/cover"></div>
 <div class="a an" data-time style="left:36px;top:40px;font-size:430px;line-height:470px;color:#f8efda">${now()}</div>
 <div class="a" style="left:46px;top:512px;font:400 64px 'Bebas Neue';color:#f8efda">${day()}</div>
 <div class="a mus" style="left:1296px;right:0;top:0;height:600px"><div class="an a" style="left:30px;top:10px;font-size:290px;line-height:350px">17°</div>${ic("partly","position:absolute;right:24px;top:90px;width:180px;height:180px")}<div class="a" style="left:34px;top:388px;font-size:44px;line-height:60px">Parcialmente nublado<br>Sensación 16° · Humedad 72 %<br>Viento 9 km/h</div></div>
 <div class="a" style="left:0;right:0;top:606px;bottom:0;display:flex;gap:6px">${WEEK.map((d,i)=>`<div class="${["cream","blue","blue","red","dark","dark","mus"][i]}" style="flex:1;position:relative;padding:16px 22px"><div style="font:400 60px/1 'Bebas Neue'">${d[0]}</div>${ic(d[1],"position:absolute;right:14px;top:12px;width:92px;height:92px")}<div class="an" style="font-size:124px;line-height:150px;margin-top:34px">${d[2]}°</div><div style="font-size:36px">Mín. ${d[3]}°<br>Lluvia ${d[4]} %</div></div>`).join("")}</div>`,
()=>`<div class="a" style="inset:0;background:url(img/calle.webp) 50% 40%/cover"></div>`+WS.map((w,i)=>`<div class="card" style="left:${28+i*374}px;width:366px;${i?"":"background:#e8a93a"}"><h3>${w[0]}<small>${i?"":"Activo"}</small></h3>${w[1].map(x=>`<button class="${x[2]?"f":""}"><b class="ell">${x[0]}</b><span class="ell">${x[1]}</span></button>`).join("")}</div>`).join("")
];
const frameB=()=>`<div class="B ${st.play?"":"paused"}"><header><div class="brand">BEBOP</div><div class="hosts">${HOSTS.map((h,i)=>`<button data-h="${i}" class="${i==st.h?"on":""}">${h}</button>`).join("")}</div><div class="clk"><small>${day()}</small><span data-time>${now()}</span></div></header><div class="pg">${B[st.p]()}</div><div class="tabs">${PAGES.map((p,i)=>`<button data-p="${i}" class="${i==st.p?"on":""}">${p[0]}</button>`).join("")}</div></div>`;

/* ---------- Ghost ---------- */
const pol=(cx,cy,r,a)=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)];
const arc=(cx,cy,r,a,b)=>{const p=pol(cx,cy,r,a),q=pol(cx,cy,r,b);return`M${p}A${r} ${r} 0 ${b-a>180?1:0} 1 ${q}`};
const hexp="163,3 323,95 323,281 163,373 3,281 3,95";
const BG=[["patrulla","linear-gradient(rgba(8,16,18,.88),rgba(8,16,18,.12) 16%,rgba(8,16,18,.2) 78%,rgba(8,16,18,.94) 92%)"],["red","radial-gradient(circle at 50% 49%,rgba(8,16,18,.5),rgba(8,16,18,.86) 55%)"],["agua","linear-gradient(rgba(8,16,18,.75),rgba(8,16,18,.15) 25%,rgba(8,16,18,.55) 70%,#081012 94%)"],["amanecer","linear-gradient(rgba(8,16,18,.82),rgba(8,16,18,.3) 24%,rgba(8,16,18,.45) 45%,rgba(8,16,18,.93) 68%,#081012)"],["lluvia","linear-gradient(rgba(8,16,18,.82),rgba(8,16,18,.3) 24%,rgba(8,16,18,.4) 76%,rgba(8,16,18,.92))"]];
const ro=(s,x,y)=>`<div class="ro" style="left:${x}px;top:${y}px"><em><span>${s[0]}</span><span class="jp">${s[4]}</span></em><b>${s[1]}%</b><small>${s[2]} · ${s[3]}</small></div>`;
const G=[
()=>BTN.map((b,i)=>{const r=Math.floor(i/5),c=i%5;return`<button class="hex" style="left:${36+c*337+(r%2?168:0)}px;top:${4+r*289}px"><svg viewBox="0 0 326 376" aria-hidden="true"><polygon points="${hexp}"/></svg>${ic(b[1])}<span>${b[0]}</span></button>`}).join(""),
()=>{const cx=960,cy=470;let s="";
 CORES.forEach((c,i)=>{const a=i*15,p=pol(cx,cy,378,a),q=pol(cx,cy,378+c*.95,a);s+=`<path d="M${p}L${q}" stroke="${c>58?"#b794f6":"#3fe0c0"}" stroke-width="13"/>`});
 SYS.forEach((d,i)=>{const r=346-i*38;s+=`<path d="${arc(cx,cy,r,0,359.9)}" stroke="#3fe0c0" stroke-opacity=".17" stroke-width="20"/><path d="${arc(cx,cy,r,0,d[1]*3.6)}" stroke="${["#3fe0c0","#b794f6","#7ff3e6","#d2bcff","#6fd68f"][i]}" stroke-width="20"/><text x="${cx-12}" y="${cy-r+9}" text-anchor="end" font-size="25" font-weight="600" fill="#e4f4ee">${d[0]}</text>`});
 return`<svg class="a" style="left:0;top:0" width="1920" height="956" fill="none">${s}<path d="M506 90H700L760 150M506 400H582M506 710H700L760 780M1414 90H1220L1160 150M1414 400H1338M1414 710H1220L1160 780" stroke="#3fe0c0" stroke-opacity=".6" stroke-width="2"/>
 <text x="960" y="488" text-anchor="middle" font-size="130" font-weight="200" fill="#e4f4ee">23%</text><text x="960" y="530" text-anchor="middle" font-size="32" fill="#a3c4bc">CPU · 54 °C</text></svg>`+
 ro(SYS[0],36,88)+ro(SYS[2],36,398)+ro(SYS[4],36,708)+ro(SYS[1],1414,88)+ro(SYS[3],1414,398)+
 `<div class="ro" style="left:1414px;top:708px"><em><span>Red</span><span class="jp">通信</span></em><b style="font-size:92px">↓ 12,4</b><small>MB/s · ↑ 1,8</small></div>`},
()=>{const v=spec(96),cy=690;let up="",dn="";v.forEach((h,i)=>{const x=36+i*(1640/95);up+=`M${x.toFixed(1)} ${cy-h*1.9}V${cy+h*1.1}`});
 return`<svg class="a" style="left:0;top:0" width="1920" height="956" fill="none">${[150,205,262].map((r,i)=>`<circle cx="330" cy="262" r="${r}" stroke="#7ff3e6" stroke-opacity="${.9-i*.3}" stroke-width="2.5"/>`).join("")}<path d="${arc(330,262,234,0,137)}" stroke="#3fe0c0" stroke-width="12"/><path d="${up}" stroke="#3fe0c0" stroke-width="5"/><path d="M36 ${cy}H1676" stroke="#e4f4ee" stroke-opacity=".5" stroke-width="2"/></svg>
 <div class="a jp" style="left:200px;top:172px;width:260px;text-align:center;font-size:150px;line-height:1.2;color:#e4f4ee">謡</div>
 <div class="a" style="left:660px;top:44px;font-size:112px;font-weight:300;color:#e4f4ee">Making of Cyborg</div>
 <div class="a" style="left:664px;top:186px;font-size:42px;color:#b6d6ce">Kenji Kawai · Ghost in the Shell (1995)</div>
 <div class="a" style="left:664px;top:262px;font-size:42px">1:41 <span style="color:#a3c4bc">/ 4:28</span></div>
 <div class="ctl a" style="left:660px;top:344px"><button data-c="prev" aria-label="Anterior">${ic("prev")}</button><button class="m" data-c="play" aria-label="Reproducir o pausar">${ic(st.play?"pause":"play")}</button><button data-c="next" aria-label="Siguiente">${ic("next")}</button></div>
 <div class="a" data-volv style="left:1700px;top:40px;width:184px;height:780px;cursor:pointer">${Array.from({length:40},(_,i)=>`<i class="a" style="right:0;bottom:${i*19.5}px;height:8px;width:${i%5?110:170}px;background:${i<st.vol*.4?"#3fe0c0":"rgba(207,229,222,.28)"}"></i>`).join("")}</div>
 <div class="a" style="right:36px;top:832px;text-align:right;white-space:nowrap"><span style="font-size:34px;color:#b6d6ce;margin-right:18px">Volumen</span><b style="font-weight:200;font-size:96px;color:#e4f4ee">${st.vol}</b></div>`},
()=>{const X=i=>150+i*270,Y=t=>846-(t-5)*17.5,hi=WEEK.map((d,i)=>X(i)+" "+Y(d[2])).join("L"),lo=WEEK.map((d,i)=>X(i)+" "+Y(d[3])).join("L"),lr=WEEK.map((d,i)=>X(i)+" "+Y(d[3])).reverse().join("L");
 return`<div class="a" data-time style="left:30px;top:-20px;font-size:400px;font-weight:200;line-height:440px;color:#fff">${now()}</div>
 <div class="a" style="left:48px;top:394px;font-size:50px;color:#fff">${day()}</div>
 <div class="a" style="right:40px;top:22px;text-align:right;color:#fff"><div style="font-size:220px;font-weight:200;line-height:240px">17°</div><div style="font-size:42px;line-height:56px">Parcialmente nublado<br>Sensación 16° · Humedad 72 %<br>Viento 9 km/h</div></div>
 <svg class="a" style="left:0;top:0" width="1920" height="956" fill="none"><path d="M${hi}L${lr}Z" fill="#3fe0c0" fill-opacity=".16"/><path d="M${hi}" stroke="#f2d28a" stroke-width="5"/><path d="M${lo}" stroke="#3fe0c0" stroke-width="5"/>${WEEK.map((d,i)=>`<circle cx="${X(i)}" cy="${Y(d[2])}" r="9" fill="#f2d28a"/><circle cx="${X(i)}" cy="${Y(d[3])}" r="9" fill="#3fe0c0"/><text x="${X(i)+16}" y="${Y(d[2])-14}" font-size="46" font-weight="500" fill="#f2d28a">${d[2]}°</text><text x="${X(i)+16}" y="${Y(d[3])-14}" font-size="38" fill="#7ff3e6">${d[3]}°</text><text x="${X(i)}" y="930" text-anchor="middle" font-size="36" fill="#cfe5de">${d[0]} · lluvia ${d[4]} %</text>`).join("")}</svg>`},
()=>WS.map((w,i)=>{const x=36+i*372,n=w[1].length;return`<div class="a" style="left:${x}px;top:30px;width:348px;height:900px"><svg class="a" style="left:0;top:0" width="348" height="900" fill="none"><path d="M163 94H${i<4?372:163}" stroke="#3fe0c0" stroke-opacity=".5" stroke-width="2"/><path d="M14 94V${288+(n-1)*132}${w[1].map((_,k)=>`M14 ${288+k*132}H44`).join("")}" stroke="${i?"#3fe0c0":"#b794f6"}" stroke-width="3"/><polygon points="${hexp}" transform="scale(.5)" fill="${i?"#0b1a1c":"#b794f6"}" stroke="${i?"#3fe0c0":"#b794f6"}" stroke-width="5"/><text x="81" y="128" text-anchor="middle" font-size="96" font-weight="${i?300:500}" fill="${i?"#e4f4ee":"#14101f"}">${w[0]}</text></svg>${i?"":'<div class="a" style="left:184px;top:106px;font-size:34px;color:#d2bcff">Activo</div>'}${w[1].map((a,k)=>`<button class="win ${a[2]?"f":""}" style="top:${232+k*132}px"><b class="ell">${a[0]}</b><span class="ell">${a[1]}</span></button>`).join("")}</div>`}).join("")
];
const frameG=()=>`<div class="G"><div class="bg" style="background-image:url(img/${BG[st.p][0]}.webp)"></div><div class="sh" style="background:${BG[st.p][1]}"></div><header><div class="brand jp">攻殻<span>Deck</span></div><div class="hosts">${HOSTS.map((h,i)=>`<button data-h="${i}" class="${i==st.h?"on":""}">${h}</button>`).join("")}</div><div class="clk"><small>${day()}</small><span data-time>${now()}</span></div></header><div class="pg">${G[st.p]()}</div><div class="tabs">${PAGES.map((p,i)=>`<button data-p="${i}" class="${i==st.p?"on":""}"><span class="jp">${p[1]}</span>${p[0]}</button>`).join("")}</div></div>`;

const draw=()=>{document.body.className=st.t;$("stage").innerHTML=st.t=="b"?frameB():frameG();$("tb").className=st.t=="b"?"on":"";$("tg").className=st.t=="g"?"on":"";$("tb").setAttribute("aria-pressed",st.t=="b");$("tg").setAttribute("aria-pressed",st.t=="g")};
const go=p=>{st.p=(p+5)%5;draw()};
const fit=()=>{const v=$("view"),s=Math.min(v.clientWidth/1920,v.clientHeight/1200);$("stage").style.transform=`translate(${(v.clientWidth-1920*s)/2}px,${(v.clientHeight-1200*s)/2}px) scale(${s})`};
const hash=()=>{const m=/^#(bebop|ghost)-([1-5])$/.exec(location.hash);if(m){st.t=m[1][0];st.p=m[2]-1}draw()};
document.querySelector(".sw").onclick=e=>{const b=e.target.closest("button");if(b){st.t=b.dataset.t;draw()}};
$("full").onclick=()=>{const r=$("view").requestFullscreen;if(r)r.call($("view")).catch(()=>{})};
let x0=null,sw=false;
$("view").onpointerdown=e=>{x0=e.clientX;sw=false};
$("view").onpointerup=e=>{if(x0!=null&&Math.abs(e.clientX-x0)>50){sw=true;go(st.p+(e.clientX<x0?1:-1))}x0=null};
$("view").onpointercancel=()=>{x0=null};
$("stage").onclick=e=>{if(sw){sw=false;return}
 const b=e.target.closest("button"),v=e.target.closest("[data-vol]"),w=e.target.closest("[data-volv]");
 if(v){const r=v.getBoundingClientRect();st.vol=Math.round(100*(e.clientX-r.left)/r.width);return draw()}
 if(w){const r=w.getBoundingClientRect();st.vol=Math.round(100*(r.bottom-e.clientY)/r.height);return draw()}
 if(!b)return;
 if(b.dataset.p)return go(+b.dataset.p);
 if(b.dataset.h){st.h=+b.dataset.h;return draw()}
 if(b.dataset.c=="play"){st.play=!st.play;return draw()}
 if(b.matches(".btns button,.hex")){b.classList.add("hit");setTimeout(()=>b.classList.remove("hit"),350)}};
addEventListener("keydown",e=>{if(e.key=="ArrowRight")go(st.p+1);if(e.key=="ArrowLeft")go(st.p-1)});
setInterval(()=>document.querySelectorAll("[data-time]").forEach(n=>{n.textContent=now()}),5000);
addEventListener("hashchange",hash);const obs=new ResizeObserver(fit);obs.observe($("view"));hash();fit();
}
