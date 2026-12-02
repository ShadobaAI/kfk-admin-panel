/* Standalone browser prototype. All commands act on the local demonstration model. */
var Panel = (function () {
  "use strict";

  var glyphs = {
    activity: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    layers: '<path d="m3 8 9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    time: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M4 10h16m-12 5h4"/>',
    queue: '<rect x="3" y="4.5" width="18" height="6" rx="2"/><rect x="3" y="13.5" width="18" height="6" rx="2"/><path d="M6.5 7.5h2M6.5 16.5h2"/>',
    log: '<path d="M6 3.5h9l4 4v13H6zM14 4v4h4M9 12h7M9 16h6"/>',
    folder: '<path d="M3 7V5h6l2 2h10v12H3z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
    refresh: '<path d="M20 5v5h-5m5-1a8 8 0 1 0 .1 6"/>',
    sliders: '<path d="M3 7h8m4 0h6M3 17h3m5 0h10"/><circle cx="13" cy="7" r="2"/><circle cx="8.5" cy="17" r="2.5"/>',
    down: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 6 6 6-6 6"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    warning: '<path d="m10.5 4-8 14a1.5 1.5 0 0 0 1.4 2h16.2a1.5 1.5 0 0 0 1.4-2l-8-14a1.7 1.7 0 0 0-3 0zM12 9v4m0 3v.2"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.8 2.8 5-6"/>',
    tree: '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="15" y="9.5" width="6" height="5" rx="1"/><rect x="15" y="17" width="6" height="5" rx="1"/><path d="M5.5 8v9.5a2 2 0 0 0 2 2H15M5.5 12H15"/>',
    fit: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
    filter: '<path d="M3 6h18M6 12h12m-9 6h6"/>',
    expand: '<path d="m8 8 4-4 4 4m-8 8 4 4 4-4"/>', fold: '<path d="m8 4 4 4 4-4m-8 16 4-4 4 4"/>',
    send: '<path d="m3 10 18-7-6.5 18-3.5-8-8-3zM11 13l10-10"/>',
    receive: '<path d="M12 3v11m-4-4 4 4 4-4M4 15v4h16v-4"/>',
    serialize: '<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16"/>',
    deserialize: '<path d="M7 4H5v5l-2 3 2 3v5h2m10-16h2v5l2 3-2 3v5h-2M10 12h4"/>',
    wrench: '<path d="M15 4a5 5 0 0 0-6 6l-6 6a2.8 2.8 0 0 0 4 4l6-6a5.5 5.5 0 0 0 7-7l-4 4-3-3 4-4z"/>',
    dispatcher: '<rect x="3" y="4" width="18" height="6" rx="2"/><path d="M12 10v4M6 17v-2h12v2"/><rect x="3.5" y="17" width="5" height="4" rx="1"/><rect x="15.5" y="17" width="5" height="4" rx="1"/>',
    worker: '<rect x="5" y="6" width="14" height="12" rx="2"/><path d="M9 3v3m6-3v3m-6 12v3m6-3v3M2 10h3m-3 4h3m14-4h3m-3 4h3"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-2"/>',
    play: '<path d="m7 4 13 8-13 8z"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    save: '<path d="M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-7h8v7"/>',
    edit: '<path d="m5 15-1 5 5-1L20 8l-4-4zM14 6l4 4"/>',
    bell: '<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20c1 1 3 1 4 0"/>',
    link: '<path d="m10 14 4-4m-3-4 2-2a4 4 0 0 1 6 6l-3 3m-3 5-2 2a4 4 0 0 1-6-6l3-3"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m6.5 9 3 3-3 3m6.5 0h4"/>',
    book: '<path d="M4 4.5h13a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2zM4 17h15M8 8h7"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1.5"/>'
  };
  var pages = {
    jobs: ["Фоновые задания", "activity"],
    schedule: ["Регламентное задание", "calendar"],
    queues: ["Очереди", "layers"],
    logging: ["Логирование", "log"],
    about: ["О подсистеме", "info"]
  };
  var api = { views: {}, actions: {}, inputs: {}, changes: {}, submits: {}, pages: pages };
  var state = { page: "jobs", enabled: true, blocked: false, streaming: true, filter: "all", query: "", open: { outgoing:true, incoming:true, service:true, send:true, "send-d":true } };
  var statuses = { running: "Активно", error: "Ошибка", done: "Завершено", stopped: "Остановлено" };
  var filters = { all: "Все статусы", running: "Активные", error: "С ошибкой", done: "Завершённые", stopped: "Остановленные" };
  var tasks = [], byId = {}, errorText = "Сервис логирования вернул HTTP 503 (Service Unavailable) при выгрузке журнала исходящих сообщений.";
  var snapshot = new Date(2026, 11, 2, 15, 14, 30), openedBy, dialogAction, toastTimer, menuOwner, activeDetail;
  var cacheKey = "kfk-admin-mock-v1";
  var userStore = {};
  try { userStore = JSON.parse(localStorage.getItem(cacheKey) || "{}") || {}; } catch (ignore) {}
  function persist() { try { localStorage.setItem(cacheKey, JSON.stringify(userStore)); } catch (ignore) {} }
  function get(id) { return document.getElementById(id); }
  function escape(value) { return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function icon(name, cls) { return '<svg class="icon ' + (cls || "") + '" aria-hidden="true" focusable="false" viewBox="0 0 24 24"><use xlink:href="#i-' + name + '"></use></svg>'; }
  function btn(label, action, glyph, kind, extra) { return '<button type="button" class="btn ' + (kind || "") + '" data-action="' + action + '" ' + (extra || "") + '>' + (glyph ? icon(glyph) : "") + escape(label) + '</button>'; }
  function badge(status) { return '<span class="badge ' + status + '">' + statuses[status] + '</span>'; }
  function titleBlock(title, subtitle, actions) {
    return '<div class="page-head"><div><h1>' + escape(title) + '</h1>' + (subtitle ? '<p class="page-sub">' + escape(subtitle) + '</p>' : '') + '</div>' + (actions ? '<div class="page-actions">' + actions + '</div>' : "") + '</div>';
  }
  function sectionTitle(label, glyph) { return '<div class="tree-title"><span class="section-icon">' + icon(glyph) + '</span><h2>' + escape(label) + '</h2></div>'; }
  function card(label, glyph, body, extra) { return '<section class="card"><div class="panel-heading">' + sectionTitle(label, glyph) + (extra || "") + '</div><div class="panel-body">' + body + '</div></section>'; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function date(d) { return two(d.getDate()) + "." + two(d.getMonth() + 1) + "." + d.getFullYear(); }
  function time(d) { return two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds()); }
  function stamp(d) { return d ? date(d) + " " + time(d) : "—"; }
  function detailsList(pairs) { return '<dl class="details-list">' + pairs.map(function (p) { return '<div><dt>' + escape(p[0]) + '</dt><dd>' + escape(p[1]) + '</dd></div>'; }).join("") + '</dl>'; }
  function notice(message) { clearTimeout(toastTimer); get("toast").textContent = message; get("toast").className = "toast visible"; toastTimer = setTimeout(function () { get("toast").className = "toast"; }, 2800); }
  function showDialog(title, body, footer, options) {
    closeMenu();
    if (get("overlay").hidden) { openedBy = document.activeElement; }
    activeDetail = null;
    options = options || {};
    dialogAction = options.confirm || null;
    get("dialog").innerHTML = '<header class="dialog-head"><h2 id="dialog-title">' + escape(title) + '</h2><button type="button" class="icon-btn" data-action="close" aria-label="Закрыть">' + icon("close") + '</button></header><div class="dialog-body">' + body + '</div>' + (footer ? '<footer class="dialog-actions">' + footer + '</footer>' : "");
    get("overlay").className = options.drawer ? "overlay drawer" : "overlay";
    get("overlay").hidden = false;
    document.body.style.overflow = "hidden";
    get("dialog").focus();
  }
  function closeDialog() {
    get("overlay").hidden = true; activeDetail = null; dialogAction = null;
    document.body.style.overflow = "";
    if (openedBy && document.body.contains(openedBy)) { openedBy.focus(); }
    else { get("content").focus(); }
  }
  function confirmAction(title, text, label, fn, danger) {
    showDialog(title, '<p>' + escape(text) + '</p>', btn("Отмена", "close") + btn(label, "confirm", null, danger ? "danger" : "primary"), { confirm: fn });
  }
  function closeMenu() { get("menu").hidden = true; if (menuOwner) { menuOwner.setAttribute("aria-expanded", "false"); } }
  function menuItem(label, action, glyph, disabled, suffix) {
    return '<button type="button" class="menu-item" data-action="' + action + '"' + (disabled ? " disabled" : "") + '>' + icon(glyph) + escape(label) + (suffix || "") + '</button>';
  }
  function openMenu(anchor, markup) {
    var menu = get("menu");
    if (!menu.hidden && menuOwner === anchor) { closeMenu(); return; }
    closeMenu(); menuOwner = anchor; menuOwner.setAttribute("aria-expanded", "true");
    menu.innerHTML = markup; menu.hidden = false;
    var r = anchor.getBoundingClientRect();
    menu.style.left = Math.max(6, Math.min(window.innerWidth - menu.offsetWidth - 6, r.right - menu.offsetWidth)) + "px";
    menu.style.top = (r.bottom + menu.offsetHeight + 8 < window.innerHeight ? r.bottom + 5 : Math.max(6, r.top - menu.offsetHeight - 5)) + "px";
    var first = menu.querySelector("button:not(:disabled)"); if (first) { first.focus(); }
  }
  function visit(key, replace) {
    if (!Object.prototype.hasOwnProperty.call(pages, key)) { key = "jobs"; }
    var changed = key !== state.page;
    state.page = key; closeMenu();
    if (!get("overlay").hidden) { closeDialog(); }
    if (window.location.hash.slice(1) !== key) {
      try { window.history[replace ? "replaceState" : "pushState"](null, "", "#" + key); }
      catch (ignore) { window.location.hash = key; }
    }
    render(); if (changed) { window.scrollTo(0, 0); get("content").focus(); }
  }
  function render() {
    var links = document.querySelectorAll("[data-page]");
    for (var i = 0; i < links.length; i++) {
      var current = links[i].getAttribute("data-page") === state.page;
      if (current) { links[i].setAttribute("aria-current", "page"); } else { links[i].removeAttribute("aria-current"); }
    }
    get("section-picker").value = state.page;
    var system = get("system-toggle");
    system.className = "system-toggle" + (state.enabled ? "" : " off"); system.setAttribute("aria-checked", String(state.enabled));
    system.setAttribute("aria-label", state.enabled ? "Выключить подсистему" : "Включить подсистему");
    system.innerHTML = (state.enabled ? "Подсистема включена" : "Подсистема выключена") + '<span class="switch-track ' + (state.enabled ? "on" : "") + '" aria-hidden="true"></span>';
    document.title = pages[state.page][0] + " · Kafka Adapter";
    get("content").innerHTML = api.views[state.page]();
    if (state.page === "jobs") { updateTree(); }
  }

  function makeTask(id, label, kind, parent, status, start, end) {
    var n = { id: id, label: label, kind: kind, parent: parent, status: status, start: start, end: end, error: status === "error" ? errorText : "", children: [] };
    byId[id] = n;
    if (parent) { parent.children.push(n); n.tone = parent.tone; }
    if (status) { tasks.push(n); }
    return n;
  }
  function initialMoment(second) { return new Date(2026, 11, 2, 15, 14, second); }
  function branch(id, name, kind, parent, glyph, shortName) {
    var node = makeTask(id, name, kind, parent);
    node.glyph = glyph; node.shortName = shortName || name;
    return node;
  }
  var outgoing = branch("outgoing", "Исходящие", "direction", null, "send");
  var incoming = branch("incoming", "Входящие", "direction", null, "receive");
  var service = branch("service", "Служебные", "direction", null, "wrench");
  var roots = [outgoing,incoming,service];
  roots.forEach(function (node) { node.tone = node.id; });
  function pipeline(id, label, parent, glyph, shortName, firstSecond, count) {
    var group = branch(id, label, "group", parent, glyph, shortName);
    var dispatcher = makeTask(id + "-d", "Диспетчер", "dispatcher", group, "running", initialMoment(20));
    for (var i = 1; i <= count; i++) {
      makeTask(id + "-" + i, "Рабочий поток " + two(i), "worker", dispatcher, "running", initialMoment(firstSecond+Math.floor((i-1)/4)));
    }
  }
  pipeline("serialize", "Сериализация сообщений", outgoing, "serialize", "Сериализация", 20, 20);
  pipeline("send", "Отправка сообщений в Kafka", outgoing, "send", "Отправка в Kafka", 25, 20);
  pipeline("load", "Загрузка сообщений из Kafka", incoming, "receive", "Загрузка из Kafka", 21, 20);
  pipeline("deserialize", "Десериализация сообщений", incoming, "deserialize", "Десериализация", 22, 20);
  var exportLogs = branch("logs", "Выгрузка логов", "group", service, "log");
  var maintenance = branch("maintenance", "Обслуживание очередей и хранилища", "group", service, "queue", "Обслуживание");
  [
    ["logs-out", "Выгрузка логов исходящих сообщений", "error", exportLogs, "Исходящие"],
    ["logs-in", "Выгрузка логов входящих сообщений", "done", exportLogs, "Входящие"],
    ["restore", "Возврат в очередь", "done", maintenance, "Возврат в очередь"],
    ["dedupe", "Удаление дублей очереди", "running", maintenance, "Удаление дублей"],
    ["expire-in", "Удаление устаревших входящих сообщений", "done", maintenance, "Входящие по сроку"],
    ["expire-out", "Удаление устаревших исходящих сообщений", "done", maintenance, "Исходящие по сроку"],
    ["clean", "Очистка служебных таблиц", "done", maintenance, "Очистка таблиц"]
  ].forEach(function (item) {
    var node = makeTask(item[0], item[1], "operation", item[3], item[2], initialMoment(20), item[2] === "running" ? null : initialMoment(item[2] === "error" ? 24 : 20));
    node.shortName = item[4] || node.label;
    node.glyph = item[3].glyph;
  });
  var runtimeKey = cacheKey + "-runtime";
  function rememberRun() {
    var jobs = tasks.map(function (n) {
      var job = [n.id,n.status,+n.start,n.end ? +n.end : null];
      if (n.error) { job.push(n.error); }
      return job;
    });
    try { sessionStorage.setItem(runtimeKey,JSON.stringify({enabled:state.enabled,blocked:state.blocked,streaming:state.streaming,at:+snapshot,jobs:jobs})); } catch (ignore) {}
  }
  function restoreRun() {
    var saved;
    try { saved = JSON.parse(sessionStorage.getItem(runtimeKey)); } catch (ignore) { return; }
    if (!saved || typeof saved.at !== "number" || !Array.isArray(saved.jobs) || !saved.jobs.length) { return; }
    var seen = {};
    var valid = saved.jobs.every(function (job) {
      if (!Array.isArray(job) || !byId[job[0]] || !byId[job[0]].status || seen[job[0]]) { return false; }
      seen[job[0]] = true;
      return Object.prototype.hasOwnProperty.call(statuses,job[1]) && typeof job[2] === "number" && (job[3] === null || typeof job[3] === "number");
    });
    if (!valid || !tasks.every(function (n) { return n.kind === "worker" || seen[n.id]; })) { return; }
    snapshot = new Date(saved.at); state.enabled = saved.enabled === true; state.blocked = saved.blocked === true; state.streaming = saved.streaming === true;
    saved.jobs.forEach(function (job) {
      var n = byId[job[0]]; n.status = job[1]; n.start = new Date(job[2]); n.end = job[3] === null ? null : new Date(job[3]);
      n.error = n.status === "error" ? (typeof job[4] === "string" ? job[4] : n.id === "logs-out" ? errorText : "Ошибка выполнения задания.") : "";
    });
    // A previous snapshot can predate the larger worker pool. Match saved jobs by ID.
    tasks.forEach(function (n) {
      if (seen[n.id]) { return; }
      var parent = n.parent;
      n.start = parent.start;
      n.status = state.enabled && !state.blocked && parent.status === "running" ? "running" : "stopped";
      n.end = n.status === "running" ? null : (parent.end || snapshot);
    });
  }
  restoreRun();
  function descendants(n) { var list = []; n.children.forEach(function (c) { list.push(c); list = list.concat(descendants(c)); }); return list; }
  function chain(n) { var out = [n]; while (n.parent) { n = n.parent; out.unshift(n); } return out; }
  tasks.forEach(function (n) {
    var path = chain(n);
    path.forEach(function (ancestor) { ancestor.totalJobs = (ancestor.totalJobs || 0)+1; });
    var names = path.map(function (x) { return x.label; }).join(" ");
    var titles = path.map(function (x) { return x.shortName || x.label; }).join(" ");
    n.searchPath = (names+" "+titles+" "+n.id).toLowerCase();
  });
  function jobsWithin(n) { return [n].concat(descendants(n)).filter(function (child) { return Boolean(child.status); }); }
  function statusOf(n) {
    if (n.status) { return n.status; }
    var members = jobsWithin(n);
    var priority = ["error","running","stopped","done"];
    for (var i = 0; i < priority.length; i++) {
      if (members.some(function (c) { return c.status === priority[i]; })) { return priority[i]; }
    }
    return "done";
  }
  function groupTimes(n) {
    var started = [], finished = [], members = jobsWithin(n);
    members.forEach(function (item) {
      if (item.start) { started.push(item.start.getTime()); }
      if (item.end) { finished.push(item.end.getTime()); }
    });
    return {
      start: started.length ? new Date(Math.min.apply(Math, started)) : null,
      end: finished.length && finished.length === members.length ? new Date(Math.max.apply(Math, finished)) : null
    };
  }
  function counts() {
    var c = { all: tasks.length, running: 0, error: 0, done: 0, stopped: 0 };
    tasks.forEach(function (n) { c[n.status]++; }); return c;
  }
  function matching() {
    var term = state.query.toLowerCase().replace(/^\s+|\s+$/g, "");
    return tasks.filter(function (n) {
      if (state.filter !== "all" && n.status !== state.filter) { return false; }
      if (!term) { return true; }
      return n.searchPath.indexOf(term) !== -1 || n.error.toLowerCase().indexOf(term) !== -1;
    });
  }
  function metric(label, key, glyph, cls, count) {
    return '<button type="button" class="metric ' + cls + '" data-action="metric" data-key="' + key + '" aria-pressed="' + (state.filter === key) + '" title="Показать: ' + escape(label.toLowerCase()) + '"><span class="metric-label"><span class="metric-icon">' + icon(glyph) + '</span>' + label + '</span><span class="metric-number">' + count + '</span></button>';
  }
  function selectOptions(items, current) {
    return Object.keys(items).map(function (key) { return '<option value="' + escape(key) + '"' + (key === current ? " selected" : "") + '>' + escape(items[key]) + '</option>'; }).join("");
  }
  function searchBox(id, placeholder, value) { return '<label class="search-box">' + icon("search") + '<input id="' + id + '" type="text" autocomplete="off" aria-label="' + escape(placeholder) + '" placeholder="' + escape(placeholder) + '" value="' + escape(value || "") + '"></label>'; }
  function treeHeader() {
    var branchTools = '<div class="tree-tools">' + btn("Свернуть","collapse-branches","fold","",'id="collapse-branches" title="Свернуть все ветви" aria-label="Свернуть все ветви"') + btn("Раскрыть все","expand-branches","expand","",'id="expand-branches" title="Раскрыть все ветви" aria-label="Раскрыть все ветви"') + '</div>';
    var statusSelect = '<label class="select-shell">' + icon("filter") + '<select id="job-filter" aria-label="Статус заданий">' + selectOptions(filters,state.filter) + '</select>' + icon("down","down") + '</label>';
    var zoom = '<div class="graph-zoom" role="group" aria-label="Масштаб дерева"><button type="button" id="zoom-out" data-action="zoom-out" aria-label="Уменьшить масштаб" title="Уменьшить">−</button><button type="button" id="zoom-value" data-action="zoom-reset" aria-label="Исходный масштаб" title="Масштаб 100%">100%</button><button type="button" id="zoom-in" data-action="zoom-in" aria-label="Увеличить масштаб" title="Увеличить">+</button><button type="button" data-action="zoom-fit" class="zoom-fit" aria-label="Вписать дерево по ширине" title="Вписать по ширине">' + icon("fit") + '</button></div>';
    return '<div class="toolbar">' + searchBox("job-search","Задание или ошибка",state.query) + statusSelect + '<div class="graph-actions">' + branchTools + zoom + '</div></div>';
  }
  function jobsPage() {
    var c = counts();
    var sub = 'Обновлено ' + date(snapshot) + ' в ' + time(snapshot);
    var result = titleBlock("Фоновые задания", sub, btn("Обновить", "refresh", "refresh") + '<button id="manage" class="btn primary" type="button" data-action="manage" aria-haspopup="true" aria-expanded="false">' + icon("sliders") + 'Управление' + icon("down", "trail") + '</button>');
    result += '<section class="metrics" aria-label="Сводка заданий">' + metric("Всего","all","layers","total",c.all) + metric("Активные","running","activity","active-jobs",c.running) + metric("С ошибкой","error","warning","error-jobs",c.error) + metric("Завершённые","done","check","complete-jobs",c.done) + '</section>';
    if (byId["logs-out"].status === "error") { result += '<div class="alert-line">' + icon("warning") + '<strong>Логи исходящих сообщений · HTTP 503</strong><button class="alert-link" type="button" data-action="reveal-error">К заданию' + icon("arrow") + '</button></div>'; }
    if (state.blocked) { result += '<p class="notice" style="margin-bottom:12px">Запуск фоновых заданий заблокирован.</p>'; }
    return result + '<section class="card graph-card" aria-label="Дерево фоновых заданий">' + treeHeader() + '<div class="flow-view" id="flow-view"></div><div class="graph-foot" id="job-foot" role="status" hidden></div></section>';
  }
  var closedFiltered = {}, graphFocus = outgoing.id, highlighted = null;
  var zoomSetting = "auto", drawnScale = 1;
  function quantity(count, one, few, many) {
    var last = count % 10, tens = count % 100;
    return count + " " + (tens >= 11 && tens <= 14 ? many : last === 1 ? one : last >= 2 && last <= 4 ? few : many);
  }
  function jobCount(n) { return quantity(n,"задание","задания","заданий"); }
  function activeFilter() { return state.filter !== "all" || Boolean(state.query.trim()); }
  function isOpen(n) { return activeFilter() ? !closedFiltered[n.id] : Boolean(state.open[n.id]); }
  function setOpen(n, open) {
    if (activeFilter()) { closedFiltered[n.id] = !open; } else { state.open[n.id] = open; }
  }
  function workerData(n) {
    return {
      id:n.id,label:n.id,kind:n.kind,tone:n.tone,status:n.status,statusText:statuses[n.status],error:n.error,
      clock:time(n.start),stamp:stamp(n.start),otherDate:date(n.start) === date(n.parent.start) ? "" : date(n.start),
      highlight:highlighted === n.id,children:[]
    };
  }
  function graphNode(n, totals, filtered) {
    if (n.kind === "worker") { return workerData(n); }
    var children = n.children.filter(function (c) { return !filtered || totals[c.id]; });
    var summary = totals[n.id];
    var status = n.status || (summary.error ? "error" : summary.running ? "running" : summary.stopped ? "stopped" : "done");
    var statusText = !n.status && summary.error ? quantity(summary.error,"ошибка","ошибки","ошибок") : statuses[status];
    var amount = "";
    if (!n.status) { amount = summary.size === n.totalJobs ? jobCount(n.totalJobs) : summary.size + " из " + n.totalJobs; }
    else if (n.kind === "dispatcher" && n.children.length) {
      amount = children.length === n.children.length ? quantity(n.children.length,"поток","потока","потоков") : children.length + " из " + n.children.length;
    }
    var childErrors = n.kind === "dispatcher" ? summary.error-(summary.self && n.status === "error" ? 1 : 0) : 0;
    return {
      id:n.id, label:n.label, title:n.shortName || n.label, kind:n.kind, tone:n.tone, glyph:n.glyph || n.kind,
      status:status, statusText:statusText, amount:amount, shortAmount:n.kind === "dispatcher" ? children.length : summary.size, stamp:n.start ? stamp(n.start) : "", error:n.error,
      childErrors:childErrors > 0 ? "Ошибок в потоках: " + childErrors : "",
      highlight:highlighted === n.id, canExpand:Boolean(children.length), expanded:isOpen(n),
      children:isOpen(n) ? children.map(function (c) { return graphNode(c,totals,filtered); }) : []
    };
  }
  function updateTree(anchor) {
    var view = get("flow-view"); if (!view) { return; }
    var matched = matching(), filtered = activeFilter(), totals = {};
    matched.forEach(function (n) {
      for (var a=n; a; a=a.parent) {
        var counts = totals[a.id] || (totals[a.id] = {size:0,running:0,stopped:0,done:0,error:0});
        counts.size++; counts[n.status]++;
        if (a === n) { counts.self = true; }
      }
    });
    var branches = Object.keys(byId).map(function (id) { return byId[id]; }).filter(function (n) {
      return n.children.some(function (c) { return totals[c.id]; });
    });
    var visibleRoots = roots.filter(function (n) { return totals[n.id]; });
    get("collapse-branches").disabled = !visibleRoots.some(isOpen);
    get("expand-branches").disabled = !matched.length || branches.every(isOpen);
    get("job-foot").hidden = !filtered || !matched.length;
    get("job-foot").textContent = filtered && matched.length ? "Найдено " + matched.length + " из " + tasks.length : "";
    if (matched.length) {
      var forest = visibleRoots.map(function (n) { return graphNode(n,totals,filtered); });
      drawnScale = FlowTree.draw(view,forest,zoomSetting,graphFocus,anchor,{icon:icon,esc:escape});
    } else {
      view.classList.remove("can-pan");
      view.innerHTML = '<div class="empty graph-empty">' + icon("search") + '<strong>Задания не найдены</strong><button class="text-button" data-action="clear-filter">Сбросить поиск и фильтр</button></div>';
    }
    updateZoomControls(matched.length > 0);
  }
  function updateZoomControls(available) {
    get("zoom-value").textContent = Math.round(drawnScale*100) + "%";
    get("zoom-in").disabled = !available || drawnScale >= 1.6;
    get("zoom-out").disabled = !available || drawnScale <= .4;
    get("zoom-value").disabled = !available;
    get("content").querySelector('[data-action="zoom-fit"]').disabled = !available;
  }
  function toggleNode(id) {
    var n = byId[id], open = !isOpen(n);
    setOpen(n,open);
    // Expand a solitary dispatcher together with its operation on first inspection.
    var child = n.children[0];
    if (open && !activeFilter() && n.kind === "group" && n.children.length === 1 && child.kind === "dispatcher" && state.open[child.id] === undefined) {
      state.open[child.id] = true;
    }
    graphFocus = id; updateTree(id); FlowTree.focus(id,false);
  }
  function taskDetails(n) {
    var grouping = !n.status, parents = chain(n).slice(0,-1), times = grouping ? groupTimes(n) : n;
    var pairs = [];
    if (grouping) { pairs.push(["Заданий",jobsWithin(n).length]); }
    pairs.push([grouping ? "Первый запуск" : "Начало",stamp(times.start)],["Завершение",stamp(times.end)]);
    var html = badge(statusOf(n)) + detailsList(pairs);
    if (n.error) { html += '<div class="error-detail"><strong>Текст ошибки</strong><p>' + escape(n.error) + '</p></div>'; }
    if (grouping) {
      jobsWithin(n).filter(function (j) { return Boolean(j.error); }).forEach(function (j) {
        html += '<div class="error-detail"><strong>Задание с ошибкой</strong><p><button class="text-button" type="button" data-action="locate-task" data-key="' + j.id + '">' + escape(j.kind === "worker" ? j.id : j.label) + '</button></p></div>';
      });
    }
    if (parents.length) { html += '<h3 style="margin-top:19px">Ветвь</h3><ol class="path-chain">' + parents.map(function (x, i) { return '<li style="padding-left:' + (i*12) + 'px">' + icon(i ? "right" : "tree") + '<button type="button" class="text-button" data-action="task" data-key="' + x.id + '">' + escape(x.shortName || x.label) + '</button></li>'; }).join("") + '</ol>'; }
    if (n.kind === "dispatcher" && n.children.length) {
      html += '<h3 class="child-heading">Подчинённые потоки</h3><div class="detail-workers">' + n.children.map(function (x) {
        return '<button type="button" data-action="task" data-key="' + x.id + '" aria-label="' + escape(x.id + ", " + statuses[x.status] + ", " + stamp(x.start)) + '">' + FlowTree.workerFace(workerData(x),{icon:icon,esc:escape}) + '</button>';
      }).join("") + '</div>';
    } else if (n.children.length) {
      html += '<h3 class="child-heading">' + (n.kind === "direction" ? "Операции" : "Задания") + '</h3><ul class="path-chain">' + n.children.map(function (x) { return '<li>' + icon("right") + '<button class="text-button" type="button" data-action="task" data-key="' + x.id + '">' + escape(x.shortName || x.label) + '</button></li>'; }).join("") + '</ul>';
    }
    showDialog(n.kind === "worker" ? n.id : n.label,html,btn("Показать в дереве","show-in-tree","tree","primary"),{drawer:true});
    activeDetail = n.id;
  }
  function reveal(id, details) {
    var n = byId[id];
    if (!get("overlay").hidden) { closeDialog(); }
    state.filter = "all"; state.query = ""; closedFiltered = {};
    chain(n).forEach(function (x) { if (x !== n) { state.open[x.id] = true; } });
    highlighted = id; graphFocus = id;
    render(); FlowTree.focus(id,true);
    if (details) { taskDetails(n); }
  }
  function simulateRun() {
    var now = new Date(); snapshot = now;
    tasks.forEach(function (n) {
      var short = n.kind === "operation" && n.id !== "dedupe";
      n.start = new Date(now.getTime() - (short ? 1000 : 0));
      n.end = short ? now : null; n.error = ""; n.status = short ? "done" : "running";
    });
    rememberRun(); render(); notice("Фоновые задания запущены");
  }
  function stopRunning(now) {
    tasks.forEach(function (n) { if (n.status === "running") { n.status = "stopped"; n.end = now; } });
  }
  api.views.jobs = jobsPage;
  api.views.about = function () {
    return titleBlock("О подсистеме","Адаптер Kafka для 1С:Предприятия") + card("Версии компонентов","info",detailsList([["Версия подсистемы","9.9.9.9"],["Версия компоненты","1.9.4"]]));
  };
  api.actions.close = closeDialog;
  api.actions.confirm = function () { var fn = dialogAction; closeDialog(); if (fn) { fn(); } };
  api.changes["section-picker"] = function (el) { visit(el.value); };
  api.actions.subsystem = function () {
    var was = state.enabled;
    confirmAction(was ? "Выключить подсистему?" : "Включить подсистему?", was ? "Активные фоновые задания остановятся. Настройки расписания, очередей и логирования сохранятся." : "Станут доступны запуск и перезапуск фоновых заданий.", was ? "Выключить" : "Включить", function () {
      state.enabled = !was; snapshot = new Date(); if (was) { stopRunning(snapshot); } rememberRun(); render(); notice(state.enabled ? "Подсистема включена" : "Подсистема выключена");
    }, was);
  };
  api.actions.refresh = function () { snapshot = new Date(); rememberRun(); render(); notice("Состояние заданий обновлено"); };
  api.actions.manage = function (el) {
    var active = counts().running > 0;
    openMenu(el, menuItem("Запустить","start","play",!state.enabled || state.blocked || active) + menuItem("Перезапустить","restart","refresh",!state.enabled || state.blocked) + menuItem(state.blocked ? "Разблокировать" : "Заблокировать","block",state.blocked ? "unlock" : "lock",!state.enabled) + '<div class="menu-sep"></div>' + menuItem("Потоковый режим","stream","activity",!state.enabled,'<span aria-label="' + (state.streaming ? "Включён" : "Выключен") + '" class="switch-track ' + (state.streaming ? "on" : "") + '"></span>'));
  };
  api.actions.start = function () { if (state.enabled && !state.blocked && !counts().running) { simulateRun(); } };
  api.actions.restart = function () { if (state.enabled && !state.blocked) { confirmAction("Перезапустить задания?", "Диспетчеры и подчинённые потоки завершат текущий цикл и запустятся с сохранёнными настройками.", "Перезапустить", simulateRun); } };
  api.actions.block = function () {
    if (!state.enabled) { return; }
    var was = state.blocked;
    confirmAction(was ? "Разблокировать обмен?" : "Заблокировать обмен?", was ? "Следующий запуск фоновых заданий будет разрешён." : "Потоки остановятся после текущей порции сообщений. Подсистема останется включённой.", was ? "Разблокировать" : "Заблокировать", function () {
      state.blocked = !was; snapshot = new Date(); if (state.blocked) { stopRunning(snapshot); } rememberRun(); render(); notice(was ? "Запуск фоновых заданий разрешён" : "Обмен заблокирован");
    }, !was);
  };
  api.actions.stream = function () { if (state.enabled) { state.streaming = !state.streaming; rememberRun(); render(); notice(state.streaming ? "Потоки будут ожидать новые сообщения между порциями" : "Потоковый режим выключен"); } };
  function setFilter(key) { state.filter = key; closedFiltered = {}; render(); }
  api.actions.metric = function (el, key) { setFilter(state.filter === key ? "all" : key); };
  api.actions["clear-filter"] = function () { state.query = ""; setFilter("all"); get("job-search").focus(); };
  api.actions["graph-node"] = function (el, key) {
    graphFocus = key; FlowTree.focus(key,false);
    if (el.hasAttribute("aria-expanded")) { toggleNode(key); } else { taskDetails(byId[key]); }
  };
  api.actions["expand-branches"] = function () {
    Object.keys(byId).forEach(function (id) { if (byId[id].children.length) { setOpen(byId[id],true); } });
    updateTree(graphFocus);
  };
  api.actions["collapse-branches"] = function () {
    Object.keys(byId).forEach(function (id) { if (byId[id].children.length) { setOpen(byId[id],false); } });
    graphFocus = outgoing.id; updateTree(); get("flow-view").scrollTop = 0;
  };
  function zoomTo(scale) { zoomSetting = scale; drawnScale = FlowTree.zoom(get("flow-view"),scale,graphFocus); updateZoomControls(true); }
  api.actions["zoom-in"] = function () { zoomTo(Math.min(1.6,Math.round((drawnScale+.15)*100)/100)); };
  api.actions["zoom-out"] = function () { zoomTo(Math.max(.4,Math.round((drawnScale-.15)*100)/100)); };
  api.actions["zoom-reset"] = function () { zoomTo(1); };
  api.actions["zoom-fit"] = function () { zoomTo("fit"); };
  api.actions.task = function (el,key) { taskDetails(byId[key]); };
  api.actions["locate-task"] = function (el,key) { reveal(key,true); };
  api.actions["reveal-error"] = function () { reveal("logs-out",true); };
  api.actions["show-in-tree"] = function () { if (activeDetail) { reveal(activeDetail,false); } };
  api.inputs["job-search"] = function (el) { state.query = el.value; closedFiltered = {}; highlighted = null; updateTree(); };
  api.changes["job-filter"] = function (el) { setFilter(el.value); get("job-filter").focus(); };

  function attrTarget(node, attr) { while (node && node !== document) { if (node.getAttribute && node.hasAttribute(attr)) { return node; } node = node.parentNode; } return null; }
  function keyHandler(ev) {
    var code = ev.key || ({ 27:"Escape",9:"Tab",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",36:"Home",35:"End" }[ev.keyCode]);
    var overlay = get("overlay"), menu = get("menu");
    if (code === "Escape") {
      if (!overlay.hidden) { closeDialog(); } else if (!menu.hidden) { closeMenu(); if (menuOwner) { menuOwner.focus(); } }
      return;
    }
    if (!overlay.hidden && code === "Tab") {
      var items = get("dialog").querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]');
      if (items.length && ((ev.shiftKey && (document.activeElement === items[0] || document.activeElement === get("dialog"))) || (!ev.shiftKey && document.activeElement === items[items.length-1]))) {
        ev.preventDefault(); items[ev.shiftKey ? items.length-1 : 0].focus();
      } return;
    }
    var el = ev.target;
    if (!el.classList || !el.classList.contains("flow-item")) { return; }
    var nodes = Array.prototype.slice.call(get("flow-view").querySelectorAll(".flow-item"));
    var index = nodes.indexOf(el), n = byId[el.getAttribute("data-key")], target, expanded = el.getAttribute("aria-expanded");
    if (code === "Enter" || code === " " || code === "Spacebar") {
      ev.preventDefault(); api.actions["graph-node"](el,n.id); return;
    }
    if (code === "ArrowDown" || code === "ArrowUp") { target = nodes[index + (code === "ArrowDown" ? 1 : -1)]; }
    else if (code === "Home" || code === "End") { target = nodes[code === "Home" ? 0 : nodes.length-1]; }
    else if (code === "ArrowRight") {
      if (expanded === "false") { toggleNode(n.id); } else if (expanded === "true") { target = nodes[index+1]; }
    } else if (code === "ArrowLeft") {
      if (expanded === "true") { toggleNode(n.id); } else if (n.parent) { target = get("flow-"+n.parent.id); }
    } else { return; }
    ev.preventDefault();
    if (target) { graphFocus = target.getAttribute("data-key"); FlowTree.focus(graphFocus,true); }
  }
  function init() {
    var width = document.documentElement.clientWidth;
    if (width < 734) { state.open = width < 470 ? {incoming:true} : {outgoing:true,send:true,"send-d":true}; }
    get("icons").innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden"><defs>' + Object.keys(glyphs).map(function (name) { return '<symbol id="i-' + name + '" viewBox="0 0 24 24">' + glyphs[name] + '</symbol>'; }).join("") + '</defs></svg>';
    var keys = Object.keys(pages);
    get("primary-pages").innerHTML = keys.filter(function (key) { return key !== "about"; }).map(function (key) {
      return '<button type="button" class="nav-item" data-page="' + key + '">' + icon(pages[key][1]) + escape(pages[key][0]) + '</button>';
    }).join("");
    get("section-picker").innerHTML = keys.map(function (key) { return '<option value="' + key + '">' + escape(pages[key][0]) + '</option>'; }).join("");
    get("compact-sections").insertAdjacentHTML("afterbegin", icon("menu"));
    get("compact-sections").insertAdjacentHTML("beforeend", icon("down", "picker-arrow"));
    get("about-link").innerHTML = icon("info") + '<span>О подсистеме</span>';
    document.querySelector(".skip").addEventListener("click", function (ev) { ev.preventDefault(); get("content").focus(); });
    document.addEventListener("click", function (ev) {
      var el = attrTarget(ev.target, "data-action"), link = attrTarget(ev.target,"data-page");
      if (ev.target === get("overlay")) { closeDialog(); return; }
      if (!get("menu").hidden && (!el || el.getAttribute("data-action") !== "manage")) { closeMenu(); }
      if (link) { visit(link.getAttribute("data-page")); return; }
      if (el && !el.disabled) { var action = api.actions[el.getAttribute("data-action")]; if (action) { action(el, el.getAttribute("data-key")); } }
    });
    document.addEventListener("input", function (ev) { if (api.inputs[ev.target.id]) { api.inputs[ev.target.id](ev.target); } });
    document.addEventListener("change", function (ev) { if (api.changes[ev.target.id]) { api.changes[ev.target.id](ev.target); } });
    document.addEventListener("submit", function (ev) { var fn = api.submits[ev.target.id]; if (fn) { ev.preventDefault(); fn(ev.target); } });
    document.addEventListener("keydown", keyHandler);
    window.addEventListener("hashchange", function () { visit(window.location.hash.slice(1), true); });
    var resizePending;
    window.addEventListener("resize", function () {
      closeMenu(); window.clearTimeout(resizePending);
      resizePending = window.setTimeout(function () { if (state.page === "jobs") { updateTree(graphFocus); } },45);
    });
    visit(window.location.hash.slice(1), true);
  }
  api.state = state; api.store = userStore; api.persist = persist;
  api.get = get; api.esc = escape; api.icon = icon; api.btn = btn; api.badge = badge;
  api.title = titleBlock; api.card = card;
  api.notice = notice; api.dialog = showDialog; api.close = closeDialog;
  api.render = render; api.options = selectOptions;
  document.addEventListener("DOMContentLoaded", init);
  return api;
}());
