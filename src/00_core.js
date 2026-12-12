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


/* 首页游戏卡的小插画（120×72），扁平、低饱和 */
const K = '#2b2b2e', W = '#fff';
const ART = {
    gomoku: ['#e9e1cf', `<rect x="30" y="8" width="60" height="56" rx="6" fill="#d9c9a5"/><g stroke="#a8936a" stroke-width="1">${[0,1,2,3,4,5].map(i=>`<line x1="${36+i*9.6}" y1="14" x2="${36+i*9.6}" y2="58"/><line x1="36" y1="${14+i*8.8}" x2="84" y2="${14+i*8.8}"/>`).join('')}</g><circle cx="55" cy="32" r="5" fill="${K}"/><circle cx="64" cy="41" r="5" fill="${K}"/><circle cx="64" cy="32" r="5" fill="${W}" stroke="#bbb"/><circle cx="55" cy="41" r="5" fill="${W}" stroke="#bbb"/><circle cx="73" cy="50" r="5" fill="${K}"/>`],
    ludo: ['#e3e9e4', `<rect x="34" y="10" width="52" height="52" rx="8" fill="#fff"/><path d="M34 26h52M34 46h52M50 10v52M70 10v52" stroke="#dfe3df"/><rect x="38" y="14" width="10" height="10" rx="3" fill="#8fae9a"/><rect x="72" y="48" width="10" height="10" rx="3" fill="#c9a27e"/><g transform="translate(88 30) rotate(12)"><rect width="18" height="18" rx="4" fill="${W}" stroke="#ccc"/><circle cx="5" cy="5" r="1.8" fill="${K}"/><circle cx="13" cy="13" r="1.8" fill="${K}"/><circle cx="9" cy="9" r="1.8" fill="${K}"/></g><path d="M58 30l6 6-6 6-2-4-4-2z" fill="${K}"/>`],
    ddz: ['#ebe5de', `<g transform="rotate(-14 60 60)"><rect x="34" y="14" width="26" height="38" rx="4" fill="#fff" stroke="#ddd"/><text x="38" y="27" font-size="10" font-weight="700" fill="${K}">A</text></g><g><rect x="47" y="12" width="26" height="38" rx="4" fill="#fff" stroke="#ddd"/><text x="51" y="25" font-size="10" font-weight="700" fill="#b5534a">K</text><path d="M60 36l-4-4a2.4 2.4 0 0 1 4-2.6 2.4 2.4 0 0 1 4 2.6z" fill="#b5534a"/></g><g transform="rotate(14 60 60)"><rect x="60" y="14" width="26" height="38" rx="4" fill="#fff" stroke="#ddd"/><text x="64" y="27" font-size="9" font-weight="700" fill="${K}">JOKER</text></g>`],
    uno: ['#e6e7ee', `<g transform="rotate(-12 60 40)"><rect x="34" y="14" width="26" height="40" rx="5" fill="#c46a5c"/><text x="42" y="40" font-size="16" font-weight="700" fill="#fff">7</text></g><g transform="rotate(4 60 40)"><rect x="50" y="12" width="26" height="40" rx="5" fill="#6b8bb0"/><text x="55" y="38" font-size="13" font-weight="700" fill="#fff">+2</text></g><g transform="rotate(16 60 40)"><rect x="64" y="14" width="26" height="40" rx="5" fill="${K}"/><circle cx="77" cy="34" r="7" fill="none" stroke="#fff" stroke-width="2"/></g>`],
    soup: ['#e5eae9', `<ellipse cx="60" cy="56" rx="30" ry="5" fill="#d3dbd9"/><path d="M34 34h52a26 20 0 0 1-52 0z" fill="#fff" stroke="#cfd6d4"/><ellipse cx="60" cy="34" rx="26" ry="5" fill="#9fb5b0"/><path d="M50 26c-3-4 3-6 0-10M60 24c-3-4 3-6 0-10M70 26c-3-4 3-6 0-10" stroke="#9aa" stroke-width="1.6" fill="none" stroke-linecap="round"/><text x="57" y="38" font-size="8" font-weight="700" fill="#fff">?</text>`],
    room: ['#e8e5df', `<rect x="40" y="8" width="40" height="58" rx="3" fill="#fff" stroke="#d6d0c6"/><rect x="45" y="13" width="30" height="48" rx="2" fill="#cfc4b2"/><circle cx="70" cy="38" r="2.4" fill="${K}"/><g transform="translate(84 40) rotate(-30)"><circle r="5" fill="none" stroke="#b08a4e" stroke-width="2.4"/><path d="M5 0h14M15 0v4M18 0v3" stroke="#b08a4e" stroke-width="2.4" stroke-linecap="round"/></g>`],
    draw: ['#ece8e1', `<rect x="28" y="10" width="64" height="50" rx="6" fill="#fff" stroke="#ddd"/><path d="M38 46c8-18 14 6 22-10s12 8 20-6" stroke="${K}" stroke-width="2" fill="none" stroke-linecap="round"/><g transform="translate(80 18) rotate(40)"><rect width="6" height="30" rx="2" fill="#d2b06b"/><path d="M0 30l3 6 3-6z" fill="${K}"/></g>`],
    idiom: ['#e8e6dd', `${['画','龙','点','睛'].map((c,i)=>`<rect x="${20+i*21}" y="${22+(i%2)*6}" width="18" height="18" rx="4" fill="${i===3?K:'#fff'}" stroke="#d8d4c8"/><text x="${23.5+i*21}" y="${35+(i%2)*6}" font-size="11" fill="${i===3?'#fff':K}">${c}</text>`).join('')}<path d="M98 31h6m-3-3l3 3-3 3" stroke="#999" fill="none"/>`],
    tarot: ['#e7e5ec', `<g transform="rotate(-10 60 40)"><rect x="36" y="12" width="28" height="44" rx="4" fill="#3a3946"/><path d="M50 26l5 8-5 8-5-8z" fill="none" stroke="#c9b37e"/></g><g transform="rotate(8 60 40)"><rect x="56" y="12" width="28" height="44" rx="4" fill="#fff" stroke="#d6d3de"/><circle cx="70" cy="30" r="6" fill="none" stroke="#c9b37e" stroke-width="1.6"/><path d="M70 40v8M66 44h8" stroke="#c9b37e" stroke-width="1.6"/></g>`],
    fortune: ['#ede5dc', `<path d="M48 30h24l-3 32H51z" fill="#b5534a"/><rect x="46" y="26" width="28" height="6" rx="2" fill="#8f3f38"/>${[0,1,2,3,4].map(i=>`<rect x="${51+i*4}" y="${10+(i%2)*4}" width="2.6" height="20" rx="1" fill="#e2cfa8"/>`).join('')}<rect x="66" y="4" width="4" height="24" rx="1.5" fill="#d2b06b" transform="rotate(16 68 16)"/><text x="56" y="50" font-size="9" fill="#fff">签</text>`],
    claw: ['#e4e9ec', `<rect x="34" y="6" width="52" height="60" rx="6" fill="#fff" stroke="#d4dbe0"/><path d="M60 6v20" stroke="${K}" stroke-width="1.6"/><path d="M54 32l6-6 6 6M54 32l-2 5M66 32l2 5" stroke="${K}" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="48" cy="56" r="7" fill="#c9a27e"/><circle cx="62" cy="57" r="6" fill="#8fae9a"/><circle cx="74" cy="56" r="7" fill="#9aa7c4"/>`],
    mini: ['#ebe6e1', `<g transform="translate(30 22)"><circle cx="10" cy="14" r="11" fill="#fff" stroke="#ddd"/><path d="M5 15h10M10 8v12" stroke="${K}" stroke-width="1.6"/></g><g transform="translate(52 20)"><circle cx="9" cy="16" r="10" fill="#d2b06b"/><text x="5" y="20" font-size="10" fill="#fff">¥</text></g><g transform="translate(74 24) rotate(-10)"><rect width="20" height="20" rx="5" fill="${K}"/><circle cx="6" cy="6" r="1.8" fill="#fff"/><circle cx="14" cy="14" r="1.8" fill="#fff"/><circle cx="10" cy="10" r="1.8" fill="#fff"/></g>`],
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
let personaMod = null;
import('/scripts/personas.js').then(m => { personaMod = m; }).catch(() => { /* ignore */ });
function curUser() {
    let avatar = '';
    const f = personaMod && personaMod.user_avatar;
    if (f) avatar = `/thumbnail?type=persona&file=${encodeURIComponent(f)}`;
    else {
        const img = document.querySelector('#chat .mes[is_user="true"] .avatar img');
        if (img && img.getAttribute('src')) avatar = img.getAttribute('src');
    }
    return { name: ctx().name1 || '你', avatar };
}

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
    const max = Math.max(opt.maxTokens || 0, 1200);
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
    let out = '';
    if (typeof c.generateRaw === 'function') {
        try { out = cleanAI(await c.generateRaw({ prompt: task, systemPrompt: sys, trimNames: true })); }
        catch (e) { console.warn('[游戏厅] generateRaw', e); }
    }
    if (!out && typeof c.generateQuietPrompt === 'function') {
        out = cleanAI(await c.generateQuietPrompt({ quietPrompt: sys + '\n\n【现在】' + task + '\n（只输出' + (curChar()?.name || '角色') + '要说的话本身。）', skipWIAN: true, removeReasoning: true }));
    }
    if (!out) throw new Error('模型没有返回文字');
    return out;
}
let aiBusy = 0, lastErr = 0;
async function ai(task, opt = {}) {
    aiBusy++;
    try { return await callAI(task, opt); }
    catch (e) {
        console.warn('[游戏厅] AI', e);
        if (!opt.quiet && Date.now() - lastErr > 60000) { lastErr = Date.now(); toast('AI 暂时没回应，先用内置台词'); }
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
    const _tint = root.style.getPropertyValue('--ga-tint');
    root.style.cssText = '';
    if (_tint) root.style.setProperty('--ga-tint', _tint);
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
    <div class="ga-seat ga-seat-ta" hidden><i class="ga-av"></i><div class="ga-sm"><div class="ga-sn"><b></b><em class="ga-ssub"></em><span class="ga-sinfo"></span></div><div class="ga-sbub"></div></div></div>
    <div class="ga-toasts"></div>
    <div class="ga-body"></div>
    <div class="ga-seat ga-seat-me" hidden><i class="ga-av"></i><div class="ga-sm"><div class="ga-sn"><b></b><em class="ga-ssub"></em><span class="ga-sinfo"></span></div></div></div>
    <div class="ga-sheet" hidden></div>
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
    closeSheet();
    if (root) { showSeats(false); root.classList.remove('no-me'); }
}
function avatarHtml(ch, cls = '') {
    if (ch === 'user') ch = curUser();
    return `<i class="ga-av ${cls}">${ch && ch.avatar ? `<img src="${esc(ch.avatar)}" alt="">` : `<span>${esc((ch?.name || '?').slice(0, 1))}</span>`}</i>`;
}
function renderHome() {
    if (!root) return;
    stopGame(); setView('home'); setTitle(NAME);
    const ch = curChar(), u = curUser();
    const b = body();
    b.scrollTop = 0;
    const rec = id => { const d = S().data[id]; const r = d && (d.rec || d.stats); return r && typeof r.w === 'number' ? `${r.w} 胜` : ''; };
    b.innerHTML = `<div class="ga-home">
  <div class="ga-who">
    <div class="ga-pair">${avatarHtml(u)}${avatarHtml(ch || { name: '?' })}</div>
    <div class="ga-whot"><b>${ch ? `${esc(u.name)} 和 ${esc(ch.name)}` : '还没有角色'}</b><span>${ch ? '今天玩点什么？' : '先打开一个角色的聊天'}</span></div>
  </div>
  <div class="ga-grid">${GAMES.map(g => { const a = ART[g.id]; const tint = (a && a[0]) || g.tint || '#eceae4'; return `<button type="button" class="ga-tile" data-ga="game" data-id="${esc(g.id)}"${ch ? '' : ' disabled'}>
    <span class="ga-art" style="background:${tint}">${a ? `<svg viewBox="0 0 120 72" class="ga-artsvg" style="fill:initial;stroke:none">${a[1]}</svg>` : svg(g.icon || IC.pad)}</span>
    <span class="ga-tn"><b>${esc(g.name)}</b><em>${esc(rec(g.id))}</em></span><span class="ga-td">${esc(g.desc || '')}</span></button>`; }).join('')}</div>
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

/* 座位：上面是 TA（会说话），下面是你 */
function seat(who) { return root && root.querySelector(who === 'me' ? '.ga-seat-me' : '.ga-seat-ta'); }
function showSeats(on) {
    for (const w of ['ta', 'me']) {
        const x = seat(w); if (!x) continue;
        x.hidden = !on;
        if (!on) continue;
        const p = w === 'me' ? curUser() : curChar();
        x.querySelector('.ga-av').outerHTML = avatarHtml(p || { name: '?' });
        x.querySelector('.ga-sn b').textContent = p ? p.name : '';
        x.querySelector('.ga-ssub').textContent = '';
        x.querySelector('.ga-sinfo').innerHTML = '';
        x.classList.remove('turn');
    }
    const bub = seat('ta')?.querySelector('.ga-sbub');
    if (bub) { bub.textContent = ''; bub.classList.add('empty'); }
}
function say(text) {
    const x = seat('ta'); if (!x) return;
    const bub = x.querySelector('.ga-sbub');
    bub.classList.remove('pop', 'empty'); void bub.offsetWidth;
    if (text == null) bub.innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>';
    else { bub.textContent = String(text); bub.classList.add('pop'); }
}
function hideSay() { const bub = seat('ta')?.querySelector('.ga-sbub'); if (bub) { bub.textContent = ''; bub.classList.add('empty'); } }
function setTurn(w) { for (const k of ['ta', 'me']) seat(k)?.classList.toggle('turn', w === k); }
function setSub(w, t) { const x = seat(w)?.querySelector('.ga-ssub'); if (x) x.textContent = t || ''; }
function setInfo(w, h) { const x = seat(w)?.querySelector('.ga-sinfo'); if (x) x.innerHTML = h || ''; }
function closeSheet() { const sh = root?.querySelector('.ga-sheet'); if (sh) { sh.hidden = true; sh.innerHTML = ''; } }
/* 结算卡：result({ win: true|false|null, title, sub, html, again: fn, againText }) */
function showResult(o = {}) {
    const sh = root?.querySelector('.ga-sheet'); if (!sh) return;
    const w = o.win === true ? 'win' : o.win === false ? 'lose' : 'draw';
    const title = o.title || (w === 'win' ? '你赢了' : w === 'lose' ? '你输了' : '平局');
    sh.innerHTML = `<div class="ga-sh-in ${w}">
  <div class="ga-sh-vs">${avatarHtml(curUser(), w === 'win' ? 'big crown' : 'big')}<span class="ga-sh-x">VS</span>${avatarHtml(curChar(), w === 'lose' ? 'big crown' : 'big')}</div>
  <div class="ga-sh-t">${esc(title)}</div>
  ${o.sub ? `<div class="ga-sh-s">${esc(o.sub)}</div>` : ''}
  ${o.html ? `<div class="ga-sh-h">${o.html}</div>` : ''}
  <div class="ga-sh-b"><button type="button" class="ga-btn ghost" data-sh="home">回大厅</button>${o.again === false ? '' : `<button type="button" class="ga-btn" data-sh="again">${esc(o.againText || '再来一局')}</button>`}</div>
</div>`;
    sh.hidden = false;
    sh.onclick = e => {
        const b = e.target.closest('[data-sh]'); if (!b) return;
        closeSheet();
        if (b.dataset.sh === 'home') renderHome();
        else if (typeof o.again === 'function') o.again();
        else if (curGame) startGame(curGame.id);
    };
}

function startGame(id) {
    const g = GAMES.find(x => x.id === id);
    const ch = curChar();
    if (!g || !root) return;
    if (!ch) { toast('先打开一个角色的聊天'); return; }
    stopGame(); setView('game'); setTitle(g.name);
    curGame = g;
    showSeats(g.seats !== false);
    root.classList.toggle('no-me', g.meSeat === false);
    const b = body();
    b.scrollTop = 0;
    b.innerHTML = '';
    const wrap = el(`<div class="ga-game ga-g-${esc(g.id)}"></div>`);
    root.style.setProperty('--ga-tint', (ART[g.id] && ART[g.id][0]) || g.tint || '#eef0ea');
    b.appendChild(wrap);
    const exits = [];
    const api = {
        char: ch, user: curUser(), tint: (ART[g.id] && ART[g.id][0]) || g.tint || '#eef0ea',
        el, esc, svg, sleep, rnd, shuffle, clamp,
        ai: (task, o = {}) => ai(task, { game: g.name, ...o }),
        aiJSON: (task, fb, o = {}) => aiJSON(task, fb, { game: g.name, ...o }),
        say: t => { if (curGame === g) say(t); },
        think: () => { if (curGame === g) say(null); },
        hideSay,
        turn: w => { if (curGame === g) setTurn(w); },
        sub: (w, t) => { if (curGame === g) setSub(w, t); },
        info: (w, h) => { if (curGame === g) setInfo(w, h); },
        result: o => { if (curGame === g) showResult(o); },
        closeResult: closeSheet,
        toast,
        setTitle,
        home: renderHome,
        alive: () => curGame === g && !!root,
        onExit: fn => exits.push(fn),
        store: {
            get: (k, d) => { const x = S().data[g.id]; return x && k in x ? x[k] : d; },
            set: (k, v) => { const s = S(); (s.data[g.id] = s.data[g.id] || {})[k] = v; save(); },
        },
        avatar: (who, cls) => avatarHtml(who === 'user' ? curUser() : ch, cls),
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
