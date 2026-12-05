/* OVK Group 48 — демо-сайт. Вся логика здесь, все данные в config.js. Без внешних запросов. */
(function () {
  "use strict";
  var C = window.OVK_CONFIG;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Фото: srcset без увеличения сверх оригинала ---------- */
  function widths(w) {
    var out = [];
    [480, 960, 1440].some(function (s) { var x = Math.min(s, w); out.push(x); return x === w; });
    return out;
  }
  function img(p, sizes, alt, opts) {
    opts = opts || {};
    var id = p[0], w = p[1], h = p[2], ws = widths(w);
    var srcset = ws.map(function (x) { return "" + id + "-" + x + ".webp " + x + "w"; }).join(", ");
    var mid = ws[Math.min(1, ws.length - 1)];
    return '<img src="' + id + "-" + mid + '.webp" srcset="' + srcset + '" sizes="' + sizes + '" width="' + w + '" height="' + h +
      '" alt="' + esc(alt || "") + '"' + (opts.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function photoById(id) {
    for (var i = 0; i < C.works.length; i++) for (var j = 0; j < C.works[i].photos.length; j++)
      if (C.works[i].photos[j][0] === id) return C.works[i].photos[j];
    return null;
  }
  function work(no) { return C.works.filter(function (w) { return w.no === no; })[0]; }
  function type(id) { return C.types.filter(function (t) { return t.id === id; })[0]; }

  /* ---------- Линейные чертежи (план и фасад), один штрих ---------- */
  var S = function (body) { return '<svg viewBox="0 0 64 48" aria-hidden="true" class="draw">' + body + "</svg>"; };
  var ROOM = '<rect class="room" x="3" y="3" width="58" height="42"/>';
  var ICON = {
    kitchen: S('<path d="M3 26h58"/><rect class="f" x="5" y="27" width="54" height="15"/><path d="M18.5 27v15M32 27v15M45.5 27v15"/><rect class="f" x="5" y="5" width="30" height="11"/><path d="M20 5v11"/><path d="M41 5h14l3 11H38z"/>'),
    wardrobe: S('<rect x="12" y="4" width="40" height="40"/><path d="M25 4v40M38 4v40"/><rect class="f" x="26.5" y="6" width="10" height="36"/><path d="M12 41h40"/>'),
    hallway: S('<rect x="5" y="4" width="22" height="40"/><path d="M16 4v40M13.5 20v6M18.5 20v6"/><path d="M33 13h26M38 13v4M46 13v4M54 13v4"/><rect class="f" x="33" y="31" width="26" height="6"/><path d="M35 37v7M57 37v7"/>'),
    bedroom: S('<rect class="f" x="4" y="18" width="5" height="24"/><rect x="9" y="29" width="34" height="7"/><path d="M9 36v6M43 36v6"/><rect class="f" x="12" y="24" width="10" height="5"/><rect x="48" y="28" width="12" height="14"/><path d="M48 35h12"/>'),
    kids: S('<rect x="36" y="4" width="24" height="40"/><path d="M36 14h24M36 24h24M48 4v20"/><rect class="f" x="36" y="34" width="24" height="10"/><rect class="f" x="4" y="24" width="4" height="18"/><rect x="8" y="32" width="24" height="7"/><path d="M8 39v3M32 39v3"/>'),
    living: S('<path d="M5 4v40M9 4v40M55 4v40M59 4v40"/><rect class="f" x="17" y="7" width="30" height="17"/><rect x="13" y="31" width="38" height="8"/><path d="M32 31v8"/>'),
    straight: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="11"/>'),
    corner: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="11"/><rect class="f" x="3" y="14" width="11" height="31"/>'),
    u: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="11"/><rect class="f" x="3" y="14" width="11" height="31"/><rect class="f" x="50" y="14" width="11" height="31"/>'),
    island: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="11"/><rect class="f" x="19" y="26" width="26" height="10"/>'),
    niche: S('<path class="wall" d="M4 4v40M60 4v40M4 4h56"/><rect x="9" y="6" width="46" height="38"/><path d="M24 6v38M40 6v38"/>'),
    free: S('<rect x="12" y="6" width="40" height="34"/><path d="M32 6v34M14 40v4M50 40v4M8 44h48"/>'),
    room: S(ROOM + '<rect class="f" x="3" y="3" width="58" height="9"/><rect class="f" x="3" y="12" width="9" height="33"/><rect class="f" x="52" y="12" width="9" height="33"/>')
  };
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" class="star"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.2 6-5.5-3-5.5 3 1.2-6-4.5-4.2 6.1-.8z"/></svg>';

  /* ---------- Состояние расчёта (сохраняется в браузере) ---------- */
  var KEY = "ovk-calc-v1";
  var blank = function () { return { step: 1, type: null, shape: null, walls: {}, height: "", kind: null, dims: {}, items: [], kids: null, style: null, place: null, placeOther: "", comment: "", measure: false, ref: null }; };
  var st = blank();
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && typeof saved === "object") st = Object.assign(blank(), saved); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  /* ---------- Сообщение ---------- */
  function num(v) { v = String(v || "").replace(/[^\d]/g, ""); return v ? v : ""; }
  function lines() {
    var L = [], t = type(st.type);
    L.push({ k: "hi", v: "Здравствуйте! Подготовьте, пожалуйста, расчёт в трёх ценовых категориях." });
    if (!t) { L.push({ k: "type", v: "Что нужно: выберу на сайте ↓", ph: true }); return L; }
    var what = "Что нужно: " + t.inMessage;
    if (t.id === "kitchen" && st.shape) what += ", " + t.shapes.filter(function (s) { return s.id === st.shape; })[0].label.toLowerCase();
    if (t.id === "wardrobe" && st.kind) what += ", " + t.kinds.filter(function (s) { return s.id === st.kind; })[0].label.toLowerCase();
    L.push({ k: "type", v: what + "." });
    if (t.items && st.items.length) L.push({ k: "items", v: "Состав: " + st.items.join(", ").toLowerCase() + "." });
    if (t.kidsCount && st.kids) L.push({ k: "kids", v: "Детей: " + st.kids + "." });
    var dims = [];
    if (t.id === "kitchen" && st.shape) {
      var sh = t.shapes.filter(function (s) { return s.id === st.shape; })[0];
      sh.walls.forEach(function (lab, i) { var v = num(st.walls[i]); if (v) dims.push(lab.toLowerCase() + " — " + v + " см"); });
      if (num(st.height)) dims.push("высота до потолка — " + num(st.height) + " см");
    } else if (t.dims) {
      t.dims.forEach(function (lab, i) { var v = num(st.dims[i]); if (v) dims.push(lab.toLowerCase() + " — " + v + " см"); });
    }
    if (dims.length) L.push({ k: "dims", v: "Размеры примерно: " + dims.join(", ") + "." });
    if (st.measure) L.push({ k: "measure", v: "Нужен замер." });
    if (st.style) {
      var s = C.styles.filter(function (x) { return x.id === st.style; })[0];
      L.push({ k: "style", v: s.id === "ref" ? "Стиль: пришлю фото-пример в этот чат." : s.id === "unsure" ? "Стиль: пока не знаю, нужен совет." : "Стиль: " + s.label.toLowerCase() + "." });
    }
    if (st.ref) { var w = work(st.ref); if (w) L.push({ k: "ref", v: "Хочу похожую на работу №" + w.no + " «" + w.title + "» с вашего сайта." }); }
    var place = st.place === "Другой город" ? (st.placeOther.trim() || "") : st.place;
    if (place) L.push({ k: "place", v: "Где: " + place + "." });
    if (st.comment.trim()) L.push({ k: "comment", v: "Ещё важно: " + st.comment.trim() });
    return L;
  }
  function messageText() { return lines().filter(function (l) { return !l.ph; }).map(function (l) { return l.v; }).join("\n"); }

  var prevLines = {};
  function renderPreview() {
    var box = $("#preview-body"), L = lines();
    if (st.step === 4) {
      var ta = $("#msg");
      if (!ta) {
        box.innerHTML = '<label class="sr-only" for="msg">Текст сообщения, можно исправить</label><textarea id="msg" rows="9" spellcheck="true"></textarea><p class="msg-hint">Текст можно исправить перед отправкой.</p>';
        ta = $("#msg");
        ta.addEventListener("input", function () { ta.dataset.edited = "1"; });
      }
      if (!ta.dataset.edited) { ta.value = messageText(); autoSize(ta); }
      return;
    }
    box.innerHTML = L.map(function (l) {
      var changed = Object.keys(prevLines).length > 0 && prevLines[l.k] !== l.v;
      return '<p class="ml' + (l.ph ? " ph" : "") + (changed && !reduced ? " is-new" : "") + '">' + esc(l.v) + "</p>";
    }).join("");
    prevLines = {}; L.forEach(function (l) { prevLines[l.k] = l.v; });
    var mini = $("#mini-summary");
    if (mini) mini.textContent = L.slice(1).filter(function (l) { return !l.ph; }).map(function (l) { return l.v.replace(/^[^:]+:\s*/, "").replace(/\.$/, ""); }).join(" · ");
  }
  function autoSize(ta) { ta.style.height = "auto"; ta.style.height = Math.max(ta.scrollHeight + 2, 160) + "px"; }

  /* ---------- Шаги ---------- */
  var STEPS = ["Мебель", "Параметры", "Стиль и город", "Сообщение"];
  function renderSteps() {
    $("#steps").innerHTML = STEPS.map(function (s, i) {
      var n = i + 1, can = n === 1 || !!st.type;
      return '<li><button type="button" data-go="' + n + '"' + (n === st.step ? ' aria-current="step"' : "") + (can ? "" : " disabled") + '><span class="sn">' + n + "</span>" + s + "</button></li>";
    }).join("");
  }
  function chip(label, pressed, attrs, extraClass) {
    return '<button type="button" class="chip' + (extraClass ? " " + extraClass : "") + '" aria-pressed="' + (pressed ? "true" : "false") + '" ' + attrs + ">" + label + "</button>";
  }
  function field(id, label, val) {
    return '<label class="num"><span>' + esc(label) + '</span><span class="num-in"><input id="' + id + '" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" value="' + esc(val || "") + '"><span class="unit">см</span></span></label>';
  }

  function panel1() {
    return '<h3 class="ph3">Что нужно сделать?</h3><div class="type-grid">' + C.types.map(function (t) {
      return '<button type="button" class="type-btn" data-type="' + t.id + '" aria-pressed="' + (st.type === t.id) + '">' + ICON[t.icon] + "<span>" + esc(t.label) + "</span></button>";
    }).join("") + "</div>";
  }
  function panel2() {
    var t = type(st.type), h = "";
    if (!t) return panel1();
    if (t.id === "kitchen") {
      h += '<fieldset><legend>Форма кухни</legend><div class="shape-grid">' + t.shapes.map(function (s) {
        return '<button type="button" class="shape-btn" data-shape="' + s.id + '" aria-pressed="' + (st.shape === s.id) + '">' + ICON[s.id] + "<span>" + s.label + "</span></button>";
      }).join("") + "</div></fieldset>";
      var sh = t.shapes.filter(function (s) { return s.id === st.shape; })[0];
      if (sh) {
        h += '<fieldset><legend>Примерные размеры <span class="opt">необязательно</span></legend><div class="num-grid">' +
          sh.walls.map(function (lab, i) { return field("w" + i, lab, st.walls[i]); }).join("") + field("hgt", t.heightLabel, st.height) + "</div></fieldset>";
      }
    } else if (t.id === "wardrobe") {
      h += '<fieldset><legend>Как будет стоять</legend><div class="shape-grid three">' + t.kinds.map(function (s) {
        return '<button type="button" class="shape-btn" data-kind="' + s.id + '" aria-pressed="' + (st.kind === s.id) + '">' + ICON[s.id] + "<span>" + s.label + "</span></button>";
      }).join("") + "</div></fieldset>";
      h += '<fieldset><legend>Примерные размеры <span class="opt">необязательно</span></legend><div class="num-grid">' + t.dims.map(function (lab, i) { return field("d" + i, lab, st.dims[i]); }).join("") + "</div></fieldset>";
    } else {
      h += '<fieldset><legend>Что нужно <span class="opt">можно несколько</span></legend><div class="chip-wrap">' + t.items.map(function (it) {
        return chip(esc(it), st.items.indexOf(it) > -1, 'data-item="' + esc(it) + '"');
      }).join("") + "</div></fieldset>";
      if (t.kidsCount) h += '<fieldset><legend>Сколько детей</legend><div class="chip-wrap">' + ["1", "2", "3"].map(function (n) { return chip(n, st.kids === n, 'data-kids="' + n + '"', "chip-n"); }).join("") + "</div></fieldset>";
      h += '<fieldset><legend>Примерные размеры <span class="opt">необязательно</span></legend><div class="num-grid">' + t.dims.map(function (lab, i) { return field("d" + i, lab, st.dims[i]); }).join("") + "</div></fieldset>";
    }
    h += '<label class="check"><input type="checkbox" id="measure"' + (st.measure ? " checked" : "") + '><span>Нужен замер</span></label>';
    h += '<div class="panel-actions"><button type="button" class="btn btn-main" data-go="3">Дальше: стиль ' + ARROW + '</button><button type="button" class="btn btn-ghost" data-shortcut>Размеров нет — нужен замер, сразу к сообщению</button></div>';
    return h;
  }
  function panel3() {
    var h = '<fieldset><legend>Стиль <span class="opt">необязательно</span></legend><div class="style-grid">' + C.styles.map(function (s) {
      var p = s.photo && photoById(s.photo);
      return '<button type="button" class="style-btn' + (p ? "" : " no-photo") + '" data-style="' + s.id + '" aria-pressed="' + (st.style === s.id) + '">' + (p ? img(p, "160px", "") : "") + "<span>" + esc(s.label) + "</span></button>";
    }).join("") + "</div></fieldset>";
    h += '<fieldset><legend>Где объект</legend><div class="chip-wrap">' + C.places.map(function (p) { return chip(esc(p), st.place === p, 'data-place="' + esc(p) + '"'); }).join("") + "</div>" +
      (st.place === "Другой город" ? '<label class="txt"><span>Город</span><input id="placeOther" autocomplete="address-level2" value="' + esc(st.placeOther) + '"></label>' : "") + "</fieldset>";
    h += '<label class="txt"><span>Что ещё важно <span class="opt">необязательно</span></span><textarea id="comment" rows="2" placeholder="Например: встроить посудомойку, нужен стол в цвет столешницы">' + esc(st.comment) + "</textarea></label>";
    h += '<div class="panel-actions"><button type="button" class="btn btn-main" data-go="4">Показать готовое сообщение ' + ARROW + "</button></div>";
    return h;
  }
  function cheat() {
    var t = type(st.type), rows = [];
    lines().slice(1).forEach(function (l) { if (!l.ph) { var m = l.v.match(/^([^:]+):\s*(.*)$/); if (m) rows.push([m[1], m[2].replace(/\.$/, "")]); else rows.push(["", l.v.replace(/\.$/, "")]); } });
    return '<div class="cheat" id="cheat"><p class="cheat-title">Под рукой для звонка</p><dl>' + rows.map(function (r) { return (r[0] ? "<dt>" + esc(r[0]) + "</dt>" : "<dt>Ещё</dt>") + "<dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl></div>";
  }
  function panel4() {
    var mx = C.contacts.max;
    return '<h3 class="ph3">Сообщение готово</h3><p class="p4">Отправьте его Ольге в удобный мессенджер или позвоните. Заявка уйдёт, когда вы сами нажмёте «Отправить» в чате.</p>' +
      '<div class="send">' +
      '<button type="button" class="btn btn-main" data-send="vk">' + "Скопировать и открыть ВКонтакте</button>" +
      '<button type="button" class="btn btn-dark" data-send="max">' + (mx.url ? "Скопировать и открыть MAX" : "Скопировать для MAX") + "</button>" +
      '<a class="btn btn-dark" data-send="tel" href="' + C.contacts.phoneHref + '">Позвонить ' + esc(C.contacts.phoneDisplay) + "</a>" +
      '<button type="button" class="btn btn-ghost" data-send="copy">Только скопировать текст</button>' +
      "</div>" +
      '<p class="send-status" id="send-status" role="status" aria-live="polite"></p>' +
      cheat() +
      '<div class="panel-actions"><button type="button" class="btn btn-ghost" data-go="2">Изменить параметры</button><button type="button" class="btn btn-ghost" data-reset>Начать заново</button></div>';
  }

  function renderPanel(focus) {
    var host = $("#step-panels");
    var html = st.step === 1 ? panel1() : st.step === 2 ? panel2() : st.step === 3 ? panel3() : panel4();
    if (st.step < 4) html += '<p class="mini"><span>В сообщении:</span> <span id="mini-summary"></span></p>';
    host.innerHTML = '<div class="panel" data-step="' + st.step + '">' + html + "</div>";
    $("#calc-app").dataset.step = st.step;
    $("#preview").dataset.step = st.step;
    renderSteps(); renderRef(); renderPreview(); bindPanel();
    if (focus) { var h = $(".panel h3, .panel legend", host); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
  }
  function go(n, focus) { st.step = n; save(); renderPanel(focus); }

  function renderRef() {
    var b = $("#ref-banner"), w = st.ref && work(st.ref);
    if (!w) { b.hidden = true; b.innerHTML = ""; return; }
    b.hidden = false;
    b.innerHTML = img(w.photos[0], "64px", "") + '<p><span>Образец</span>Работа №' + w.no + " «" + esc(w.title) + '»</p><button type="button" class="x" data-unref aria-label="Убрать образец из сообщения"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
    $("[data-unref]", b).onclick = function () { st.ref = null; save(); renderRef(); renderPreview(); syncLikes(); };
  }

  function setType(id) {
    if (st.type !== id) { st.shape = null; st.walls = {}; st.height = ""; st.kind = null; st.dims = {}; st.items = []; st.kids = null; }
    st.type = id;
  }

  function bindPanel() {
    var host = $("#step-panels");
    $$("[data-type]", host).forEach(function (b) { b.onclick = function () { setType(b.dataset.type); go(2, true); if (window.innerWidth < 1024) scrollToSteps(); }; });
    $$("[data-shape]", host).forEach(function (b) { b.onclick = function () { st.shape = b.dataset.shape; st.walls = {}; save(); renderPanel(); var f = $("#w0"); if (f) f.focus({ preventScroll: true }); }; });
    $$("[data-kind]", host).forEach(function (b) { b.onclick = function () { st.kind = b.dataset.kind; save(); $$("[data-kind]", host).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); renderPreview(); }; });
    $$("[data-item]", host).forEach(function (b) { b.onclick = function () { var i = st.items.indexOf(b.dataset.item); if (i > -1) st.items.splice(i, 1); else st.items.push(b.dataset.item); b.setAttribute("aria-pressed", i < 0); save(); renderPreview(); }; });
    $$("[data-kids]", host).forEach(function (b) { b.onclick = function () { st.kids = st.kids === b.dataset.kids ? null : b.dataset.kids; $$("[data-kids]", host).forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.kids === st.kids); }); save(); renderPreview(); }; });
    $$("[data-style]", host).forEach(function (b) { b.onclick = function () { st.style = st.style === b.dataset.style ? null : b.dataset.style; $$("[data-style]", host).forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.style === st.style); }); save(); renderPreview(); }; });
    $$("[data-place]", host).forEach(function (b) { b.onclick = function () { st.place = st.place === b.dataset.place ? null : b.dataset.place; save(); renderPanel(); if (st.place === "Другой город") $("#placeOther").focus(); }; });
    $$("input[id^=w]", host).forEach(function (f) { f.oninput = function () { st.walls[f.id.slice(1)] = f.value; save(); renderPreview(); }; });
    $$("input[id^=d]", host).forEach(function (f) { f.oninput = function () { st.dims[f.id.slice(1)] = f.value; save(); renderPreview(); }; });
    var hg = $("#hgt", host); if (hg) hg.oninput = function () { st.height = hg.value; save(); renderPreview(); };
    var po = $("#placeOther", host); if (po) po.oninput = function () { st.placeOther = po.value; save(); renderPreview(); };
    var cm = $("#comment", host); if (cm) cm.oninput = function () { st.comment = cm.value; save(); renderPreview(); };
    var ms = $("#measure", host); if (ms) ms.onchange = function () { st.measure = ms.checked; save(); renderPreview(); };
    var sc = $("[data-shortcut]", host); if (sc) sc.onclick = function () { st.measure = true; go(4, true); scrollToSteps(); };
    $$("[data-send]", host).forEach(function (b) { b.addEventListener("click", function (e) { send(b.dataset.send, e); }); });
    var rs = $("[data-reset]", host); if (rs) rs.onclick = function () { st = blank(); save(); var ta = $("#msg"); if (ta) ta.removeAttribute("data-edited"); prevLines = {}; go(1, true); syncLikes(); };
  }

  /* ---------- Отправка: копирование и переход, без имитации «заявка отправлена» ---------- */
  function currentText() { var ta = $("#msg"); return ta ? ta.value : messageText(); }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} document.body.removeChild(t); return ok;
  }
  function status(html) { var s = $("#send-status"); if (s) { s.innerHTML = html; s.classList.remove("flash"); void s.offsetWidth; s.classList.add("flash"); s.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" }); } }
  function send(kind, e) {
    var text = currentText();
    if (kind === "tel") {
      $("#cheat").classList.add("is-call");
      status("Звоним на " + esc(C.contacts.phoneDisplay) + ". Параметры остаются на экране: можно продиктовать их Ольге.");
      return;
    }
    copy(text).then(function (ok) {
      var copied = ok ? "Текст скопирован." : "Не получилось скопировать автоматически: выделите текст сообщения и скопируйте вручную.";
      if (kind === "vk") {
        window.open(C.contacts.vk.write, "_blank", "noopener");
        status(copied + " В диалоге с OVK Group 48 во ВКонтакте вставьте его и нажмите «Отправить».");
      } else if (kind === "max") {
        if (C.contacts.max.url) window.open(C.contacts.max.url, "_blank", "noopener");
        status(copied + (C.contacts.max.url ? " В чате MAX вставьте его и нажмите «Отправить»." : " Откройте MAX, найдите номер " + esc(C.contacts.max.phone) + " и вставьте текст в чат."));
      } else {
        status(copied + " Вставьте его в любой чат с нами.");
      }
    });
  }

  function scrollToCalc() {
    $("#raschet").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }
  /* к шагам расчёта (минуя вводный текст): после выбора типа, «Хочу похожую», смены шага */
  function scrollToSteps() {
    var el = window.innerWidth < 1024 ? $("#steps") : $("#raschet");
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  /* ---------- Hero ---------- */
  function renderHero() {
    var w = work("01");
    var a = w.photos[0], b = w.photos[2];
    $("#hero-media").innerHTML =
      '<figure class="hm hm-a"><button type="button" class="ph-btn" data-open="01:0" aria-label="Открыть фото: ' + esc(w.title) + '">' + img(a, "(min-width: 1024px) 30vw, calc(100vw - 32px)", w.alt, { eager: true }) + "</button></figure>" +
      '<figure class="hm hm-b"><button type="button" class="ph-btn" data-open="01:2" aria-label="Открыть фото: витрина">' + img(b, "(min-width: 1024px) 30vw, 1px", "Высокая витрина со стеклянными полками и подсветкой") + "</button></figure>" +
      '<div class="hm-cap"><p><span class="no">Работа 01</span> угловая кухня<span class="cap-long">, витрина с подсветкой</span></p><button type="button" class="like-link" data-like="01">Хочу похожую ' + ARROW + "</button></div>";
    $("#hero-types").innerHTML = C.types.map(function (t) {
      return '<li><button type="button" class="chip chip-type" data-quick="' + t.id + '">' + ICON[t.icon] + esc(t.label) + "</button></li>";
    }).join("");
    $("#hero-rating").innerHTML = STAR + "<strong>" + C.rating.value + "</strong> — " + C.rating.count + ' отзывов во ВКонтакте · <a href="#otzyvy">читать</a>';
    $$("[data-quick]").forEach(function (b) { b.onclick = function () { setType(b.dataset.quick); go(2); scrollToSteps(); }; });
  }

  /* ---------- Работы ---------- */
  var cat = "all", showAll = false, FIRST = 5;
  function renderFilters() {
    $("#filters").innerHTML = C.categories.map(function (c) {
      var n = c.id === "all" ? C.works.length : C.works.filter(function (w) { return w.cat === c.id; }).length;
      return chip(esc(c.label) + ' <span class="cnt">' + n + "</span>", c.id === cat, 'data-cat="' + c.id + '"', "chip-filter");
    }).join("");
    $$("[data-cat]").forEach(function (b) { b.onclick = function () { cat = b.dataset.cat; showAll = false; renderFilters(); renderWorks(); }; });
  }
  function renderWorks() {
    var list = C.works.filter(function (w) { return cat === "all" || w.cat === cat; });
    var visible = cat === "all" && !showAll ? list.slice(0, FIRST) : list;
    $("#work-list").innerHTML = visible.map(function (w) {
      var t = type(w.type);
      return '<article class="work" id="work-' + w.no + '" aria-labelledby="wt-' + w.no + '">' +
        '<div class="strip-wrap"><div class="work-strip" role="list" aria-label="Фото работы ' + w.no + '">' + w.photos.map(function (p, i) {
          var wide = p[1] > p[2];
          return '<figure role="listitem" class="wp' + (wide ? " wide" : "") + '" style="--ar:' + p[1] + "/" + p[2] + '"><button type="button" class="ph-btn" data-open="' + w.no + ":" + i + '" aria-label="Открыть фото ' + (i + 1) + " из " + w.photos.length + '">' +
            img(p, "(min-width: 1024px) 34vw, 82vw", i === 0 ? w.alt : "") + "</button></figure>";
        }).join("") + "</div>" +
        (w.photos.length > 1 ? '<button type="button" class="strip-nav prev" aria-label="Предыдущие фото" disabled><svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button type="button" class="strip-nav next" aria-label="Следующие фото">' + ARROW + "</button>" : "") + "</div>" +
        '<div class="work-info"><p class="work-meta"><span class="no">№' + w.no + "</span>" + esc(t.label) + " · " + w.photos.length + " фото</p>" +
        '<h3 id="wt-' + w.no + '">' + esc(w.title) + "</h3><ul class=\"notes\">" + w.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul>" +
        '<button type="button" class="btn btn-like" data-like="' + w.no + '">Хочу похожую</button></div></article>';
    }).join("");
    var more = $("#more-works"), rest = list.length - visible.length;
    more.hidden = rest <= 0;
    if (rest > 0) more.textContent = "Показать ещё " + rest + " " + plural(rest, "работу", "работы", "работ");
    bindLikes(); syncLikes(); bindOpen(); bindStrips();
  }
  function bindStrips() {
    $$(".strip-wrap").forEach(function (wr) {
      var sc = $(".work-strip", wr), p = $(".prev", wr), n = $(".next", wr);
      if (!p) return;
      var upd = function () { p.disabled = sc.scrollLeft < 8; n.disabled = sc.scrollLeft + sc.clientWidth > sc.scrollWidth - 8; };
      p.onclick = function () { sc.scrollBy({ left: -sc.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" }); };
      n.onclick = function () { sc.scrollBy({ left: sc.clientWidth * 0.8, behavior: reduced ? "auto" : "smooth" }); };
      sc.addEventListener("scroll", upd, { passive: true }); upd();
    });
  }
  function plural(n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 10 || h >= 20) ? b : c; }
  $("#more-works").onclick = function () { showAll = true; var y = window.scrollY; renderWorks(); window.scrollTo(0, y); var n = $("#work-0" + (FIRST + 1)) || $(".work:nth-child(" + (FIRST + 1) + ")"); if (n) { var h = $("h3", n); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } };

  function bindLikes() {
    $$("[data-like]").forEach(function (b) {
      b.onclick = function () {
        var w = work(b.dataset.like);
        st.ref = w.no; setType(w.type); st.step = 2; save();
        renderPanel(); syncLikes(); scrollToSteps();
      };
    });
  }
  function syncLikes() {
    $$("[data-like]").forEach(function (b) {
      var on = st.ref === b.dataset.like;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      if (b.classList.contains("btn-like")) b.innerHTML = on ? CHECK + "В сообщении для расчёта" : "Хочу похожую";
    });
  }

  /* ---------- Просмотр фото ---------- */
  var lb = $("#lightbox"), lbWork = null, lbIdx = 0;
  function lbShow() {
    var p = lbWork.photos[lbIdx], ws = widths(p[1]), big = ws[ws.length - 1];
    var im = $("#lb-img");
    im.src = "" + p[0] + "-" + big + ".webp"; im.width = p[1]; im.height = p[2];
    im.alt = (lbIdx === 0 ? lbWork.alt : lbWork.title + ", фото " + (lbIdx + 1));
    $("#lb-cap").innerHTML = "<span>№" + lbWork.no + "</span> " + esc(lbWork.title) + " · " + (lbIdx + 1) + " / " + lbWork.photos.length;
    $("#lb-prev").hidden = $("#lb-next").hidden = lbWork.photos.length < 2;
  }
  function bindOpen() {
    $$("[data-open]").forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.open.split(":"); lbWork = work(a[0]); lbIdx = +a[1]; lbShow();
        if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
      };
    });
  }
  $("#lb-close").onclick = function () { lb.close(); };
  $("#lb-prev").onclick = function () { lbIdx = (lbIdx - 1 + lbWork.photos.length) % lbWork.photos.length; lbShow(); };
  $("#lb-next").onclick = function () { lbIdx = (lbIdx + 1) % lbWork.photos.length; lbShow(); };
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") $("#lb-prev").click(); if (e.key === "ArrowRight") $("#lb-next").click(); });
  var tx = null;
  lb.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) (dx < 0 ? $("#lb-next") : $("#lb-prev")).click(); tx = null; });

  /* ---------- Остальные секции ---------- */
  function renderRest() {
    $("#tier-plan").innerHTML = ICON.corner;
    $("#process-list").innerHTML = C.process.map(function (p, i) {
      return '<li><span class="pn" aria-hidden="true">' + (i + 1) + "</span><h3>" + esc(p.title) + "</h3><p>" + esc(p.text) + "</p>" +
        (p.quote ? '<blockquote><p>«' + esc(p.quote.text) + '»</p><footer>' + esc(p.quote.by) + ", отзыв во ВКонтакте</footer></blockquote>" : "") + "</li>";
    }).join("");
    $("#about-lead").innerHTML = esc(C.brand.name) + " — семейное производство " + "Ольги и Михаила Красниковых. С&nbsp;" + C.brand.since +
      " года у нас свой мебельный цех в Липецке: проектируем, делаем и устанавливаем мебель сами, своей командой. Ваш проект от первого сообщения до установки ведёт Ольга. Можно прислать фото того, что нравится: сделаем по вашему примеру.";
    $("#about-geo").innerHTML = "<strong>Где работаем:</strong> " + esc(C.geography.main) + ", а также " + C.geography.also.slice(0, -1).join(", ") + " и " + C.geography.also.slice(-1) + ".";
    $("#about-quotes").innerHTML = C.aboutQuotes.map(function (q) { return "<li><blockquote><p>«" + esc(q.text) + "»</p><footer>" + esc(q.by) + "</footer></blockquote></li>"; }).join("");
    var w6 = work("06");
    $("#about-photo").innerHTML = '<button type="button" class="ph-btn" data-open="06:0" aria-label="Открыть фото: ' + esc(w6.title) + '">' + img(w6.photos[0], "(min-width: 1024px) 40vw, calc(100vw - 32px)", w6.alt) + '</button><figcaption><span class="no">№06</span> ' + esc(w6.title) + "</figcaption>";
    $("#reviews-score").innerHTML = STAR + STAR + STAR + STAR + STAR + "<strong>" + C.rating.value + "</strong> на основе " + C.rating.count + " отзывов во ВКонтакте";
    $("#review-list").innerHTML = C.reviews.map(function (r) {
      return '<blockquote class="rv"><p>' + esc(r.text) + "</p>" + (r.addon ? '<p class="rv-add"><span>Дополнение, ' + esc(r.addon.date) + ":</span> " + esc(r.addon.text) + "</p>" : "") +
        "<footer><strong>" + esc(r.by) + "</strong><span>" + esc(r.date) + "</span></footer></blockquote>";
    }).join("");
    $("#reviews-all").href = C.contacts.vk.reviews;
    $("#reviews-all").innerHTML = "Все отзывы во ВКонтакте " + ARROW;
    var mx = C.contacts.max;
    $("#channels").innerHTML =
      '<li><a class="ch" href="' + C.contacts.vk.write + '" target="_blank" rel="noopener" data-ch="vk"><span class="ch-k">ВКонтакте</span><span class="ch-v">Сообщения сообщества</span>' + ARROW + "</a></li>" +
      "<li>" + (mx.url ? '<a class="ch" href="' + mx.url + '" target="_blank" rel="noopener" data-ch="max">' : '<div class="ch" data-ch="max">') + '<span class="ch-k">MAX</span><span class="ch-v">' + esc(mx.phone) + "</span>" +
      (mx.url ? ARROW + "</a>" : '<button type="button" class="ch-copy" data-copy="' + esc(mx.phone.replace(/\s/g, "")) + '">Скопировать номер</button></div>') + "</li>" +
      '<li><a class="ch" href="' + C.contacts.phoneHref + '" data-ch="tel"><span class="ch-k">Телефон</span><span class="ch-v">' + esc(C.contacts.phoneDisplay) + "</span>" + ARROW + "</a></li>";
    $$("[data-copy]").forEach(function (b) { b.onclick = function () { copy(b.dataset.copy).then(function (ok) { b.textContent = ok ? "Номер скопирован" : "Скопируйте вручную"; }); }; });
    $("#foot-geo").textContent = C.geography.main + ", " + C.geography.also.join(", ");
    $("#foot-demo").innerHTML = esc(C.demo.label) + ' <a href="' + C.contacts.vk.group + '" target="_blank" rel="noopener">Группа во ВКонтакте</a>';
    bindOpen(); bindLikes();
  }

  /* ---------- Нижняя кнопка на телефоне ---------- */
  function dock() {
    var d = $("#dock"); if (!("IntersectionObserver" in window)) return;
    var seen = { hero: true, calc: false, contacts: false };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.dataset.dock] = e.isIntersecting; });
      var on = !seen.hero && !seen.calc && !seen.contacts;
      d.classList.toggle("on", on); d.setAttribute("aria-hidden", on ? "false" : "true"); d.tabIndex = on ? 0 : -1;
    }, { threshold: 0 });
    var hb = $(".hero"); hb.dataset.dock = "hero"; io.observe(hb);
    var c = $("#raschet"); c.dataset.dock = "calc"; io.observe(c);
    var k = $("#kontakty"); k.dataset.dock = "contacts"; io.observe(k);
  }

  /* ---------- Режим владельца ---------- */
  function owner() {
    var q = new URLSearchParams(location.search);
    if (!q.has("owner") && location.hash !== "#owner") return;
    document.body.classList.add("is-owner");
    var bar = document.createElement("div");
    bar.className = "owner-bar";
    bar.innerHTML = '<div class="wrap"><p><strong>Режим владельца.</strong> Заметки объясняют, зачем каждое решение. Покупатели их не видят.</p><a href="#voprosy">Вопросы к вам (' + C.owner.questions.length + ")</a></div>";
    document.body.insertBefore(bar, document.body.firstChild);
    $$("[data-owner]").forEach(function (sec) {
      var n = C.owner.notes[sec.dataset.owner]; if (!n) return;
      var a = document.createElement("aside"); a.className = "owner-note";
      a.innerHTML = "<p><strong>Зачем так.</strong> " + esc(n) + "</p>";
      if (sec.classList.contains("tiers")) sec.appendChild(a); else sec.insertBefore(a, sec.firstChild);
    });
    var qs = document.createElement("section"); qs.className = "owner-q"; qs.id = "voprosy";
    qs.innerHTML = '<div class="wrap"><h2>Вопросы владельцам</h2><p>Без ответов на них сайт ничего не придумывает: неизвестное подано как «рассчитаем» или «уточним».</p><ol>' +
      C.owner.questions.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></div>";
    $("main").appendChild(qs);
    if (location.hash === "#voprosy") qs.scrollIntoView();
  }

  /* ---------- Старт ---------- */
  $$("[data-start]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); if (st.step === 4 && !st.type) st.step = 1; scrollToCalc(); }); });
  $("#steps").addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b && !b.disabled) go(+b.dataset.go, true); });
  $("#step-panels").addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) { go(+b.dataset.go, true); if (window.innerWidth < 1024) scrollToSteps(); } });

  if (st.step > 1 && !st.type) st.step = 1;
  renderHero(); renderRest(); renderFilters(); renderWorks(); renderPanel(); dock(); owner();
  document.documentElement.classList.add("js-ready");
})();
