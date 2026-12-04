'use strict';
const T = TRIP;
const N = T.days.length;
const $ = id => document.getElementById(id);

// ---------- 儲存 ----------
const KEY = 'kansai26-';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(KEY + k)) ?? d } catch { return d } };
const save = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true } catch { return false } };

// ---------- 小工具 ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const map = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q + ' Japan');
const link = q => `<a href="${map(q)}" target="_blank" rel="noopener">Google Maps ↗</a>`;
const status = t => { $('status').textContent = t };
function parts(s) { const i = s.indexOf('｜'); return i < 0 ? ['待定', s] : [s.slice(0, i), s.slice(i + 1)] }
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- 今天（以日本時間計算；網址加 ?today=2026-12-17 可測試） ----------
const todayOverride = (q => q && /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : null)(new URLSearchParams(location.search).get('today'));
function tokyoToday() {
  if (todayOverride) return todayOverride;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
const today = tokyoToday();
const todayIdx = T.days.findIndex(d => d.date === today);
function showCountdown() {
  const first = T.days[0].date, last = T.days[N - 1].date, el = $('countdown');
  if (todayIdx >= 0) el.textContent = `旅程第 ${todayIdx + 1} 天 · 今天 ${T.days[todayIdx].md}`;
  else if (today < first) {
    if (todayOverride) { el.textContent = `距離出發還有 ${Math.round((Date.parse(first) - Date.parse(today)) / 864e5)} 天`; return }
    // 倒數到 12/13 00:00（日本時間），每秒更新
    const target = Date.parse(first + 'T00:00:00+09:00'), pad = n => String(n).padStart(2, '0');
    const tick = () => {
      const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      if (s === 0) { clearInterval(timer); location.reload(); return }
      el.textContent = `距離出發還有 ${Math.floor(s / 86400)} 天 ${pad(Math.floor(s / 3600) % 24)}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
    };
    const timer = setInterval(tick, 1000);
    tick();
  }
  else if (today > last) el.textContent = '旅程已結束 ✦';
}

// ---------- 狀態 ----------
$('night').value = load('night', 'lantern');
$('city').value = load('city', '海遊館');
let custom = load('custom-v3', {});
// 舊版沒有記錄 custom-base；舊版的預設行程就是 planVersion 5
let customBase = load('custom-base', null) ?? (Object.keys(custom).length ? 5 : T.planVersion);
let opened = new Set([todayIdx >= 0 ? todayIdx : 0]);
let current = [], editing = false, draft = null;
const mode = () => $('night').value + '/' + $('city').value;

// ---------- 行程 ----------
function defaultDay(i) {
  return T.variant(i, $('night').value, $('city').value) ?? { title: T.days[i].title, slots: T.days[i].slots };
}

function slotHTML(s, i, j) {
  const [time, name] = parts(s);
  if (!editing) return `<div class="slot" data-index="${j}"><span class="slottext"><span class="viewtime">${esc(time)}</span><span>${esc(name)}</span></span></div>`;
  const moves = T.days.map((d, k) => k === i ? '' : `<option value="${k}">${d.md}</option>`).join('');
  return `<div class="slot" data-index="${j}">
    <span class="grip" aria-label="拖曳景點">⋮⋮</span>
    <span class="slottext">
      <input class="timeedit" aria-label="行程時間" value="${esc(time)}" placeholder="09:00 或待定">
      <input class="nameedit" aria-label="行程名稱" value="${esc(name)}" placeholder="輸入行程名稱">
    </span>
    <select class="move" aria-label="移動景點"><option value="">移動</option><option value="up">上移</option><option value="down">下移</option>${moves}</select>
    <button class="remove" aria-label="刪除行程">×</button>
  </div>`;
}

function render() {
  current = [];
  $('days').innerHTML = T.days.map((d, i) => {
    let { title, slots } = defaultDay(i);
    slots = (editing ? draft?.[i] : custom[mode()]?.[i]) ?? slots;
    current[i] = [...slots];
    const isToday = i === todayIdx;
    const hotel = d.hotel === null ? '' : `<p class="hotel">住宿｜${esc(T.hotels[d.hotel].name)}</p>`;
    return `<details data-i="${i}" ${opened.has(i) ? 'open' : ''} ${isToday ? 'class="today"' : ''}>
      <summary><span class="date">DEC<b>${d.md.slice(3)}</b>週${d.dow}</span>
        <span><small class="muted">DAY ${i + 1}</small>${isToday ? '<span class="badge">TODAY</span>' : ''}<br>${esc(title)}</span></summary>
      <div style="margin-top:14px">
        <div class="dropzone" data-day="${i}">${slots.map((s, j) => slotHTML(s, i, j)).join('')}</div>
        ${editing ? `<button class="add" data-day="${i}">＋ 新增行程</button>` : ''}
        ${hotel}
      </div>
    </details>`;
  }).join('');
  document.querySelectorAll('#days details').forEach(el => el.addEventListener('toggle', () => {
    el.open ? opened.add(+el.dataset.i) : opened.delete(+el.dataset.i);
    syncExpand();
  }));
  syncExpand();
  $('updatebar').hidden = !(Object.keys(custom).length && customBase !== T.planVersion);
}

function syncExpand() { $('expand').textContent = opened.size === N ? '收合全部' : '展開全部' }

// ---------- 編輯 ----------
function persist() { draft = current.map(a => [...a]); render() }
function moveItem(a, b, c, d) {
  if (a === c && b === d) return;
  const item = current[a].splice(b, 1)[0];
  if (a === c && d > b) d--;
  current[c].splice(Math.max(0, d), 0, item);
  opened.add(c);
  persist();
}
const rowPos = el => { const row = el.closest('.slot'); return [row, +row.closest('.dropzone').dataset.day, +row.dataset.index] };

$('days').addEventListener('input', e => {
  if (!editing || !e.target.matches('.timeedit,.nameedit')) return;
  const [row, a, b] = rowPos(e.target);
  current[a][b] = row.querySelector('.timeedit').value.replaceAll('｜', ' / ') + '｜' + row.querySelector('.nameedit').value;
  draft = current.map(x => [...x]);
});
$('days').addEventListener('click', e => {
  if (!editing) return;
  if (e.target.matches('.add')) {
    const a = +e.target.dataset.day;
    current[a].push('待定｜'); opened.add(a); persist();
    document.querySelector(`.dropzone[data-day="${a}"] .slot:last-child .nameedit`)?.focus();
  }
  if (e.target.matches('.remove')) {
    const [, a, b] = rowPos(e.target);
    current[a].splice(b, 1); persist();
  }
});
$('days').addEventListener('change', e => {
  if (!editing || !e.target.matches('.move')) return;
  const [, a, b] = rowPos(e.target), v = e.target.value;
  if (v === 'up' && b > 0) moveItem(a, b, a, b - 1);
  else if (v === 'down' && b < current[a].length - 1) moveItem(a, b, a, b + 2);
  else if (v !== '' && v !== 'up' && v !== 'down') moveItem(a, b, +v, current[+v].length);
  else e.target.value = '';
});

function controls() {
  for (const id of ['commit', 'cancel', 'restore']) $(id).hidden = !editing;
  $('edit').hidden = editing;
  for (const id of ['night', 'city', 'share', 'export', 'backup', 'importbtn']) $(id).disabled = editing;
  $('hint').textContent = editing ? '編輯模式：拖拉、修改時間與名稱、新增或刪除行程。完成後按儲存變更。' : '瀏覽模式：按「編輯行程」即可調整。';
}
$('edit').onclick = () => {
  draft = current.map(a => [...a]); editing = true;
  opened = new Set(T.days.map((_, i) => i));
  controls(); render(); status('尚未儲存的修改不會影響原行程。');
};
$('cancel').onclick = () => { editing = false; draft = null; controls(); render(); status('已取消本次修改。') };
$('commit').onclick = () => {
  if (current.some(a => a.some(s => !parts(s)[1].trim()))) { status('請填寫所有行程名稱，或刪除空白行程。'); return }
  custom[mode()] = current.map(a => a.map(s => (parts(s)[0].trim() || '待定') + '｜' + parts(s)[1].trim()));
  customBase = T.planVersion;
  const ok = save('custom-v3', custom) && save('custom-base', customBase);
  editing = false; draft = null; controls(); render();
  status(ok ? '已儲存變更（此瀏覽器）。要給旅伴看，請按「分享行程連結」。' : '已更新本頁，但瀏覽器不允許永久儲存；請備份 JSON。');
};
$('restore').onclick = () => { if (confirm('恢復目前方案的原始行程？')) { draft = null; render(); draft = current.map(a => [...a]) } };
window.addEventListener('beforeunload', e => { if (editing) { e.preventDefault(); e.returnValue = '' } });

// ---------- 拖拉 ----------
let drag = null;
$('days').addEventListener('pointerdown', e => {
  const grip = e.target.closest('.grip');
  if (!editing || !grip || e.button !== 0) return;
  e.preventDefault();
  const [row, a, b] = rowPos(grip);
  const ghost = document.createElement('div');
  ghost.className = 'ghost';
  ghost.textContent = row.querySelector('.timeedit').value + '｜' + row.querySelector('.nameedit').value;
  document.body.append(ghost);
  row.classList.add('dragging');
  drag = { a, b, row, ghost, id: e.pointerId };
  grip.setPointerCapture(e.pointerId);
  updateDrag(e);
});
function updateDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  drag.ghost.style.left = Math.min(e.clientX + 12, innerWidth - 160) + 'px';
  drag.ghost.style.top = (e.clientY + 12) + 'px';
  document.querySelectorAll('.target').forEach(x => x.classList.remove('target'));
  const el = document.elementFromPoint(e.clientX, e.clientY), zone = el?.closest('.dropzone'), row = el?.closest('.slot');
  drag.dest = null;
  if (zone) {
    const c = +zone.dataset.day;
    const d = row ? +row.dataset.index + (e.clientY > row.getBoundingClientRect().top + row.offsetHeight / 2 ? 1 : 0) : current[c].length;
    drag.dest = [c, d];
    (row || zone).classList.add('target');
  }
  if (e.clientY > innerHeight - 85) window.scrollBy(0, 18);
  if (e.clientY < 85) window.scrollBy(0, -18);
}
function finish(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const x = drag; drag = null;
  x.ghost.remove(); x.row.classList.remove('dragging');
  document.querySelectorAll('.target').forEach(y => y.classList.remove('target'));
  if (e.type === 'pointerup' && x.dest) moveItem(x.a, x.b, ...x.dest);
}
document.addEventListener('pointermove', updateDrag);
document.addEventListener('pointerup', finish);
document.addEventListener('pointercancel', finish);

// ---------- 分享連結、備份、匯入 ----------
// 格式：{ v:1, base, night, city, custom }；連結為 #plan=z<deflate+base64url>（不支援壓縮的瀏覽器用 j<base64url>）
const payload = () => ({ v: 1, base: customBase, night: $('night').value, city: $('city').value, custom });
function b64enc(bytes) { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') }
function b64dec(s) { return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) }
async function pipe(bytes, Stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw'))).arrayBuffer()) }
async function encodePlan(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  if ('CompressionStream' in window) { try { return 'z' + b64enc(await pipe(bytes, CompressionStream)) } catch { } }
  return 'j' + b64enc(bytes);
}
async function decodePlan(s) {
  let bytes = b64dec(s.slice(1));
  if (s[0] === 'z') bytes = await pipe(bytes, DecompressionStream);
  return JSON.parse(new TextDecoder().decode(bytes));
}
function validPlan(p) {
  if (!p || typeof p !== 'object' || typeof p.custom !== 'object' || p.custom === null) return false;
  return Object.values(p.custom).every(days => Array.isArray(days) && days.length === N &&
    days.every(day => Array.isArray(day) && day.every(s => typeof s === 'string')));
}
function applyPlan(p, msg) {
  if (!validPlan(p)) { status('內容格式不正確，未套用。'); return }
  custom = p.custom;
  customBase = Number.isInteger(p.base) ? p.base : T.planVersion;
  for (const id of ['night', 'city']) {
    if ([...$(id).options].some(o => o.value === p[id])) { $(id).value = p[id]; save(id, p[id]) }
  }
  const ok = save('custom-v3', custom) && save('custom-base', customBase);
  render();
  status(ok ? msg : msg + '（瀏覽器不允許永久儲存，重新整理後會消失）');
}

$('share').onclick = async () => {
  const url = location.href.split(/[?#]/)[0] + '#plan=' + await encodePlan(payload());
  if (navigator.share) {
    try { await navigator.share({ title: document.title, text: '關西聖誕旅行行程', url }); return }
    catch (e) { if (e.name === 'AbortError') return }
  }
  try { await navigator.clipboard.writeText(url); status('已複製分享連結。旅伴打開連結後，就會看到同一份行程。') }
  catch { prompt('複製這個連結傳給旅伴：', url) }
};
async function importFromHash() {
  const m = location.hash.match(/^#plan=([jz][\w-]+)$/);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  if (editing) { status('請先儲存或取消目前的編輯，再打開分享連結。'); return }
  let p;
  try { p = await decodePlan(m[1]) } catch { status('分享連結無法讀取，可能複製得不完整。'); return }
  if (confirm('要套用分享的行程嗎？這會取代此瀏覽器目前的自訂行程與方案選擇。')) applyPlan(p, '已套用分享的行程。');
}
window.addEventListener('hashchange', importFromHash);

$('export').onclick = () => download('Kansai_itinerary.txt',
  T.days.map((d, i) => `${d.md}（${d.dow}）\n` + current[i].join('\n')).join('\n\n'), 'text/plain;charset=utf-8');
$('backup').onclick = () => download('Kansai_itinerary_backup.json', JSON.stringify(payload(), null, 2), 'application/json');
$('importbtn').onclick = () => $('importfile').click();
$('importfile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  let p;
  try { p = JSON.parse(await f.text()) } catch { status('檔案不是有效的 JSON。'); return }
  if (confirm('匯入備份會取代此瀏覽器目前的自訂行程，確定嗎？')) applyPlan(p, '已匯入備份。');
};

// ---------- 版本提示 ----------
$('usenew').onclick = () => {
  custom = {}; customBase = T.planVersion;
  save('custom-v3', custom); save('custom-base', customBase);
  render(); status('已改用新版原始行程。');
};
$('keepmine').onclick = () => { customBase = T.planVersion; save('custom-base', customBase); render() };

// ---------- 其他控制 ----------
$('night').onchange = () => { save('night', $('night').value); render() };
$('city').onchange = () => { save('city', $('city').value); render() };
$('expand').onclick = () => {
  const all = opened.size === N;
  opened = new Set(all ? [] : T.days.map((_, i) => i));
  document.querySelectorAll('#days details').forEach(d => d.open = !all);
  syncExpand();
};
$('nav').onclick = e => {
  const t = e.target.dataset.tab;
  if (!t) return;
  document.querySelectorAll('main section').forEach(s => s.hidden = s.id !== t);
  document.querySelectorAll('nav button').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === t);
    if (b.dataset.tab === t) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
};
const setNavH = () => {
  document.documentElement.style.setProperty('--navh', $('nav').offsetHeight + 'px');
  document.documentElement.style.setProperty('--barh', document.querySelector('.editbar').offsetHeight + 'px');
};
addEventListener('resize', setNavH);

// ---------- 靜態區塊 ----------
$('eventlist').innerHTML = T.events.map(e => `<article><small class="muted">${e[1]} 建議造訪 · 待確認</small><h3>${esc(e[0])}</h3>${link(e[2])}</article>`).join('');
$('hotels').innerHTML = T.hotels.map(h => `<article><small>${h.dates}</small><h3>${esc(h.name)}</h3>${link(h.map)}</article>`).join('');
$('routes').innerHTML = T.routes.map(r => `<article><h3>${esc(r[0])}</h3>${esc(r[1])}</article>`).join('');

// ---------- 準備清單（以 id 儲存；舊版存的是索引，第一次載入時轉換） ----------
let done = new Set(load('tasks-v2', null) ?? load('tasks', []).map(i => T.tasks[i]?.id).filter(Boolean));
const saveTasks = () => save('tasks-v2', [...done]);
function checklist() {
  const n = T.tasks.filter(t => done.has(t.id)).length;
  $('count').textContent = `${n} / ${T.tasks.length} 已完成`;
  $('progress').max = T.tasks.length;
  $('progress').value = n;
  $('tasks').innerHTML = T.tasks.map(t => `<label><input type="checkbox" data-task="${t.id}" ${done.has(t.id) ? 'checked' : ''}> ${esc(t.text)}</label>`).join('')
    + (n === T.tasks.length ? '<p class="allset">🎄 全部準備完成，出發吧！</p>' : '');
}
$('tasks').onchange = e => {
  const id = e.target.dataset.task, box = e.target.getBoundingClientRect();
  e.target.checked ? done.add(id) : done.delete(id);
  saveTasks(); checklist();
  if (!e.target.checked) return;
  FX.burst(box.left + box.width / 2, box.top + box.height / 2, 14, 'star');
  if (T.tasks.every(t => done.has(t.id))) FX.celebrate();
};
$('snowtoggle').onclick = () => FX.toggle();
$('reset').onclick = () => { done.clear(); saveTasks(); checklist() };

// ---------- 啟動 ----------
setNavH();
showCountdown();
render();
checklist();
saveTasks();
if (todayIdx >= 0) document.querySelector(`#days details[data-i="${todayIdx}"]`)?.scrollIntoView({ block: 'start' });
importFromHash();

// 離線：GitHub Pages（https）或 localhost 才能註冊 service worker
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
