/* Und3rDeck: cliente. Sin dependencias; sintaxis conservadora para el Chrome de una tablet de 2019. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const PAGES = [["home", "総合", "Resumen"], ["agents", "知能", "Agentes"], ["deck", "操作", "Botones"], ["system", "監視", "Sistema"], ["audio", "音響", "Audio"],
    ["time", "時刻", "Clima"], ["spaces", "作業", "Escritorios"]];
  // Cada tema: marca, lienzo del visualizador y tamaños posibles del título (el CSS está en style, bebop y ghost)
  const THEMES = {
    nerv: { name: "Magi", brand: "<b>MAGI</b><span class=\"jp\">指令本部</span>", color: "#050302", off: "回線断", spec: [1880, 200] },
    ghost: { name: "Kokaku", brand: "<b class=\"jp\">攻殻</b><span>Deck</span>", color: "#081012", off: "切断", spec: [1640, 280], title: [112, 84, 60] },
    bebop: { name: "Bebop", brand: "<b>BEBOP</b>", color: "#12161e", off: "See you space cowboy...", spec: [740, 200], title: [290, 210, 140, 90, 66] },
    marea: { name: "Marea", brand: "<b>marea</b>", color: "#060811", off: "Marea baja", spec: [1180, 120], title: [104, 80, 58, 44] }
  };
  THEMES.eva01 = Object.assign({}, THEMES.nerv, { color: "#0d0d0d" });
  const PARTS = { home: "system,audio,agents", agents: "agents", deck: "", system: "system", audio: "audio", time: "weather", spaces: "spaces" };
  const EVERY = { home: 2000, agents: 2500, deck: 4000, system: 2000, audio: 1000, time: 60000, spaces: 1200 };
  const DAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const I = {
    app: "M4 4h16v16H4zM4 9h16", terminal: "M3 4h18v16H3zM7 9l3 3-3 3M12 15h5",
    globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18",
    code: "M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16", folder: "M3 5h7l2 3h9v11H3z", gem: "M7 3h10l4 6-9 12L3 9zM3 9h18M9 9l3 12 3-12",
    spark: "M12 2v20M2 12h20M5 5l14 14M19 5L5 19", chat: "M3 4h18v13H11l-5 4v-4H3zM8 10h.5M12 10h.5M16 10h.5",
    phone: "M7 2h10v20H7zM11 18h2", record: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    game: "M6 7h12l4 11h-4l-3-4H9l-3 4H2zM8 9v3M6.500 10.500h3M16 10.500h.5", camera: "M3 7h5l2-3h4l2 3h5v13H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    mic: "M9 3h6v11H9zM5 11v3l3 4h8l3-4v-3M12 18v4", speaker: "M4 9h4l6-5v16l-6-5H4zM17 9v6M20 6v12", muted: "M4 9h4l6-5v16l-6-5H4zM17 9l5 6M22 9l-5 6",
    moon: "M19 15A9 9 0 1 1 10 3a7 7 0 0 0 9 12z", lock: "M5 11h14v10H5zM8 11V6l2-3h4l2 3v5M12 15v3", music: "M9 18V4l11-2v14M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
    pulse: "M2 12h5l3-8 4 16 3-8h5", play: "M6 3l14 9-14 9z", pause: "M7 4v16M17 4v16", prev: "M19 4L8 12l11 8zM5 4v16", next: "M5 4l11 8-11 8zM19 4v16",
    sun: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2",
    partly: "M8 4a4 4 0 0 0-3 7M8 1v1M2 5l1 1M14 5l-1 1M6 20h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.500 4.500 0 0 0-1 9z",
    cloud: "M6 19h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.500 4.500 0 0 0-1 9z", fog: "M3 8h18M5 12h14M3 16h18M8 20h8",
    rain: "M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.500 4.500 0 0 0-1 9zM8 17l-1 4M13 17l-1 4M18 17l-1 4",
    snow: "M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.500 4.500 0 0 0-1 9zM8 18v.5M12 20v.5M16 18v.5",
    storm: "M6 14h12a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.500 4.500 0 0 0-1 9zM13 14l-3 4h4l-3 5"
  };
  const icon = n => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (I[n] || I.app) + '"/></svg>';
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const pad = n => (n < 10 ? "0" : "") + n;
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || localStorage.getItem(k.replace("und3rdeck.", "magi."));  // clave del nombre anterior
    localStorage.setItem(k, v); } catch (e) { return null; } };

  let theme = "nerv", last = {}, base = location.origin, cfg = null, peers = [], page = 0, timer = 0, gen = 0, fails = 0, media = null, mediaAt = 0, volDrag = false, volHold = 0, es = null;

  /* ---------- red ---------- */
  function req(path, body, host) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 10000);
    const o = { signal: ac.signal };
    if (body) { o.method = "POST"; o.headers = { "Content-Type": "application/json" }; o.body = JSON.stringify(body); }
    return fetch((host || base) + path, o).then(r => r.json().then(d => { if (!r.ok) throw new Error(d.error || r.status); return d; }))
      .then(d => { clearTimeout(t); return d; }, e => { clearTimeout(t); throw e; });
  }
  function act(path, body, host) {
    return req(path, body, host).then(r => { if (!r.ok) toast(r.error || "Falló"); poll(); return r.ok; },
      () => { toast("Sin respuesta del equipo"); return false; });
  }
  let toastT = 0;
  function toast(m, good) { $("toast").textContent = m; $("toast").classList.toggle("good", !!good); $("toast").classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => $("toast").classList.remove("show"), 2600); }

  function poll() {
    clearTimeout(timer);
    if (document.hidden) return;
    const mine = ++gen, name = PAGES[page][0];
    const job = cfg ? req("/api/state?parts=" + PARTS[name]) : connect();
    job.then(d => {
      if (mine !== gen) return;
      fails = 0; $("offline").hidden = true; mark(base, true);
      if (d) render(name, d);
      timer = setTimeout(poll, d ? (name === "time" && !d.weather ? 10000 : EVERY[name]) : 0);
    }, () => {
      if (mine !== gen) return;
      if (++fails >= 2 || !cfg) {
        mark(base, false); $("offline").hidden = false;
        $("off-msg").textContent = "No hay conexión con " + hostName() + ". Reintentando. Revisa que Tailscale esté activo en la tablet.";
      }
      timer = setTimeout(poll, 3000);
    });
  }

  /* ---------- equipos ---------- */
  const nameOf = url => { const p = peers.find(x => x.url === url); return p ? p.name : "el equipo"; };
  const hostName = () => nameOf(base);
  // Resumen y Agentes juntan todos los equipos; un equipo apagado no frena a los demás
  const others = {}, asking = {}, down = {};
  const SHARED = { home: "system,audio,agents", agents: "agents" };
  function pollPeers() {
    const name = PAGES[page][0], parts = SHARED[name];
    if (!parts || !cfg || document.hidden) return;
    peers.forEach(p => {
      if (p.url === base || asking[p.url]) return;
      asking[p.url] = true;
      req("/api/state?parts=" + parts, null, p.url).then(d => { others[p.url] = Object.assign(others[p.url] || {}, d); down[p.url] = false; }, () => { delete others[p.url]; down[p.url] = true; })
        .then(() => { asking[p.url] = false; if (PAGES[page][0] === name && last[name]) render(name, last[name]); });
    });
  }
  function mark(url, up) { document.querySelectorAll("#hosts button").forEach(b => { if (b.dataset.url === url) b.firstChild.className = up ? "up" : "down"; }); }
  function connect() {
    return req("/api/config").then(c => {
      if (!peers.length) {
        peers = [{ name: c.name, url: location.origin }].concat(c.peers.map(p => ({ name: p.name, url: p.url.replace(/\/$/, "") })).filter(p => p.url !== location.origin));
        drawHosts();
        const last = store("und3rdeck.host");  // abrir con el último equipo elegido
        if (last && last !== base && peers.some(p => p.url === last)) { base = last; paintHosts(); return connect(); }
      }
      cfg = c;
      drawButtons(); startSpectrum();
      return null;
    });
  }
  function drawHosts() {
    $("hosts").innerHTML = peers.map(p => '<button data-url="' + esc(p.url) + '"><i></i>' + esc(p.name) + "</button>").join("");
    paintHosts();
  }
  function paintHosts() { document.querySelectorAll("#hosts button").forEach(b => b.classList.toggle("on", b.dataset.url === base)); }
  function pingPeers() { if (!document.hidden) peers.forEach(p => { if (p.url !== base) req("/api/state?parts=", null, p.url).then(() => mark(p.url, true), () => mark(p.url, false)); }); }
  $("hosts").addEventListener("click", e => { const b = e.target.closest("button"); if (b) setHost(b.dataset.url); });
  function setHost(url) {
    if (url === base) return;
    base = url; store("und3rdeck.host", base); cfg = null; fails = 0; media = null; last = {}; delete others[base]; stopSpectrum();
    ["home", "agents", "buttons", "system", "spaces"].forEach(i => { $(i).innerHTML = ""; });
    $("offline").hidden = true; paintHosts(); renderMedia(null); poll(); pollPeers();
  }

  /* ---------- páginas ---------- */
  const track = $("track"), sections = Array.from(document.querySelectorAll(".page"));
  $("tabs").innerHTML = PAGES.map(p => '<button><span class="jp">' + p[1] + "</span>" + p[2] + "</button>").join("");
  const tabs = Array.from($("tabs").children);
  tabs.forEach((b, i) => b.addEventListener("click", () => go(i)));
  function go(i) {
    const old = page;
    page = Math.max(0, Math.min(PAGES.length - 1, i));
    track.style.transform = "translateX(" + (-1920 * page) + "px)";
    sections.forEach((s, k) => { s.classList.toggle("on", k === page); s.classList.toggle("leaving", k === old && k !== page); });
    setTimeout(() => sections.forEach(s => s.classList.remove("leaving")), 320);
    tabs.forEach((b, k) => b.classList.toggle("on", k === page));
    store("und3rdeck.tab", PAGES[page][0]); startSpectrum(); poll(); pollPeers();
  }
  let scale = 1, drag = null, swiped = false;
  function fit() {
    scale = Math.min(innerWidth / 1920, innerHeight / 1200);
    $("stage").style.transform = "translate(" + (innerWidth - 1920 * scale) / 2 + "px," + (innerHeight - 1200 * scale) / 2 + "px) scale(" + scale + ")";
  }
  addEventListener("resize", fit); fit();
  $("pager").addEventListener("pointerdown", e => {
    swiped = false;
    const sp = e.target.closest("#spaces");
    if (e.target.closest("#vol-bar") || (sp && sp.scrollWidth > sp.clientWidth + 4)) return;
    drag = { x: e.clientX, dx: 0 };
  });
  addEventListener("pointermove", e => {
    if (!drag) return;
    drag.dx = (e.clientX - drag.x) / scale;
    if (Math.abs(drag.dx) > 30) { swiped = true; track.classList.add("drag"); track.style.transform = "translateX(" + (-1920 * page + drag.dx) + "px)"; }
  });
  function drop() {
    if (!drag) return;
    const dx = drag.dx; drag = null; track.classList.remove("drag");
    if (swiped) go(page + (dx < -220 ? 1 : dx > 220 ? -1 : 0));
  }
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  // Un deslizamiento que termina sobre un botón no debe pulsarlo
  $("pager").addEventListener("click", e => { if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; } }, true);

  /* ---------- botones ---------- */
  function drawButtons() {
    $("buttons").innerHTML = !cfg.buttons.length ? '<div class="empty">Este equipo no tiene botones. Elige otro en la barra superior.</div>' : cfg.buttons.map((b, i) => '<button data-id="' + esc(b.id) + '" style="--c:' + i % 5 + ";--r:" + Math.floor(i / 5) + ";--o:" + Math.floor(i / 5) % 2 + '"' + (b.available ? "" : ' class="na"') + '><svg class="hx" viewBox="0 0 326 376" aria-hidden="true"><polygon points="163,3 323,95 323,281 163,373 3,281 3,95"/></svg>' + icon(b.icon) + "<span>" + esc(b.label) + "</span></button>").join("");
  }
  $("buttons").addEventListener("click", e => {
    const el = e.target.closest("button"); if (!el) return;
    const b = cfg.buttons.find(x => x.id === el.dataset.id);
    if (!b.available) return toast(b.label + " no está instalado en este equipo");
    const fire = () => {
      el.className = "busy";
      act("/api/press", { id: b.id }).then(ok => { el.className = ok ? "ok" : "err"; setTimeout(() => { el.className = ""; }, 700); });
    };
    if (b.confirm) ask("¿" + b.label + " en " + hostName() + "?", fire); else fire();
  });
  let onYes = null;
  function ask(msg, fn) { $("cf-msg").textContent = msg; onYes = fn; $("confirm").hidden = false; }
  $("cf-no").onclick = () => { $("confirm").hidden = true; };
  $("cf-yes").onclick = () => { $("confirm").hidden = true; onYes(); };

  /* ---------- render ---------- */
  function render(name, d) {
    last[name] = d;
    if (name === "home") renderHome(d);
    else if (name === "agents") renderAgents();
    else if (name === "system") renderSystem(d.system);
    else if (name === "audio") { renderMedia(d.media); if (!volDrag && Date.now() > volHold) renderVolume(d.volume); }
    else if (name === "time") renderWeather(d.weather);
    else if (name === "spaces") renderSpaces(d.spaces);
  }
  const bps = b => { const u = ["B", "K", "M", "G"]; let i = 0; while (b >= 1000 && i < 3) { b /= 1000; i++; } return (b < 10 && i ? b.toFixed(1) : Math.round(b)) + " " + u[i] + "/s"; };
  const bar = (p, n) => { let s = ""; for (let i = 0; i < n; i++) s += p > i * 100 / n ? '<i class="on"></i>' : "<i></i>"; return s; };
  const deg = t => t == null ? "" : Math.round(t) + " °C";
  const uptime = s => Math.floor(s.uptime_s / 86400) + " d " + Math.floor(s.uptime_s / 3600) % 24 + " h";
  /* Las mismas cinco lecturas para todos los temas. p = null: sin porcentaje. */
  function metrics(s) {
    const g = s.gpu, b = s.battery, r = Math.round;
    const m = (jp, t, note, value, small, p, mid, hot, sub) => ({ jp: jp, t: t, note: note, value: value, small: small, p: p, sub: sub != null ? sub : note === t ? "" : note, lv: p == null ? "" : p >= hot ? "hot" : p >= mid ? "mid" : "" });
    return [
      m("演算", "CPU", s.cpu.model, r(s.cpu.pct) + "%", deg(s.cpu.temp), s.cpu.pct, 75, 90),
      g ? m("映像", "GPU", g.name, g.pct == null ? "--" : r(g.pct) + "%", [deg(g.temp), g.watts ? r(g.watts) + " W" : ""].filter(Boolean).join(" · "), g.pct || 0, 85, 97) : m("映像", "GPU", "", "--", "sin datos", null),
      m("記憶", "RAM", s.mem.total_gb + " GB", r(s.mem.pct) + "%", s.mem.used_gb + " GB en uso", s.mem.pct, 80, 92, "de " + s.mem.total_gb + " GB"),
      g && g.mem_total_gb ? m("記憶", "VRAM", g.mem_total_gb + " GB", r(100 * g.mem_used_gb / g.mem_total_gb) + "%", g.mem_used_gb + " GB en uso", 100 * g.mem_used_gb / g.mem_total_gb, 85, 96, "de " + g.mem_total_gb + " GB")
        : b ? m("電源", "BATERÍA", b.plugged ? "Conectada" : "En uso", b.pct + "%", "", b.pct, 101, 101) : m("電源", "ENERGÍA", "", "AC", "sin batería", null),
      m("磁気", "DISCO", s.disk.total_gb + " GB", r(s.disk.pct) + "%", (s.disk.total_gb - s.disk.used_gb) + " GB libres", s.disk.pct, 85, 95, "de " + s.disk.total_gb + " GB")
    ];
  }
  const SYSTEM = {
    nerv: s => {
      const W = 929, X = [20, 971];
      const gauge = (i, m) => '<div class="panel gauge ' + m.lv + '" style="left:' + X[i % 2] + "px;top:" + Math.floor(i / 2) * 240 + "px;width:" + W + 'px"><div class="t"><span class="jp">' + m.jp + "</span>" + m.t + "<em>" + esc(m.note) + '</em></div><div class="v">' + m.value + "<small>" + esc(m.small) + "</small></div>" + (m.p == null ? "" : '<div class="bar">' + bar(m.p, 30) + "</div>") + "</div>";
      let h = metrics(s).map((m, i) => gauge(i, m)).join("");
      h += gauge(5, { jp: "通信", t: "RED", note: s.os, value: "↓ " + bps(s.net.rx), small: "↑ " + bps(s.net.tx), p: null, lv: "" });
      h += '<div class="panel pad" style="left:20px;top:720px;width:' + W + 'px;height:218px"><div class="t"><span class="jp">' + (s.cpu.cores.length ? "演算</span>NÚCLEOS · " + s.cpu.cores.length : "経過</span>EQUIPO") + " · ENCENDIDO " + uptime(s) + (s.coolant ? " · REFRIGERANTE " + deg(s.coolant) : "") + '</div><div id="cores">' + s.cpu.cores.map(c => "<i" + (c >= 90 ? ' class="hot"' : "") + ' style="height:' + Math.max(3, c) + '%"></i>').join("") + "</div></div>";
      return h + '<div class="panel pad" style="left:' + X[1] + "px;top:720px;width:" + W + 'px;height:218px"><div class="t"><span class="jp">作業</span>PROCESOS · % DE UN NÚCLEO</div><div id="procs">' + s.procs.slice(0, 3).map(p => "<div>" + esc(p.name) + "<b>" + p.cpu.toFixed(1) + "%</b></div>").join("") + "</div></div>";
    },
    bebop: s => {
      const c = s.cpu.cores;
      return metrics(s).map((m, i) => '<div class="strip ' + m.lv + '" style="top:' + i * 192.5 + 'px"><i style="width:' + (m.p || 0) + '%"></i><b>' + m.t + "</b><u>" + [m.small + (i || !s.coolant ? "" : " · refrigerante " + deg(s.coolant)), m.sub].filter(Boolean).map(x => '<span class="ell">' + esc(x) + "</span>").join("") + "</u><s>" + m.value + "</s></div>").join("") +
        '<div id="plane"></div><div id="net"><span>Red</span><span>↑ ' + bps(s.net.tx) + "</span><b>↓ " + bps(s.net.rx) + "</b></div>" +
        '<div id="side"><p><span>' + (c.length ? "Núcleos · " + c.length : "Equipo") + "</span><span>Encendido " + uptime(s) + '</span></p><div id="cores">' + (c.length ? c.map(v => "<i" + (v >= 90 ? ' class="hot"' : "") + ' style="height:' + Math.max(3, v) + '%"></i>').join("") : '<span class="ell">' + esc(s.os) + "</span>") + "</div>" +
        s.procs.slice(0, 3).map(p => '<p><span class="ell">' + esc(p.name) + "</span><b>" + Math.round(p.cpu) + "%</b></p>").join("") + "</div>";
    },
    ghost: s => {
      const M = metrics(s), cx = 960, cy = 466, n = s.cpu.cores.length, top = s.procs[0];
      const at = (r, a) => (cx + r * Math.sin(a * Math.PI / 180)).toFixed(1) + " " + (cy - r * Math.cos(a * Math.PI / 180)).toFixed(1);
      const COL = ["#3fe0c0", "#b794f6", "#7ff3e6", "#d2bcff", "#6fd68f"], LV = { hot: "#ff7088", mid: "#f2d28a" };
      let g = s.cpu.cores.map((v, i) => '<path d="M' + at(378, i * 360 / n) + "L" + at(381 + v * .8, i * 360 / n) + '" stroke="' + (v >= 90 ? LV.hot : v >= 50 ? COL[1] : COL[0]) + '" stroke-width="' + Math.min(13, 380 / n) + '"/>').join("");
      M.forEach((m, i) => {
        const r = 346 - i * 38, p = Math.min(99.9, m.p || 0);
        g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" stroke="#3fe0c0" stroke-opacity=".17" stroke-width="20"/>';
        if (p > 0) g += '<path d="M' + at(r, 0) + "A" + r + " " + r + " 0 " + (p > 50 ? 1 : 0) + " 1 " + at(r, p * 3.6) + '" stroke="' + (LV[m.lv] || COL[i]) + '" stroke-width="20"/>';
        g += '<text x="' + (cx - 12) + '" y="' + (cy - r + 9) + '" text-anchor="end" font-size="25">' + m.t + "</text>";
      });
      const ro = (i, x, y) => '<div class="ro ' + M[i].lv + '" style="left:' + x + "px;top:" + y + 'px"><em>' + M[i].t + '<span class="jp">' + M[i].jp + "</span></em><b>" + M[i].value + "</b><small>" + esc(M[i].small) + '</small><p class="ell">' + esc(i || !top ? M[i].sub : M[i].sub + " · " + top.name + " " + Math.round(top.cpu) + "%") + "</p></div>";
      return '<svg width="1920" height="946" fill="none">' + g + '<path d="M506 84H700L760 144M506 394H582M506 704H700L760 774M1414 84H1220L1160 144M1414 394H1338M1414 704H1220L1160 774" stroke="#3fe0c0" stroke-opacity=".6" stroke-width="2"/></svg>' +
        '<div id="core"><b>' + M[0].value + "</b>CPU " + M[0].small + (s.coolant ? "<br>Refrig. " + deg(s.coolant) : "") + "</div>" +
        ro(0, 36, 84) + ro(2, 36, 394) + ro(4, 36, 704) + ro(1, 1414, 84) + ro(3, 1414, 394) +
        '<div class="ro net" style="left:1414px;top:704px"><em>RED<span class="jp">通信</span></em><b>↓ ' + bps(s.net.rx) + '</b><p class="ell">↑ ' + bps(s.net.tx) + " · encendido " + uptime(s) + "</p></div>";
    }
  };
  /* Marea: cada lectura en su monitor. Las posiciones son las del fondo (tools/marea/escena.js) */
  const past = {};  // últimas lecturas de cada equipo, para las gráficas
  function trend(k, p, w, h) {
    const a = past[base + k] = (past[base + k] || []).concat(p).slice(-60);
    if (a.length < 2) return "";
    const pts = a.map((v, i) => (w - (a.length - 1 - i) * w / 59).toFixed(1) + " " + (h - 3 - v / 100 * (h - 6)).toFixed(1));
    return '<svg class="tr" viewBox="0 0 ' + w + " " + h + '" style="height:' + h + 'px"><path class="ar" d="M' + pts[0].split(" ")[0] + " " + h + "L" + pts.join("L") + "L" + w + " " + h + 'Z"/><path d="M' + pts.join("L") + '"/></svg>';
  }
  SYSTEM.marea = s => {
    const M = metrics(s), c = s.cpu.cores;
    const crt = (x, y, w, h, html, cls) => '<div class="crt ' + (cls || "") + '" style="left:' + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + 'px">' + html + "</div>";
    const small = (i, x, y) => crt(x, y, 430, 216, (M[i].p == null ? "" : trend(M[i].t, M[i].p, 430, 40)) + "<em>" + M[i].t + "</em><b>" + M[i].value + '</b><p class="ell">' + esc(M[i].small || M[i].sub) + "</p>", M[i].lv);
    return crt(62, 44, 760, 470, trend("CPU", M[0].p, 760, 170) + "<em>CPU</em><b>" + M[0].value + '</b><p class="ell">' + esc([M[0].small, s.coolant ? "líquido " + deg(s.coolant) : "", s.cpu.model].filter(Boolean).join(" · ")) + "</p>", "main " + M[0].lv) +
      small(1, 900, 44) + small(2, 1420, 44) + small(3, 900, 330) + small(4, 1420, 330) +
      crt(62, 596, 760, 226, "<em>" + (c.length ? "Núcleos · " + c.length : esc(s.os)) + "<span>Encendido " + uptime(s) + '</span></em><div id="cores">' + c.map(v => "<i" + (v >= 90 ? ' class="hot"' : "") + ' style="height:' + Math.max(3, v) + '%"></i>').join("") + "</div>") +
      crt(900, 616, 430, 206, "<em>Red</em><b>↓ " + bps(s.net.rx) + "</b><p>↑ " + bps(s.net.tx) + "</p>", "net") +
      crt(1420, 616, 430, 206, s.procs.slice(0, 3).map(p => '<div class="pr"><span class="ell">' + esc(p.name) + "</span><span>" + Math.round(p.cpu) + "%</span></div>").join(""));
  };
  const skin = () => theme === "eva01" ? "nerv" : theme;
  function renderSystem(s) { if (s) $("system").innerHTML = SYSTEM[skin()](s); }

  /* ---------- resumen y agentes ---------- */
  const KIND = { claude: "Claude", opencode: "OpenCode", codex: "Codex", gemini: "Gemini" };
  const STATES = { blocked: "Te espera", done: "Terminó", working: "Trabajando", idle: "Libre" };
  const big = n => n == null ? "--" : n < 1000 ? String(n) : n < 1e6 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0) + " k" : (n / 1e6).toFixed(n < 1e8 ? 1 : 0) + " M";
  const ago = s => s < 60 ? "hace un momento" : s < 3600 ? "hace " + Math.floor(s / 60) + " min" : s < 86400 ? "hace " + Math.floor(s / 3600) + " h" : "hace " + Math.floor(s / 86400) + " d";
  const gb = m => m < 1000 ? m + " MB" : (m / 1024).toFixed(1) + " GB";
  function everyone() {  // agentes de todos los equipos: primero los que te esperan
    const here = last[PAGES[page][0]] || {}, order = Object.keys(STATES);
    let all = (here.agents || []).map(a => Object.assign({ host: base }, a));
    Object.keys(others).forEach(u => { if (u !== base) all = all.concat((others[u].agents || []).map(a => Object.assign({ host: u }, a))); });
    return all.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
  }
  const count = L => Object.keys(STATES).map(k => [k, L.filter(a => a.status === k).length]).filter(x => x[1])
    .map(x => '<span class="st-' + x[0] + '"><i></i>' + x[1] + " " + ({ blocked: x[1] > 1 ? "te esperan" : "te espera", done: x[1] > 1 ? "terminaron" : "terminó", working: "trabajando", idle: x[1] > 1 ? "libres" : "libre" })[x[0]] + "</span>").join("");
  const who = a => esc([KIND[a.kind] || a.kind, a.tokens && a.tokens.model].filter(Boolean).join(" · "));
  const tag = a => ' class="ag st-' + a.status + '" data-host="' + esc(a.host) + '" data-agent="' + esc(a.focusable ? a.id : "") + '"';
  const sum = (L, f) => L.reduce((t, a) => t + (f(a) || 0), 0);
  let touching = false;  // no se redibuja con el dedo encima: se perdería el toque
  addEventListener("pointerdown", () => { touching = true; }, true);
  ["pointerup", "pointercancel"].forEach(t => addEventListener(t, () => setTimeout(() => { touching = false; }, 50), true));
  function put(id, h) { const el = $(id); if (el.dataset.h === h && el.innerHTML || touching && el.innerHTML) return; el.dataset.h = h; const l = el.querySelector(".list"), y = l ? l.scrollTop : 0; el.innerHTML = h; if (y) el.querySelector(".list").scrollTop = y; }
  const NO_AGENTS = "No hay agentes abiertos en los equipos conectados.";

  function renderAgents() {
    const L = everyone();
    if (!L.length) return put("agents", '<div class="empty">' + NO_AGENTS + "</div>");
    const day = L.filter(a => a.tokens && a.tokens.scope === "today");
    const cell = (v, t, c) => '<span class="n ' + (c || "") + '"><b>' + v + "</b><small>" + t + "</small></span>";
    put("agents", '<div class="panel sum"><div class="cnt">' + count(L) + "</div>" +
      cell(big(sum(day, a => a.tokens.read)), "leídos hoy") + cell(big(sum(day, a => a.tokens.wrote)), "escritos hoy") +
      cell(Math.round(sum(L, a => a.usage && a.usage.cpu)) + "%", "CPU") + cell(gb(sum(L, a => a.usage && a.usage.mem_mb)), "memoria") + "</div>" +
      '<div class="list">' + L.map(a => {
        const t = a.tokens, u = a.usage, day = !t || t.scope === "today";
        return "<button" + tag(a) + '><i></i><span class="nm"><b class="ell">' + esc(a.title) + '</b><small class="ell"><em>' + STATES[a.status] + "</em>" + (a.age_s == null ? "" : " · " + ago(a.age_s)) + '</small><small class="ell">' + who(a) + " · " + esc(a.dir) + " · " + esc(nameOf(a.host)) + "</small></span>" +
          cell(t ? big(t.context) : "--", "contexto") + cell(t ? big(t.read) : "--", day ? "leídos hoy" : "total leído") + cell(t ? big(t.wrote) : "--", day ? "escritos hoy" : "total escrito") +
          cell(u ? Math.round(u.cpu) + "%" : "--", "CPU") + cell(u ? gb(u.mem_mb) : "--", "memoria") + "</button>";
      }).join("") + '</div><p class="foot">Tokens. «Leídos» incluye el contexto que el agente repasa en cada paso. CPU: % de un núcleo.</p>');
  }

  /* Salud: solo lo que pide hacer algo. Trabajar mucho un rato no es un problema, y un equipo apagado tampoco. */
  const VERDICT = [{ id: "ok", t: "Todo bien", jp: "正常" }, { id: "warn", t: "Atención", jp: "注意" }, { id: "bad", t: "Urgente", jp: "危険" }];
  const busySince = {};
  function checkup(url, s) {
    if (!s) return { url: url, lv: -1, say: down[url] ? "Sin conexión" : "Esperando datos" };
    const found = [], free = s.disk.total_gb - s.disk.used_gb, g = s.gpu || {}, b = s.battery;
    const test = (v, mid, top, low, high) => { if (v != null && v >= mid) found.push([v >= top ? 2 : 1, v >= top ? high : low]); };
    test(s.disk.pct, 90, 95, "Queda poco disco: " + free + " GB", "Disco casi lleno: quedan " + free + " GB");
    test(s.mem.pct, 90, 96, "Queda poca memoria libre", "Memoria casi agotada");
    test(s.cpu.temp, 85, 95, "CPU caliente: " + deg(s.cpu.temp), "CPU demasiado caliente: " + deg(s.cpu.temp));
    test(g.temp, 83, 90, "GPU caliente: " + deg(g.temp), "GPU demasiado caliente: " + deg(g.temp));
    if (b && !b.plugged) test(100 - b.pct, 80, 90, "Batería baja: " + b.pct + "%", "Batería casi agotada: " + b.pct + "%");
    busySince[url] = s.cpu.pct < 90 ? 0 : busySince[url] || Date.now();
    if (busySince[url]) test(Date.now() - busySince[url], 12e4, Infinity, "CPU al máximo hace más de 2 min", "");
    found.sort((x, y) => y[0] - x[0]);
    return { url: url, lv: found.length ? found[0][0] : 0, say: found.length ? found.map(f => f[1]).join(" · ") : "Sin problemas" };
  }
  function wave(lv) {  // mar en calma, picado o bravo
    let p = ""; const h = [5, 22, 52][lv], n = [2, 5, 9][lv];
    for (let x = 0; x <= 600; x += 6) p += (x ? "L" : "M") + x + " " + (60 - h * Math.sin(x / 600 * n * 2 * Math.PI) * (lv ? .65 + .35 * Math.sin(x / 37) : 1)).toFixed(1);
    return '<svg class="wv" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path d="' + p + '"/></svg>';
  }

  let sound = null;  // equipo cuya música se muestra
  function renderHome(d) {
    const s = d.system, L = everyone(), room = 4;
    const from = [{ url: base, m: d.media, v: d.volume }].concat(Object.keys(others).filter(u => u !== base).map(u => ({ url: u, m: others[u].media })));
    const now = from.find(x => x.m && x.m.playing) || from.find(x => x.m);
    const m = now && now.m, art = m && m.art ? (m.art[0] === "/" ? now.url + m.art : m.art) : null;
    sound = now ? now.url : null;
    const H = peers.map(p => checkup(p.url, p.url === base ? s : others[p.url] && others[p.url].system));
    const worst = H.reduce((w, h) => h.lv > w.lv ? h : w), st = VERDICT[worst.lv] || { id: "off", t: "Sin datos", jp: "切断" };
    put("home", '<div class="panel hs h-' + st.id + '"><button class="v" data-host="' + esc(worst.url) + '"><svg class="hex" viewBox="0 0 326 376" aria-hidden="true"><polygon points="163,3 323,95 323,281 163,373 3,281 3,95"/><polygon points="163,40 291,114 291,262 163,336 35,262 35,114"/></svg>' +
      wave(Math.max(0, worst.lv)) + '<span class="jp">' + st.jp + "</span><b>" + st.t + "</b><small>" + (worst.lv > 0 ? esc(nameOf(worst.url)) + " necesita revisión" : H.some(h => h.lv < 0) ? "Solo de los equipos conectados" : "Ningún equipo necesita atención") + "</small></button>" +
      '<div class="hl">' + H.map(h => '<button class="h-' + (h.lv < 0 ? "off" : VERDICT[h.lv].id) + '" data-host="' + esc(h.url) + '"><i></i><span><b class="ell">' + esc(nameOf(h.url)) + '</b><small class="ell">' + esc(h.say) + "</small></span></button>").join("") + "</div></div>" +
      '<div class="panel ha"><button class="t" data-go="agents"><span class="jp">知能</span>Agentes<span class="cnt">' + count(L) + "</span></button>" +
      (L.length ? L.slice(0, room).map(a => "<button" + tag(a) + '><i></i><span class="nm"><b class="ell">' + esc(a.title) + '</b><small class="ell"><em>' + STATES[a.status] + "</em> · " + [who(a), esc(nameOf(a.host))].join(" · ") + '</small></span><span class="n"><b>' + (a.tokens ? big(a.tokens.wrote) : "--") + "</b><small>" + (a.tokens && a.tokens.scope !== "today" ? "total escrito" : "escritos hoy") + "</small></span></button>").join("") +
        (L.length > room ? '<button class="more" data-go="agents">Ver ' + (L.length - room) + " más</button>" : "") : '<p class="none">' + NO_AGENTS + "</p>") + "</div>" +
      '<div class="panel hm' + (m && m.playing ? " playing" : "") + '"><button class="cv" data-go="audio" aria-label="Abrir Audio"' + (art ? ' style="background-image:url(&quot;' + esc(art.replace(/["\\\n]/g, encodeURIComponent)) + '&quot;)"' : "") + ">" + (art ? "" : icon("music")) + '</button><div class="nm"><small class="ell">' + (m ? esc(m.player.split(".")[0] + (m.playing ? " · suena en " : " · en pausa en ") + nameOf(now.url)) : "Audio") + '</small><b class="ell">' + esc(m ? m.title || "Sin título" : "No suena nada") + '</b><small class="ell">' + esc(m ? [m.artist, m.album].filter(Boolean).join(" · ") : "") + "</small></div>" +
      (m ? ["prev", "toggle", "next"].map(c => '<button data-cmd="' + c + '" aria-label="' + { prev: "Anterior", toggle: "Reproducir o pausar", next: "Siguiente" }[c] + '">' + icon(c === "toggle" ? (m.playing ? "pause" : "play") : c) + "</button>").join("") : "") + "</div>");
  }
  function openAgent(el) {
    if (!el.dataset.agent) return toast("Este agente no está en herdr: ábrelo en " + nameOf(el.dataset.host));
    act("/api/agent", { id: el.dataset.agent }, el.dataset.host).then(ok => { if (ok) toast("Abierto en " + nameOf(el.dataset.host), true); });
  }
  ["home", "agents"].forEach(id => $(id).addEventListener("click", e => {
    const a = e.target.closest(".ag"), c = e.target.closest("[data-cmd]"), h = e.target.closest(".hs [data-host]"), g = e.target.closest("[data-go]");
    if (a) openAgent(a);
    else if (c) act("/api/media", { cmd: c.dataset.cmd }, sound).then(pollPeers);
    else if (h) { setHost(h.dataset.host); go(PAGES.findIndex(p => p[0] === "system")); }
    else if (g) go(PAGES.findIndex(p => p[0] === g.dataset.go));
  }));

  document.querySelectorAll("[data-media]").forEach(b => {
    b.innerHTML = icon(b.dataset.media === "toggle" ? "play" : b.dataset.media);
    b.addEventListener("click", () => act("/api/media", { cmd: b.dataset.media }));
  });
  const mmss = s => s == null ? "" : (s >= 3600 ? Math.floor(s / 3600) + ":" + pad(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ":" + pad(Math.floor(s) % 60);
  let artUrl = null, titled = null;
  function fitTitle() {  // el tamaño más grande en el que cabe el título
    const el = $("m-title"), z = THEMES[theme].title;
    el.style.fontSize = "";
    if (z) z.some(p => { el.style.fontSize = p + "px"; return el.scrollWidth <= el.clientWidth + 2 && el.scrollHeight <= el.clientHeight + 2; });
  }
  function renderMedia(m) {
    media = m; mediaAt = Date.now();
    $("player").classList.toggle("idle", !m); $("art").parentNode.classList.toggle("playing", !!(m && m.playing));
    $("m-player").textContent = m ? m.player.split(".")[0] + (m.playing ? " · reproduciendo" : " · en pausa") : "";
    $("m-title").textContent = m ? m.title || "Sin título" : "Nada en reproducción";
    if ($("m-title").textContent !== titled) { titled = $("m-title").textContent; fitTitle(); }
    $("m-artist").textContent = m ? [m.artist, m.album].filter(Boolean).join(" · ") : "Abre un reproductor en el equipo";
    document.querySelector(".controls .main").innerHTML = icon(m && m.playing ? "pause" : "play");
    const a = m && m.art ? (m.art[0] === "/" ? base + m.art : m.art) : null;
    if (a !== artUrl) {
      artUrl = a; $("art").classList.remove("has"); $("cover").style.backgroundImage = "";
      if (a) { const im = new Image(); im.onload = () => { if (artUrl === a) { $("art").classList.add("has"); $("cover").style.backgroundImage = 'url("' + a.replace(/["\\\n]/g, encodeURIComponent) + '")'; } }; im.src = a; }
    }
    progress();
  }
  function progress() {
    const m = media, pos = m && m.position != null ? Math.min(m.length || 1e9, m.position + (m.playing ? (Date.now() - mediaAt) / 1000 : 0)) : null;
    $("m-pos").textContent = mmss(pos); $("m-len").textContent = m ? mmss(m.length) : "";
    const p = pos != null && m.length ? 100 * pos / m.length : 0;
    document.querySelector(".line i").style.width = p + "%"; $("ring-on").setAttribute("stroke-dasharray", p + " 100");
  }

  let muted = null;
  function renderVolume(v) {
    const p = v ? Math.round(v.level * 100) : 0;
    $("vol-bar").innerHTML = bar(p, 40); $("vol-bar").setAttribute("aria-valuenow", p);
    $("vol-val").textContent = v ? p + "%" : "--";
    if (v && v.muted !== muted) { muted = v.muted; $("vol").classList.toggle("muted", muted); $("mute").innerHTML = icon(muted ? "muted" : "speaker"); }
  }
  $("mute").innerHTML = icon("speaker");
  $("mute").onclick = () => act("/api/volume", { mute: true });
  let volNext = null, volBusy = false;
  function sendVol() {  // una petición a la vez; siempre termina enviando el último valor
    if (volBusy || volNext == null) return;
    const l = volNext; volNext = null; volBusy = true;
    const done = () => { volBusy = false; sendVol(); };
    req("/api/volume", { level: l }).then(done, done);
  }
  function setVol(e) {
    const r = $("vol-bar").getBoundingClientRect(), up = r.height > r.width;  // en Ghost la barra es vertical
    const l = Math.max(0, Math.min(1, up ? (r.bottom - e.clientY) / r.height : (e.clientX - r.left) / r.width));
    renderVolume({ level: l, muted: muted }); volNext = l; volHold = Date.now() + 1500; sendVol();
  }
  $("vol-bar").addEventListener("pointerdown", e => { volDrag = true; $("vol-bar").setPointerCapture(e.pointerId); setVol(e); });
  $("vol-bar").addEventListener("pointermove", e => { if (volDrag) setVol(e); });
  ["pointerup", "pointercancel"].forEach(t => $("vol-bar").addEventListener(t, () => { volDrag = false; }));

  const cv = document.querySelector("#spec canvas"), cx = cv.getContext("2d");
  let shown = [];
  function stopSpectrum() { if (es) { es.close(); es = null; } cx.clearRect(0, 0, cv.width, cv.height); shown = []; }
  function startSpectrum() {
    const want = cfg && cfg.caps.spectrum && PAGES[page][0] === "audio" && !document.hidden;
    $("spec-off").textContent = cfg && !cfg.caps.spectrum ? "Visualizador no disponible en este equipo" : "";
    if (!want) return stopSpectrum();
    if (es) return;
    es = new EventSource(base + "/api/spectrum");
    es.onmessage = e => {
      const v = e.data.split(";").map(Number), n = v.length, w = cv.width / n, css = getComputedStyle(document.documentElement);
      const on = css.getPropertyValue("--amber"), hot = css.getPropertyValue("--deny");
      cx.clearRect(0, 0, cv.width, cv.height);
      for (let i = 0; i < n; i++) {
        shown[i] = Math.max(v[i] || 0, (shown[i] || 0) - 7);
        if (skin() === "bebop") { const y = Math.max(4, shown[i] / 100 * cv.height); cx.fillStyle = on; cx.fillRect(i * w + 3, cv.height - y, w - 6, y); continue; }
        if (skin() === "ghost" || skin() === "marea") {
          const next = shown[i + 1] || 0, mid = cv.height * .6; cx.fillStyle = on;
          for (let j = 0; j < 3; j++) { const y = 3 + (shown[i] + (next - shown[i]) * j / 3) / 100 * mid * .96; cx.fillRect(i * w + j * w / 3, mid - y, 5, y * 1.6); }
          continue;
        }
        const k = Math.max(1, Math.round(shown[i] / 100 * 16));
        for (let j = 0; j < k; j++) { cx.fillStyle = j > 12 ? hot : on; cx.fillRect(i * w + 3, cv.height - (j + 1) * 12, w - 6, 9); }
      }
    };
  }

  const WX = c => c === 0 ? ["sun", "Despejado"] : c <= 2 ? ["partly", "Parcialmente nublado"] : c === 3 ? ["cloud", "Nublado"] : c <= 48 ? ["fog", "Niebla"]
    : c <= 57 ? ["rain", "Llovizna"] : c <= 67 ? ["rain", "Lluvia"] : c <= 77 ? ["snow", "Nieve"] : c <= 82 ? ["rain", "Chubascos"] : c <= 86 ? ["snow", "Nieve"] : ["storm", "Tormenta"];
  const dayName = (t, i) => i ? DAYS[new Date(t + "T12:00").getDay()] + " " + Number(t.slice(8)) : "hoy";
  function forecast(d) {  // curvas de máxima y mínima; la escala se ajusta a la semana
    const hi = d.temperature_2m_max, lo = d.temperature_2m_min, top = Math.max.apply(null, hi), low = Math.min.apply(null, lo);
    const X = i => 150 + i * 270, Y = t => 70 + (top - t) / Math.max(1, top - low) * 235, line = a => a.map((t, i) => X(i) + " " + Y(t).toFixed(1));
    const dots = (a, cls) => a.map((t, i) => '<circle class="' + cls + '" cx="' + X(i) + '" cy="' + Y(t).toFixed(1) + '" r="9"/><text class="' + cls + '" x="' + (X(i) + 16) + '" y="' + (Y(t) - 16).toFixed(1) + '">' + Math.round(t) + "°</text>").join("");
    return '<svg viewBox="0 0 1920 400"><path class="area" d="M' + line(hi).join("L") + "L" + line(lo).reverse().join("L") + 'Z"/><path class="hi" d="M' + line(hi).join("L") + '"/><path class="lo" d="M' + line(lo).join("L") + '"/>' + dots(hi, "hi") + dots(lo, "lo") +
      d.time.map((t, i) => '<text class="d" x="' + X(i) + '" y="378">' + dayName(t, i) + " · lluvia " + (d.precipitation_probability_max[i] == null ? "--" : d.precipitation_probability_max[i]) + "%</text>").join("") + "</svg>";
  }
  function renderWeather(w) {
    if (!w) { $("now").innerHTML = '<p class="d">Clima no disponible. Reintentando.</p>'; $("week").innerHTML = ""; return; }
    const c = w.current, x = WX(c.weather_code), r = Math.round;
    $("now").innerHTML = '<div class="row">' + icon(x[0]) + "<b>" + r(c.temperature_2m) + "°</b></div><p>" + esc(w.city) + " · " + x[1] + '</p><p class="d">Sensación ' + r(c.apparent_temperature) + "° · Humedad " + r(c.relative_humidity_2m) + '%</p><p class="d">Viento ' + r(c.wind_speed_10m) + " km/h</p>";
    const d = w.daily;
    if (skin() === "ghost") { $("week").innerHTML = forecast(d); return; }
    $("week").innerHTML = d.time.map((t, i) => '<div class="panel wx-' + WX(d.weather_code[i])[0] + '"><span class="dn">' + dayName(t, i) + "</span>" + icon(WX(d.weather_code[i])[0]) + "<b>" + r(d.temperature_2m_max[i]) + "°</b><span class=\"mn\">" + r(d.temperature_2m_min[i]) + '°</span><div class="rain">' + (d.precipitation_probability_max[i] == null ? "--" : d.precipitation_probability_max[i]) + "% lluvia</div></div>").join("");
  }

  let spacesHtml = "";
  function renderSpaces(s) {
    const apps = cfg.caps.spaces === "apps";
    let h;
    if (!s) h = '<div class="empty">' + (apps ? "No se pueden leer las apps abiertas." : "Este equipo no informa sus escritorios.") + "</div>";
    else h = s.map(w => '<div class="panel ws' + (w.active && !apps ? " on" : "") + '"><button class="num" data-space="' + esc(w.id) + '"' + (apps ? " disabled" : "") + ">" + esc(w.name) + '</button><div class="list">' + w.windows.map(x => '<button class="win' + (x.focused ? " focus" : "") + '" data-win="' + esc(x.id) + '"><b>' + esc(x.app) + "</b><span>" + esc(x.title) + "</span></button>").join("") + "</div></div>").join("");
    // Solo se redibuja si cambió, para no perder un toque a mitad de camino
    if (h === spacesHtml && $("spaces").innerHTML) return;
    spacesHtml = h; $("spaces").className = apps ? "apps" : ""; $("spaces").innerHTML = h;
  }
  $("spaces").addEventListener("click", e => {
    const w = e.target.closest("[data-win]"), s = e.target.closest("[data-space]");
    if (w) act("/api/window", { id: w.dataset.win }); else if (s) act("/api/space", { id: s.dataset.space });
  });

  /* ---------- reloj, tema y pantalla ---------- */
  function tick() {
    const n = new Date(), t = pad(n.getHours()) + ":" + pad(n.getMinutes());
    $("clock-time").textContent = t; $("big-time").textContent = skin() === "nerv" ? t + ":" + pad(n.getSeconds()) : t;
    const d = DAYS[n.getDay()] + " " + n.getDate() + " " + MONTHS[n.getMonth()];
    $("clock-date").textContent = d; $("big-date").textContent = d + " " + n.getFullYear();
    if (PAGES[page][0] === "audio") progress();
  }
  setInterval(tick, 500);
  const root = document.documentElement;
  function setTheme(t) {
    theme = Object.prototype.hasOwnProperty.call(THEMES, t) ? t : "nerv";
    const T = THEMES[theme];
    root.className = "theme-" + theme + " skin-" + skin();
    document.querySelector("meta[name=theme-color]").content = T.color;
    $("brand").innerHTML = T.brand + '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
    $("off-art").textContent = T.off;
    cv.width = T.spec[0]; cv.height = T.spec[1];
    ["home", "agents", "system"].forEach(i => { $(i).innerHTML = ""; }); tick(); fitTitle();
    if (cfg) Object.keys(last).forEach(k => render(k, last[k]));
  }
  // Evangelion conserva sus dos paletas: NERV y EVA-01
  $("theme-list").innerHTML = ["nerv", "ghost", "bebop", "marea"].map(t => '<div class="tc" data-for="' + t + '"><button data-theme="' + t + '"><img src="img/tema-' + t + '.webp" alt="" loading="lazy"><b>' + THEMES[t].name + "</b></button>" +
    (t === "nerv" ? '<div class="pal"><button data-theme="nerv">NERV</button><button data-theme="eva01">EVA-01</button></div>' : "") + "</div>").join("");
  $("brand").onclick = () => {
    document.querySelectorAll(".tc").forEach(c => c.classList.toggle("on", c.dataset.for === skin()));
    document.querySelectorAll(".pal button").forEach(b => b.classList.toggle("on", b.dataset.theme === theme));
    $("themes").hidden = false;
  };
  $("themes").onclick = e => {
    const b = e.target.closest("[data-theme]");
    if (b) { setTheme(b.dataset.theme); store("und3rdeck.theme", theme); }
    if (b || !e.target.closest(".tc")) $("themes").hidden = true;
  };
  setTheme(q.get("theme") || store("und3rdeck.theme"));
  if (document.fonts) document.fonts.addEventListener("loadingdone", fitTitle);
  $("clock").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(() => toast("Este navegador no permite pantalla completa")); };
  document.addEventListener("visibilitychange", () => { startSpectrum(); poll(); });
  addEventListener("contextmenu", e => e.preventDefault());
  setInterval(pingPeers, 15000); setTimeout(pingPeers, 1500);
  setInterval(pollPeers, 3000);
  const saved = q.get("page") || store("und3rdeck.tab");
  go(Math.max(0, PAGES.findIndex(p => p[0] === saved)));
})();
