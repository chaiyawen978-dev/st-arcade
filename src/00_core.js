// 游戏厅：和当前角色一对一玩小游戏。小窗 / 全屏 / 收起成小圆点；连酒馆主 API 或自填 API。
(function () {
'use strict';
if (window.GA && window.GA.__core) return;
const MODULE = 'stArcade';
const VERSION = '1.0.0';
const NAME = '游戏厅';

/* ---------------- 工具 ---------------- */
const ctx = () => SillyTavern.getContext();
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = html => { const t = document.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const svg = (paths, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
const IC = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    unfull: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
    min: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    pad: '<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7.5 11v3M6 12.5h3"/><circle cx="15.5" cy="11.5" r=".6" fill="currentColor"/><circle cx="17.5" cy="13.5" r=".6" fill="currentColor"/>',
};

/* ---------------- 设置 ---------------- */
function S() {
    const all = ctx().extensionSettings;
    if (!all[MODULE] || typeof all[MODULE] !== 'object') all[MODULE] = {};
    const s = all[MODULE];
    if (!s.api || typeof s.api !== 'object') s.api = {};
    const a = s.api;
    if (a.mode !== 'custom') a.mode = 'st';
    a.url = a.url || ''; a.key = a.key || ''; a.model = a.model || '';
    if (typeof a.temp !== 'number') a.temp = 0.9;
    if (!Array.isArray(a.models)) a.models = [];
    if (!s.win || typeof s.win !== 'object') s.win = {};
    if (!s.data || typeof s.data !== 'object') s.data = {};
    return s;
}
const save = () => { try { ctx().saveSettingsDebounced(); } catch (e) { /* ignore */ } };

/* ---------------- 角色 ---------------- */
function curChar() {
    const c = ctx();
    let ch = null;
    if (c.characterId !== undefined && c.characterId !== null && c.characters) ch = c.characters[c.characterId];
    if (!ch && c.groupId && c.groups) {
        const g = c.groups.find(x => x.id === c.groupId);
        const av = g && g.members && g.members[0];
        if (av) ch = c.characters.find(x => x.avatar === av);
    }
    if (!ch) return null;
    const avatar = ch.avatar && ch.avatar !== 'none' ? `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}` : '';
    const clip = (t, n) => { t = String(t || '').replace(/\{\{char\}\}/gi, ch.name).replace(/\{\{user\}\}/gi, c.name1 || '你').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
    const persona = [clip(ch.description || ch.data?.description, 1600), clip(ch.personality || ch.data?.personality, 400)].filter(Boolean).join('\n');
    return { id: ch.avatar, name: ch.name || 'TA', avatar, persona };
}
function curUser() { return { name: ctx().name1 || '你' }; }

/* ---------------- AI ---------------- */
function cleanAI(t) {
    t = String(t || '');
    t = t.replace(/<think(ing)?>[\s\S]*?<\/think(ing)?>/gi, '').replace(/^[\s\S]*?<\/think(ing)?>/i, '');
    return t.trim();
}
function sysPrompt(gameName) {
    const ch = curChar() || { name: 'TA', persona: '' };
    const u = curUser().name;
    return `你是「${ch.name}」，正在和「${u}」一对一玩小游戏「${gameName || '小游戏'}」。\n` +
        (ch.persona ? `【${ch.name}的人设】\n${ch.persona}\n` : '') +
        `要求：始终用${ch.name}本人的口吻和性格说话，称呼对方时用对方的名字或你们之间自然的称呼；说话简短自然，像当面聊天；不要旁白、不要动作描写括号、不要解释规则，除非任务要求。`;
}
async function callAI(task, opt = {}) {
    const s = S();
    const sys = sysPrompt(opt.game);
    const max = opt.maxTokens || 300;
    if (GA._mockAI) return cleanAI(await GA._mockAI(task, sys, opt));
    if (s.api.mode === 'custom') {
        if (!s.api.url || !s.api.model) throw new Error('自定义 API 还没填好（地址和模型）');
        const r = await fetch(apiBase(s.api.url) + '/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...(s.api.key ? { Authorization: 'Bearer ' + s.api.key } : {}) },
            body: JSON.stringify({ model: s.api.model, temperature: s.api.temp, max_tokens: max, stream: false, messages: [{ role: 'system', content: sys }, { role: 'user', content: task }] }),
        });
        if (!r.ok) throw new Error('API 返回 ' + r.status);
        const j = await r.json();
        return cleanAI(j?.choices?.[0]?.message?.content ?? j?.choices?.[0]?.text ?? '');
    }
    const c = ctx();
    if (typeof c.generateRaw !== 'function') throw new Error('这个版本的酒馆不支持');
    const out = await c.generateRaw({ prompt: task, systemPrompt: sys, responseLength: max, trimNames: true });
    return cleanAI(out);
}
let aiBusy = 0;
async function ai(task, opt = {}) {
    aiBusy++;
    try { return await callAI(task, opt); }
    catch (e) {
        console.warn('[游戏厅] AI', e);
        if (!opt.quiet) toast('AI 没回应：' + (e && e.message || e) + '，先用内置台词');
        return '';
    } finally { aiBusy--; }
}
function parseJSON(t) {
    t = String(t || '').replace(/```(json)?/gi, '');
    const a = t.indexOf('{'), b = t.indexOf('[');
    const st = a < 0 ? b : b < 0 ? a : Math.min(a, b);
    if (st < 0) return null;
    const open = t[st], close = open === '{' ? '}' : ']';
    const en = t.lastIndexOf(close);
    if (en <= st) return null;
    try { return JSON.parse(t.slice(st, en + 1)); } catch (e) { return null; }
}
async function aiJSON(task, fallback = null, opt = {}) {
    const t = await ai(task + '\n\n只输出 JSON，不要任何其他文字。', { maxTokens: 600, ...opt });
    const j = parseJSON(t);
    return j == null ? fallback : j;
}
function apiBase(u) { u = String(u || '').trim().replace(/\/+$/, ''); u = u.replace(/\/chat\/completions$/, ''); if (!/\/v\d+$/.test(u) && !/\/v\d+\//.test(u + '/')) u += '/v1'; return u; }
async function fetchModels(url, key) {
    const r = await fetch(apiBase(url) + '/models', { headers: key ? { Authorization: 'Bearer ' + key } : {} });
    if (!r.ok) throw new Error('返回 ' + r.status);
    const j = await r.json();
    const arr = Array.isArray(j) ? j : (j.data || j.models || []);
    return arr.map(m => typeof m === 'string' ? m : (m.id || m.name)).filter(Boolean).sort();
}

/* ---------------- 提示 ---------------- */
function toast(msg) {
    const box = root && root.querySelector('.ga-toasts');
    if (!box) { try { window.toastr?.info(msg); } catch (e) { /* ignore */ } return; }
    const t = el(`<div class="ga-toast">${esc(msg)}</div>`);
    box.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2300);
    setTimeout(() => t.remove(), 2700);
}

/* ---------------- 游戏注册 ---------------- */
const GAMES = [];
function reg(g) {
    if (!g || !g.id || typeof g.mount !== 'function') return;
    const i = GAMES.findIndex(x => x.id === g.id);
    if (i >= 0) GAMES.splice(i, 1, g); else GAMES.push(g);
    GAMES.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
    if (root && view === 'home') renderHome();
}

/* ---------------- 窗口 ---------------- */
let root = null, view = 'home', cleanup = null, curGame = null;
const isPhone = () => Math.min(window.innerWidth, screen.width || 9999) < 560;
function defaultRect() {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (isPhone()) { const w = vw - 20, h = Math.round(Math.min(vh * 0.62, 620)); return { x: 10, y: vh - h - 90, w, h }; }
    const w = 380, h = 600; return { x: vw - w - 24, y: Math.max(20, vh - h - 90), w, h };
}
function fitRect(r) {
    const vw = window.innerWidth, vh = window.innerHeight;
    const w = clamp(r.w || 380, 280, vw - 8), h = clamp(r.h || 560, 300, vh - 8);
    return { w, h, x: clamp(r.x ?? 10, 4 - w + 80, vw - 80), y: clamp(r.y ?? 10, 0, vh - 44) };
}
function applyMode() {
    if (!root) return;
    const s = S(), w = s.win;
    root.classList.toggle('full', w.mode === 'full');
    root.classList.toggle('mini', w.mode === 'mini');
    root.style.cssText = '';
    if (w.mode === 'mini') {
        const vw = window.innerWidth, vh = window.innerHeight;
        root.style.setProperty('left', clamp(w.bx ?? vw - 70, 4, vw - 56) + 'px', 'important');
        root.style.setProperty('top', clamp(w.by ?? vh * 0.55, 4, vh - 56) + 'px', 'important');
    } else if (w.mode !== 'full') {
        const r = fitRect(w.rect || defaultRect());
        w.rect = r;
        for (const [k, v] of [['left', r.x], ['top', r.y], ['width', r.w], ['height', r.h]]) root.style.setProperty(k, v + 'px', 'important');
    }
    const fb = root.querySelector('[data-ga=full]');
    if (fb) fb.innerHTML = svg(w.mode === 'full' ? IC.unfull : IC.full);
}
function setMode(m) { S().win.mode = m; save(); applyMode(); }

function shell() {
    return el(`<div id="ga_root" class="ga-root" role="dialog" aria-label="${NAME}">
  <button type="button" class="ga-bubble" data-ga="restore" aria-label="打开${NAME}">${svg(IC.pad)}</button>
  <div class="ga-win">
    <div class="ga-hd">
      <button type="button" class="ga-ib ga-back" data-ga="back" aria-label="返回">${svg(IC.back)}</button>
      <div class="ga-tt"><b class="ga-title">${NAME}</b></div>
      <button type="button" class="ga-ib" data-ga="set" aria-label="设置">${svg(IC.gear)}</button>
      <button type="button" class="ga-ib" data-ga="full" aria-label="全屏">${svg(IC.full)}</button>
      <button type="button" class="ga-ib" data-ga="min" aria-label="收起">${svg(IC.min)}</button>
      <button type="button" class="ga-ib" data-ga="close" aria-label="关闭">${svg(IC.close)}</button>
    </div>
    <div class="ga-say" hidden><i class="ga-sav"></i><div class="ga-sbub"></div></div>
    <div class="ga-body"></div>
    <div class="ga-toasts"></div>
    <div class="ga-rs" aria-hidden="true"></div>
  </div>
</div>`);
}
function open() {
    if (root && root.isConnected) { if (S().win.mode === 'mini') setMode('float'); return; }
    root = shell();
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    bindDrag();
    if (S().win.mode === 'mini') S().win.mode = 'float';
    applyMode();
    renderHome();
}
function close() {
    stopGame();
    root?.remove(); root = null; view = 'home';
}
function onClick(e) {
    const b = e.target.closest('[data-ga]');
    if (!b || !root.contains(b)) return;
    const a = b.dataset.ga;
    if (a === 'close') close();
    else if (a === 'min') { S().win.prev = S().win.mode === 'full' ? 'full' : 'float'; setMode('mini'); }
    else if (a === 'restore') { if (Date.now() - (dragEnd || 0) > 250) setMode(S().win.prev === 'full' ? 'full' : 'float'); }
    else if (a === 'full') setMode(S().win.mode === 'full' ? 'float' : 'full');
    else if (a === 'back') { if (view === 'home') return; renderHome(); }
    else if (a === 'set') renderSettings();
    else if (a === 'game') startGame(b.dataset.id);
}
let dragEnd = 0;
function bindDrag() {
    const hd = root.querySelector('.ga-hd'), rs = root.querySelector('.ga-rs'), bub = root.querySelector('.ga-bubble');
    const drag = (handle, kind) => {
        let st = null;
        handle.addEventListener('pointerdown', e => {
            if (kind === 'move' && e.target.closest('button')) return;
            const w = S().win;
            if (kind !== 'bubble' && w.mode !== 'float' && w.mode !== undefined) return;
            const r = root.getBoundingClientRect();
            st = { x: e.clientX, y: e.clientY, r, moved: false };
            try { handle.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        });
        handle.addEventListener('pointermove', e => {
            if (!st) return;
            const dx = e.clientX - st.x, dy = e.clientY - st.y;
            if (!st.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
            st.moved = true; e.preventDefault();
            const vw = window.innerWidth, vh = window.innerHeight;
            if (kind === 'move') {
                root.style.setProperty('left', clamp(st.r.left + dx, 4 - st.r.width + 80, vw - 80) + 'px', 'important');
                root.style.setProperty('top', clamp(st.r.top + dy, 0, vh - 44) + 'px', 'important');
            } else if (kind === 'size') {
                root.style.setProperty('width', clamp(st.r.width + dx, 280, vw - st.r.left - 2) + 'px', 'important');
                root.style.setProperty('height', clamp(st.r.height + dy, 300, vh - st.r.top - 2) + 'px', 'important');
            } else {
                root.style.setProperty('left', clamp(st.r.left + dx, 4, vw - 56) + 'px', 'important');
                root.style.setProperty('top', clamp(st.r.top + dy, 4, vh - 56) + 'px', 'important');
            }
        });
        const end = () => {
            if (!st) return;
            const moved = st.moved; st = null;
            if (!moved) return;
            dragEnd = Date.now();
            const r = root.getBoundingClientRect(), w = S().win;
            if (kind === 'bubble') { w.bx = r.left; w.by = r.top; } else w.rect = { x: r.left, y: r.top, w: r.width, h: r.height };
            save();
        };
        handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
    };
    drag(hd, 'move'); drag(rs, 'size'); drag(bub, 'bubble');
    hd.addEventListener('dblclick', e => { if (!e.target.closest('button')) setMode(S().win.mode === 'full' ? 'float' : 'full'); });
}
window.addEventListener('resize', () => { if (root) applyMode(); });

/* ---------------- 视图 ---------------- */
function setTitle(t) { const x = root?.querySelector('.ga-title'); if (x) x.textContent = t || NAME; }
function body() { return root.querySelector('.ga-body'); }
function setView(v) { view = v; root.classList.toggle('at-home', v === 'home'); }
function stopGame() {
    if (cleanup) { try { cleanup(); } catch (e) { console.warn(e); } }
    cleanup = null; curGame = null;
    hideSay();
}
function avatarHtml(ch, cls = '') {
    return `<i class="ga-av ${cls}">${ch && ch.avatar ? `<img src="${esc(ch.avatar)}" alt="">` : `<span>${esc((ch?.name || '?').slice(0, 1))}</span>`}</i>`;
}
function renderHome() {
    if (!root) return;
    stopGame(); setView('home'); setTitle(NAME);
    const ch = curChar();
    const b = body();
    b.scrollTop = 0;
    b.innerHTML = `<div class="ga-home">
  <div class="ga-who">${avatarHtml(ch)}<div><b>${ch ? esc(ch.name) : '还没有角色'}</b><span>${ch ? '和 TA 一对一' : '先打开一个角色的聊天'}</span></div></div>
  <div class="ga-grid">${GAMES.map(g => `<button type="button" class="ga-tile" data-ga="game" data-id="${esc(g.id)}"${ch ? '' : ' disabled'}>${svg(g.icon || IC.pad)}<b>${esc(g.name)}</b><span>${esc(g.desc || '')}</span></button>`).join('')}</div>
</div>`;
}
function renderSettings() {
    if (!root) return;
    stopGame(); setView('set'); setTitle('设置');
    const a = S().api;
    const b = body();
    b.innerHTML = `<div class="ga-set">
  <div class="ga-lab">AI 用哪个</div>
  <div class="ga-seg"><button type="button" data-m="st" class="${a.mode === 'st' ? 'on' : ''}">酒馆当前 API</button><button type="button" data-m="custom" class="${a.mode === 'custom' ? 'on' : ''}">自己填</button></div>
  <div class="ga-note" data-st>用酒馆里现在连着的那个 API 和模型，不用另外设置。</div>
  <div class="ga-cus" data-cus>
    <label class="ga-f"><span>API 地址</span><input type="url" data-k="url" placeholder="https://xxx.com/v1" value="${esc(a.url)}" autocomplete="off"></label>
    <label class="ga-f"><span>密钥</span><input type="password" data-k="key" placeholder="sk-…" value="${esc(a.key)}" autocomplete="off"></label>
    <label class="ga-f"><span>模型</span><input type="text" data-k="model" placeholder="手填，或点下面拉取" value="${esc(a.model)}" autocomplete="off"></label>
    <div class="ga-row2"><button type="button" class="ga-btn" data-act="models">拉取模型</button><button type="button" class="ga-btn" data-act="test">测试</button></div>
    <div class="ga-models" data-list></div>
    <label class="ga-f"><span>温度 <em data-tv>${a.temp.toFixed(2)}</em></span><input type="range" min="0" max="2" step="0.05" data-k="temp" value="${a.temp}"></label>
    <div class="ga-note">密钥只存在你这台设备的酒馆设置里。</div>
  </div>
  <div class="ga-row2 ga-test-st" data-st><button type="button" class="ga-btn" data-act="test">测试</button></div>
  <div class="ga-res" data-res></div>
</div>`;
    const sync = () => {
        const m = S().api.mode;
        b.querySelectorAll('[data-st]').forEach(x => { x.hidden = m !== 'st'; });
        b.querySelector('[data-cus]').hidden = m !== 'custom';
        b.querySelectorAll('.ga-seg button').forEach(x => x.classList.toggle('on', x.dataset.m === m));
    };
    sync();
    const listModels = arr => {
        const box = b.querySelector('[data-list]');
        if (!arr.length) { box.innerHTML = ''; return; }
        box.innerHTML = (arr.length > 12 ? '<input type="search" class="ga-ms" placeholder="搜索模型">' : '') + `<div class="ga-ml">${arr.map(m => `<button type="button" data-model="${esc(m)}" class="${m === S().api.model ? 'on' : ''}">${esc(m)}</button>`).join('')}</div>`;
        const q = box.querySelector('.ga-ms');
        if (q) q.addEventListener('input', () => { const v = q.value.toLowerCase(); box.querySelectorAll('[data-model]').forEach(x => { x.hidden = !x.dataset.model.toLowerCase().includes(v); }); });
    };
    if (a.models.length) listModels(a.models);
    const res = (t, ok) => { const r = b.querySelector('[data-res]'); r.textContent = t; r.className = 'ga-res ' + (ok ? 'ok' : ok === false ? 'bad' : ''); };
    b.addEventListener('input', e => {
        const k = e.target.dataset.k; if (!k) return;
        const api = S().api;
        if (k === 'temp') { api.temp = parseFloat(e.target.value); b.querySelector('[data-tv]').textContent = api.temp.toFixed(2); }
        else api[k] = e.target.value.trim();
        save();
    });
    b.addEventListener('click', async e => {
        const m = e.target.closest('[data-m]');
        if (m) { S().api.mode = m.dataset.m; save(); sync(); res(''); return; }
        const md = e.target.closest('[data-model]');
        if (md) { S().api.model = md.dataset.model; save(); b.querySelector('[data-k=model]').value = md.dataset.model; b.querySelectorAll('[data-model]').forEach(x => x.classList.toggle('on', x === md)); return; }
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (act === 'models') {
            const api = S().api;
            if (!api.url) { res('先填 API 地址', false); return; }
            res('拉取中…');
            try { const arr = await fetchModels(api.url, api.key); api.models = arr; save(); listModels(arr); res(arr.length ? `拉到 ${arr.length} 个模型，点一个就用它` : '没拉到模型', !!arr.length); }
            catch (err) { res('拉取失败：' + (err.message || err) + '（地址、密钥或跨域问题）', false); }
        } else if (act === 'test') {
            res('测试中…');
            try { const t = await callAI('用一句话跟对方打个招呼，十个字以内。', { maxTokens: 60 }); res(t ? '能用 · ' + t.slice(0, 40) : '连上了，但没有返回文字', !!t); }
            catch (err) { res('失败：' + (err.message || err), false); }
        }
    });
}

/* 角色在顶上说一句 */
function say(text) {
    if (!root) return;
    const box = root.querySelector('.ga-say');
    const ch = curChar();
    box.querySelector('.ga-sav').outerHTML = avatarHtml(ch, 'ga-sav');
    const bub = box.querySelector('.ga-sbub');
    box.hidden = false;
    bub.classList.remove('pop'); void bub.offsetWidth;
    if (text == null) bub.innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>';
    else { bub.textContent = String(text); bub.classList.add('pop'); }
}
function hideSay() { const box = root?.querySelector('.ga-say'); if (box) box.hidden = true; }

function startGame(id) {
    const g = GAMES.find(x => x.id === id);
    const ch = curChar();
    if (!g || !root) return;
    if (!ch) { toast('先打开一个角色的聊天'); return; }
    stopGame(); setView('game'); setTitle(g.name);
    curGame = g;
    const b = body();
    b.scrollTop = 0;
    b.innerHTML = '';
    const wrap = el(`<div class="ga-game ga-g-${esc(g.id)}"></div>`);
    b.appendChild(wrap);
    const exits = [];
    const api = {
        char: ch, user: curUser(),
        el, esc, svg, sleep, rnd, shuffle, clamp,
        ai: (task, o = {}) => ai(task, { game: g.name, ...o }),
        aiJSON: (task, fb, o = {}) => aiJSON(task, fb, { game: g.name, ...o }),
        say: t => { if (curGame === g) say(t); },
        think: () => { if (curGame === g) say(null); },
        hideSay,
        toast,
        setTitle,
        home: renderHome,
        alive: () => curGame === g && !!root,
        onExit: fn => exits.push(fn),
        store: {
            get: (k, d) => { const x = S().data[g.id]; return x && k in x ? x[k] : d; },
            set: (k, v) => { const s = S(); (s.data[g.id] = s.data[g.id] || {})[k] = v; save(); },
        },
        avatar: (who, cls) => avatarHtml(who === 'user' ? { name: curUser().name } : ch, cls),
    };
    cleanup = () => { exits.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); };
    try {
        const r = g.mount(wrap, api);
        if (typeof r === 'function') exits.push(r);
    } catch (e) {
        console.error('[游戏厅]', g.id, e);
        wrap.innerHTML = `<div class="ga-empty">这个游戏出错了：${esc(e.message || e)}</div>`;
    }
}

/* ---------------- 入口 ---------------- */
function addWand() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu || document.getElementById('ga_wand_btn')) return;
    const b = el(`<div id="ga_wand_btn" class="list-group-item flex-container flexGap5 interactable" tabindex="0" title="${NAME}"><div class="fa-solid fa-gamepad extensionsMenuExtensionButton"></div><span>${NAME}</span></div>`);
    b.addEventListener('click', () => {
        const m = document.getElementById('extensionsMenu');
        if (window.jQuery && m) window.jQuery(m).fadeOut(ctx()?.animation_duration ?? 125);
        setTimeout(open, 0);
    });
    // 放在「隐藏元素 / 主题管家」之前，不跟它们抢最后一位
    const anchor = document.getElementById('sth_wand_btn') || document.getElementById('tm_wand_btn');
    if (anchor && anchor.parentNode === menu) menu.insertBefore(b, anchor); else menu.appendChild(b);
}
function addSlash() {
    try {
        const c = ctx();
        if (c.SlashCommandParser && c.SlashCommand) {
            c.SlashCommandParser.addCommandObject(c.SlashCommand.fromProps({ name: 'games', callback: () => { open(); return ''; }, helpString: '打开游戏厅' }));
        } else if (c.registerSlashCommand) c.registerSlashCommand('games', () => { open(); return ''; }, [], '打开游戏厅', true, true);
    } catch (e) { /* ignore */ }
}
function onCharChange() {
    if (!root) return;
    if (view === 'home') renderHome();
}
function init() {
    S(); addWand(); addSlash();
    try {
        const { eventSource, eventTypes: E } = ctx();
        if (eventSource && E) {
            for (const k of ['APP_READY', 'SETTINGS_LOADED']) if (E[k]) eventSource.on(E[k], () => setTimeout(addWand, 0));
            if (E.CHAT_CHANGED) eventSource.on(E.CHAT_CHANGED, onCharChange);
        }
    } catch (e) { /* ignore */ }
    let n = 0; const t = setInterval(() => { addWand(); if (++n > 20) clearInterval(t); }, 3000);
}

window.GA = { __core: true, version: VERSION, reg, open, close, home: renderHome, settings: renderSettings, start: startGame, games: GAMES, curChar, ai, aiJSON, parseJSON, toast, setMode, _mockAI: null, util: { el, esc, svg, sleep, rnd, shuffle, clamp } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
