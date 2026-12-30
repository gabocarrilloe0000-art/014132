const bridge = window.Android || null;

const CATS = {
  iptv:  { pkg: "com.gabo.iptv", url: "" },
  media: { pkg: "", url: "" },
  radio: { pkg: "", url: "https://www.los40.com.mx/" },
  redes: { pkg: "com.facebook.katana", url: "" }
};

function renderClock(){
  const d = new Date();
  const hh = String(d.getHours()).padStart(2,"0");
  const mm = String(d.getMinutes()).padStart(2,"0");
  const dias  = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
  const meses = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
  document.getElementById("clock").textContent = hh + ":" + mm;
  document.getElementById("date").textContent  = dias[d.getDay()] + ", " + d.getDate() + " " + meses[d.getMonth()];
}

function colorFor(name){
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  return "linear-gradient(135deg, hsl(" + h + " 65% 46%), hsl(" + ((h+35)%360) + " 65% 30%))";
}
function initial(label){
  const p = label.trim().split(/\s+/);
  const a = (p[0] && p[0][0]) ? p[0][0] : "?";
  const b = (p[1] && p[1][0]) ? p[1][0] : "";
  return (a + b).toUpperCase();
}

function loadApps(){
  const grid = document.getElementById("apps");
  grid.innerHTML = "";
  let apps = [];
  if (bridge && bridge.listApps){
    try { apps = JSON.parse(bridge.listApps()); } catch(e) { apps = []; }
  }
  if (!apps.length){
    apps = ["GaboTV","Radio","Música","Videos","Social","Player","Galería","Fotos","Juegos","Clima","Notas","Ajustes"]
      .map(function(n){ return { label:n, pkg:"" }; });
  }
  apps.sort(function(a,b){ return a.label.localeCompare(b.label); });
  document.getElementById("count").textContent = apps.length + " apps";

  apps.forEach(function(a){
    const b = document.createElement("button");
    b.className = "app";
    const ic = document.createElement("span");
    ic.className = "ic";
    ic.style.background = colorFor(a.label);
    ic.textContent = initial(a.label);
    const nm = document.createElement("span");
    nm.className = "nm";
    nm.textContent = a.label;
    b.appendChild(ic); b.appendChild(nm);
    b.addEventListener("click", function(){ if (bridge && a.pkg) bridge.launchApp(a.pkg); });
    b.addEventListener("contextmenu", function(e){ e.preventDefault(); if (bridge && a.pkg) bridge.openAppInfo(a.pkg); });
    grid.appendChild(b);
  });
}

function openCat(key){
  const t = CATS[key];
  if (!t) return;
  if (bridge && t.pkg && bridge.isInstalled && bridge.isInstalled(t.pkg)){
    bridge.launchApp(t.pkg);
  } else if (t.url){
    if (bridge && bridge.openUrl) bridge.openUrl(t.url);
    else window.open(t.url, "_blank");
  } else if (t.pkg && bridge){
    alert("Instala la app o ajusta el paquete en app.js (" + t.pkg + ")");
  }
}

document.querySelectorAll(".cat").forEach(function(el){
  el.addEventListener("click", function(){ openCat(el.dataset.cat); });
});
document.getElementById("btn-settings").addEventListener("click", function(){ if (bridge) bridge.openSettings(); });
document.getElementById("nav-settings").addEventListener("click", function(){ if (bridge) bridge.openSettings(); });

renderClock();
setInterval(renderClock, 15000);
loadApps();

document.addEventListener("visibilitychange", function(){
  if (document.visibilityState === "visible") loadApps();
});
