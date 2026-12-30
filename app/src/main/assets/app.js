(function () {
  "use strict";

  var A = window.Android || null;
  var KEY = "gabo_launcher_v2";

  var view = "home";
  var curMod = null;
  var query = "";
  var editMode = false;

  var ALL = [];
  var state = null;

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.modules) return s; } catch (e) {}
    return null;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function loadAll() {
    var apps = [];
    if (A && A.listApps) { try { apps = JSON.parse(A.listApps()); } catch (e) { apps = []; } }
    if (!apps.length) {
      apps = ["WhatsApp", "Facebook", "Instagram", "Spotify", "YouTube", "GaboTV", "Radio FM", "Camara", "Galeria", "Chrome", "Gmail", "Mensajes", "Reloj", "Calculadora", "Mapas", "Netflix"]
        .map(function (n, i) { return { label: n, pkg: "demo." + i }; });
    }
    apps.sort(function (a, b) { return a.label.localeCompare(b.label); });
    ALL = apps;
  }
  function byPkg(p) { for (var i = 0; i < ALL.length; i++) if (ALL[i].pkg === p) return ALL[i]; return null; }

  var KNOWN = {
    red: ["com.facebook.katana", "com.facebook.lite", "com.whatsapp", "com.whatsapp.w4b", "com.instagram.android", "com.facebook.orca", "org.telegram.messenger", "com.twitter.android", "com.zhiliaoapp.musically", "com.snapchat.android", "com.pinterest", "com.linkedin.android"],
    mus: ["com.spotify.music", "com.google.android.apps.youtube.music", "com.amazon.mp3", "com.aspiro.tidal", "com.soundcloud.android", "deezer.android.app", "com.apple.android.music"]
  };
  function initState() {
    state = { bg: "aurora", modules: [
      { id: "fav", name: "Favoritas", apps: [] },
      { id: "mus", name: "Musica", apps: [] },
      { id: "tv",  name: "TV / IPTV", apps: [] },
      { id: "red", name: "Redes sociales", apps: [] },
      { id: "ter", name: "Apps de terceros", apps: [] }
    ] };
    state.modules.forEach(function (m) {
      var list = KNOWN[m.id];
      if (list) list.forEach(function (p) { if (byPkg(p)) m.apps.push(p); });
    });
    save();
  }
  function modById(id) { for (var i = 0; i < state.modules.length; i++) if (state.modules[i].id === id) return state.modules[i]; return null; }

  function colorFor(name) {
    var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return "linear-gradient(135deg,hsl(" + h + " 60% 48%),hsl(" + ((h + 35) % 360) + " 60% 32%))";
  }
  function initial(label) {
    var p = label.trim().split(/\s+/);
    var a = (p[0] && p[0][0]) ? p[0][0] : "?";
    var b = (p[1] && p[1][0]) ? p[1][0] : "";
    return (a + b).toUpperCase();
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function appTile(a) {
    return '<button class="app" data-action="launch" data-pkg="' + esc(a.pkg) + '">'
      + '<span class="ic" style="background:' + colorFor(a.label) + '">' + esc(initial(a.label)) + '</span>'
      + '<span class="nm">' + esc(a.label) + '</span></button>';
  }

  function tick() {
    var c = document.getElementById("clock"), d = document.getElementById("date");
    if (!c) return;
    var n = new Date();
    var hh = ("0" + n.getHours()).slice(-2), mm = ("0" + n.getMinutes()).slice(-2);
    var dias = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];
    var mes = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    c.textContent = hh + ":" + mm;
    if (d) d.textContent = dias[n.getDay()] + ", " + n.getDate() + " " + mes[n.getMonth()];
  }

  function render() {
    var el = document.getElementById("content");
    if (view === "home") el.innerHTML = htmlHome();
    else if (view === "apps") el.innerHTML = htmlApps();
    else if (view === "module") el.innerHTML = htmlModule();
    else if (view === "picker") el.innerHTML = htmlPicker();
    else if (view === "custom") el.innerHTML = htmlCustom();
    el.scrollTop = 0;
    bindView();
    markNav();
    tick();
  }

  function markNav() {
    var btns = document.querySelectorAll("#nav .navbtn");
    for (var i = 0; i < btns.length; i++) {
      var n = btns[i].getAttribute("data-nav");
      var on = (n === view) || (view === "module" && n === "home") || (view === "picker" && n === "apps");
      if (on) btns[i].classList.add("on"); else btns[i].classList.remove("on");
    }
  }

  function htmlHome() {
    var c = '<header class="top"><div class="brand"><div class="logo">G</div><span>Gabo <b>Launcher</b></span></div>'
      + '<button class="icon-btn" data-action="nav" data-nav="custom" aria-label="Personalizar">&#9881;</button></header>';
    c += '<section class="meta"><div class="meta-l"><span class="moon">&#127769;</span><div><div class="big">11&#176;</div><div class="muted">Guanajuato</div></div></div>'
      + '<div class="meta-r"><div class="big" id="clock">--:--</div><div class="muted" id="date">-</div></div></section>';
    c += '<button class="search" data-action="nav" data-nav="apps"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#8aa0cc" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><span>Buscar apps...</span></button>';
    c += '<div class="row-head"><span>Modulos</span></div><div class="mods">';
    state.modules.forEach(function (m) {
      var prev = m.apps.slice(0, 4).map(function (p) {
        var a = byPkg(p);
        return '<span class="mini" style="background:' + (a ? colorFor(a.label) : "#2a3550") + '">' + (a ? esc(initial(a.label)) : "") + '</span>';
      }).join("");
      c += '<button class="mod" data-action="open-module" data-mod="' + m.id + '">'
        + '<div class="mod-top"><span class="mod-name">' + esc(m.name) + '</span><span class="mod-count">' + m.apps.length + '</span></div>'
        + '<div class="mod-prev">' + prev + '</div></button>';
    });
    c += '<button class="mod mod-new" data-action="new-module"><span class="plus">+</span><span>Nuevo modulo</span></button>';
    c += '</div>';
    return c;
  }

  function appsGridHtml() {
    var q = query.trim().toLowerCase();
    var list = q ? ALL.filter(function (a) { return a.label.toLowerCase().indexOf(q) >= 0; }) : ALL;
    if (!list.length) return '<div class="empty">Sin resultados</div>';
    return list.map(appTile).join("");
  }
  function htmlApps() {
    return '<div class="bar"><button class="back" data-action="nav" data-nav="home">&#8249;</button><span class="bar-t">Todas las apps</span></div>'
      + '<div class="search"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#8aa0cc" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><input id="q" placeholder="Buscar..." value="' + esc(query) + '"></div>'
      + '<div class="apps-grid" id="grid">' + appsGridHtml() + '</div>';
  }

  function htmlModule() {
    var m = modById(curMod);
    if (!m) { view = "home"; return htmlHome(); }
    var c = '<div class="bar"><button class="back" data-action="nav" data-nav="home">&#8249;</button><span class="bar-t">' + esc(m.name) + '</span>'
      + '<button class="bar-btn ghost" data-action="edit">' + (editMode ? "Listo" : "Editar") + '</button>'
      + '<button class="bar-btn" data-action="add-apps" data-mod="' + m.id + '">+ Agregar</button></div>';
    var tiles = m.apps.map(function (p) {
      var a = byPkg(p); if (!a) return "";
      var inner = '<span class="ic" style="background:' + colorFor(a.label) + '">' + esc(initial(a.label)) + '</span><span class="nm">' + esc(a.label) + '</span>';
      if (editMode) return '<div class="app"><button class="rm" data-action="remove" data-mod="' + m.id + '" data-pkg="' + esc(p) + '">&#215;</button>' + inner + '</div>';
      return '<button class="app" data-action="launch" data-pkg="' + esc(p) + '">' + inner + '</button>';
    }).join("");
    if (!m.apps.length) {
      c += '<div class="empty">Este modulo esta vacio.<br>Toca el boton + Agregar para poner tus apps aqui.<button class="big-btn" data-action="add-apps" data-mod="' + m.id + '">+ Agregar apps</button></div>';
    } else {
      c += '<div class="apps-grid">' + tiles + '</div>';
    }
    return c;
  }

  function pickerListHtml() {
    var m = modById(curMod); if (!m) return "";
    var q = query.trim().toLowerCase();
    var list = q ? ALL.filter(function (a) { return a.label.toLowerCase().indexOf(q) >= 0; }) : ALL;
    return list.map(function (a) {
      var on = m.apps.indexOf(a.pkg) >= 0;
      return '<button class="pick" data-action="toggle" data-mod="' + m.id + '" data-pkg="' + esc(a.pkg) + '">'
        + '<span class="ic" style="background:' + colorFor(a.label) + '">' + esc(initial(a.label)) + '</span>'
        + '<span class="nm">' + esc(a.label) + '</span>'
        + '<span class="chk' + (on ? " on" : "") + '">' + (on ? "&#10003;" : "+") + '</span></button>';
    }).join("");
  }
  function htmlPicker() {
    var m = modById(curMod); if (!m) { view = "home"; return htmlHome(); }
    return '<div class="bar"><button class="back" data-action="nav" data-nav="module">&#8249;</button><span class="bar-t">Agregar a ' + esc(m.name) + '</span>'
      + '<button class="bar-btn" data-action="nav" data-nav="module">Listo</button></div>'
      + '<div class="search"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#8aa0cc" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><input id="q" placeholder="Buscar app..." value="' + esc(query) + '"></div>'
      + '<div class="plist" id="plist">' + pickerListHtml() + '</div>';
  }

  function htmlCustom() {
    var c = '<div class="bar"><button class="back" data-action="nav" data-nav="home">&#8249;</button><span class="bar-t">Personalizar</span></div>';
    c += '<div class="sec">Fondo</div><div class="bgs">';
    var bgs = [["aurora", "Aurora oscuro"], ["azul", "Azul degradado"], ["negro", "Negro minimalista"], ["espacio", "Espacio"]];
    bgs.forEach(function (b) {
      c += '<button class="bgopt pv-' + b[0] + (state.bg === b[0] ? " sel" : "") + '" data-action="set-bg" data-bg="' + b[0] + '"><span class="tick">&#10003;</span><span>' + b[1] + '</span></button>';
    });
    c += '</div>';
    c += '<div class="sec">Modulos</div><div class="mlist">';
    state.modules.forEach(function (m) {
      c += '<div class="mrow"><div class="mn">' + esc(m.name) + ' <span class="mc">(' + m.apps.length + ')</span></div>'
        + '<button class="mbtn" data-action="rename-module" data-mod="' + m.id + '" aria-label="Renombrar">&#9998;</button>'
        + '<button class="mbtn" data-action="del-module" data-mod="' + m.id + '" aria-label="Eliminar">&#10005;</button></div>';
    });
    c += '</div>';
    c += '<button class="wide accent" data-action="new-module">+ Nuevo modulo</button>';
    c += '<button class="wide" data-action="open-settings">Abrir Ajustes de Android</button>';
    return c;
  }

  function bindView() {
    var inp = document.getElementById("q");
    if (inp) {
      inp.addEventListener("input", function () {
        query = inp.value;
        if (view === "apps") { var g = document.getElementById("grid"); if (g) g.innerHTML = appsGridHtml(); }
        else if (view === "picker") { var p = document.getElementById("plist"); if (p) p.innerHTML = pickerListHtml(); }
      });
    }
  }

  function go(nav) {
    if (nav === "settings") { if (A && A.openSettings) A.openSettings(); return; }
    if (nav === "home") { view = "home"; query = ""; }
    else if (nav === "apps") { view = "apps"; query = ""; }
    else if (nav === "custom") { view = "custom"; }
    else if (nav === "module") { view = "module"; editMode = false; }
    render();
  }

  function toggleApp(mid, pkg, btn) {
    var m = modById(mid); if (!m) return;
    var i = m.apps.indexOf(pkg);
    if (i >= 0) m.apps.splice(i, 1); else m.apps.push(pkg);
    save();
    var chk = btn.querySelector(".chk");
    if (chk) { var on = m.apps.indexOf(pkg) >= 0; if (on) { chk.classList.add("on"); chk.innerHTML = "&#10003;"; } else { chk.classList.remove("on"); chk.textContent = "+"; } }
  }
  function removeApp(mid, pkg) {
    var m = modById(mid); if (!m) return;
    var i = m.apps.indexOf(pkg); if (i >= 0) m.apps.splice(i, 1);
    save(); render();
  }
  function setBg(bg) { state.bg = bg; save(); document.body.className = "bg-" + bg; render(); }

  function newModule() {
    askText("Nombre del nuevo modulo", "", function (name) {
      state.modules.push({ id: "m" + Date.now(), name: name, apps: [] });
      save(); render();
    });
  }
  function renameModule(mid) {
    var m = modById(mid); if (!m) return;
    askText("Nuevo nombre", m.name, function (name) { m.name = name; save(); render(); });
  }
  function delModule(mid) {
    var m = modById(mid); if (!m) return;
    askConfirm("Eliminar el modulo " + m.name + "? Las apps no se desinstalan.", function () {
      state.modules = state.modules.filter(function (x) { return x.id !== mid; });
      save(); render();
    });
  }

  function modal(html) {
    var d = document.createElement("div");
    d.className = "modal";
    d.innerHTML = '<div class="sheet">' + html + '</div>';
    document.body.appendChild(d);
    return d;
  }
  function askText(title, val, cb) {
    var d = modal('<h3>' + esc(title) + '</h3><input class="minput" value="' + esc(val || "") + '"><div class="mbtns"><button class="mb cancel">Cancelar</button><button class="mb ok">Guardar</button></div>');
    var input = d.querySelector(".minput");
    setTimeout(function () { input.focus(); }, 50);
    d.querySelector(".cancel").onclick = function () { document.body.removeChild(d); };
    d.querySelector(".ok").onclick = function () { var v = input.value.trim(); document.body.removeChild(d); if (v) cb(v); };
  }
  function askConfirm(msg, cb) {
    var d = modal('<h3>' + esc(msg) + '</h3><div class="mbtns"><button class="mb cancel">No</button><button class="mb ok danger">Si</button></div>');
    d.querySelector(".cancel").onclick = function () { document.body.removeChild(d); };
    d.querySelector(".ok").onclick = function () { document.body.removeChild(d); cb(); };
  }

  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-action]") : null;
    if (!t) return;
    var act = t.getAttribute("data-action");
    if (act === "nav") go(t.getAttribute("data-nav"));
    else if (act === "launch") { var p = t.getAttribute("data-pkg"); if (A && A.launchApp && p.indexOf("demo.") !== 0) A.launchApp(p); }
    else if (act === "open-module") { curMod = t.getAttribute("data-mod"); editMode = false; view = "module"; render(); }
    else if (act === "add-apps") { curMod = t.getAttribute("data-mod"); query = ""; view = "picker"; render(); }
    else if (act === "toggle") toggleApp(t.getAttribute("data-mod"), t.getAttribute("data-pkg"), t);
    else if (act === "remove") removeApp(t.getAttribute("data-mod"), t.getAttribute("data-pkg"));
    else if (act === "edit") { editMode = !editMode; render(); }
    else if (act === "set-bg") setBg(t.getAttribute("data-bg"));
    else if (act === "open-settings") { if (A && A.openSettings) A.openSettings(); }
    else if (act === "new-module") newModule();
    else if (act === "rename-module") renameModule(t.getAttribute("data-mod"));
    else if (act === "del-module") delModule(t.getAttribute("data-mod"));
  });

  try {
    loadAll();
    state = load();
    if (!state) initState();
    if (!state.bg) state.bg = "aurora";
    document.body.className = "bg-" + state.bg;
    render();
    setInterval(tick, 15000);
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") { loadAll(); if (view === "home") render(); }
    });
  } catch (err) {
    var el = document.getElementById("content");
    if (el) el.innerHTML = '<pre style="color:#ff8a8a;padding:18px;white-space:pre-wrap;font-size:12px;line-height:1.6">Error al iniciar:\n' + (err && err.message ? err.message : err) + '</pre>';
  }

})();
