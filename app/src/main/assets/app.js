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
  function byPkg(p) { for (var i = 0; i
