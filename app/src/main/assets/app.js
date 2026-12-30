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
    if (A && A.listApps) { try { apps = JSON.parse(A.list
