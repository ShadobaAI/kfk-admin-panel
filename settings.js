(function (p) {
  "use strict";
  var e = p.esc, get = p.get;
  var defaults = {
    schedule: { used: true, name: "Запуск интеграции с Kafka", user: "Администратор", frequency: "daily", days: [1,2,3,4,5], interval: 30, from: "00:00", until: "23:59", repeats: 3, retry: 10 },
    queues: { outCanceled: -2, sent: -2, outProcessError: -1, sendError: -1, inCanceled: -2, processed: -2, inProcessError: -1, unfinished: -1, idempotency: -1, monitor: false, slaOut: 10, slaIn: 10, window: 60, chat: "", token: "" },
    logging: { path: "", pattern: "%Y%m%d", external: true, url: "http://localhost:8082", prefix: "", outHeaders: false, outBody: false, outSource: false, inHeaders: false, inBody: false }
  };
  var saved = {}, drafts = {}, daysShort = ["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];
  var retention = [
    ["Исходящие", [["outCanceled","Отменённые"],["sent","Отправленные"],["outProcessError","Ошибки обработки"],["sendError","Ошибки отправки"]]],
    ["Входящие", [["inCanceled","Отменённые"],["processed","Обработанные"],["inProcessError","Ошибки обработки"]]],
    ["Общие", [["unfinished","Незавершённые"],["idempotency","Идемпотентность"]]]
  ];
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  Object.keys(defaults).forEach(function (name) {
    saved[name] = clone(defaults[name]);
    var earlier = (p.store.settings || {})[name] || {};
    Object.keys(saved[name]).forEach(function (field) { if (field !== "token" && Object.prototype.hasOwnProperty.call(earlier, field)) { saved[name][field] = earlier[field]; } });
    drafts[name] = clone(saved[name]);
  });
  function dirty(section) { return JSON.stringify(drafts[section]) !== JSON.stringify(saved[section]); }
  function field(key, label, value, options) {
    var o = options || {}, id = 'cfg-' + key;
    var attrs = ' id="' + id + '" name="' + e(key) + '" data-cfg="' + e(key) + '"' + (o.disabled ? " disabled" : "") + (o.required ? " required" : "") + (o.min != null ? ' min="' + o.min + '" step="1"' : "") + (o.max != null ? ' max="' + o.max + '"' : "") + (o.placeholder ? ' placeholder="' + e(o.placeholder) + '"' : "");
    var input = o.options ? '<select' + attrs + '>' + p.options(o.options,String(value)) + '</select>' : '<input type="' + (o.type || "text") + '" value="' + e(value) + '"' + attrs + (o.type === "password" ? ' autocomplete="off"' : "") + '>';
    return '<label class="field' + (o.wide ? " wide" : "") + '"><span>' + e(label) + '</span>' + input + (o.hint ? '<small>' + e(o.hint) + '</small>' : "") + '</label>';
  }
  function toggle(key, value, label, disabled, accessibleName) {
    return '<label class="toggle-field"><input type="checkbox" id="cfg-' + key + '" name="' + key + '" data-cfg="' + key + '" aria-label="' + e(accessibleName || label) + '"' + (value ? " checked" : "") + (disabled ? " disabled" : "") + '><span class="switch-track" aria-hidden="true"></span>' + e(label) + '</label>';
  }
  function switchRow(key, value, label, disabled, direction) { return '<div class="switch-row"><span>' + label + '</span>' + toggle(key,value,"",disabled,direction + " · " + label) + '</div>'; }
  function grid(fields) { return '<div class="form-grid">' + fields.join("") + '</div>'; }
  function footer(section) {
    var flag = dirty(section), disable = flag ? "" : " disabled";
    return '<p id="cfg-error" class="form-error" role="alert" hidden></p><div class="end-actions"><span class="group-caption" id="dirty-note" style="margin-right:auto"' + (flag ? "" : " hidden") + '>Есть несохранённые изменения</span>' + p.btn("Отменить","revert",null,"",'id="revert"' + disable) + '<button class="btn primary" type="submit" id="save-cfg"' + disable + '>' + p.icon("save") + 'Сохранить</button></div>';
  }
  function wrap(section, cards) {
    return p.title(p.pages[section][0]) + '<form id="settings-form"><div class="stack">' + cards + '</div>' + footer(section) + '</form>';
  }
  function frequencyText(d) { return (d.frequency === "daily" ? "Каждый день" : d.days.map(function (n) { return daysShort[n-1]; }).join(", ")) + " · " + (Number(d.interval) === 0 ? "один запуск в " + d.from : "интервал " + d.interval + " с") + (Number(d.interval) && (d.from !== "00:00" || d.until !== "23:59") ? " · " + d.from + "–" + d.until : ""); }
  var lastRun = {status:"done",start:"02.12.2026 15:14:20",end:"02.12.2026 15:14:23",error:""};
  p.views.schedule = function () {
    var d = drafts.schedule;
    var body = grid([field("name","Наименование",d.name,{required:true}),field("user","Пользователь",d.user,{required:true, options:{ "Администратор":"Администратор","Обмен Kafka":"Обмен Kafka" }})]);
    body += '<div class="schedule-line"><div><h3>Расписание</h3><span class="group-caption" id="schedule-summary">' + e(frequencyText(d)) + '</span></div>' + p.btn("Изменить","edit-schedule","edit") + '</div>';
    var job = p.card("Параметры запуска","calendar",body,toggle("used",d.used,"Использовать",false,"Использовать регламентное задание"));
    var restart = p.card("Перезапуск при аварии","refresh",grid([field("repeats","Количество повторов",d.repeats,{type:"number",min:0,required:true}),field("retry","Интервал повторов, с",d.retry,{type:"number",min:0,required:true})]));
    var error = lastRun.error ? '<div class="last-error"><span class="group-caption">Текст ошибки</span><p>' + e(lastRun.error) + '</p></div>' : "";
    var last = p.card("Последнее задание","time",'<div class="last-run"><div><span>Состояние</span>' + p.badge(lastRun.status) + '</div><div><span>Начало</span><strong>' + e(lastRun.start) + '</strong></div><div><span>Завершение</span><strong>' + e(lastRun.end) + '</strong></div></div>' + error);
    return wrap("schedule",job + restart + last);
  };
  p.actions["edit-schedule"] = function () {
    var d = drafts.schedule, week = daysShort.map(function (day,i) { return '<label><input type="checkbox" name="weekday" value="' + (i+1) + '"' + (d.days.indexOf(i+1) !== -1 ? " checked" : "") + '><span>' + day + '</span></label>'; }).join("");
    var html = '<form id="schedule-editor"><div class="form-grid"><label class="field wide"><span>Периодичность</span><select id="cycle" name="cycle">' + p.options({daily:"Ежедневно",weekly:"По дням недели"},d.frequency) + '</select></label></div><fieldset id="week-select" class="week-select"' + (d.frequency === "weekly" ? "" : " hidden") + '><legend>Дни запуска</legend>' + week + '</fieldset><div class="form-grid"><label class="field"><span>Начало</span><input type="time" name="from" required value="' + e(d.from) + '"></label><label class="field"><span>Окончание</span><input type="time" name="until" required value="' + e(d.until) + '"></label><label class="field wide"><span>Интервал запуска, с</span><input type="number" min="0" step="1" name="interval" required value="' + e(d.interval) + '"><small>0 — один запуск в указанное время начала.</small></label></div><p class="form-error" id="schedule-error" role="alert" hidden></p></form>';
    p.dialog("Расписание запуска", html, p.btn("Отмена","close") + '<button type="submit" form="schedule-editor" class="btn primary">Применить</button>');
  };
  p.changes.cycle = function (el) { get("week-select").hidden = el.value !== "weekly"; };
  p.submits["schedule-editor"] = function (form) {
    var d = drafts.schedule, inputs = form.elements, days = Array.prototype.map.call(form.querySelectorAll('input[name="weekday"]:checked'),function (el) { return Number(el.value); });
    var msg = inputs.cycle.value === "weekly" && !days.length ? "Выберите хотя бы один день недели." : inputs.until.value < inputs.from.value ? "Окончание должно быть позже начала или совпадать с ним." : "";
    if (msg) { get("schedule-error").textContent = msg; get("schedule-error").hidden = false; return; }
    d.frequency = inputs.cycle.value; d.days = days; d.interval = Number(inputs.interval.value); d.from = inputs.from.value; d.until = inputs.until.value;
    p.close(); p.render(); get("save-cfg").focus();
  };
  function retentionGroup(group, d) {
    return '<section class="setting-col"><h3>' + group[0] + '</h3><table class="retention"><tbody>' + group[1].map(function (row) {
      return '<tr><th scope="row"><label for="cfg-' + row[0] + '">' + row[1] + '</label></th><td><input id="cfg-' + row[0] + '" data-cfg="' + row[0] + '" type="number" min="-2" step="1" required aria-label="' + group[0] + ' · ' + row[1] + '" value="' + e(d[row[0]]) + '"></td></tr>';
    }).join("") + '</tbody></table></section>';
  }
  p.views.queues = function () {
    var d = drafts.queues;
    var legend = '<div class="policy-legend"><div><b>−2</b> — после выгрузки логов &nbsp;·&nbsp; <b>−1</b> — хранить бессрочно &nbsp;·&nbsp; <b>0</b> — сразу &nbsp;·&nbsp; <b>1 и больше</b> — через указанное число дней</div><div>При внешнем логировании значение 0 предполагает удаление после успешной выгрузки.</div></div>';
    var ttl = p.card("Сроки хранения, дни","layers",legend + '<div class="settings-columns">' + retention.map(function (g) { return retentionGroup(g,d); }).join("") + '</div>');
    var opts = {type:"number",min:1,required:true,disabled:!d.monitor};
    var monitor = p.card("Контроль интеграции","bell",grid([field("slaOut","SLA исходящих, мин",d.slaOut,opts),field("slaIn","SLA входящих, мин",d.slaIn,opts),field("window","Окно анализа, мин",d.window,opts)]) + '<div class="sub-divider"><h3>Уведомления в Telegram</h3></div>' + grid([field("chat","ИД чата",d.chat,{disabled:!d.monitor}),field("token","Токен бота",d.token,{disabled:!d.monitor,type:"password",hint:"Токен хранится до закрытия страницы."})]),toggle("monitor",d.monitor,"Использовать",false,"Использовать контроль интеграции"));
    return wrap("queues",ttl + monitor);
  };
  p.views.logging = function () {
    var d = drafts.logging, off = !d.external;
    var path = '<div class="field"><label for="cfg-path">Каталог на сервере 1С</label><div class="path-input"><input type="text" id="cfg-path" name="path" data-cfg="path" value="' + e(d.path) + '" placeholder="Например, C:\\Logs\\Kafka"><button type="button" class="icon-btn" data-action="pick-path" title="Выбрать каталог" aria-label="Выбрать каталог">' + p.icon("folder") + '</button><button type="button" class="icon-btn" data-action="clear-path" title="Очистить путь" aria-label="Очистить путь">' + p.icon("close") + '</button></div><small>Серверным процессам 1С нужен доступ на запись.</small></div>';
    var component = p.card("Логирование компоненты Kafka","terminal",grid([path,field("pattern","Шаблон имени файла",d.pattern,{placeholder:"%Y%m%d",hint:"%Y — год, %m — месяц, %d — день."})]));
    var receiver = grid([field("url","URL сервиса",d.url,{type:"url",required:!off,disabled:off,placeholder:"http://localhost:8082"}),field("prefix","Префикс логгера",d.prefix,{disabled:off,placeholder:"Без префикса"})]);
    var options = '<div class="sub-divider"><h3>Состав выгружаемых сообщений</h3></div><div class="settings-columns"><section class="setting-col"><h3>Исходящие</h3>' + switchRow("outHeaders",d.outHeaders,"Заголовки",off,"Исходящие") + switchRow("outBody",d.outBody,"Тело сообщения",off,"Исходящие") + switchRow("outSource",d.outSource,"Исходные данные",off,"Исходящие") + '</section><section class="setting-col"><h3>Входящие</h3>' + switchRow("inHeaders",d.inHeaders,"Заголовки",off,"Входящие") + switchRow("inBody",d.inBody,"Тело сообщения",off,"Входящие") + '</section></div>';
    return wrap("logging",component + p.card("Внешнее логирование","link",receiver + options,toggle("external",d.external,"Использовать",false,"Использовать внешнее логирование")));
  };
  var samplePaths = ["C:\\Logs\\Kafka","/var/log/kafka"];
  p.actions["pick-path"] = function () {
    var list = samplePaths.map(function (path,index) { return '<button class="menu-item" type="button" data-action="choose-path" data-key="' + index + '">' + p.icon("folder") + e(path) + '</button>'; }).join("");
    p.dialog("Выбор каталога", '<p class="group-caption">Примеры путей на сервере 1С</p>' + list,p.btn("Отмена","close"));
  };
  function setPath(value) { drafts.logging.path = value; p.render(); get("cfg-path").focus(); }
  p.actions["choose-path"] = function (el,key) { p.close(); setPath(samplePaths[Number(key)]); };
  p.actions["clear-path"] = function () { setPath(""); };
  function onField(el) {
    var section = p.state.page, key = el.getAttribute("data-cfg");
    if (!drafts[section] || !key || el.disabled) { return; }
    drafts[section][key] = el.type === "checkbox" ? el.checked : el.type === "number" && el.value !== "" ? Number(el.value) : el.value;
    var changed = dirty(section); get("save-cfg").disabled = !changed; get("revert").disabled = !changed; get("dirty-note").hidden = !changed; get("cfg-error").hidden = true;
  }
  document.addEventListener("input", function (ev) { if (ev.target.hasAttribute("data-cfg")) { onField(ev.target); } });
  document.addEventListener("change", function (ev) {
    var el = ev.target, key = el.getAttribute("data-cfg");
    if (!key) { return; } onField(el);
    if (key === "monitor" || key === "external") { p.render(); get("cfg-" + key).focus(); }
  });
  function invalid(key, text) { var err = get("cfg-error"); err.textContent = text; err.hidden = false; get("cfg-" + key).focus(); }
  p.submits["settings-form"] = function () {
    var section = p.state.page, d = drafts[section];
    if (section === "queues" && d.monitor) {
      var first = ["sent","processed","outProcessError","sendError","inProcessError"].filter(function (key) { return Number(d[key]) <= 0; })[0];
      if (first) { invalid(first,"Для контроля интеграции задайте срок от 1 дня для отправленных, обработанных сообщений и всех трёх видов ошибок."); return; }
    }
    if (section === "logging" && d.external && !/^https?:\/\/.+/i.test(d.url)) { invalid("url","Укажите адрес сервиса с протоколом HTTP или HTTPS."); return; }
    if (section === "schedule" && !d.name.trim()) { invalid("name","Введите наименование регламентного задания."); return; }
    saved[section] = clone(d); var stored = clone(d); if (section === "queues") { delete stored.token; }
    if (!p.store.settings) { p.store.settings = {}; } p.store.settings[section] = stored; p.persist();
    p.render(); p.notice("Настройки сохранены");
  };
  p.actions.revert = function () { drafts[p.state.page] = clone(saved[p.state.page]); p.render(); p.notice("Восстановлены сохранённые значения"); };
}(Panel));
