/* Renfo — app de séances de renforcement, 100 % hors ligne */
(() => {
'use strict';

// ───────────────────────── Utils
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const clone = o => JSON.parse(JSON.stringify(o));
const fmtT = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60), r = s % 60; return m + ':' + String(r).padStart(2, '0'); };
const fmtDur = s => { s = Math.round(s); if (s < 60) return s + ' s'; const m = Math.floor(s / 60), r = s % 60; if (m < 60) return r ? `${m} min ${r}` : `${m} min`; const h = Math.floor(m / 60); return `${h} h ${String(m % 60).padStart(2, '0')}`; };
const fmtShort = s => s < 60 ? s + 's' : (s % 60 ? fmtT(s) : (s / 60) + ' min');

const I = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5.5" y="4" width="4.5" height="16" rx="1.3"/><rect x="14" y="4" width="4.5" height="16" rx="1.3"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 5.5v13a1 1 0 0 1-1.55.83L7 13v5.5H5v-13h2V11l9.45-6.33A1 1 0 0 1 18 5.5z"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5.5v13a1 1 0 0 0 1.55.83L17 13v5.5h2v-13h-2V11L7.55 4.67A1 1 0 0 0 6 5.5z"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  dup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
};

// ───────────────────────── Store
const KEY = 'renfo.v1';
const DEFAULT_SETTINGS = { voice: true, beep: true, wake: true, prep: 10, switchSide: 5, announceHalf: true };
let S;
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
  if (!S || !S.exercises) {
    S = { exercises: clone(DEFAULT_EXERCISES), templates: clone(DEFAULT_TEMPLATES), history: [], settings: { ...DEFAULT_SETTINGS }, seeded: DEFAULT_EXERCISES.map(e => e.id), seededT: DEFAULT_TEMPLATES.map(t => t.id) };
    save();
  }
  S.settings = { ...DEFAULT_SETTINGS, ...S.settings };
  // ajoute les nouveaux exercices/modèles intégrés lors d'une mise à jour, sans écraser
  const seeded = new Set(S.seeded || []);
  DEFAULT_EXERCISES.forEach(e => { if (!seeded.has(e.id)) { S.exercises.push(clone(e)); seeded.add(e.id); } });
  S.seeded = [...seeded];
  const seededT = new Set(S.seededT || []);
  DEFAULT_TEMPLATES.forEach(t => { if (!seededT.has(t.id)) { S.templates.push(clone(t)); seededT.add(t.id); } });
  S.seededT = [...seededT];
  save();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Stockage plein ou indisponible'); } }
const exById = id => S.exercises.find(e => e.id === id);

// ───────────────────────── UI helpers
let toastT;
function toast(msg) {
  $('.toast')?.remove(); clearTimeout(toastT);
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  toastT = setTimeout(() => t.remove(), 2000);
}
function ask(msg, ok = 'OK', danger = false) {
  return new Promise(res => {
    const w = document.createElement('div'); w.className = 'dlg-wrap';
    w.innerHTML = `<div class="dlg"><p>${esc(msg)}</p><div class="acts"><button class="btn" data-a="0">Annuler</button><button class="btn ${danger ? 'danger' : 'acc'}" data-a="1">${esc(ok)}</button></div></div>`;
    w.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b || e.target === w) { w.remove(); res(b?.dataset.a === '1'); } });
    document.body.appendChild(w);
  });
}
// Bottom sheet
function sheet({ title, body, foot, left, right, auto, onMount }) {
  const w = document.createElement('div'); w.className = 'sheet-wrap';
  w.innerHTML = `<div class="sheet ${auto ? 'auto' : ''}"><div class="sheet-head">${left || '<button class="btn" data-close>Fermer</button>'}<h2>${esc(title)}</h2>${right || '<span style="width:64px"></span>'}</div><div class="sheet-body"></div>${foot ? '<div class="sheet-foot"></div>' : ''}</div>`;
  $('#layer').appendChild(w);
  const api = {
    el: w, body: $('.sheet-body', w), foot: $('.sheet-foot', w),
    close() { w.classList.remove('show'); setTimeout(() => w.remove(), 280); },
  };
  if (body) api.body.innerHTML = body;
  if (foot) api.foot.innerHTML = foot;
  w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-close]')) api.close(); });
  requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('show')));
  onMount && onMount(api);
  return api;
}
// Stepper with long-press repeat
function stepperHTML(key, label, display, cls = '') {
  return `<div class="stp ${cls}" data-stp="${key}"><div class="lab">${label}</div><div class="ctl"><button data-d="-1">−</button><div class="val num">${display}</div><button data-d="1">+</button></div></div>`;
}
function bindSteppers(root, handler) {
  let t1, t2;
  const stop = () => { clearTimeout(t1); clearInterval(t2); };
  root.addEventListener('pointerdown', e => {
    const b = e.target.closest('.stp button'); if (!b) return;
    e.preventDefault();
    const st = b.closest('.stp'); const d = +b.dataset.d;
    const fire = () => { const v = handler(st.dataset.stp, d, st); if (v !== undefined) $('.val', st).textContent = v; };
    fire();
    t1 = setTimeout(() => { t2 = setInterval(fire, 90); }, 420);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => root.addEventListener(ev, stop));
}
// durée : pas adaptés
const stepDur = (v, d) => { const st = v < 30 ? 5 : v < 120 ? 15 : v < 600 ? 30 : 60; return Math.max(5, Math.min(3600, v + d * (d > 0 ? st : (v <= 30 ? 5 : v <= 120 ? 15 : v <= 600 ? 30 : 60)))); };
const stepRest = (v, d) => { const st = v < 60 ? 5 : 15; const s2 = v <= 60 ? 5 : 15; return Math.max(0, Math.min(600, v + d * (d > 0 ? st : s2))); };

const catBadge = cat => { const c = CATS[cat]; return `<span class="badge" style="background:${c.color}22;color:${c.color}">${c.label}</span>`; };

// ───────────────────────── Estimation
function itemTime(it) {
  const ex = exById(it.exId); if (!ex) return 0;
  const sides = ex.uni ? 2 : 1;
  const work = ex.mode === 'time' ? it.duration * sides + (ex.uni ? S.settings.switchSide : 0) : it.reps * 3.2 * sides + 5;
  return it.sets * work + it.sets * (it.rest || 0);
}
const tplTime = t => t.items.reduce((a, it) => a + itemTime(it), 0) + S.settings.prep;
const itemSummary = (it, ex) => `${it.sets} × ${ex.mode === 'time' ? fmtShort(it.duration) : it.reps + ' reps'}${ex.uni ? ' /côté' : ''}${it.rest ? ' · repos ' + fmtShort(it.rest) : ''}`;

// ───────────────────────── Navigation
let tab = 'sessions';
const view = $('#view');
$('#tabbar').addEventListener('click', e => {
  const b = e.target.closest('.tab'); if (!b) return;
  tab = b.dataset.tab; $$('.tab').forEach(x => x.classList.toggle('on', x === b));
  render(); view.scrollTop = 0;
});
function render() { ({ sessions: renderSessions, exercises: renderExercises, history: renderHistory, settings: renderSettings })[tab](); }

// ───────────────────────── SESSIONS
function renderSessions() {
  const list = S.templates.map(t => {
    const exs = t.items.map(it => exById(it.exId)).filter(Boolean);
    const total = t.items.reduce((a, it) => a + itemTime(it), 0) || 1;
    const bar = Object.keys(CATS).map(c => {
      const w = t.items.filter(it => exById(it.exId)?.cat === c).reduce((a, it) => a + itemTime(it), 0) / total * 100;
      return w ? `<i style="width:${w}%;background:${CATS[c].color}"></i>` : '';
    }).join('');
    return `<div class="card tpl" data-edit="${t.id}">
      <div class="meta"><h3>${esc(t.name)}</h3><div class="mut small">${exs.length} exercice${exs.length > 1 ? 's' : ''} · ~${fmtDur(Math.round(tplTime(t) / 60) * 60)}</div><div class="catbar">${bar}</div></div>
      <button class="play" data-run="${t.id}" aria-label="Lancer">${I.play}</button></div>`;
  }).join('');
  view.innerHTML = `<div class="vhead"><div><h1>Séances</h1><div class="sub">Construis, lance, enchaîne.</div></div><button class="iconbtn acc" id="newTpl" aria-label="Nouvelle séance">${I.plus}</button></div>
    <div class="list">${list || '<div class="empty">Aucune séance. Crée la première avec +</div>'}</div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:22px">${Object.values(CATS).map(c => `<span class="small mut" style="display:inline-flex;align-items:center;gap:6px"><i class="dot" style="background:${c.color}"></i>${c.label}</span>`).join('')}</div>`;
  $('#newTpl').onclick = () => openBuilder(null);
  view.onclick = e => {
    const r = e.target.closest('[data-run]'); if (r) { e.stopPropagation(); startRun(S.templates.find(t => t.id === r.dataset.run)); return; }
    const ed = e.target.closest('[data-edit]'); if (ed) openBuilder(S.templates.find(t => t.id === ed.dataset.edit));
  };
}

// ───────────────────────── BUILDER
function openBuilder(tpl) {
  const isNew = !tpl;
  const d = tpl ? clone(tpl) : { id: uid(), name: '', items: [] };
  const sh = sheet({
    title: isNew ? 'Nouvelle séance' : 'Modifier la séance',
    left: '<button class="btn" data-close>Annuler</button>',
    right: '<button class="btn" id="bSave" style="color:var(--acc);font-weight:700">OK</button>',
    foot: true,
  });
  const draw = () => {
    const items = d.items.map((it, i) => {
      const ex = exById(it.exId);
      if (!ex) return `<div class="item" style="--c:var(--danger)"><div class="item-top"><div class="nm"><b>Exercice supprimé</b></div><div class="item-tools"><button data-a="del" data-i="${i}">${I.trash}</button></div></div></div>`;
      const c = CATS[ex.cat].color;
      const varSel = ex.variations.length ? `<select class="inp" data-var="${i}"><option value="">Variante : standard</option>${ex.variations.map(v => `<option ${v === it.variation ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>` : `<div></div>`;
      return `<div class="item" style="--c:${c}" data-i="${i}">
        <div class="item-top"><div class="nm"><b>${esc(ex.name)}</b><span>${CATS[ex.cat].label} · ${esc(ex.zone)}${ex.uni ? ' · unilatéral' : ''}</span></div>
          <div class="item-tools"><button data-a="up" data-i="${i}" aria-label="Monter">${I.up}</button><button data-a="down" data-i="${i}" aria-label="Descendre">${I.down}</button><button data-a="dup" data-i="${i}" aria-label="Dupliquer">${I.dup}</button><button data-a="del" data-i="${i}" aria-label="Supprimer">${I.trash}</button></div></div>
        <div class="item-grid">
          ${stepperHTML(i + ':sets', 'Séries', it.sets)}
          ${ex.mode === 'time' ? stepperHTML(i + ':duration', ex.uni ? 'Durée/côté' : 'Durée', fmtT(it.duration)) : stepperHTML(i + ':reps', ex.uni ? 'Reps/côté' : 'Reps', it.reps)}
          ${stepperHTML(i + ':rest', 'Repos', fmtT(it.rest))}
        </div>
        <div class="item-extra">${varSel}<input class="inp num" data-w="${i}" inputmode="decimal" placeholder="kg" value="${esc(it.weight)}"></div>
      </div>`;
    }).join('');
    sh.body.innerHTML = `<input class="inp title-inp" id="bName" placeholder="Nom de la séance" value="${esc(d.name)}">
      <div class="list" style="margin-top:16px">${items || '<div class="empty">Ajoute des exercices pour composer ta séance.</div>'}</div>
      <button class="btn block" id="bAdd" style="margin-top:14px;border:1.5px dashed var(--line);background:transparent">${I.plus.replace('<svg', '<svg width="20" height="20"')} Ajouter des exercices</button>
      ${!isNew ? `<div style="display:flex;gap:10px;margin-top:28px"><button class="btn sm" id="bCopy">${I.dup.replace('<svg', '<svg width="16"')} Dupliquer la séance</button><button class="btn sm danger" id="bDel">Supprimer</button></div>` : ''}`;
    sh.foot.innerHTML = `<div style="flex:1"><div class="small mut">Durée estimée</div><b class="num" style="font-size:18px">${d.items.length ? '~' + fmtDur(Math.round(tplTime(d) / 60) * 60) : '—'}</b></div><button class="btn acc" id="bRun" ${d.items.length ? '' : 'disabled style="opacity:.4"'}>${I.play.replace('<svg', '<svg width="18" height="18"')} Lancer</button>`;
    $('#bName', sh.body).oninput = e => { d.name = e.target.value; };
    $('#bAdd', sh.body).onclick = () => openPicker(ids => { ids.forEach(id => { const ex = exById(id); d.items.push({ exId: id, sets: ex.sets, reps: ex.reps, duration: ex.duration, rest: ex.rest, variation: '', weight: '' }); }); draw(); setTimeout(() => sh.body.scrollTop = sh.body.scrollHeight, 50); });
    $('#bRun', sh.foot).onclick = () => { if (!d.items.length) return; persist(); sh.close(); startRun(d); };
    const cp = $('#bCopy', sh.body); if (cp) cp.onclick = () => { const n = clone(d); n.id = uid(); n.name = (d.name || 'Séance') + ' (copie)'; delete n.builtin; S.templates.push(n); save(); sh.close(); render(); toast('Séance dupliquée'); };
    const del = $('#bDel', sh.body); if (del) del.onclick = async () => { if (await ask('Supprimer cette séance ?', 'Supprimer', true)) { S.templates = S.templates.filter(t => t.id !== d.id); save(); sh.close(); render(); } };
  };
  const refreshFoot = () => { const b = $('b.num', sh.foot); if (b) b.textContent = d.items.length ? '~' + fmtDur(Math.round(tplTime(d) / 60) * 60) : '—'; };
  const persist = () => {
    if (!d.name.trim()) d.name = 'Séance du ' + new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const i = S.templates.findIndex(t => t.id === d.id);
    if (i >= 0) S.templates[i] = d; else S.templates.unshift(d);
    save(); render();
  };
  sh.body.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const i = +b.dataset.i, a = b.dataset.a;
    if (a === 'up' && i > 0) [d.items[i - 1], d.items[i]] = [d.items[i], d.items[i - 1]];
    if (a === 'down' && i < d.items.length - 1) [d.items[i + 1], d.items[i]] = [d.items[i], d.items[i + 1]];
    if (a === 'dup') d.items.splice(i + 1, 0, clone(d.items[i]));
    if (a === 'del') d.items.splice(i, 1);
    draw();
  });
  sh.body.addEventListener('change', e => {
    if (e.target.dataset.var !== undefined) d.items[+e.target.dataset.var].variation = e.target.value;
  });
  sh.body.addEventListener('input', e => { if (e.target.dataset.w !== undefined) d.items[+e.target.dataset.w].weight = e.target.value; });
  bindSteppers(sh.body, (key, dir) => {
    const [i, f] = key.split(':'); const it = d.items[+i];
    if (f === 'sets') it.sets = Math.max(1, Math.min(20, it.sets + dir));
    if (f === 'reps') it.reps = Math.max(1, Math.min(200, it.reps + dir));
    if (f === 'duration') it.duration = stepDur(it.duration, dir);
    if (f === 'rest') it.rest = stepRest(it.rest, dir);
    refreshFoot();
    return f === 'duration' || f === 'rest' ? fmtT(it[f]) : it[f];
  });
  $('#bSave', sh.el).onclick = () => { persist(); sh.close(); toast('Séance enregistrée'); };
  draw();
}

// ───────────────────────── PICKER
function openPicker(onDone) {
  const sel = []; let cat = 'all', q = '';
  const sh = sheet({
    title: 'Ajouter des exercices',
    right: '<button class="btn" id="pkOk" style="color:var(--acc);font-weight:700">Ajouter</button>',
  });
  const draw = () => {
    const ql = q.trim().toLowerCase();
    const filt = S.exercises.filter(e => (cat === 'all' || e.cat === cat) && (!ql || (e.name + ' ' + e.zone + ' ' + e.equip + ' ' + e.variations.join(' ')).toLowerCase().includes(ql)));
    const groups = Object.keys(CATS).map(c => {
      const arr = filt.filter(e => e.cat === c); if (!arr.length) return '';
      return `<div class="sect"><i class="dot" style="background:${CATS[c].color}"></i>${CATS[c].label}</div><div class="list" style="gap:8px">${arr.map(e => {
        const n = sel.filter(x => x === e.id).length;
        return `<div class="pk ${n ? 'on' : ''}" data-id="${e.id}"><div class="nm"><b>${esc(e.name)}</b><span>${esc(e.zone)} · ${esc(e.equip)} · ${e.mode === 'time' ? fmtShort(e.duration) : e.reps + ' reps'}</span></div><div class="ck">${n ? (n > 1 ? n : I.check.replace('<svg', '<svg width="15" height="15"')) : ''}</div></div>`;
      }).join('')}</div>`;
    }).join('');
    $('#pkList', sh.body).innerHTML = groups || '<div class="empty">Aucun exercice trouvé.</div>';
    $('#pkOk', sh.el).textContent = sel.length ? `Ajouter (${sel.length})` : 'Ajouter';
  };
  sh.body.innerHTML = `<input class="search" id="pkQ" placeholder="Rechercher (nom, zone, matériel…)" autocomplete="off">
    <div class="chips" style="margin-top:12px"><button class="chip on" data-c="all">Tous</button>${Object.entries(CATS).map(([k, c]) => `<button class="chip" data-c="${k}"><i class="dot" style="background:${c.color}"></i>${c.label}</button>`).join('')}</div>
    <div id="pkList"></div>`;
  $('#pkQ', sh.body).oninput = e => { q = e.target.value; draw(); };
  sh.body.addEventListener('click', e => {
    const c = e.target.closest('[data-c]'); if (c) { cat = c.dataset.c; $$('.chip', sh.body).forEach(x => x.classList.toggle('on', x === c)); draw(); return; }
    const p = e.target.closest('.pk'); if (p) { const id = p.dataset.id; const i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else sel.push(id); draw(); }
  });
  $('#pkOk', sh.el).onclick = () => { sh.close(); if (sel.length) onDone(sel); };
  draw();
}

// ───────────────────────── EXERCISES (library)
let exCat = 'all', exQ = '';
function renderExercises() {
  view.innerHTML = `<div class="vhead"><div><h1>Exercices</h1><div class="sub">${S.exercises.length} dans ta bibliothèque</div></div><button class="iconbtn acc" id="newEx" aria-label="Nouvel exercice">${I.plus}</button></div>
    <input class="search" id="exQ" placeholder="Rechercher" value="${esc(exQ)}" autocomplete="off">
    <div class="chips" style="margin-top:12px"><button class="chip ${exCat === 'all' ? 'on' : ''}" data-c="all">Tous</button>${Object.entries(CATS).map(([k, c]) => `<button class="chip ${exCat === k ? 'on' : ''}" data-c="${k}"><i class="dot" style="background:${c.color}"></i>${c.label}</button>`).join('')}</div>
    <div id="exList"></div>`;
  const draw = () => {
    const ql = exQ.trim().toLowerCase();
    const filt = S.exercises.filter(e => (exCat === 'all' || e.cat === exCat) && (!ql || (e.name + ' ' + e.zone + ' ' + e.equip).toLowerCase().includes(ql)));
    $('#exList').innerHTML = Object.keys(CATS).map(c => {
      const arr = filt.filter(e => e.cat === c); if (!arr.length) return '';
      return `<div class="sect"><i class="dot" style="background:${CATS[c].color}"></i>${CATS[c].label} <span style="color:var(--dim)">${arr.length}</span></div><div class="group">${arr.map(e => `<div class="exrow" data-ex="${e.id}"><div class="nm"><b>${esc(e.name)}</b><span>${esc(e.zone)} · ${esc(e.equip)}${e.variations.length ? ` · ${e.variations.length} variante${e.variations.length > 1 ? 's' : ''}` : ''}</span></div>${I.chev}</div>`).join('')}</div>`;
    }).join('') || '<div class="empty">Aucun exercice.</div>';
  };
  draw();
  $('#exQ').oninput = e => { exQ = e.target.value; draw(); };
  $('#newEx').onclick = () => openExEditor(null);
  view.onclick = e => {
    const c = e.target.closest('[data-c]'); if (c) { exCat = c.dataset.c; $$('.chip', view).forEach(x => x.classList.toggle('on', x === c)); draw(); return; }
    const r = e.target.closest('[data-ex]'); if (r) openExEditor(exById(r.dataset.ex));
  };
}

function openExEditor(ex) {
  const isNew = !ex;
  const d = ex ? clone(ex) : { id: 'u-' + uid(), name: '', cat: exCat !== 'all' ? exCat : 'renfo', zone: '', equip: 'Poids du corps', mode: 'reps', sets: 3, reps: 12, duration: 30, rest: 45, uni: false, variations: [], note: '' };
  const zones = [...new Set(S.exercises.map(e => e.zone))].sort();
  const sh = sheet({
    title: isNew ? 'Nouvel exercice' : 'Exercice',
    left: '<button class="btn" data-close>Annuler</button>',
    right: '<button class="btn" id="eSave" style="color:var(--acc);font-weight:700">OK</button>',
  });
  const draw = () => {
    sh.body.innerHTML = `
      <div class="field"><label>Nom</label><input class="inp" id="eName" value="${esc(d.name)}" placeholder="Ex. Fente arrière"></div>
      <div class="field"><label>Catégorie</label><div class="seg" id="eCat">${Object.entries(CATS).map(([k, c]) => `<button data-v="${k}" class="${d.cat === k ? 'on' : ''}" style="${d.cat === k ? `color:${c.color}` : ''}">${c.short}</button>`).join('')}</div></div>
      <div class="row2">
        <div class="field"><label>Zone</label><input class="inp" id="eZone" list="zones" value="${esc(d.zone)}" placeholder="Ex. Ischios"><datalist id="zones">${zones.map(z => `<option value="${esc(z)}">`).join('')}</datalist></div>
        <div class="field"><label>Matériel</label><select class="inp" id="eEquip">${[...new Set([...EQUIPS, d.equip])].map(q => `<option ${q === d.equip ? 'selected' : ''}>${esc(q)}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>Mesure</label><div class="seg" id="eMode"><button data-v="reps" class="${d.mode === 'reps' ? 'on' : ''}">Répétitions</button><button data-v="time" class="${d.mode === 'time' ? 'on' : ''}">Durée</button></div></div>
      <div class="field"><label>Valeurs par défaut</label><div class="item-grid" id="eDef">
        ${stepperHTML('sets', 'Séries', d.sets)}
        ${d.mode === 'time' ? stepperHTML('duration', 'Durée', fmtT(d.duration)) : stepperHTML('reps', 'Reps', d.reps)}
        ${stepperHTML('rest', 'Repos', fmtT(d.rest))}</div></div>
      <div class="group" style="margin-bottom:16px"><div class="setrow"><div><b style="font-weight:600">Unilatéral</b><div class="small mut">Chaque côté (gauche puis droite)</div></div><label class="switch"><input type="checkbox" id="eUni" ${d.uni ? 'checked' : ''}><span></span></label></div></div>
      <div class="field"><label>Variantes (une par ligne)</label><textarea class="inp" id="eVar" placeholder="Classique&#10;Unipodal&#10;Avec haltère">${esc(d.variations.join('\n'))}</textarea></div>
      <div class="field"><label>Consigne / note</label><textarea class="inp" id="eNote" style="min-height:70px" placeholder="Points techniques…">${esc(d.note)}</textarea></div>
      ${!isNew ? '<button class="btn block danger" id="eDel" style="margin-top:8px">Supprimer l\'exercice</button>' : ''}`;
    const grab = () => { d.name = $('#eName').value; d.zone = $('#eZone').value; d.equip = $('#eEquip').value; d.uni = $('#eUni').checked; d.variations = $('#eVar').value.split('\n').map(s => s.trim()).filter(Boolean); d.note = $('#eNote').value; };
    $('#eCat').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; grab(); d.cat = b.dataset.v; draw(); };
    $('#eMode').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; grab(); d.mode = b.dataset.v; draw(); };
    sh._grab = grab;
    const del = $('#eDel'); if (del) del.onclick = async () => {
      const used = S.templates.filter(t => t.items.some(it => it.exId === d.id));
      if (await ask(used.length ? `Utilisé dans ${used.length} séance(s) : il en sera retiré. Supprimer ?` : 'Supprimer cet exercice ?', 'Supprimer', true)) {
        S.exercises = S.exercises.filter(e => e.id !== d.id);
        S.templates.forEach(t => t.items = t.items.filter(it => it.exId !== d.id));
        save(); sh.close(); render();
      }
    };
  };
  bindSteppers(sh.body, (f, dir) => {
    if (f === 'sets') d.sets = Math.max(1, Math.min(20, d.sets + dir));
    if (f === 'reps') d.reps = Math.max(1, Math.min(200, d.reps + dir));
    if (f === 'duration') d.duration = stepDur(d.duration, dir);
    if (f === 'rest') d.rest = stepRest(d.rest, dir);
    return f === 'duration' || f === 'rest' ? fmtT(d[f]) : d[f];
  });
  $('#eSave', sh.el).onclick = () => {
    sh._grab();
    if (!d.name.trim()) { toast('Donne un nom à l\'exercice'); return; }
    if (!d.zone.trim()) d.zone = 'Général';
    const i = S.exercises.findIndex(e => e.id === d.id);
    if (i >= 0) S.exercises[i] = d; else S.exercises.push(d);
    save(); sh.close(); render(); toast(isNew ? 'Exercice ajouté' : 'Exercice mis à jour');
  };
  draw();
}

// ───────────────────────── HISTORY
function renderHistory() {
  const h = [...S.history].sort((a, b) => b.date - a.date);
  const now = new Date(); const day = (now.getDay() + 6) % 7;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day).getTime();
  const weekDays = [...Array(7)].map((_, i) => h.some(x => x.date >= monday + i * 864e5 && x.date < monday + (i + 1) * 864e5));
  const thisWeek = h.filter(x => x.date >= monday);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const thisMonth = h.filter(x => x.date >= monthStart);
  let lastKey = '';
  const rows = h.map(x => {
    const dt = new Date(x.date);
    const key = dt.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    const head = key !== lastKey ? `${lastKey ? '</div>' : ''}<div class="sect">${key}</div><div class="group">` : '';
    lastKey = key;
    const pct = x.total ? Math.round(x.done / x.total * 100) : 100;
    return `${head}<div class="hrow" data-h="${x.id}"><div class="hdate"><b>${dt.getDate()}</b><span>${dt.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')}</span></div>
      <div class="nm"><b>${esc(x.name)}</b><span>${fmtDur(x.duration)} · ${pct < 100 ? pct + ' % fait' : 'complète'}${x.feel ? ' · ' + ['', '😫', '😕', '🙂', '😀', '🔥'][x.feel] : ''}</span></div>${I.chev}</div>`;
  }).join('') + (h.length ? '</div>' : '');
  view.innerHTML = `<div class="vhead"><div><h1>Historique</h1><div class="sub">${h.length} séance${h.length > 1 ? 's' : ''} au total</div></div></div>
    <div class="stats"><div class="stat"><b class="num">${thisWeek.length}</b><span>cette semaine</span></div><div class="stat"><b class="num">${thisMonth.length}</b><span>ce mois</span></div><div class="stat"><b class="num">${fmtDur(thisMonth.reduce((a, x) => a + x.duration, 0)).replace(' min', '′').replace(' h ', 'h')}</b><span>temps ce mois</span></div></div>
    <div class="card" style="margin-top:10px"><div class="small mut" style="margin-bottom:8px;font-weight:600">Cette semaine</div><div class="week">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => `<div><i class="${weekDays[i] ? 'on' : ''}"></i><span>${l}</span></div>`).join('')}</div></div>
    ${rows || '<div class="empty">Tes séances terminées apparaîtront ici.</div>'}`;
  view.onclick = e => { const r = e.target.closest('[data-h]'); if (r) openHistory(S.history.find(x => x.id === r.dataset.h)); };
}
function openHistory(x) {
  const dt = new Date(x.date);
  const sh = sheet({ title: x.name });
  sh.body.innerHTML = `<div class="mut" style="margin-bottom:14px">${dt.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} à ${dt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
    <div class="stats"><div class="stat"><b class="num">${fmtDur(x.duration)}</b><span>durée</span></div><div class="stat"><b class="num">${x.done}/${x.total}</b><span>séries</span></div><div class="stat"><b>${x.feel ? ['', '😫', '😕', '🙂', '😀', '🔥'][x.feel] : '—'}</b><span>ressenti</span></div></div>
    ${x.note ? `<div class="card" style="margin-top:10px">${esc(x.note)}</div>` : ''}
    <div class="sect">Exercices</div><div class="group">${x.items.map(it => `<div class="exrow"><i class="dot" style="background:${CATS[it.cat]?.color || '#888'}"></i><div class="nm"><b>${esc(it.name)}${it.variation ? ` <span class="mut" style="font-weight:400">· ${esc(it.variation)}</span>` : ''}</b><span>${esc(it.summary)}${it.weight ? ' · ' + esc(it.weight) + ' kg' : ''}</span></div><span class="small num ${it.done < it.sets ? '' : 'mut'}" style="${it.done < it.sets ? 'color:var(--danger)' : ''}">${it.done}/${it.sets}</span></div>`).join('')}</div>
    <button class="btn block danger" id="hDel" style="margin-top:24px">Supprimer de l'historique</button>`;
  $('#hDel', sh.body).onclick = async () => { if (await ask('Supprimer cette séance de l\'historique ?', 'Supprimer', true)) { S.history = S.history.filter(y => y.id !== x.id); save(); sh.close(); render(); } };
}

// ───────────────────────── SETTINGS
function renderSettings() {
  const st = S.settings;
  const sw = (k, t, sub) => `<div class="setrow"><div><b style="font-weight:600">${t}</b>${sub ? `<div class="small mut">${sub}</div>` : ''}</div><label class="switch"><input type="checkbox" data-set="${k}" ${st[k] ? 'checked' : ''}><span></span></label></div>`;
  view.innerHTML = `<div class="vhead"><div><h1>Réglages</h1></div></div>
    <div class="sect">Pendant la séance</div>
    <div class="group">${sw('voice', 'Annonces vocales', 'Exercice suivant, repos, changement de côté')}${sw('beep', 'Bips 3-2-1', 'Fin de chaque timer')}${sw('announceHalf', 'Annonce mi-parcours', 'Pour les efforts de 40 s et plus')}${sw('wake', 'Écran toujours allumé', 'Pendant la séance uniquement')}
      <div class="setrow"><div><b style="font-weight:600">Préparation</b><div class="small mut">Avant le 1er exercice</div></div><div style="width:140px">${stepperHTML('prep', '', fmtT(st.prep))}</div></div>
      <div class="setrow"><div><b style="font-weight:600">Changement de côté</b><div class="small mut">Exercices unilatéraux</div></div><div style="width:140px">${stepperHTML('switchSide', '', fmtT(st.switchSide))}</div></div>
      <div class="setrow"><button class="btn sm" id="testSnd">Tester le son</button><span class="small mut" style="text-align:right">Si muet : vérifie le volume et le bouton silencieux</span></div>
    </div>
    <div class="sect">Bibliothèque</div>
    <div class="group">
      <div class="setrow" id="goEx" style="cursor:pointer"><div><b style="font-weight:600">Gérer les exercices</b><div class="small mut">Ajouter, modifier, variantes</div></div>${I.chev}</div>
      <div class="setrow"><div><b style="font-weight:600">Restaurer les exercices par défaut</b><div class="small mut">Remet les exercices intégrés supprimés ou modifiés</div></div><button class="btn sm" id="restEx">Restaurer</button></div>
      <div class="setrow"><div><b style="font-weight:600">Restaurer les séances modèles</b><div class="small mut">Ajoute les modèles manquants</div></div><button class="btn sm" id="restT">Restaurer</button></div>
    </div>
    <div class="sect">Sauvegarde</div>
    <div class="group">
      <div class="setrow"><div><b style="font-weight:600">Exporter mes données</b><div class="small mut">Fichier JSON (exercices, séances, historique)</div></div><button class="btn sm" id="exp">Exporter</button></div>
      <div class="setrow"><div><b style="font-weight:600">Importer</b><div class="small mut">Remplace les données actuelles</div></div><button class="btn sm" id="imp">Importer</button><input type="file" id="impF" accept="application/json,.json" class="hidden"></div>
      <div class="setrow"><div><b style="font-weight:600;color:var(--danger)">Tout réinitialiser</b></div><button class="btn sm danger" id="reset">Effacer</button></div>
    </div>
    <p class="small mut" style="text-align:center;margin:26px 0 0;line-height:1.5">Renfo · fonctionne hors ligne<br>Données stockées uniquement sur ce téléphone. Exporte de temps en temps.</p>`;
  view.onclick = null;
  view.onchange = e => { const k = e.target.dataset.set; if (k) { st[k] = e.target.checked; save(); } };
  bindSteppers(view, (k, d) => { st[k] = Math.max(k === 'prep' ? 0 : 0, Math.min(60, st[k] + d * 5)); if (k === 'switchSide') st[k] = Math.max(0, Math.min(30, st[k])); save(); return fmtT(st[k]); });
  $('#testSnd').onclick = () => { audio.unlock(); audio.beep(880, .15); setTimeout(() => audio.beep(1320, .35), 300); speak('Test des annonces vocales. Bonne séance !', true); };
  $('#goEx').onclick = () => $('[data-tab="exercises"]').click();
  $('#restEx').onclick = async () => {
    if (!await ask('Remettre les exercices intégrés dans leur version d\'origine ? Tes exercices perso sont conservés.', 'Restaurer')) return;
    DEFAULT_EXERCISES.forEach(e => { const i = S.exercises.findIndex(x => x.id === e.id); if (i >= 0) S.exercises[i] = clone(e); else S.exercises.push(clone(e)); });
    save(); toast('Exercices restaurés');
  };
  $('#restT').onclick = () => { let n = 0; DEFAULT_TEMPLATES.forEach(t => { if (!S.templates.some(x => x.id === t.id)) { S.templates.push(clone(t)); n++; } }); save(); toast(n ? `${n} modèle(s) ajouté(s)` : 'Tous les modèles sont déjà là'); };
  $('#exp').onclick = async () => {
    const name = `renfo-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Sauvegarde Renfo' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('#imp').onclick = () => $('#impF').click();
  $('#impF').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const d = JSON.parse(await f.text()); if (!d.exercises || !d.templates) throw 0; if (!await ask('Remplacer toutes les données actuelles par ce fichier ?', 'Importer', true)) return; S = d; load(); save(); render(); toast('Données importées'); }
    catch { toast('Fichier invalide'); }
  };
  $('#reset').onclick = async () => { if (await ask('Effacer toutes les données (séances, historique, exercices perso) ?', 'Tout effacer', true)) { localStorage.removeItem(KEY); load(); render(); toast('Réinitialisé'); } };
}

// ───────────────────────── AUDIO / VOICE / WAKE
const audio = {
  ctx: null,
  unlock() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iOS 17+ : joue même en mode silencieux
      if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const b = this.ctx.createBuffer(1, 1, 22050); const s = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.ctx.destination); s.start(0);
    } catch (e) {}
    try { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
  },
  beep(freq = 880, dur = .12, vol = .35) {
    if (!S.settings.beep || !this.ctx) return;
    try {
      const c = this.ctx, o = c.createOscillator(), g = c.createGain(); const t = c.currentTime;
      o.type = 'sine'; o.frequency.value = freq; o.connect(g); g.connect(c.destination);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.start(t); o.stop(t + dur + .02);
    } catch (e) {}
  },
};
let frVoice = null;
function pickVoice() { try { const v = speechSynthesis.getVoices(); frVoice = v.find(x => /fr[-_]FR/i.test(x.lang) && /Thomas|Amélie|Audrey|Aurélie|Marie/i.test(x.name)) || v.find(x => /^fr/i.test(x.lang)) || null; } catch (e) {} }
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text, force) {
  if ((!S.settings.voice && !force) || !('speechSynthesis' in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; if (frVoice) u.voice = frVoice; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) {}
}
let wakeLock = null;
async function wakeOn() { if (!S.settings.wake || !('wakeLock' in navigator)) return; try { wakeLock = await navigator.wakeLock.request('screen'); } catch (e) {} }
function wakeOff() { try { wakeLock && wakeLock.release(); } catch (e) {} wakeLock = null; }

// ───────────────────────── RUNNER
let R = null; // état de la séance en cours
function buildSteps(tpl) {
  const steps = [];
  const items = tpl.items.filter(it => exById(it.exId));
  if (S.settings.prep) steps.push({ type: 'prep', dur: S.settings.prep });
  items.forEach((it, ii) => {
    const ex = exById(it.exId);
    for (let s = 1; s <= it.sets; s++) {
      const base = { ii, ex, it, set: s, sets: it.sets };
      if (ex.uni && ex.mode === 'time') {
        steps.push({ ...base, type: 'work', side: 'Côté gauche', dur: it.duration });
        if (S.settings.switchSide) steps.push({ ...base, type: 'switch', dur: S.settings.switchSide });
        steps.push({ ...base, type: 'work', side: 'Côté droit', dur: it.duration, last: true });
      } else {
        steps.push({ ...base, type: 'work', side: ex.uni ? 'Chaque côté' : '', dur: ex.mode === 'time' ? it.duration : 0, last: true });
      }
      const isLast = ii === items.length - 1 && s === it.sets;
      if (!isLast && it.rest > 0) steps.push({ ...base, type: 'rest', dur: it.rest, between: s === it.sets });
    }
  });
  return { steps, items };
}

function startRun(tpl) {
  if (!tpl || !tpl.items.length) return;
  audio.unlock();
  const { steps, items } = buildSteps(tpl);
  if (!steps.some(s => s.type === 'work')) { toast('Séance vide'); return; }
  R = {
    tpl, steps, items, i: 0, startedAt: Date.now(), stepStart: performance.now(), pausedAt: 0, paused: false,
    lastBeep: null, halfSaid: false, doneSets: items.map(() => 0), timer: null,
  };
  const el = document.createElement('div'); el.id = 'runner'; document.body.appendChild(el);
  history.pushState({ run: 1 }, '');
  wakeOn();
  enterStep();
  R.timer = setInterval(tick, 200);
}

const curStep = () => R.steps[R.i];
const elapsed = () => ((R.paused ? R.pausedAt : performance.now()) - R.stepStart) / 1000;

function nextWorkAfter(i) { for (let k = i + 1; k < R.steps.length; k++) if (R.steps[k].type === 'work') return R.steps[k]; return null; }
function workLabel(st) { const ex = st.ex; return ex.mode === 'time' ? fmtDur(st.dur) : `${st.it.reps} répétitions`; }

function enterStep(silent) {
  const st = curStep(); R.lastBeep = null; R.halfSaid = false;
  $('#runner').classList.toggle('rest', st.type === 'rest' || st.type === 'switch' || st.type === 'prep');
  drawRunner(true);
  if (silent) return;
  if (st.type === 'prep') { const n = nextWorkAfter(-1); speak(`Préparez-vous. Premier exercice : ${n.ex.name}${n.it.variation ? ', ' + n.it.variation : ''}.`); }
  else if (st.type === 'work') {
    const v = st.it.variation ? `, ${st.it.variation}` : '';
    if (st.side === 'Côté droit') speak('Côté droit.');
    else speak(`${st.set === 1 ? st.ex.name + v + '. ' : ''}Série ${st.set} sur ${st.sets}. ${workLabel(st)}${st.side === 'Côté gauche' ? ', côté gauche' : st.side ? ', chaque côté' : ''}.`);
  }
  else if (st.type === 'switch') speak('Changez de côté.');
  else if (st.type === 'rest') { const n = nextWorkAfter(R.i); speak(`Repos, ${fmtDur(st.dur)}.${n && n.ii !== st.ii ? ' Ensuite : ' + n.ex.name + '.' : ''}`); }
}

function tick() {
  if (!R || R.paused) return;
  let st = curStep();
  if (st.dur) {
    let rem = st.dur - elapsed();
    // annonce mi-parcours
    if (st.type === 'work' && S.settings.announceHalf && st.dur >= 40 && !R.halfSaid && rem <= st.dur / 2 && rem > 4) { R.halfSaid = true; speak('Mi-parcours.'); }
    if (st.type === 'rest' && !R.halfSaid && st.dur >= 20 && rem <= 10 && rem > 4) { R.halfSaid = true; speak('Dix secondes.'); }
    const sec = Math.ceil(rem);
    if (sec <= 3 && sec >= 1 && R.lastBeep !== sec) { R.lastBeep = sec; audio.beep(880, .12); }
    if (rem <= 0) {
      // rattrape le temps écoulé si l'app était en arrière-plan
      let overflow = -rem;
      audio.beep(1320, .4);
      if (st.type === 'work') markDone(st);
      if (!advance()) return;
      st = curStep();
      while (st.dur && overflow > st.dur && st.type !== 'work') { overflow -= st.dur; if (!advance(true)) return; st = curStep(); }
      R.stepStart = performance.now() - Math.min(overflow, 2) * 1000;
      enterStep(overflow > 3);
      flash();
    }
  }
  drawTimer();
}

function markDone(st) { if (st.last) R.doneSets[st.ii] = Math.max(R.doneSets[st.ii], st.set); }
function advance(silent) {
  if (R.i >= R.steps.length - 1) { finishRun(true); return false; }
  R.i++; R.stepStart = performance.now(); if (R.paused) R.pausedAt = R.stepStart;
  return true;
}
function flash() { const el = $('#runner'); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }

function drawRunner() {
  const st = curStep(); const el = $('#runner');
  const totalWork = R.steps.filter(s => s.type === 'work').length;
  const doneWork = R.steps.slice(0, R.i).filter(s => s.type === 'work').length;
  const show = st.type === 'work' ? st : nextWorkAfter(R.i) || st;
  const ex = show.ex; const it = show.it;
  const phase = { prep: 'Préparation', work: 'Effort', rest: st.between ? 'Repos · exercice suivant' : 'Repos', switch: 'Changement de côté' }[st.type];
  const isReps = st.type === 'work' && !st.dur;
  const nxt = st.type === 'work' ? nextWorkAfter(R.i) : null;
  el.innerHTML = `
    <div class="r-top"><button class="iconbtn" id="rClose" aria-label="Quitter">${I.x}</button><div class="prog num">Exercice ${show.ii + 1}/${R.items.length} · <span id="rTot">${fmtT((Date.now() - R.startedAt) / 1000)}</span></div><button class="iconbtn" id="rList" aria-label="Liste" style="font-weight:800;font-size:13px">${doneWork}/${totalWork}</button></div>
    <div class="r-bar"><i style="width:${doneWork / totalWork * 100}%"></i></div>
    <div class="r-main">
      <div class="r-phase" style="${st.type === 'work' ? `color:${CATS[ex.cat].color}` : ''}">${phase}</div>
      <div class="r-name">${st.type === 'work' ? '' : '<span class="mut" style="font-size:16px;font-weight:600;display:block;margin-bottom:4px">' + (st.type === 'switch' ? 'Ensuite' : 'À suivre') + '</span>'}${esc(ex.name)}</div>
      ${it.variation ? `<div class="r-var">${esc(it.variation)}</div>` : ''}
      <div class="r-set num">Série ${show.set}/${show.sets}${show.side ? ' · ' + show.side : ''}${it.weight ? ' · ' + esc(it.weight) + ' kg' : ''}</div>
      <div class="ring"><svg viewBox="0 0 120 120"><circle class="bgc" cx="60" cy="60" r="52"/><circle class="fgc" id="rArc" cx="60" cy="60" r="52" stroke-dasharray="326.73" stroke-dashoffset="0"/></svg>
        <div class="ring-in">${isReps ? `<div class="ring-t num">${it.reps}</div><div class="ring-s">répétitions${st.side ? ' / côté' : ''} · <span id="rT">0:00</span></div>` : `<div class="ring-t num" id="rT">${fmtT(st.dur)}</div><div class="ring-s">${st.type === 'work' ? (ex.mode === 'time' ? 'restant' : '') : 'repos'}</div>`}</div></div>
      <div class="r-note">${st.type === 'work' && ex.note ? esc(ex.note) : ''}</div>
      ${st.type === 'rest' || st.type === 'prep' ? `<div class="r-adj"><button class="btn sm" data-adj="-15">−15 s</button><button class="btn sm" data-adj="15">+15 s</button></div>` : ''}
    </div>
    ${nxt && st.type === 'work' ? `<div class="r-next"><i class="dot" style="background:${CATS[nxt.ex.cat].color}"></i><div class="nm"><small>Ensuite</small><b>${nxt.ii !== st.ii ? esc(nxt.ex.name) : 'Série ' + nxt.set + '/' + nxt.sets + (nxt.side ? ' · ' + nxt.side : '')}</b></div><span class="small mut num">${R.steps[R.i + 1]?.type === 'rest' ? 'repos ' + fmtShort(R.steps[R.i + 1].dur) : ''}</span></div>` : ''}
    <div class="r-ctrl">
      <button class="side" id="rPrev" aria-label="Précédent">${I.prev}</button>
      ${isReps ? `<button class="mainb" id="rDone">${I.check} Série faite</button>` : `<button class="mainb" id="rPause">${R.paused ? I.play + ' Reprendre' : I.pause + ' Pause'}</button>`}
      <button class="side" id="rNext" aria-label="Suivant">${I.next}</button>
    </div>`;
  $('#rClose').onclick = async () => { const wasPaused = R.paused; if (!wasPaused) togglePause(); if (await ask('Arrêter la séance ? Ce qui a été fait sera enregistré.', 'Arrêter', true)) finishRun(false); else if (!wasPaused) togglePause(); };
  $('#rPrev').onclick = () => goPrev();
  $('#rNext').onclick = () => { const s = curStep(); if (s.type === 'work' && !s.dur) markDone(s); if (advance()) enterStep(); };
  $('#rList').onclick = () => showRunList();
  const p = $('#rPause'); if (p) p.onclick = togglePause;
  const dn = $('#rDone'); if (dn) dn.onclick = () => { audio.beep(1320, .2); markDone(curStep()); if (advance()) { enterStep(); flash(); } };
  $$('[data-adj]', el).forEach(b => b.onclick = () => { const s = curStep(); const d = +b.dataset.adj; s.dur = Math.max(1, s.dur + d); if (d < 0 && s.dur - elapsed() < 1) s.dur = Math.ceil(elapsed()) + 1; drawTimer(); });
  drawTimer();
}
function drawTimer() {
  if (!R) return; const st = curStep();
  const t = $('#rT'); const arc = $('#rArc'); const tot = $('#rTot');
  if (tot) tot.textContent = fmtT((Date.now() - R.startedAt) / 1000);
  if (st.dur) {
    const rem = Math.max(0, st.dur - elapsed());
    if (t) t.textContent = fmtT(Math.ceil(rem));
    if (arc) arc.style.strokeDashoffset = (326.73 * (1 - rem / st.dur)).toFixed(1);
  } else {
    if (t) t.textContent = fmtT(elapsed());
    if (arc) arc.style.strokeDashoffset = '0';
  }
}
function togglePause() {
  if (!R) return;
  if (R.paused) { R.stepStart += performance.now() - R.pausedAt; R.paused = false; }
  else { R.pausedAt = performance.now(); R.paused = true; try { speechSynthesis.cancel(); } catch (e) {} }
  $('#runner').classList.toggle('paused', R.paused);
  const p = $('#rPause'); if (p) p.innerHTML = R.paused ? I.play + ' Reprendre' : I.pause + ' Pause';
}
function goPrev() {
  // si on est dans les 3 premières secondes, reculer ; sinon redémarrer l'étape
  if (elapsed() > 3 || R.i === 0) { R.stepStart = performance.now(); if (R.paused) R.pausedAt = R.stepStart; enterStep(true); return; }
  R.i--; while (R.i > 0 && (curStep().type === 'rest' || curStep().type === 'switch')) R.i--;
  R.stepStart = performance.now(); if (R.paused) R.pausedAt = R.stepStart; enterStep();
}
function showRunList() {
  const wasPaused = R.paused; if (!wasPaused) togglePause();
  const sh = sheet({ title: 'Déroulé de la séance', left: '<button class="btn" data-close>Fermer</button>', auto: false });
  const cur = curStep();
  sh.body.innerHTML = `<p class="small mut" style="margin-bottom:12px">Touchez un exercice pour y aller directement.</p><div class="group">${R.items.map((it, ii) => {
    const ex = exById(it.exId);
    const on = cur.ii === ii;
    return `<div class="exrow" data-go="${ii}" style="${on ? 'background:var(--card2)' : ''}"><i class="dot" style="background:${CATS[ex.cat].color}"></i><div class="nm"><b>${esc(ex.name)}</b><span>${itemSummary(it, ex)}${it.variation ? ' · ' + esc(it.variation) : ''}</span></div><span class="small num ${R.doneSets[ii] >= it.sets ? '' : 'mut'}" style="${R.doneSets[ii] >= it.sets ? 'color:var(--acc)' : ''}">${R.doneSets[ii]}/${it.sets}</span></div>`;
  }).join('')}</div>`;
  sh.body.onclick = e => {
    const r = e.target.closest('[data-go]'); if (!r) return;
    const ii = +r.dataset.go; const k = R.steps.findIndex(s => s.type === 'work' && s.ii === ii && s.set === R.doneSets[ii] + 1) ;
    R.i = k >= 0 ? k : R.steps.findIndex(s => s.type === 'work' && s.ii === ii);
    R.stepStart = performance.now(); R.paused = false; $('#runner').classList.remove('paused');
    sh.close(); enterStep();
  };
  const obs = new MutationObserver(() => { if (!document.body.contains(sh.el)) { obs.disconnect(); if (!wasPaused && R && R.paused) togglePause(); } });
  obs.observe($('#layer'), { childList: true });
}

function finishRun(completed) {
  if (!R) return;
  clearInterval(R.timer); wakeOff();
  const duration = Math.round((Date.now() - R.startedAt) / 1000);
  const total = R.items.reduce((a, it) => a + it.sets, 0);
  const done = R.doneSets.reduce((a, n) => a + n, 0);
  const entry = {
    id: uid(), date: R.startedAt, name: R.tpl.name || 'Séance', tplId: R.tpl.id, duration, total, done, feel: 0, note: '',
    items: R.items.map((it, ii) => { const ex = exById(it.exId); return { name: ex.name, cat: ex.cat, variation: it.variation, weight: it.weight, sets: it.sets, done: R.doneSets[ii], summary: itemSummary(it, ex) }; }),
  };
  const el = $('#runner'); el.classList.remove('rest', 'paused');
  if (done === 0 && !completed) { el.remove(); R = null; return; }
  S.history.push(entry); save();
  if (completed) speak('Séance terminée. Bravo !');
  el.innerHTML = `<div class="done">
    <div style="font-size:56px">${completed ? '🏁' : '✋'}</div>
    <h2>${completed ? 'Séance terminée' : 'Séance arrêtée'}</h2>
    <div class="stats" style="margin:0"><div class="stat"><b class="num">${fmtDur(duration)}</b><span>durée</span></div><div class="stat"><b class="num">${done}/${total}</b><span>séries</span></div><div class="stat"><b class="num">${R.items.length}</b><span>exercices</span></div></div>
    <div><div class="mut small" style="margin-bottom:10px;font-weight:600">Ressenti</div><div class="feel">${['😫', '😕', '🙂', '😀', '🔥'].map((f, i) => `<button data-f="${i + 1}">${f}</button>`).join('')}</div></div>
    <textarea class="inp" id="dNote" placeholder="Note (douleur, charge, sensations…)" style="min-height:70px"></textarea>
  </div><button class="btn acc block" id="dOk" style="height:56px">Terminer</button>`;
  $$('[data-f]', el).forEach(b => b.onclick = () => { entry.feel = +b.dataset.f; $$('[data-f]', el).forEach(x => x.classList.toggle('on', x === b)); save(); });
  $('#dNote').oninput = e => { entry.note = e.target.value; save(); };
  $('#dOk').onclick = () => { el.remove(); R = null; tab = 'history'; $$('.tab').forEach(x => x.classList.toggle('on', x.dataset.tab === 'history')); render(); };
  R.timer = null;
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && R && R.timer) { wakeOn(); try { audio.ctx && audio.ctx.resume(); } catch (e) {} tick(); }
});
window.addEventListener('popstate', () => { if (R && R.timer) { history.pushState({ run: 1 }, ''); } });

// ───────────────────────── Boot
load();
render();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__renfo = { get S() { return S; }, get R() { return R; } };
})();
