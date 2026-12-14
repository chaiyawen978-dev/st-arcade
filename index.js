// 游戏厅 · SillyTavern 扩展（由 build.py 生成，改 src/ 里的文件）

/* ===== 00_core.js ===== */
// 游戏厅：和当前角色一对一玩小游戏。小窗 / 全屏 / 收起成小圆点；连酒馆主 API 或自填 API。
(function () {
'use strict';
if (window.GA && window.GA.__core) return;
const MODULE = 'stArcade';
const VERSION = '1.3.3';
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
    chevD: '<path d="M6 9l6 6 6-6"/>',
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
    draw: ['#ece8e1', `<rect x="28" y="10" width="64" height="50" rx="6" fill="#fff" stroke="#ddd"/><path d="M38 46c8-18 14 6 22-10s12 8 20-6" stroke="${K}" stroke-width="2" fill="none" stroke-linecap="round"/><g transform="translate(80 18) rotate(40)"><rect width="6" height="30" rx="2" fill="#d2b06b"/><path d="M0 30l3 6 3-6z" fill="${K}"/></g>`],
    idiom: ['#e8e6dd', `${['画','龙','点','睛'].map((c,i)=>`<rect x="${20+i*21}" y="${22+(i%2)*6}" width="18" height="18" rx="4" fill="${i===3?K:'#fff'}" stroke="#d8d4c8"/><text x="${23.5+i*21}" y="${35+(i%2)*6}" font-size="11" fill="${i===3?'#fff':K}">${c}</text>`).join('')}<path d="M98 31h6m-3-3l3 3-3 3" stroke="#999" fill="none"/>`],
};

/* ---------------- v1.2：图标图片 / 分组 / 人数 ---------------- */
// 扩展目录：ST 以 <script type="module"> 加载 index.js，用 import.meta.url 算真实目录（不写死文件夹名），再按候选逐个探测
const assetBases = () => {
    const out = [];
    try { out.push(new URL('.', import.meta.url).href.replace(/\/$/, '')); } catch (e) { /* ignore */ }
    try { throw new Error(); } catch (e) {
        const m = String(e.stack || '').match(/((?:https?|file):\/\/[^\s()]+?)\/index\.js/);
        if (m) out.push(m[1]);
    }
    for (const x of document.querySelectorAll('script[src*="third-party"]')) {
        if (/\/index\.js/.test(x.src) && /arcade|游戏厅/i.test(decodeURIComponent(x.src))) out.push(x.src.replace(/\/index\.js.*$/, ''));
    }
    out.push(location.origin + '/scripts/extensions/third-party/st-arcade');
    return [...new Set(out.filter(b => b && !/\/src$/.test(b)))];
};
let ASSET_BASE = assetBases()[0] || '';
let assetOk = null; // null=探测中 true/false
function probeAssets() {
    const list = assetBases(); let i = 0;
    const next = () => {
        if (i >= list.length) { assetOk = false; console.warn('[游戏厅] 找不到图标目录', list); if (root && view === 'home') renderHome(); return; }
        const b = list[i++], img = new Image();
        img.onload = () => { const ch = ASSET_BASE !== b || assetOk !== true; ASSET_BASE = b; assetOk = true; if (ch && root && view === 'home') renderHome(); };
        img.onerror = next;
        img.src = `${b}/assets/icons/gomoku@128.webp`;
    };
    next();
}
// 内置图标（按游戏 id 预先登记；新游戏只要 id 对上就自动用图）
const ICON_IMG = { werewolf: 'werewolf.webp', gomoku: 'gomoku.webp', ludo: 'ludo.webp', ddz: 'ddz.webp', uno: 'uno.webp', soup: 'soup.webp', idiom: 'idiom.webp', puzzle: 'puzzle.webp', tangram: 'tangram.webp', spy: 'spy.webp', tacit: 'tacit.webp', connect4: 'connect4.webp',
    draw: 'draw.webp', dots: 'dots.webp', truth: 'truth.webp', minute: 'minute.webp', emoji: 'emoji.webp', bomb: 'bomb.webp', mahjong: 'mahjong.webp', bowling: 'bowling.webp', chess: 'chess.webp' };
const GROUPS = [['party', '多人派对'], ['board', '棋盘对弈'], ['cards', '牌桌'], ['words', '推理 · 文字'], ['brain', '益智拼搭']];
const META = {
    werewolf: ['party'], spy: ['party'], tacit: ['party'], truth: ['party'],
    gomoku: ['board'], connect4: ['board'], ludo: ['board'], dots: ['board'],
    ddz: ['cards'], uno: ['cards'], mahjong: ['cards'], chess: ['board'], bowling: ['party'],
    soup: ['words'], idiom: ['words'], draw: ['words'],
    puzzle: ['brain'], tangram: ['brain'],
};
function iconFile(g) { return g.iconImg || ICON_IMG[g.id] || ''; }
function iconSrc(g, small) {
    const f = iconFile(g); if (!f) return '';
    if (/^(https?:|data:|blob:|\/)/.test(f)) return f;
    const n = small && ICON_IMG[g.id] === f ? f.replace(/\.webp$/, '@128.webp') : f;
    return `${ASSET_BASE}/assets/icons/${n}`;
}
function badgeOf(g) {
    if (g.badge) return g.badge;
    const p = g.players;
    if (p && p.min) return p.max && p.max !== p.min ? `${p.min}–${p.max}人` : `${p.min}人`;
    return '2人';
}
function groupOf(g) { return g.group || (META[g.id] && META[g.id][0]) || 'more'; }
/* 图标 HTML：有图用图（加载失败自动换回原来的 svg 插画），没图用原插画 */
function artHtml(g) {
    const a = ART[g.id];
    return a ? `<span class="ga-art" style="background:${a[0]}"><svg viewBox="0 0 120 72" class="ga-artsvg" style="fill:initial;stroke:none">${a[1]}</svg></span>`
        : `<span class="ga-art ga-art-ic">${svg(g.icon || IC.pad)}</span>`;
}
function iconHtml(g, cls = '') {
    const src = assetOk === false ? '' : iconSrc(g);
    if (!src) return `<span class="ga-ico ${cls} noimg">${artHtml(g)}</span>`;
    const s1 = iconSrc(g, true);
    return `<span class="ga-ico ${cls}"><img class="ga-icoimg" data-gid="${esc(g.id)}" src="${esc(s1)}" srcset="${esc(s1)} 1x, ${esc(src)} 2x" alt="" draggable="false" decoding="async"></span>`;
}
function onImgErr(e) {
    const t = e.target;
    if (!t || t.tagName !== 'IMG' || !t.classList.contains('ga-icoimg')) return;
    const g = GAMES.find(x => x.id === t.dataset.gid); const box = t.parentNode;
    if (!g || !box) return;
    if (!t.dataset.retry && t.srcset) { t.dataset.retry = '1'; t.removeAttribute('srcset'); t.src = iconSrc(g); return; }
    box.classList.add('noimg'); box.innerHTML = artHtml(g);
}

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

/* ---------------- 角色 / 面具 ---------------- */
const clipT = (t, n, cname, uname) => { t = String(t || '').replace(/\{\{char\}\}/gi, cname || 'TA').replace(/\{\{user\}\}/gi, uname || '你').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
const charThumb = av => av && av !== 'none' ? `/thumbnail?type=avatar&file=${encodeURIComponent(av)}` : '';
/* 把酒馆角色对象变成游戏用的样子；long=true 用于一对一（人设给长一点） */
function charInfo(ch, long = true) {
    if (!ch) return null;
    const un = ctx().name1 || '你';
    const d = long ? 1600 : 700, q = long ? 400 : 200;
    const persona = [clipT(ch.description || ch.data?.description, d, ch.name, un), clipT(ch.personality || ch.data?.personality, q, ch.name, un)].filter(Boolean).join('\n');
    return { id: ch.avatar, key: ch.avatar, name: ch.name || 'TA', avatar: charThumb(ch.avatar), persona };
}
function realChar() {
    const c = ctx();
    let ch = null;
    if (c.characterId !== undefined && c.characterId !== null && c.characters) ch = c.characters[c.characterId];
    if (!ch && c.groupId && c.groups) {
        const g = c.groups.find(x => x.id === c.groupId);
        const av = g && g.members && g.members[0];
        if (av) ch = c.characters.find(x => x.avatar === av);
    }
    return ch || null;
}
function curChar() {
    if (G && G.chars && G.chars[0]) { const p = G.chars[0]; return { id: p.key, name: p.name, avatar: p.avatar, persona: p.persona }; }
    return charInfo(realChar());
}
let personaMod = null;
import('/scripts/personas.js').then(m => { personaMod = m; }).catch(() => { /* ignore */ });
const pu = () => { try { return ctx().powerUserSettings || {}; } catch (e) { return {}; } };
function curPersonaId() { return (personaMod && personaMod.user_avatar) || ''; }
function personaInfo(id) {
    const P = pu();
    const name = (P.personas && P.personas[id]) || '';
    const desc = (P.persona_descriptions && P.persona_descriptions[id] && P.persona_descriptions[id].description) || '';
    return { pid: id, name, avatar: id ? `/thumbnail?type=persona&file=${encodeURIComponent(id)}` : '', persona: clipT(desc, 500, '', name) };
}
function listPersonas() { const P = pu().personas || {}; return Object.keys(P).map(id => personaInfo(id)).filter(x => x.name); }
function realUser() {
    let avatar = '';
    const f = curPersonaId();
    if (f) avatar = `/thumbnail?type=persona&file=${encodeURIComponent(f)}`;
    else {
        const img = document.querySelector('#chat .mes[is_user="true"] .avatar img');
        if (img && img.getAttribute('src')) avatar = img.getAttribute('src');
    }
    const pi = f ? personaInfo(f) : null;
    return { name: ctx().name1 || '你', avatar, persona: pi ? pi.persona : '', pid: f };
}
/* 游戏进行中（有阵容时）用游戏里选的面具 */
function curUser() { return G && G.me ? { name: G.me.name, avatar: G.me.avatar, persona: G.me.persona } : realUser(); }
let G = null; // 当前游戏的阵容 { players, me, chars, multi }

/* ---------------- AI ---------------- */
function cleanAI(t) {
    t = String(t || '');
    t = t.replace(/<think(ing)?>[\s\S]*?<\/think(ing)?>/gi, '').replace(/^[\s\S]*?<\/think(ing)?>/i, '');
    return t.trim();
}
function sysPrompt(gameName) {
    if (G && G.multi && G.chars[0]) return sysPromptFor(G.chars[0], gameName);
    const ch = curChar() || { name: 'TA', persona: '' };
    const u = curUser().name;
    return `你是「${ch.name}」，正在和「${u}」一对一玩小游戏「${gameName || '小游戏'}」。\n` +
        (ch.persona ? `【${ch.name}的人设】\n${ch.persona}\n` : '') +
        `要求：始终用${ch.name}本人的口吻和性格说话，称呼对方时用对方的名字或你们之间自然的称呼；说话简短自然，像当面聊天；不要旁白、不要动作描写括号、不要解释规则，除非任务要求。`;
}
/* 多人：以某个角色的身份 */
function sysPromptFor(p, gameName, extra) {
    const all = (G && G.players) || [];
    const others = all.filter(x => x.id !== p.id);
    const me = all.find(x => x.kind === 'user');
    const n = all.length || 2;
    const who = others.length ? others.map(x => x.kind === 'user' ? `${x.name}（真人玩家）` : x.name).join('、') : (curUser().name);
    return `你是「${p.name}」，正在和 ${who} 一起玩小游戏「${gameName || '小游戏'}」（共 ${n} 人${me ? `，${me.name} 是真人，其他人都由各自的角色扮演` : ''}）。\n` +
        (p.persona ? `【${p.name}的人设】\n${p.persona}\n` : '') +
        (extra ? `【当前局面】\n${extra}\n` : '') +
        `要求：始终用${p.name}本人的口吻和性格说话；只代表你自己，不替别人说话；说话简短自然，像当面聊天；不要旁白、不要动作描写括号、不要解释规则，除非任务要求。`;
}
async function callAI(task, opt = {}) {
    const s = S();
    const sys = opt.sys || sysPrompt(opt.game);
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
        out = cleanAI(await c.generateQuietPrompt({ quietPrompt: sys + '\n\n【现在】' + task + '\n（只输出' + (opt.who || curChar()?.name || '角色') + '要说的话本身。）', skipWIAN: true, removeReasoning: true }));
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
    let r;
    try { r = await fetch(apiBase(url) + '/models', { headers: key ? { Authorization: 'Bearer ' + key } : {} }); }
    catch (e) { throw new Error('连不上接口（' + (e.message || e) + '）'); }
    if (!r.ok) throw new Error('接口返回 ' + r.status);
    let j; try { j = await r.json(); } catch (e) { throw new Error('接口返回的不是模型列表'); }
    // 兼容 {data:[...]} / [...] / {models:[...]}，以及多包一层的 {data:{data:[...]}}
    const pick = o => Array.isArray(o) ? o : o && typeof o === 'object' ? (Array.isArray(o.data) ? o.data : Array.isArray(o.models) ? o.models : o.data && typeof o.data === 'object' ? pick(o.data) : o.result ? pick(o.result) : []) : [];
    const arr = pick(j);
    return [...new Set(arr.map(m => typeof m === 'string' ? m : m && (m.id || m.name || m.model)).filter(x => typeof x === 'string' && x.trim()).map(x => x.trim()))].sort((a, b) => a.localeCompare(b));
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
    const win = root.querySelector('.ga-win');
    if (win) win.style.cssText = '';
    if (w.mode === 'mini') {
        // 小窗（同捡手机）：上面一个小横条可拖动/点一下放大，右下角拖动改大小，整体按比例缩小显示
        const vw = window.innerWidth, vh = window.innerHeight;
        const pw = Math.round(clamp(w.mw || 250, 180, vw - 8)), ph = Math.round(clamp(w.mh || 470, 240, vh - 40));
        w.mw = pw; w.mh = ph;
        let x = w.mx, y = w.my;
        if (!Number.isFinite(x) || !Number.isFinite(y) || (x < 0 && y < 0)) { x = vw - pw - 12; y = 60; }
        x = clamp(x, 4 - pw * 0.7, vw - pw * 0.3); y = clamp(y, 0, vh - 40);
        w.mx = x; w.my = y;
        for (const [k, v] of [['left', x], ['top', y], ['width', pw], ['height', ph + 30]]) root.style.setProperty(k, v + 'px', 'important');
        const z = clamp(pw / 360, 0.62, 1);
        if (win) win.style.cssText = `top:30px;left:0;right:auto;bottom:auto;width:${pw / z}px;height:${ph / z}px;transform:scale(${z});transform-origin:0 0;border-radius:${12 / z}px`;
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
  <div class="ga-minibar" title="拖动 · 点一下放大 · 长按关闭"><span class="ga-mb-grip"><i></i><i></i><i></i></span></div>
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
    <div class="ga-pseats" hidden><div class="ga-prow"></div><div class="ga-pbub empty"><div class="ga-pbin"><b class="ga-pbn"></b><span class="ga-pbt"></span></div></div></div>
    <div class="ga-toasts"></div>
    <div class="ga-body"></div>
    <div class="ga-seat ga-seat-me" hidden><i class="ga-av"></i><div class="ga-sm"><div class="ga-sn"><b></b><em class="ga-ssub"></em><span class="ga-sinfo"></span></div></div></div>
    <div class="ga-sheet" hidden></div>
    <div class="ga-rs" aria-hidden="true"></div>
  </div>
  <div class="ga-mini-rs" title="拖动调整大小" aria-hidden="true"></div>
</div>`);
}
function open() {
    if (root && root.isConnected) { if (S().win.mode === 'mini') setMode('float'); return; }
    root = shell();
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    root.addEventListener('error', onImgErr, true);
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
    else if (a === 'full') setMode(S().win.mode === 'full' ? 'float' : 'full');
    else if (a === 'back') { if (view === 'home') return; renderHome(); }
    else if (a === 'set') renderSettings();
    else if (a === 'game') openGame(b.dataset.id);
}
let dragEnd = 0;
function bindDrag() {
    const hd = root.querySelector('.ga-hd'), rs = root.querySelector('.ga-rs');
    const drag = (handle, kind) => {
        let st = null;
        handle.addEventListener('pointerdown', e => {
            if (kind === 'move' && e.target.closest('button')) return;
            const w = S().win;
            if (w.mode !== 'float' && w.mode !== undefined) return;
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
            }
        });
        const end = () => {
            if (!st) return;
            const moved = st.moved; st = null;
            if (!moved) return;
            dragEnd = Date.now();
            const r = root.getBoundingClientRect(), w = S().win;
            w.rect = { x: r.left, y: r.top, w: r.width, h: r.height };
            save();
        };
        handle.addEventListener('pointerup', end); handle.addEventListener('pointercancel', end);
    };
    drag(hd, 'move'); drag(rs, 'size');
    miniDrag(root.querySelector('.ga-mb-grip')); miniDrag(hd);
    miniResize(root.querySelector('.ga-mini-rs'));
    miniHold();
    hd.addEventListener('dblclick', e => { if (!e.target.closest('button')) setMode(S().win.mode === 'full' ? 'float' : 'full'); });
}
const isMini = () => !!root && root.classList.contains('mini');
const restore = () => setMode(S().win.prev === 'full' ? 'full' : 'float');
let holdFired = false;
/* 小窗拖动（同捡手机）：拖横条或标题栏移动；只点一下横条 = 放大回原来的窗口 */
function miniDrag(h) {
    if (!h) return;
    h.addEventListener('pointerdown', e => {
        if (!isMini() || e.target.closest('button')) return;
        e.preventDefault(); const w = S().win; const sx = e.clientX, sy = e.clientY, ox = w.mx, oy = w.my;
        let moved = false;
        const mv = ev => { if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 6) moved = true; if (!moved) return; w.mx = ox + ev.clientX - sx; w.my = oy + ev.clientY - sy; applyMode(); };
        const up = ev => {
            window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
            if (holdFired || !root) return;
            save();
            if (!moved && ev.type === 'pointerup' && h.classList.contains('ga-mb-grip')) restore();
        };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
}
/* 小窗右下角拖动改大小 */
function miniResize(h) {
    if (!h) return;
    h.addEventListener('pointerdown', e => {
        if (!isMini()) return;
        e.preventDefault(); e.stopPropagation(); const w = S().win; const sx = e.clientX, sy = e.clientY, ow = w.mw, oh = w.mh;
        const mv = ev => { w.mw = ow + ev.clientX - sx; w.mh = oh + ev.clientY - sy; applyMode(); };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); save(); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
}
/* 小窗长按（约 0.6 秒不动）直接关闭，魔棒可再打开（同捡手机 v1.2.1） */
function miniHold() {
    let t = 0, sx = 0, sy = 0;
    const cancel = () => { clearTimeout(t); t = 0; };
    root.addEventListener('pointerdown', e => {
        if (!isMini() || e.target.closest('.ga-mini-rs')) return;
        holdFired = false; sx = e.clientX; sy = e.clientY; cancel();
        t = setTimeout(() => {
            t = 0; if (!isMini()) return; holdFired = true;
            try { navigator.vibrate && navigator.vibrate(20); } catch (er) { /* ignore */ }
            close();
            try { window.toastr && window.toastr.info('小窗已关闭，点魔棒可重新打开'); } catch (er) { /* ignore */ }
        }, 600);
    }, true);
    root.addEventListener('pointermove', e => { if (t && Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) > 8) cancel(); }, true);
    ['pointerup', 'pointercancel'].forEach(k => root.addEventListener(k, cancel, true));
    ['click', 'contextmenu'].forEach(k => root.addEventListener(k, e => { if (holdFired) { e.preventDefault(); e.stopPropagation(); } }, true));
}
window.addEventListener('resize', () => { if (root) applyMode(); });

/* ---------------- 视图 ---------------- */
function setTitle(t) { const x = root?.querySelector('.ga-title'); if (x) x.textContent = t || NAME; }
function body() { return root.querySelector('.ga-body'); }
function setView(v) { view = v; root.classList.toggle('at-home', v === 'home'); }
function stopGame() {
    if (cleanup) { try { cleanup(); } catch (e) { console.warn(e); } }
    cleanup = null; curGame = null; G = null;
    closeSheet();
    if (root) { showSeats(false); root.classList.remove('no-me', 'multi'); const bd = root.querySelector('.ga-body'); if (bd) bd.onclick = null; }
}
function avatarHtml(ch, cls = '') {
    if (ch === 'user' || ch === 'me') ch = curUser();
    return `<i class="ga-av ${cls}">${ch && ch.avatar ? `<img src="${esc(ch.avatar)}" alt="">` : `<span>${esc((ch?.name || '?').slice(0, 1))}</span>`}</i>`;
}
function renderHome() {
    if (!root) return;
    stopGame(); setView('home'); setTitle(NAME);
    const ch = curChar(), u = curUser();
    const b = body();
    b.scrollTop = 0;
    const rec = id => { const d = S().data[id]; const r = d && (d.rec || d.stats); return r && typeof r.w === 'number' && r.w > 0 ? `${r.w} 胜` : ''; };
    let k = 0;
    const tile = g => {
        const can = !!ch || !!g.players;
        return `<button type="button" class="ga-tile" data-ga="game" data-id="${esc(g.id)}" style="--i:${k++}"${can ? '' : ' disabled'}>
    ${iconHtml(g)}
    <span class="ga-tm"><b class="ga-tn">${esc(g.name)}</b><span class="ga-td">${esc(g.desc || '')}</span>
    <span class="ga-tb"><i class="ga-badge">${esc(badgeOf(g))}</i>${rec(g.id) ? `<em>${esc(rec(g.id))}</em>` : ''}</span></span></button>`;
    };
    const TABS = [
        ['party', '派对', ['spy', 'tacit', 'werewolf', 'truth', 'minute', 'bomb', 'bowling'], '<circle cx="9" cy="8" r="3.2"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3.5 19c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5M14.5 14.6c.6-.3 1.3-.4 2-.4 2.2 0 3.8 1.4 4.2 4.3"/>'],
        ['board', '棋盘', ['gomoku', 'ludo', 'connect4', 'dots', 'chess'], '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.3h16M4 14.7h16M9.3 4v16M14.7 4v16"/>'],
        ['cards', '牌桌', ['ddz', 'uno', 'mahjong'], '<rect x="3.5" y="6" width="10" height="14" rx="1.8"/><path d="M13.5 8.5l3.6-1.6a1.6 1.6 0 0 1 2.1.8l2.4 8.6a1.6 1.6 0 0 1-1 2l-7.1 2.2"/>'],
        ['words', '文字·益智', ['soup', 'draw', 'idiom', 'emoji', 'puzzle', 'tangram'], '<path d="M5 5h14v10H10l-4 3.5V15H5z"/><path d="M9 9h6M9 12h3.5"/>'],
    ];
    const tabOf = g => { for (const t of TABS) if (t[2].includes(g.id)) return t[0]; const x = groupOf(g); return x === 'brain' || x === 'words' ? 'words' : TABS.some(t => t[0] === x) ? x : 'party'; };
    const lists = {};
    for (const t of TABS) lists[t[0]] = GAMES.filter(g => tabOf(g) === t[0]).sort((a, c) => { const i = t[2].indexOf(a.id), j = t[2].indexOf(c.id); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); });
    let cur = S().win.tab; if (!lists[cur]) cur = 'party';
    const paint = () => {
        k = 0;
        const t = TABS.find(x => x[0] === cur);
        b.innerHTML = `<div class="ga-home ga-home-tabs">
  ${cur === 'party' ? `<div class="ga-who">
    <div class="ga-pair">${avatarHtml(u)}${avatarHtml(ch || { name: '?' })}</div>
    <div class="ga-whot"><b>${ch ? `${esc(u.name)} 和 ${esc(ch.name)}` : esc(u.name)}</b><span>${ch ? '今天玩点什么？' : '多人游戏可以直接邀请角色'}</span></div>
  </div>` : ''}
  <h3 class="ga-gph ga-tabh"><span>${esc(t[1])}</span><i>${lists[cur].length}</i></h3>
  <div class="ga-grid">${lists[cur].map(tile).join('')}</div>
  <div class="ga-tabsp"></div>
  <nav class="ga-tabbar">${TABS.map(x => `<button type="button" class="ga-tabb${x[0] === cur ? ' on' : ''}" data-tab="${x[0]}">${svg(x[3])}<span>${esc(x[1])}</span></button>`).join('')}</nav>
</div>`;
        b.querySelectorAll('[data-tab]').forEach(x => x.addEventListener('click', () => { cur = x.dataset.tab; S().win.tab = cur; save(); b.scrollTop = 0; paint(); }));
    };
    paint();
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
    <div class="ga-mfield"><span class="ga-mlab">模型</span>
      <div class="ga-model-row"><div class="ga-mbox"><input type="text" class="ga-model-in" data-k="model" placeholder="模型名" value="${esc(a.model)}" autocomplete="off"><button type="button" class="ga-mdd-t" data-act="mdd" aria-label="选择模型">${svg(IC.chevD)}</button></div><button type="button" class="ga-mpill" data-act="models">拉取模型</button></div>
      <div class="ga-mdd" hidden><input type="search" class="ga-mdd-q" placeholder="搜索模型" autocomplete="off" hidden><div class="ga-mdd-list"></div></div>
    </div>
    <label class="ga-f"><span>温度 <em data-tv>${a.temp}</em></span><input type="range" class="ga-range" min="0" max="1.5" step="0.05" data-k="temp" value="${a.temp}"></label>
    <div class="ga-note">密钥只存在你这台设备的酒馆设置里。</div>
  </div>
  <div class="ga-test-row"><button type="button" class="ga-mpill" data-act="test">测试</button><div class="ga-res" data-res></div></div>
</div>`;
    const sync = () => {
        const m = S().api.mode;
        b.querySelectorAll('[data-st]').forEach(x => { x.hidden = m !== 'st'; });
        b.querySelector('[data-cus]').hidden = m !== 'custom';
        b.querySelectorAll('.ga-seg button').forEach(x => x.classList.toggle('on', x.dataset.m === m));
    };
    sync();
    // 模型下拉：页面里的列表（同捡手机，不用系统原生下拉；可搜索，当前模型高亮）
    const mdd = b.querySelector('.ga-mdd'), mList = mdd.querySelector('.ga-mdd-list'), mQ = mdd.querySelector('.ga-mdd-q'), mIn = b.querySelector('.ga-model-in'), mT = b.querySelector('.ga-mdd-t');
    const drawM = () => {
        const ap = S().api, all = ap.models || []; const q = mQ.value.trim().toLowerCase();
        mQ.hidden = all.length <= 10; mQ.placeholder = `搜索模型（共 ${all.length} 个）`;
        const list = q ? all.filter(m => m.toLowerCase().includes(q)) : all;
        mList.innerHTML = all.length ? (list.map(m => `<button type="button" class="ga-mdd-i ${m === ap.model ? 'on' : ''}" data-model="${esc(m)}">${esc(m)}</button>`).join('') || '<div class="ga-mdd-empty">没有匹配的模型</div>') : '<div class="ga-mdd-empty">还没有模型列表，点「拉取模型」</div>';
    };
    const openM = on => {
        mdd.hidden = !on; mT.classList.toggle('on', on);
        if (on) { drawM(); const cur = mList.querySelector('.on'); if (cur) mList.scrollTop = cur.offsetTop - mList.clientHeight / 2 + cur.offsetHeight / 2; }
    };
    mQ.addEventListener('input', drawM);
    const res = (t, ok) => { const r = b.querySelector('[data-res]'); r.textContent = t; r.className = 'ga-res ' + (ok ? 'ok' : ok === false ? 'bad' : ''); };
    const rg = b.querySelector('.ga-range'); rg.style.setProperty('--p', (clamp(+rg.value, 0, 1.5) / 1.5 * 100) + '%');
    const B = b.firstElementChild;
    B.addEventListener('input', e => {
        const k = e.target.dataset.k; if (!k) return;
        const api = S().api;
        if (k === 'temp') { api.temp = +e.target.value; b.querySelector('[data-tv]').textContent = e.target.value; e.target.style.setProperty('--p', (api.temp / 1.5 * 100) + '%'); }
        else api[k] = e.target.value.trim();
        save();
    });
    B.addEventListener('click', async e => {
        const m = e.target.closest('[data-m]');
        if (m) { S().api.mode = m.dataset.m; save(); sync(); res(''); return; }
        const md = e.target.closest('[data-model]');
        if (md) { S().api.model = md.dataset.model; save(); mIn.value = md.dataset.model; openM(false); mQ.value = ''; toast('已选择 ' + md.dataset.model); return; }
        const ab = e.target.closest('[data-act]'), act = ab?.dataset.act;
        if (act === 'mdd') openM(mdd.hidden);
        else if (act === 'models') {
            if (ab.disabled) return;
            const api = S().api;
            ab.disabled = true; ab.textContent = '拉取中…';
            try {
                if (!api.url) throw new Error('请先填写 API 地址');
                const ms = await fetchModels(api.url, api.key);
                if (!ms.length) throw new Error('接口没有返回任何模型');
                api.models = ms;
                if (!api.model && ms[0]) { api.model = ms[0]; mIn.value = api.model; }
                save(); res(`拉取到 ${ms.length} 个模型`, true); mQ.value = ''; openM(true);
            } catch (err) { res('拉取失败：' + (err && err.message || err), false); }
            ab.disabled = false; ab.textContent = '拉取模型';
        } else if (act === 'test') {
            if (ab.disabled) return;
            ab.disabled = true; ab.textContent = '测试中…'; res('');
            try { const t = await callAI('用一句话跟对方打个招呼，十个字以内。', { maxTokens: 60 }); res(t ? '可以用 · ' + t.replace(/\s+/g, ' ').slice(0, 40) : '连上了，但没有返回文字', !!t); }
            catch (err) { res('测试失败：' + (err && err.message || err), false); }
            ab.disabled = false; ab.textContent = '测试';
        }
    });
}

/* ================= 座位 =================
   一对一（≤1 个角色）：上面 TA 座位 + 下面你的座位（v1.1 一样）
   多人（≥2 个角色）：上面一排角色小座位 + 共用台词气泡（带小尖角指向说话的人），下面仍是你的座位 */
function seat(who) { return root && root.querySelector(who === 'me' ? '.ga-seat-me' : '.ga-seat-ta'); }
function pchip(pid) { return root && root.querySelector(`.ga-pc[data-pid="${CSS.escape(String(pid))}"]`); }
function showSeats(on) {
    const multi = !!(on && G && G.multi);
    for (const w of ['ta', 'me']) {
        const x = seat(w); if (!x) continue;
        x.hidden = !on || (w === 'ta' && multi);
        if (x.hidden) continue;
        const p = w === 'me' ? curUser() : curChar();
        x.querySelector('.ga-av').outerHTML = avatarHtml(p || { name: '?' });
        x.querySelector('.ga-sn b').textContent = p ? p.name : '';
        x.querySelector('.ga-ssub').textContent = '';
        x.querySelector('.ga-sinfo').innerHTML = '';
        x.classList.remove('turn');
    }
    const bub = seat('ta')?.querySelector('.ga-sbub');
    if (bub) { bub.textContent = ''; bub.classList.add('empty'); }
    const ps = root && root.querySelector('.ga-pseats');
    if (ps) {
        ps.hidden = !multi;
        const row = ps.querySelector('.ga-prow');
        row.innerHTML = multi ? G.chars.map(p => `<div class="ga-pc" data-pid="${esc(p.id)}">${avatarHtml(p)}<b>${esc(p.name)}</b><em class="ga-psub"></em><span class="ga-pinfo"></span></div>`).join('') : '';
        row.classList.toggle('many', multi && G.chars.length > 4);
        hidePBub();
    }
}
function hidePBub() { const pb = root?.querySelector('.ga-pbub'); if (pb) { pb.classList.add('empty'); pb.classList.remove('pop'); root.querySelectorAll('.ga-pc.talk').forEach(x => x.classList.remove('talk')); } }
function pBubble(p, text) {
    const ps = root?.querySelector('.ga-pseats'); if (!ps || ps.hidden) return false;
    const pb = ps.querySelector('.ga-pbub');
    root.querySelectorAll('.ga-pc.talk').forEach(x => x.classList.remove('talk'));
    const chip = pchip(p.id);
    if (chip) {
        chip.classList.add('talk');
        try { chip.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { /* ignore */ }
        const r = chip.getBoundingClientRect(), r0 = ps.getBoundingClientRect();
        pb.style.setProperty('--cx', clamp(r.left + r.width / 2 - r0.left, 22, r0.width - 22) + 'px');
        pb.classList.remove('nocaret');
    } else pb.classList.add('nocaret');
    pb.querySelector('.ga-pbn').textContent = p.name;
    const t = pb.querySelector('.ga-pbt');
    pb.classList.remove('pop', 'empty'); void pb.offsetWidth;
    if (text == null) t.innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>';
    else { t.textContent = String(text); pb.classList.add('pop'); }
    return true;
}
function say(text) {
    if (G && G.multi && G.chars[0]) { pBubble(G.chars[0], text); return; }
    const x = seat('ta'); if (!x) return;
    const bub = x.querySelector('.ga-sbub');
    bub.classList.remove('pop', 'empty'); void bub.offsetWidth;
    if (text == null) bub.innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>';
    else { bub.textContent = String(text); bub.classList.add('pop'); }
}
function hideSay() { const bub = seat('ta')?.querySelector('.ga-sbub'); if (bub) { bub.textContent = ''; bub.classList.add('empty'); } hidePBub(); }
const firstCharId = () => (G && G.chars[0] ? G.chars[0].id : 'c1');
/* 'ta' / 'me' 和玩家 id 互换（一对一时 c1 就是 ta） */
function seatKey(pid) { if (pid === 'me' || pid === 'ta') return pid; if (G && G.me && pid === G.me.id) return 'me'; return pid === firstCharId() && !(G && G.multi) ? 'ta' : null; }
function setTurn(w) {
    if (w === 'ta' && G && G.multi) w = firstCharId();
    const k = w == null ? null : seatKey(w);
    for (const s2 of ['ta', 'me']) seat(s2)?.classList.toggle('turn', k === s2);
    root?.querySelectorAll('.ga-pc').forEach(x => x.classList.toggle('turn', x.dataset.pid === w));
}
function setSub(w, t) {
    if (w === 'ta' && G && G.multi) w = firstCharId();
    const k = seatKey(w);
    if (k) { const x = seat(k)?.querySelector('.ga-ssub'); if (x) x.textContent = t || ''; return; }
    const x = pchip(w)?.querySelector('.ga-psub'); if (x) x.textContent = t || '';
}
function setInfo(w, h) {
    if (w === 'ta' && G && G.multi) w = firstCharId();
    const k = seatKey(w);
    if (k) { const x = seat(k)?.querySelector('.ga-sinfo'); if (x) x.innerHTML = h || ''; return; }
    const x = pchip(w)?.querySelector('.ga-pinfo'); if (x) x.innerHTML = h || '';
}
function setOut(w, on) { const k = seatKey(w); (k ? seat(k) : pchip(w))?.classList.toggle('out', !!on); }
function closeSheet() { const sh = root?.querySelector('.ga-sheet'); if (sh) { sh.hidden = true; sh.innerHTML = ''; sh.classList.remove('pick'); } }
/* 结算卡：
   一对一：result({ win: true|false|null, title, sub, html, again, againText })
   多人：  result({ winners:[玩家id], ranking:[{id, text}], title, sub, html, again, againText }) */
function showResult(o = {}) {
    const sh = root?.querySelector('.ga-sheet'); if (!sh) return;
    const P = (G && G.players) || [];
    const byId = id => P.find(p => p.id === id) || (id === 'me' ? { id: 'me', ...curUser() } : null);
    let multiLayout = false;
    if (Array.isArray(o.winners)) {
        const ws = o.winners.map(x => x === 'ta' ? firstCharId() : x);
        o = { ...o, winners: ws };
        if (G && G.multi) multiLayout = true;
        else if (o.win === undefined) o.win = ws.includes('me') ? true : ws.length ? false : null;
    }
    const w = multiLayout ? (o.winners.includes('me') ? 'win' : o.winners.length ? 'lose' : 'draw') : (o.win === true ? 'win' : o.win === false ? 'lose' : 'draw');
    let title = o.title;
    if (!title) {
        if (multiLayout && w === 'lose') title = `${o.winners.map(id => byId(id)?.name || '?').join('、')} 赢了`;
        else title = w === 'win' ? '你赢了' : w === 'lose' ? '你输了' : '平局';
    }
    let vs;
    if (multiLayout) {
        const order = [...o.winners, ...P.map(p => p.id).filter(id => !o.winners.includes(id))];
        vs = `<div class="ga-sh-ps">${order.map(id => { const p = byId(id); if (!p) return ''; const win = o.winners.includes(id); return `<span class="ga-sh-p${win ? ' w' : ''}">${avatarHtml(p, win ? 'big crown' : 'mid')}<b>${esc(p.kind === 'user' || id === 'me' ? '你' : p.name)}</b></span>`; }).join('')}</div>`;
    } else vs = `<div class="ga-sh-vs">${avatarHtml(curUser(), w === 'win' ? 'big crown' : 'big')}<span class="ga-sh-x">VS</span>${avatarHtml(curChar(), w === 'lose' ? 'big crown' : 'big')}</div>`;
    const rank = Array.isArray(o.ranking) && o.ranking.length ? `<ol class="ga-sh-rk">${o.ranking.map((r, i) => { const p = byId(r.id); return p ? `<li><span class="ga-rk-n">${i + 1}</span>${avatarHtml(p)}<b>${esc(p.kind === 'user' ? `${p.name}（你）` : p.name)}</b><em>${esc(r.text || '')}</em></li>` : ''; }).join('')}</ol>` : '';
    const lineupBtn = curGame && curGame.players && curGame.setup !== false ? '<button type="button" class="ga-btn ghost" data-sh="lineup">换人</button>' : '';
    sh.innerHTML = `<div class="ga-sh-in ${w}">
  ${vs}
  <div class="ga-sh-t">${esc(title)}</div>
  ${o.sub ? `<div class="ga-sh-s">${esc(o.sub)}</div>` : ''}
  ${rank}
  ${o.html ? `<div class="ga-sh-h">${o.html}</div>` : ''}
  <div class="ga-sh-b"><button type="button" class="ga-btn ghost" data-sh="home">回大厅</button>${lineupBtn}${o.again === false ? '' : `<button type="button" class="ga-btn" data-sh="again">${esc(o.againText || '再来一局')}</button>`}</div>
</div>`;
    sh.hidden = false;
    sh.onclick = e => {
        const b = e.target.closest('[data-sh]'); if (!b) return;
        closeSheet();
        const g = curGame;
        if (b.dataset.sh === 'home') renderHome();
        else if (b.dataset.sh === 'lineup') { if (g) renderSetup(g); }
        else if (typeof o.again === 'function') o.again();
        else if (g) launch(g);
    };
}
/* 秘密信息（身份牌、词语……）：只有你能看到屏幕，所以给你的是一张「点一下翻开」的卡；给 AI 的只存在 JS 里，永不渲染 */
function secretCard(html, opt = {}) {
    const e = el(`<div class="ga-secret${opt.open ? ' open' : ''}" role="button" tabindex="0">
  <div class="ga-secret-cv">${svg('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>')}<b>${esc(opt.title || '你的秘密')}</b><span>${esc(opt.hint || '点一下查看，别让别人看到')}</span></div>
  <div class="ga-secret-bd">${opt.title ? `<div class="ga-secret-tt">${esc(opt.title)}</div>` : ''}<div class="ga-secret-c">${html}</div><span class="ga-secret-hd">点一下盖上</span></div>
</div>`);
    let t = 0;
    e.addEventListener('click', () => {
        e.classList.toggle('open'); clearTimeout(t);
        if (e.classList.contains('open') && opt.autoHide) t = setTimeout(() => e.classList.remove('open'), opt.autoHide);
    });
    return e;
}

/* ================= 玩家阵容（多人游戏开局前的「玩家」页） ================= */
function charByKey(key) { return (ctx().characters || []).find(c => c.avatar === key) || null; }
function lineupOf(g) {
    const d = S().data[g.id] || {};
    const L = d._lineup && typeof d._lineup === 'object' ? d._lineup : {};
    let chars = Array.isArray(L.chars) ? L.chars.filter(k => charByKey(k)) : [];
    if (!chars.length) { const rc = realChar(); if (rc) chars = [rc.avatar]; }
    const max = Math.max(1, ((g.players && g.players.max) || 2) - 1);
    chars = [...new Set(chars)].slice(0, max);
    const persona = L.persona && pu().personas && pu().personas[L.persona] ? L.persona : null;
    return { persona, chars };
}
function saveLineup(g, L) { const s = S(); (s.data[g.id] = s.data[g.id] || {})._lineup = { persona: L.persona || null, chars: L.chars.slice() }; save(); }
function buildPlayers(g, L) {
    let me;
    if (L && L.persona) { const pi = personaInfo(L.persona); me = { name: pi.name, avatar: pi.avatar, persona: pi.persona, pid: L.persona }; } else me = realUser();
    const players = [{ id: 'me', kind: 'user', idx: 0, name: me.name, avatar: me.avatar, persona: me.persona || '', pid: me.pid || '' }];
    const keys = L ? L.chars : [];
    const long = keys.length <= 1;
    keys.forEach((k, i) => { const c = charInfo(charByKey(k), long); if (c) players.push({ id: 'c' + (i + 1), kind: 'char', idx: players.length, name: c.name, avatar: c.avatar, persona: c.persona, key: c.key }); });
    if (!L) { const c = charInfo(realChar()); if (c) players.push({ id: 'c1', kind: 'char', idx: 1, name: c.name, avatar: c.avatar, persona: c.persona, key: c.key }); }
    const chars = players.filter(p => p.kind === 'char');
    return { players, me: players[0], chars, multi: chars.length > 1 };
}
function openGame(id) {
    const g = GAMES.find(x => x.id === id);
    if (!g || !root) return;
    if (g.players && g.setup !== false) renderSetup(g); else launch(g);
}
function renderSetup(g) {
    if (!root) return;
    stopGame(); setView('setup'); setTitle(g.name);
    const L = lineupOf(g);
    const min = (g.players && g.players.min) || 2, max = (g.players && g.players.max) || 2;
    const b = body();
    const draw = () => {
        const P = buildPlayers(g, L);
        const n = P.players.length, me = P.me;
        const ok = n >= min && n <= max;
        b.innerHTML = `<div class="ga-setup">
  <div class="ga-su-hd">${iconHtml(g, 'sm')}<div class="ga-su-ht"><b>${esc(g.name)}</b><span>${esc(badgeOf(g))} · 已就位 ${n} 人</span></div></div>
  <div class="ga-su-lab"><span>你</span></div>
  <div class="ga-su-row me">${avatarHtml(me)}<div class="ga-su-t"><b>${esc(me.name)}</b><span>${esc(me.persona ? me.persona.slice(0, 40) : (L.persona ? '本局面具' : '酒馆当前面具'))}</span></div><button type="button" class="ga-btn ghost sm" data-su="persona">换面具</button></div>
  <div class="ga-su-lab"><span>角色</span><em>${P.chars.length} / ${max - 1}</em></div>
  <div class="ga-su-list">${P.chars.map((p, i) => `<div class="ga-su-row" style="--i:${i}">${avatarHtml(p)}<div class="ga-su-t"><b>${esc(p.name)}</b><span>${esc((p.persona || '').replace(/\s+/g, ' ').slice(0, 40))}</span></div><button type="button" class="ga-ib2" data-su="swap" data-i="${i}" aria-label="换一个">${svg('<path d="M4 8h13l-3-3M20 16H7l3 3"/>')}</button><button type="button" class="ga-ib2" data-su="del" data-i="${i}" aria-label="移出">${svg(IC.close)}</button></div>`).join('')}
    ${P.chars.length < max - 1 ? `<button type="button" class="ga-su-add" data-su="add">${svg('<path d="M12 5v14M5 12h14"/>')}<span>邀请角色</span></button>` : ''}
  </div>
  <div class="ga-su-ft"><span class="ga-su-hint">${ok ? (g.players.note ? esc(g.players.note) : '准备好了就开始') : n < min ? `至少 ${min} 人，再邀请 ${min - n} 位角色` : `最多 ${max} 人`}</span><button type="button" class="ga-btn" data-su="go"${ok ? '' : ' disabled'}>开始游戏</button></div>
</div>`;
    };
    draw();
    b.onclick = e => {
        const t = e.target.closest('[data-su]'); if (!t || view !== 'setup') return;
        const a = t.dataset.su, i = +t.dataset.i;
        if (a === 'del') { L.chars.splice(i, 1); saveLineup(g, L); draw(); }
        else if (a === 'add') pickChar(L, -1, () => { saveLineup(g, L); draw(); });
        else if (a === 'swap') pickChar(L, i, () => { saveLineup(g, L); draw(); });
        else if (a === 'persona') pickPersona(L, () => { saveLineup(g, L); draw(); });
        else if (a === 'go') { b.onclick = null; saveLineup(g, L); launch(g, L); }
    };
}
/* 选择面板（窗内底部弹出） */
function picker(title, items, onPick, extraHtml = '') {
    const sh = root.querySelector('.ga-sheet');
    sh.classList.add('pick');
    sh.innerHTML = `<div class="ga-sh-in ga-pk">
  <div class="ga-pk-hd"><b>${esc(title)}</b><button type="button" class="ga-ib" data-pk="x" aria-label="关闭">${svg(IC.close)}</button></div>
  ${items.length > 6 ? '<input type="search" class="ga-pk-q" placeholder="搜索名字">' : ''}
  <div class="ga-pk-l">${items.map((it, i) => `<button type="button" class="ga-pk-i${it.on ? ' on' : ''}" data-pk="i" data-i="${i}"${it.dis ? ' disabled' : ''}>${avatarHtml(it)}<span><b>${esc(it.name)}</b><em>${esc(it.sub || '')}</em></span></button>`).join('') || '<div class="ga-empty">没有可选的</div>'}</div>
  ${extraHtml}
</div>`;
    sh.hidden = false;
    const q = sh.querySelector('.ga-pk-q');
    if (q) q.addEventListener('input', () => { const v = q.value.trim().toLowerCase(); sh.querySelectorAll('.ga-pk-i').forEach(x => { x.hidden = !!v && !items[+x.dataset.i].name.toLowerCase().includes(v); }); });
    sh.onclick = e => {
        if (e.target === sh) { closeSheet(); return; }
        const t = e.target.closest('[data-pk]'); if (!t) return;
        if (t.dataset.pk === 'x') closeSheet();
        else if (t.dataset.pk === 'i') { const it = items[+t.dataset.i]; closeSheet(); onPick(it); }
    };
}
function pickChar(L, idx, done) {
    const chars = ctx().characters || [];
    const items = chars.filter(c => c && c.name).map(c => {
        const seated = L.chars.indexOf(c.avatar);
        const desc = String(c.description || c.data?.description || '').replace(/\{\{(char|user)\}\}/gi, '').replace(/\s+/g, ' ').trim();
        return { key: c.avatar, name: c.name, avatar: charThumb(c.avatar), sub: seated >= 0 ? '已在座' : desc.slice(0, 30), dis: seated >= 0 && seated !== idx, on: seated === idx && idx >= 0 };
    });
    picker(idx >= 0 ? '换一个角色' : '邀请角色', items, it => {
        if (idx >= 0) L.chars[idx] = it.key; else if (!L.chars.includes(it.key)) L.chars.push(it.key);
        done();
    });
}
function pickPersona(L, done) {
    const cur = L.persona || curPersonaId();
    const items = listPersonas().map(p => ({ ...p, sub: p.persona ? p.persona.replace(/\s+/g, ' ').slice(0, 30) : '', on: p.pid === cur }));
    const sync = !!S().syncPersona;
    picker('换面具', items, it => {
        L.persona = it.pid;
        if (S().syncPersona && personaMod && typeof personaMod.setUserAvatar === 'function') {
            Promise.resolve(personaMod.setUserAvatar(it.pid, { toastPersonaNameChange: false })).catch(err => console.warn('[游戏厅] 切换面具', err)).finally(done);
        } else done();
    }, `<label class="ga-pk-sync"><input type="checkbox" ${sync ? 'checked' : ''} data-sync><span>同时切换酒馆当前面具（不勾只在本游戏里用）</span></label>`);
    root.querySelector('[data-sync]')?.addEventListener('change', e => { S().syncPersona = !!e.target.checked; save(); });
}

function startGame(id) { const g = GAMES.find(x => x.id === id); if (g && root) launch(g); }
function launch(g, L) {
    if (!g || !root) return;
    let lineup = null;
    if (g.players) lineup = L || lineupOf(g);
    const P = buildPlayers(g, lineup);
    if (!P.chars.length) { toast('先打开一个角色的聊天'); return; }
    if (g.players && (P.players.length < (g.players.min || 2) || P.players.length > (g.players.max || 99))) { renderSetup(g); toast(`这个游戏要 ${badgeOf(g)}`); return; }
    stopGame(); setView('game'); setTitle(g.name);
    G = P;
    curGame = g;
    showSeats(g.seats !== false);
    root.classList.toggle('no-me', g.meSeat === false);
    root.classList.toggle('multi', P.multi);
    const b = body();
    b.onclick = null;
    b.scrollTop = 0;
    b.innerHTML = '';
    const wrap = el(`<div class="ga-game ga-g-${esc(g.id)}"></div>`);
    const tint = g.tint || '#e9eaee';
    root.style.setProperty('--ga-tint', tint);
    b.appendChild(wrap);
    const exits = [];
    const secrets = {};
    const live = () => curGame === g && G === P && !!root;
    const ch = curChar();
    const pById = id => id === 'ta' ? P.chars[0] : P.players.find(p => p.id === id) || null;
    const aiAs = (pid, task, o = {}) => {
        const p = pById(pid);
        if (!p || p.kind !== 'char') return Promise.resolve('');
        return ai(task, { game: g.name, ...o, player: p.id, who: p.name, sys: sysPromptFor(p, g.name, o.ctx) });
    };
    const api = {
        char: ch, user: curUser(), tint,
        players: P.players, me: P.me, chars: P.chars, multi: P.multi,
        player: pById,
        el, esc, svg, sleep, rnd, shuffle, clamp,
        ai: (task, o = {}) => (P.multi ? aiAs(P.chars[0].id, task, o) : ai(task, { game: g.name, ...o })),
        aiJSON: (task, fb, o = {}) => aiJSON(task, fb, { game: g.name, ...o, ...(P.multi ? { player: P.chars[0].id, who: P.chars[0].name, sys: sysPromptFor(P.chars[0], g.name, o.ctx) } : {}) }),
        aiAs,
        aiJSONAs: (pid, task, fb, o = {}) => { const p = pById(pid); if (!p || p.kind !== 'char') return Promise.resolve(fb); return aiJSON(task, fb, { game: g.name, ...o, player: p.id, who: p.name, sys: sysPromptFor(p, g.name, o.ctx) }); },
        say: t => { if (live()) say(t); },
        think: () => { if (live()) say(null); },
        hideSay: () => { if (live()) hideSay(); },
        sayAs: (pid, t) => { if (!live()) return; const p = pById(pid); if (!p) return; if (P.multi) { pBubble(p, t); return; } if (p.kind === 'char') say(t); else if (t != null) toast(t); },
        thinkAs: pid => { if (!live()) return; const p = pById(pid); if (!p) return; if (P.multi) pBubble(p, null); else if (p.kind === 'char') say(null); },
        turn: w => { if (live()) setTurn(w); },
        turnP: pid => { if (live()) setTurn(pid); },
        sub: (w, t) => { if (live()) setSub(w, t); },
        subP: (pid, t) => { if (live()) setSub(pid, t); },
        info: (w, h) => { if (live()) setInfo(w, h); },
        infoP: (pid, h) => { if (live()) setInfo(pid, h); },
        outP: (pid, on = true) => { if (live()) setOut(pid, on); },
        avatarP: (pid, cls) => avatarHtml(pById(pid) || { name: '?' }, cls),
        secretFor: (pid, html, o = {}) => { secrets[pid] = html; const p = pById(pid); return p && p.kind === 'user' ? secretCard(html, o) : null; },
        secret: pid => secrets[pid],
        result: o => { if (live()) showResult(o); },
        closeResult: closeSheet,
        setup: () => { if (live() && g.players) renderSetup(g); },
        toast,
        setTitle,
        home: renderHome,
        alive: live,
        onExit: fn => exits.push(fn),
        store: {
            get: (k, d) => { const x = S().data[g.id]; return x && k in x ? x[k] : d; },
            set: (k, v) => { const s = S(); (s.data[g.id] = s.data[g.id] || {})[k] = v; save(); },
        },
        avatar: (who, cls) => avatarHtml(who === 'user' || who === 'me' ? curUser() : ch, cls),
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
    S(); addWand(); addSlash(); probeAssets();
    try {
        const { eventSource, eventTypes: E } = ctx();
        if (eventSource && E) {
            for (const k of ['APP_READY', 'SETTINGS_LOADED']) if (E[k]) eventSource.on(E[k], () => setTimeout(addWand, 0));
            if (E.CHAT_CHANGED) eventSource.on(E.CHAT_CHANGED, onCharChange);
            if (E.PERSONA_CHANGED) eventSource.on(E.PERSONA_CHANGED, onCharChange);
        }
    } catch (e) { /* ignore */ }
    let n = 0; const t = setInterval(() => { addWand(); if (++n > 20) clearInterval(t); }, 3000);
}

window.GA = { __core: true, version: VERSION, reg, open, close, home: renderHome, settings: renderSettings, start: startGame, openGame, setup: id => { const g = GAMES.find(x => x.id === id); if (g && root) renderSetup(g); }, setIcon: (id, file) => { ICON_IMG[id] = file; }, icons: ICON_IMG, assetBase: () => ASSET_BASE, games: GAMES, curChar, curUser, ai, aiJSON, parseJSON, toast, setMode, _mockAI: null, util: { el, esc, svg, sleep, rnd, shuffle, clamp } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* ===== 10_gomoku.js ===== */
// 游戏厅 · 五子棋：15×15，你执黑先手，角色执白（本地评分 AI），可悔棋一次。
// v1.1：名牌交给外壳座位；木色棋盘按舞台取最大正方形；结局用 api.result。
(function () {
'use strict';
if (!window.GA) return;

const N = 15;
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

/* ---------- 棋型 ---------- */
// 以落子点为中心，取一条线上 9 格：x=己方 o=对方或边界 _=空
const PAT = [
    ['5', ['xxxxx']],
    ['4L', ['_xxxx_']],
    ['4S', ['xxxx_', '_xxxx', 'xxx_x', 'x_xxx', 'xx_xx']],
    ['3L', ['_xxx__', '__xxx_', '_xx_x_', '_x_xx_']],
    ['3S', ['xxx__', '__xxx', '_xxx_', 'xx_x_', '_x_xx', 'x_xx_', '_xx_x', 'xx__x', 'x__xx', 'x_x_x']],
    ['2L', ['__xx__', '_xx__', '__xx_', '_x_x_', '_x__x_']],
    ['2S', ['xx___', '___xx', 'x_x__', '__x_x', 'x__x_', '_x__x']],
];
function lineStr(b, r, c, dr, dc, me) {
    let s = '';
    for (let k = -4; k <= 4; k++) {
        const y = r + dr * k, x = c + dc * k;
        if (k === 0) { s += 'x'; continue; }
        if (y < 0 || y >= N || x < 0 || x >= N) { s += 'o'; continue; }
        const v = b[y][x];
        s += v === me ? 'x' : v === 0 ? '_' : 'o';
    }
    return s;
}
function shapeOf(s) {
    for (const [t, ps] of PAT) {
        for (const p of ps) {
            let i = s.indexOf(p);
            while (i >= 0) {
                if (i <= 4 && i + p.length > 4) return t;
                i = s.indexOf(p, i + 1);
            }
        }
    }
    return '';
}
function shapes(b, r, c, me) {
    const cnt = { '5': 0, '4L': 0, '4S': 0, '3L': 0, '3S': 0, '2L': 0, '2S': 0 };
    for (const [dr, dc] of DIRS) { const t = shapeOf(lineStr(b, r, c, dr, dc, me)); if (t) cnt[t]++; }
    return cnt;
}
function valueOf(c) {
    if (c['5']) return 1e7;
    if (c['4L'] || c['4S'] >= 2 || (c['4S'] && c['3L'])) return 1e6;
    if (c['3L'] >= 2) return 1e5;
    let v = 0;
    if (c['4S']) v += 6000;
    if (c['3L']) v += 5000;
    v += c['3S'] * 500 + c['2L'] * 400 + c['2S'] * 60;
    return v;
}
function near(b, r, c, d) {
    for (let y = Math.max(0, r - d); y <= Math.min(N - 1, r + d); y++)
        for (let x = Math.max(0, c - d); x <= Math.min(N - 1, c + d); x++) if (b[y][x]) return true;
    return false;
}
function aiMove(b, me) {
    const op = 3 - me;
    let best = [], bestV = -1, any = false;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (b[r][c]) continue;
        if (!near(b, r, c, 2)) continue;
        any = true;
        const atk = valueOf(shapes(b, r, c, me));
        const def = valueOf(shapes(b, r, c, op));
        const center = 14 - (Math.abs(r - 7) + Math.abs(c - 7));
        const v = atk * 1.15 + def + center;
        if (v > bestV * 1.02) { best = [[r, c]]; bestV = v; }
        else if (v >= bestV * 0.98) { best.push([r, c]); if (v > bestV) bestV = v; }
    }
    if (!any) return [7, 7];
    return best[Math.floor(Math.random() * best.length)];
}
function five(b, r, c) {
    const me = b[r][c];
    for (const [dr, dc] of DIRS) {
        const line = [[r, c]];
        for (const s of [1, -1]) {
            let y = r + dr * s, x = c + dc * s;
            while (y >= 0 && y < N && x >= 0 && x < N && b[y][x] === me) { line.push([y, x]); y += dr * s; x += dc * s; }
        }
        if (line.length >= 5) return line;
    }
    return null;
}
function threat(b, me) {
    let lvl = 0;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (b[r][c] || !near(b, r, c, 1)) continue;
        const s = shapes(b, r, c, me);
        if (s['5']) return 2;
        if (s['4L']) lvl = Math.max(lvl, 1);
    }
    return lvl;
}

/* 小棋子（座位信息位用） */
const chip = (k, t) => `<span style="display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 9px 0 5px;border-radius:999px;background:#f3f1ec;font-size:12px;color:#55555a;white-space:nowrap"><svg viewBox="0 0 20 20" style="width:16px;height:16px;display:block"><circle cx="10" cy="10" r="7.5" fill="${k ? '#26262a' : '#f8f7f3'}" stroke="${k ? '#111' : '#8d8578'}" stroke-width="1"/><circle cx="7.4" cy="7.2" r="2" fill="#fff" opacity="${k ? .22 : .9}"/></svg>${t}</span>`;
/* 棋罐（舞台空余时的点缀） */
const bowl = k => `<svg viewBox="0 0 64 64" class="wq-bowl"><circle cx="32" cy="34" r="27" fill="#c9ab76"/><circle cx="32" cy="32" r="27" fill="#dcc08b" stroke="#b8975e" stroke-width="1.2"/><circle cx="32" cy="32" r="20" fill="#c9ab76"/>${
    [[25, 27], [37, 26], [31, 36], [21, 37], [41, 36], [31, 25]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${k ? '#26262a' : '#f8f7f3'}" stroke="${k ? '#111' : '#8d8578'}" stroke-width=".8"/><circle cx="${x - 2}" cy="${y - 2}" r="1.6" fill="#fff" opacity="${k ? .22 : .9}"/>`).join('')}</svg>`;

GA.reg({
    id: 'gomoku',
    name: '五子棋',
    desc: '黑白对弈，先连五子者胜',
    icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/><circle cx="9.2" cy="9.2" r="2" fill="currentColor"/><circle cx="14.8" cy="14.8" r="2"/>',
    order: 10,
    _t: { aiMove, five, threat },
    mount(el, api) {
        const me = api.user.name;
        let b, hist, over, busy, undoLeft, said, timers = [];
        const st = () => api.store.get('rec', { w: 0, l: 0, d: 0 });

        el.innerHTML = `
<div class="wq-pl ta"><i class="wq-pd w"></i><b>${api.esc((api.char && api.char.name) || '对手')}</b><span>白棋</span></div>
<div class="wq-table" data-tb>
  <div class="wq-bw ta" data-bw>${bowl(0)}</div>
  <svg class="wq-bd" viewBox="0 0 16 16" data-bd></svg>
  <div class="wq-bw me" data-bw>${bowl(1)}</div>
</div>
<div class="wq-pl me"><i class="wq-pd k"></i><b>${api.esc(me)}</b><span>黑棋</span></div>
<div class="wq-act">
  <button type="button" class="ga-btn ghost" data-a="undo">悔棋</button>
  <button type="button" class="ga-btn ghost" data-a="give">认输</button>
</div>`;
        const $ = s => el.querySelector(s);
        const bd = $('[data-bd]'), tb = $('[data-tb]');
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms * (window.__gaSpeed || 1)); timers.push(t); };

        /* 棋盘尺寸：舞台里能放下的最大正方形；空余够大时两侧摆棋罐 */
        const fit = () => {
            const W = tb.clientWidth, H = tb.clientHeight;
            if (!W || !H) return;
            const pad = 8, tall = H >= W;
            const lng = tall ? H : W, sht = tall ? W : H;
            let s = Math.min(sht, lng) - pad * 2;
            const bw = Math.max(0, Math.min(64, (lng - s - pad * 2) / 2 - 6));
            const showB = bw >= 40;
            tb.classList.toggle('col', tall);
            tb.querySelectorAll('[data-bw]').forEach(x => { x.hidden = !showB; x.style.width = x.style.height = bw + 'px'; });
            s = Math.max(120, Math.floor(s));
            bd.style.width = bd.style.height = s + 'px';
        };
        const ro = new ResizeObserver(fit); ro.observe(tb);

        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 80 });
            if (!api.alive()) return;
            api.say(t || api.rnd(fb));
        };
        const recTxt = () => { const r = st(); return `${r.w} 胜 ${r.l} 负${r.d ? ' ' + r.d + ' 和' : ''}`; };
        const seats = () => {
            api.info('me', chip(1, '执黑'));
            api.info('ta', chip(0, '执白'));
        };
        const turnTo = w => {
            api.turn(w);
            api.sub('ta', w === 'ta' ? '思考中…' : '');
            api.sub('me', w === 'me' ? '轮到你落子' : '');
        };
        const btns = () => {
            $('[data-a=undo]').disabled = over || busy || undoLeft <= 0 || hist.length < 2;
            $('[data-a=undo]').textContent = undoLeft > 0 ? '悔棋' : '已悔棋';
            $('[data-a=give]').disabled = over || hist.length < 2;
        };

        // 底板：一次画好
        let grid = '<rect x="0" y="0" width="16" height="16" class="wq-bg"/>';
        let ln = '';
        for (let i = 1; i <= N; i++) ln += `M1 ${i}H15M${i} 1V15`;
        grid += `<path d="${ln}" class="wq-ln"/><rect x="1" y="1" width="14" height="14" class="wq-frame"/>`;
        for (const [y, x] of [[4, 4], [4, 12], [8, 8], [12, 4], [12, 12]]) grid += `<circle cx="${x}" cy="${y}" r=".11" class="wq-star"/>`;
        grid += '<g data-st></g><g data-mk></g>';
        bd.innerHTML = grid;
        const stonesG = bd.querySelector('[data-st]'), markG = bd.querySelector('[data-mk]');

        const stone = (r, c, v, cls = '') => `<g class="wq-s ${v === 1 ? 'k' : 'w'} ${cls}"><circle cx="${c + 1.04}" cy="${r + 1.07}" r=".44" class="wq-sh"/><circle cx="${c + 1}" cy="${r + 1}" r=".44" class="wq-b"/><circle cx="${c + .85}" cy="${r + .84}" r=".12" class="wq-hi"/></g>`;
        const draw = (win) => {
            let s = '';
            const last = hist[hist.length - 1];
            for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
                const v = b[r][c]; if (!v) continue;
                const isLast = last && last[0] === r && last[1] === c;
                s += stone(r, c, v, isLast && !win ? 'new' : '');
            }
            stonesG.innerHTML = s;
            let m = '';
            if (last && !win) {
                const [r, c] = last;
                m += `<rect x="${c + 1 - .09}" y="${r + 1 - .09}" width=".18" height=".18" rx=".03" class="wq-last"/>`;
            }
            if (win) {
                const pts = win.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]);
                const a = pts[0], z = pts[pts.length - 1];
                m += `<line x1="${a[1] + 1}" y1="${a[0] + 1}" x2="${z[1] + 1}" y2="${z[0] + 1}" class="wq-win"/>`;
            }
            markG.innerHTML = m;
        };

        function newGame() {
            timers.forEach(clearTimeout); timers = [];
            api.closeResult && api.closeResult();
            b = Array.from({ length: N }, () => Array(N).fill(0));
            hist = []; over = false; busy = false; undoLeft = 1; said = {};
            draw(); seats(); turnTo('me'); btns(); fit();
            talk(`新的一局五子棋开始了，${me}执黑先下，你执白。说一句开局的话，20字内。`,
                ['你先吧，我可不会让着你。', '来，黑棋先走。', '这次我要认真了。', '慢慢下，我等你。']);
        }
        function end(who, line) {
            over = true; busy = false;
            draw(line);
            const r = st();
            if (who === 1) r.w++; else if (who === 2) r.l++; else r.d++;
            api.store.set('rec', r);
            api.turn(null); api.sub('ta', ''); api.sub('me', '');
            btns();
            if (who === 1) talk(`${me}连成五子赢了你这局五子棋。说一句认输/不服的话，25字内。`, ['这局算你厉害，再来！', '哼，下次可不会让你。', '好吧，你赢了。']);
            else if (who === 2) talk(line ? `你连成五子赢了${me}。说一句得意或安慰的话，25字内。` : `${me}认输了，这局五子棋你赢了。说一句话，25字内。`, ['我赢啦，要不要再来一局？', '五子连珠，承让承让。', '这次是我技高一筹。']);
            else talk('五子棋下成和棋了，说一句话，20字内。', ['平手，看来我们半斤八两。']);
            const sub = who === 1 ? `第 ${Math.ceil(hist.length / 2)} 手连成五子` : who === 2 ? (line ? '白棋连成五子' : '你认输了') : '棋盘下满了';
            later(() => api.result({
                win: who === 1 ? true : who === 2 ? false : null,
                title: who === 1 ? '五子连珠，你赢了' : who === 2 ? '这局输了' : '和棋',
                sub: `${sub} · 战绩 ${recTxt()}`,
                again: newGame,
            }), line ? 1100 : 300);
        }
        function place(r, c, v) { b[r][c] = v; hist.push([r, c]); }

        function taTurn() {
            busy = true; btns(); turnTo('ta');
            later(() => {
                if (over) return;
                const [r, c] = aiMove(b, 2);
                place(r, c, 2);
                const w = five(b, r, c);
                if (w) return end(2, w);
                if (hist.length >= N * N) return end(0);
                busy = false; draw(); turnTo('me'); btns();
                if (!said.ta && threat(b, 2)) {
                    said.ta = 1;
                    talk(`五子棋里你马上就要连成五子赢${me}了，说一句得意/挑衅的话，20字内。`, ['嘿嘿，看到我这一串了吗？', '你要输啦。', '这步你挡得住吗？']);
                } else if (!said.me && threat(b, 1)) {
                    said.me = 1;
                    talk(`五子棋里${me}眼看就要连成五子了，你有点慌，说一句话，20字内。`, ['等等，你这里怎么连起来了！', '糟了，我得好好想想……', '你什么时候布的局？']);
                }
            }, 380 + Math.random() * 380);
        }

        bd.addEventListener('click', e => {
            if (over || busy) return;
            const m = bd.getScreenCTM(); if (!m) return;
            const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
            const x = Math.round(pt.x) - 1, y = Math.round(pt.y) - 1;
            if (x < 0 || y < 0 || x >= N || y >= N || b[y][x]) return;
            place(y, x, 1);
            const w = five(b, y, x);
            if (w) return end(1, w);
            if (hist.length >= N * N) return end(0);
            draw(); taTurn();
        });
        el.addEventListener('click', e => {
            const a = e.target.closest('[data-a]')?.dataset.a;
            if (!a) return;
            if (a === 'give' && !over && hist.length >= 2) { timers.forEach(clearTimeout); timers = []; end(2); }
            else if (a === 'undo' && !over && !busy && undoLeft > 0 && hist.length >= 2) {
                for (let i = 0; i < 2; i++) { const [r, c] = hist.pop(); b[r][c] = 0; }
                undoLeft--; draw(); btns(); turnTo('me');
                api.say(api.rnd(['悔棋？就这一次哦。', '好吧，让你一步。', '下不为例。']));
            }
        });

        el._t = () => ({ b, hist, over, busy });
        newGame();
        return () => { timers.forEach(clearTimeout); ro.disconnect(); };
    },
});
})();

/* ===== 11_ludo.js ===== */
// 游戏厅 · 飞行棋（双人简化）：每人 2 架，28 格方形跑道，6 起飞（6 点再掷）、踩人送回家、刚好回到起点算到达；踩「真」格玩真心话。
// v1.1：跑道撑满舞台、骰子滚动、飞机一格一格飞；名牌交给外壳座位；结局用 api.result。
(function () {
'use strict';
if (!window.GA) return;

const L = 28, GOAL = 28;
const START = { u: 0, t: 14 };
const TRUTH = [4, 9, 18, 23, 11, 25];
// 跑道坐标：8×8 外圈，从左下角往上 → 顶边往右 → 右边往下 → 底边往左
const CELLS = [];
for (let i = 0; i < 8; i++) CELLS.push([7 - i, 0]);
for (let i = 1; i < 8; i++) CELLS.push([0, i]);
for (let i = 1; i < 8; i++) CELLS.push([i, 7]);
for (let i = 6; i >= 1; i--) CELLS.push([7, i]);
// 每格朝向（飞机头的方向）
const DIR = CELLS.map((_, i) => i < 7 ? 0 : i < 14 ? 90 : i < 21 ? 180 : 270);
const COL = { u: '#5f8f74', t: '#c27b55' };

const FB_Q = [
    '最近一次因为我而开心是什么时候？', '你第一次见我时的印象是什么？', '有没有一件事一直想跟我说却没说？',
    '你觉得我最可爱的地方是哪里？', '如果明天放假，你最想和我做什么？', '你偷偷在意过我的哪句话？',
    '最近有什么让你睡不着的事？', '你最怕我对你说哪句话？', '你会怎么形容我们现在的关系？', '说一个你没告诉过别人的小习惯。',
];
const FB_SELF = [
    { q: '有没有偷偷想过对方？', a: '……有。行了吧，别笑。' },
    { q: '最近最开心的事？', a: '大概就是现在，和你一起玩这个。' },
    { q: '有什么一直没说出口的话？', a: '其实每次你找我，我都挺高兴的。' },
    { q: '最怕什么？', a: '怕你哪天突然不理我了。' },
];
const FB_REPLY = ['嗯，我记住了。', '原来是这样啊……', '你这么说，我有点开心。', '真的假的？那我信你一次。', '好吧，这个回答我收下了。'];

const PLANE = 'M0 -3.3L.75 -1.1L3.3 .55V1.35L.75 .7L.55 2.4L1.45 3.05V3.6L0 3.2L-1.45 3.6V3.05L-.55 2.4L-.75 .7L-3.3 1.35V.55L-.75 -1.1Z';
const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/* 座位信息位：两架飞机，到达的实心 */
const planesInfo = (side, fin) => `<span style="display:inline-flex;gap:3px;align-items:center">${[0, 1].map(i => `<svg viewBox="-4 -4 8 8" style="width:18px;height:18px;display:block"><path d="${PLANE}" fill="${i < fin ? COL[side] : 'none'}" stroke="${COL[side]}" stroke-width=".55" stroke-linejoin="round"/></svg>`).join('')}</span>`;

GA.reg({
    id: 'ludo',
    name: '飞行棋',
    desc: '掷骰起飞，踩格说真心话',
    icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="8" y="8" width="8" height="8" rx="1.5"/><circle cx="6" cy="18" r="1" fill="currentColor"/><path d="M12 10.3v3.4M10.3 12h3.4"/>',
    order: 11,
    _t: { CELLS, TRUTH },
    mount(el, api) {
        const ta = api.char.name, me = api.user.name;
        const esc = api.esc;
        let pos, turn, phase, dice, movable, said, timers = [], truthQ = '', truthDone = null, gen = 0;
        const rec = () => api.store.get('rec', { w: 0, l: 0 });

        el.innerHTML = `
<div class="fj-table" data-tb>
  <div class="fj-board" data-board>
    <svg class="fj-bd" viewBox="0 0 80 80" data-bd></svg>
    <button type="button" class="fj-die" data-a="roll" aria-label="掷骰子"><span class="fj-dc" data-die></span></button>
  </div>
  <button type="button" class="fj-rule" data-a="rule">规则</button>
  <div class="fj-tip" data-tip hidden>掷到 6 才能起飞，掷 6 再掷一次。<br>落到对方飞机上，把它撞回机库。<br>踩到「真」格说一句真心话。<br>两架飞机都绕一圈回到起点就赢。</div>
  <div class="fj-truth" data-truth hidden>
    <div class="fj-tq"><b>真心话</b><span data-q></span></div>
    <div class="fj-tin"><input type="text" data-ans maxlength="120" placeholder="写下你的回答" autocomplete="off"><button type="button" class="ga-btn" data-a="ans">回答</button></div>
    <button type="button" class="fj-skip" data-a="skip">跳过这题</button>
  </div>
</div>
<div class="fj-act"><button type="button" class="ga-btn" data-a="roll">掷骰子</button></div>`;
        const $ = s => el.querySelector(s);
        const bd = $('[data-bd]'), tb = $('[data-tb]'), board = $('[data-board]');
        const wait = ms => new Promise(r => { const t = setTimeout(r, ms * (window.__gaSpeed || 1)); timers.push(t); });
        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 90 });
            if (!api.alive()) return '';
            const s = t || api.rnd(fb); api.say(s); return s;
        };
        const absOf = (side, p) => (START[side] + p) % L;
        const other = s => s === 'u' ? 't' : 'u';
        const seatOf = s => s === 'u' ? 'me' : 'ta';
        const status = (side, t) => { api.sub(seatOf(side), t || ''); if (side) api.sub(seatOf(other(side)), ''); };

        /* ---------- 尺寸 ---------- */
        const fit = () => {
            const P = el.parentElement ? el.parentElement.clientHeight : 400;
            el.classList.toggle('fj-short', P < 300);
            const W = tb.clientWidth, H = tb.clientHeight;
            if (!W || !H) return;
            const s = Math.max(140, Math.floor(Math.min(W, H) - 16));
            board.style.width = board.style.height = s + 'px';
            const d = $('.fj-die'); d.style.setProperty('width', Math.round(s * .2) + 'px', 'important'); d.style.setProperty('height', Math.round(s * .2) + 'px', 'important');
        };
        const ro = new ResizeObserver(fit); ro.observe(tb); ro.observe(el);

        /* ---------- 底板 ---------- */
        let base = '<rect x="0" y="0" width="80" height="80" rx="5" class="fj-bg"/>';
        base += '<rect x="11" y="11" width="58" height="58" rx="4" class="fj-in"/>';
        base += '<rect x="12.5" y="12.5" width="25" height="25" rx="3" class="fj-yd y"/><rect x="42.5" y="12.5" width="25" height="25" rx="3" class="fj-yd t"/><rect x="12.5" y="42.5" width="25" height="25" rx="3" class="fj-yd u"/><rect x="42.5" y="42.5" width="25" height="25" rx="3" class="fj-yd b"/>';
        CELLS.forEach(([r, c], i) => {
            const x = c * 10, y = r * 10, tr = TRUTH.includes(i);
            const st = i === START.u ? ' su' : i === START.t ? ' st' : '';
            base += `<rect x="${x + .8}" y="${y + .8}" width="8.4" height="8.4" rx="2.2" class="fj-c${tr ? ' tr' : ''}${st}"/>`;
            if (tr) base += `<text x="${x + 5}" y="${y + 5.3}" class="fj-tt">真</text>`;
        });
        base += '<text x="5" y="75.3" class="fj-tt w">起</text><text x="75" y="5.3" class="fj-tt w">起</text>';
        // 方向小箭头
        base += '<path d="M3.6 66.5l1.4-1.6 1.4 1.6M13.5 3.6l1.6 1.4-1.6 1.4M76.4 13.5l-1.4 1.6-1.4-1.6M66.5 76.4l-1.6-1.4 1.6-1.4" class="fj-arw"/>';
        // 机库
        base += '<rect x="14" y="52" width="23" height="14" rx="3.5" class="fj-hg u"/><text x="25.5" y="50.2" class="fj-hl">机库</text>';
        base += '<rect x="43" y="14" width="23" height="14" rx="3.5" class="fj-hg t"/><text x="54.5" y="32.6" class="fj-hl">机库</text>';
        base += '<g data-tk></g>';
        bd.innerHTML = base;
        const tkG = bd.querySelector('[data-tk]');
        // 4 架飞机，常驻节点，用 transform 过渡移动
        const TK = {};
        for (const side of ['u', 't']) for (const i of [0, 1]) {
            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('class', `fj-tk ${side}`);
            g.dataset.side = side; g.dataset.i = i;
            g.innerHTML = `<circle r="6" class="fj-hit"/><circle r="4.9" class="fj-ring"/><g class="fj-hop"><circle cy=".45" r="3.7" class="fj-sh"/><circle r="3.7" class="fj-tb" fill="${COL[side]}"/><path d="${PLANE}" class="fj-pl" transform="scale(.72)"/></g>`;
            tkG.appendChild(g);
            TK[side + i] = g;
        }

        /* ---------- 画 ---------- */
        const drawDie = (v, rolling) => {
            const d = $('[data-die]');
            d.innerHTML = Array.from({ length: 9 }, (_, i) => `<i class="${v && PIPS[v].includes(i) ? 'on' : ''}"></i>`).join('');
            d.classList.toggle('six', v === 6 && !rolling);
        };
        function place(side, i, p, hop) {
            const g = TK[side + i];
            let x, y, rot = 0, sc = 1;
            if (p < 0) { x = side === 'u' ? 20 + i * 11 : 49 + i * 11; y = side === 'u' ? 59 : 21; rot = side === 'u' ? 0 : 180; }
            else if (p >= GOAL) { x = side === 'u' ? 20 + i * 11 : 49 + i * 11; y = side === 'u' ? 59 : 21; rot = 0; g.classList.add('fin'); }
            else {
                const a = absOf(side, p), [r, c] = CELLS[a];
                x = c * 10 + 5; y = r * 10 + 5; rot = DIR[a];
                // 同格叠放
                const mates = [];
                for (const s of ['u', 't']) pos[s].forEach((q, j) => { if (q >= 0 && q < GOAL && absOf(s, q) === a) mates.push(s + j); });
                if (mates.length > 1) { const k = mates.indexOf(side + i); x += (k - (mates.length - 1) / 2) * 3.4; y += (k - (mates.length - 1) / 2) * 1.6; sc = .82; }
            }
            if (p < GOAL) g.classList.remove('fin');
            g.style.transform = `translate(${x}px,${y}px) scale(${sc})`;
            g.querySelector('.fj-pl').setAttribute('transform', `rotate(${rot}) scale(.72)`);
            if (hop) { const h = g.querySelector('.fj-hop'); h.classList.remove('go'); void h.getBoundingClientRect(); h.classList.add('go'); }
        }
        function draw() {
            for (const side of ['u', 't']) pos[side].forEach((p, i) => {
                place(side, i, p);
                const can = side === 'u' && phase === 'pick' && movable.includes(i);
                TK[side + i].classList.toggle('can', can);
            });
            const fin = s => pos[s].filter(p => p >= GOAL).length;
            api.info('me', planesInfo('u', fin('u')));
            api.info('ta', planesInfo('t', fin('t')));
            const myRoll = turn === 'u' && phase === 'roll';
            el.querySelectorAll('[data-a=roll]').forEach(b => { b.disabled = !myRoll; });
            $('.fj-die').classList.toggle('ready', myRoll);
        }

        /* ---------- 规则 ---------- */
        function canMove(side, i, d) {
            const p = pos[side][i];
            if (p >= GOAL) return false;
            if (p < 0) return d === 6;
            return p + d <= GOAL;
        }
        // 一格一格飞过去，最后结算
        async function doMove(side, i, d) {
            const ev = {};
            const p = pos[side][i];
            const my = gen;
            if (p < 0) { pos[side][i] = 0; ev.takeoff = true; place(side, i, 0, true); await wait(260); }
            else {
                for (let k = 1; k <= d; k++) {
                    pos[side][i] = p + k;
                    place(side, i, p + k, true);
                    await wait(190);
                    if (!api.alive() || my !== gen) return null;
                }
            }
            const np = pos[side][i];
            if (np >= GOAL) { ev.finish = true; draw(); return ev; }
            const a = absOf(side, np), o = other(side);
            pos[o].forEach((q, j) => { if (q >= 0 && q < GOAL && absOf(o, q) === a) { pos[o][j] = -1; ev.hit = (ev.hit || 0) + 1; TK[o + j].classList.add('bump'); setTimeout(() => TK[o + j].classList.remove('bump'), 500); } });
            if (!ev.takeoff && TRUTH.includes(a)) ev.truth = true;
            draw();
            return ev;
        }
        const won = side => pos[side].every(p => p >= GOAL);

        function aiPick(d, opts) {
            let best = opts[0], bv = -1e9;
            const threatTo = (a) => pos.u.some(q => q >= 0 && q < GOAL && (() => { const qa = absOf('u', q); const dist = (a - qa + L) % L; return dist >= 1 && dist <= 6; })());
            for (const i of opts) {
                const p = pos.t[i];
                let v = 0;
                const np = p < 0 ? 0 : p + d;
                if (np >= GOAL) v += 90;
                else {
                    const a = absOf('t', np);
                    if (pos.u.some(q => q >= 0 && q < GOAL && absOf('u', q) === a)) v += 120;
                    if (threatTo(a)) v -= 30;
                    if (p >= 0 && threatTo(absOf('t', p))) v += 25;
                    if (TRUTH.includes(a)) v += 4;
                    v += np * 0.8;
                }
                if (p < 0) v += pos.t.some(q => q >= 0 && q < GOAL) ? 35 : 70;
                v += Math.random() * 3;
                if (v > bv) { bv = v; best = i; }
            }
            return best;
        }

        /* ---------- 流程 ---------- */
        async function rollAnim() {
            const die = $('.fj-die');
            die.classList.remove('roll'); void die.offsetWidth; die.classList.add('roll');
            for (let k = 0; k < 8; k++) { drawDie(1 + Math.floor(Math.random() * 6), true); await wait(60); if (!api.alive()) return 0; }
            const d = 1 + Math.floor(Math.random() * 6);
            drawDie(d);
            die.classList.remove('roll');
            return d;
        }
        async function nextTurn(side) {
            if (!api.alive() || phase === 'over') return;
            turn = side; api.turn(seatOf(side));
            if (side === 'u') { phase = 'roll'; status('u', dice === 6 && turn === 'u' && pos.u.some(p => p >= 0) ? '再掷一次' : '轮到你掷骰'); draw(); }
            else { phase = 'wait'; draw(); status('t', '掷骰中…'); await wait(500); if (api.alive()) taTurn(); }
        }
        async function userRoll() {
            if (turn !== 'u' || phase !== 'roll') return;
            phase = 'wait'; draw();
            dice = await rollAnim(); if (!dice) return;
            movable = [0, 1].filter(i => canMove('u', i, dice));
            if (!movable.length) {
                status('u', `掷出 ${dice}，走不了`);
                await wait(800);
                return nextTurn(dice === 6 ? 'u' : 't');
            }
            if (movable.length === 1 || (pos.u[0] === pos.u[1] && movable.length === 2)) return userMove(movable[0]);
            phase = 'pick'; status('u', `掷出 ${dice}，点一架飞机`); draw();
        }
        async function userMove(i) {
            phase = 'wait'; draw();
            status('u', `掷出 ${dice}`);
            const ev = await doMove('u', i, dice);
            if (ev) await after('u', ev);
        }
        async function taTurn() {
            if (!api.alive() || phase === 'over') return;
            dice = await rollAnim(); if (!dice) return;
            const opts = [0, 1].filter(i => canMove('t', i, dice));
            if (!opts.length) {
                status('t', `掷出 ${dice}，走不了`);
                await wait(800);
                return nextTurn(dice === 6 ? 't' : 'u');
            }
            status('t', `掷出 ${dice}`);
            await wait(380); if (!api.alive()) return;
            const ev = await doMove('t', aiPick(dice, opts), dice);
            if (ev) await after('t', ev);
        }
        async function after(side, ev) {
            if (!api.alive()) return;
            if (ev.hit) api.say(side === 'u' ? api.rnd(['喂！我的飞机！', '你也太狠了吧……', '记住了，等着。']) : api.rnd(['抱歉啦，回家去吧～', '嘿嘿，撞到你了。', '这一下不是故意的……大概。']));
            else if (ev.finish) status(side, '一架飞机到达');
            if (won(side)) return end(side);
            if (ev.truth) {
                if (side === 'u') await userTruth(); else await taTruth();
                if (!api.alive() || phase === 'over') return;
            }
            nearCheck();
            await wait(side === 't' ? 450 : 150);
            nextTurn(dice === 6 ? side : other(side));
        }
        function nearCheck() {
            const close = s => pos[s].filter(p => p >= 20).length === 2 || (pos[s].some(p => p >= GOAL) && pos[s].some(p => p >= 18));
            if (!said.u && close('u')) {
                said.u = 1;
                talk(`飞行棋里${me}的两架飞机都快到终点了，你有点急，说一句话，20字内。`, ['等等，你怎么这么快！', '别急着赢嘛，等等我。', '不行，我得追上去。']);
            } else if (!said.t && close('t')) {
                said.t = 1;
                talk(`飞行棋里你的飞机快到终点了，${me}还落后，你得意地说一句，20字内。`, ['我快到啦，你要加油哦。', '看来这局是我的了。', '追不上我了吧？']);
            }
        }
        function userTruth() {
            return new Promise(async res => {
                phase = 'truth'; status('u', '真心话时间');
                const card = $('[data-truth]');
                card.hidden = false;
                $('[data-q]').textContent = '…';
                $('[data-ans]').value = '';
                $('[data-a=ans]').disabled = true;
                api.think();
                let q = await api.ai(`飞行棋里${me}踩到了「真心话」格。你向${me}提一个真心话问题（符合你们的关系，有点心动或有趣），只输出问题本身，30字内。`, { maxTokens: 80 });
                if (!api.alive()) return res();
                q = (q || api.rnd(FB_Q)).replace(/^["“「]|["”」]$/g, '');
                truthQ = q;
                api.say(q);
                $('[data-q]').textContent = q;
                $('[data-a=ans]').disabled = false;
                truthDone = res;
                try { $('[data-ans]').focus({ preventScroll: true }); } catch (e) { /* ignore */ }
            });
        }
        async function answer(skip) {
            if (phase !== 'truth' || !truthDone) return;
            const a = $('[data-ans]').value.trim();
            if (!skip && !a) { api.toast('先写点什么吧'); return; }
            const done = truthDone; truthDone = null;
            phase = 'wait';
            $('[data-a=ans]').disabled = true;
            $('[data-truth]').hidden = true;
            if (skip) api.say(api.rnd(['哼，不说就不说。', '这么不想回答啊……下次可跑不掉。', '好吧，先放过你。']));
            else await talk(`你问${me}真心话「${truthQ}」，${me}回答：「${a}」。用你的口吻回应一句，30字内。`, FB_REPLY);
            done();
        }
        async function taTruth() {
            status('t', '踩到真心话');
            api.think();
            const fb = api.rnd(FB_SELF);
            const j = await api.aiJSON(`飞行棋里你自己踩到了「真心话」格。给自己出一个关于${me}或你们关系的真心话问题，并坦白回答。格式：{"q":"问题","a":"你的回答（30字内）"}`, fb, { maxTokens: 160 });
            if (!api.alive()) return;
            const q = (j && j.q) || fb.q, a = (j && j.a) || fb.a;
            api.say(`【${q}】${a}`);
            await wait(1500);
        }
        function end(side) {
            phase = 'over'; draw(); api.turn(null); status(null);
            api.sub('me', ''); api.sub('ta', '');
            const r = rec();
            if (side === 'u') r.w++; else r.l++;
            api.store.set('rec', r);
            if (side === 'u') talk(`飞行棋${me}赢了你。说一句不服气或认输的话，25字内。`, ['好吧，这局你赢了，再来！', '运气真好……下次我一定赢回来。']);
            else talk(`飞行棋你赢了${me}。说一句得意或者安慰的话，25字内。`, ['我先到啦！要不要再来一局？', '承让承让～下次让你先起飞。']);
            const t = setTimeout(() => {
                if (!api.alive()) return;
                api.result({
                    win: side === 'u',
                    title: side === 'u' ? '两架都到了，你赢了' : `${ta} 先到终点`,
                    sub: `战绩 ${r.w} 胜 ${r.l} 负`,
                    again: newGame,
                });
            }, 700); timers.push(t);
        }
        function newGame() {
            timers.forEach(clearTimeout); timers = []; gen++;
            pos = { u: [-1, -1], t: [-1, -1] }; turn = 'u'; phase = 'roll'; dice = 0; movable = []; said = {};
            truthDone = null; $('[data-truth]').hidden = true; $('[data-tip]').hidden = true;
            drawDie(6); draw(); fit();
            api.turn('me'); status('u', '掷到 6 起飞');
            talk(`飞行棋开局了，规则：掷到6才能起飞，踩到「真」格要说真心话。跟${me}说一句开局的话，20字内。`, ['来吧，踩到真心话可不许耍赖。', '这次我要先到终点。', '掷个 6 给我看看？']);
        }

        bd.addEventListener('click', e => {
            const g = e.target.closest('.fj-tk');
            if (!g || phase !== 'pick' || g.dataset.side !== 'u') return;
            const i = +g.dataset.i;
            if (movable.includes(i)) userMove(i);
        });
        el.addEventListener('click', e => {
            const a = e.target.closest('[data-a]')?.dataset.a;
            if (a === 'roll') userRoll();
            else if (a === 'ans') answer(false);
            else if (a === 'skip') answer(true);
            else if (a === 'rule') $('[data-tip]').hidden = !$('[data-tip]').hidden;
            else if (!e.target.closest('[data-tip]')) $('[data-tip]').hidden = true;
        });
        $('[data-ans]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) answer(false); });

        el._t = () => ({ pos, turn, phase, dice, movable });
        newGame();
        return () => { timers.forEach(clearTimeout); timers = []; gen++; ro.disconnect(); };
    },
});
})();

/* ===== 12_ddz.js ===== */
// 游戏厅 · 二人斗地主：54 张，每人 17 张，剩下 20 张里抽 3 张底牌给地主，其余不发。完整牌型、提示、本地出牌 AI、倍数战绩。
// v1.1：牌桌布局（对方牌背在上、出牌区在中、手牌扇形在下），名牌/地主标记交给外壳座位，结局用 api.result。
(function () {
'use strict';
if (!window.GA) return;

/* ================= 牌与牌型 ================= */
// 牌 id 0..53：0..51 → 点数 3..15（15=2），花色 id%4；52 小王(16)，53 大王(17)
const rankOf = id => id >= 52 ? id - 36 : 3 + Math.floor(id / 4);
const suitOf = id => id >= 52 ? -1 : id % 4;
const RL = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A', 15: '2', 16: '小', 17: '大' };
const rankLabel = r => RL[r] || String(r);
const SUITS = ['♠', '♥', '♣', '♦'];
const TYPE_NAME = { single: '单张', pair: '对子', triple: '三张', '3+1': '三带一', '3+2': '三带二', seq: '顺子', pseq: '连对', plane: '飞机', plane1: '飞机带翅膀', plane2: '飞机带翅膀', '4+2': '四带二', '4+22': '四带两对', bomb: '炸弹', rocket: '王炸' };

const sortHand = h => h.slice().sort((a, b) => rankOf(b) - rankOf(a) || b - a);
function counts(cards) { const c = {}; for (const id of cards) { const r = rankOf(id); c[r] = (c[r] || 0) + 1; } return c; }
const consecutive = rs => rs.every((r, i) => i === 0 || r === rs[i - 1] + 1);

function findRun(cnt, need, k) { // 找长度 k、每个点数 >= need 张的连续段（≤A），取最大的
    const rs = Object.keys(cnt).map(Number).filter(r => cnt[r] >= need && r <= 14).sort((a, b) => a - b);
    let best = null;
    for (let i = 0; i + k <= rs.length; i++) { const seg = rs.slice(i, i + k); if (consecutive(seg)) best = seg; }
    return best;
}
function analyze(cards) {
    const n = cards.length;
    if (!n) return null;
    const cnt = counts(cards);
    const rs = Object.keys(cnt).map(Number).sort((a, b) => a - b);
    const vals = rs.map(r => cnt[r]);
    const R = (t, r, extra) => ({ t, r, n, ...extra });
    if (n === 2 && cnt[16] && cnt[17]) return R('rocket', 17);
    if (rs.length === 1) {
        if (n === 1) return R('single', rs[0]);
        if (n === 2) return R('pair', rs[0]);
        if (n === 3) return R('triple', rs[0]);
        if (n === 4) return R('bomb', rs[0]);
    }
    if (n === 4 && rs.length === 2 && vals.includes(3)) return R('3+1', rs[vals.indexOf(3)]);
    if (n === 5 && rs.length === 2 && vals.includes(3) && vals.includes(2)) return R('3+2', rs[vals.indexOf(3)]);
    const top = rs[rs.length - 1];
    if (n >= 5 && vals.every(v => v === 1) && consecutive(rs) && top <= 14) return R('seq', top);
    if (n >= 6 && vals.every(v => v === 2) && consecutive(rs) && top <= 14) return R('pseq', top);
    if (n >= 6 && vals.every(v => v === 3) && consecutive(rs) && top <= 14) return R('plane', top);
    const four = rs.find(r => cnt[r] === 4);
    if (four && n === 6) return R('4+2', four);
    if (four && n === 8 && rs.filter(r => r !== four).every(r => cnt[r] === 2 || cnt[r] === 4)) {
        const f = rs.filter(r => cnt[r] === 4).pop();
        return R('4+22', f);
    }
    if (n % 4 === 0 && n >= 8) { const run = findRun(cnt, 3, n / 4); if (run) return R('plane1', run[run.length - 1]); }
    if (n % 5 === 0 && n >= 10) {
        const k = n / 5, run = findRun(cnt, 3, k);
        if (run) { const rest = { ...cnt }; run.forEach(r => { rest[r] -= 3; }); if (Object.values(rest).every(v => v % 2 === 0)) return R('plane2', run[run.length - 1]); }
    }
    return null;
}
function beats(a, b) {
    if (!a) return false;
    if (!b) return true;
    if (a.t === 'rocket') return true;
    if (b.t === 'rocket') return false;
    if (a.t === 'bomb') return b.t !== 'bomb' || a.r > b.r;
    return a.t === b.t && a.n === b.n && a.r > b.r;
}

/* ---------- 枚举能出的牌 ---------- */
function byRank(hand) { const m = {}; for (const id of sortHand(hand).reverse()) (m[rankOf(id)] = m[rankOf(id)] || []).push(id); return m; }
// 挑 num 组、每组 size 张的带牌，尽量不拆
function kick(m, excl, num, size) {
    const rs = Object.keys(m).map(Number).filter(r => !excl.includes(r) && m[r].length >= size && !(size === 2 && r >= 16));
    rs.sort((a, b) => {
        const pa = (m[a].length === size ? 0 : m[a].length >= 4 ? 3 : 1) + (a >= 15 ? 2 : 0);
        const pb = (m[b].length === size ? 0 : m[b].length >= 4 ? 3 : 1) + (b >= 15 ? 2 : 0);
        return pa - pb || a - b;
    });
    if (size === 1 && m[16] && m[17]) { /* 别把王炸拆开当带牌，除非没别的 */ const ix = rs.filter(r => r < 16); if (ix.length >= num) rs.splice(0, rs.length, ...ix); }
    if (rs.length < num) return null;
    const out = [];
    rs.slice(0, num).forEach(r => out.push(...m[r].slice(0, size)));
    return out;
}
function gen(hand, tg) {
    const m = byRank(hand), out = [];
    const rs = Object.keys(m).map(Number).sort((a, b) => a - b);
    const tr = tg ? tg.r : 0, want = t => !tg || tg.t === t;
    const has = (r, k) => m[r] && m[r].length >= k;
    if (want('single')) rs.forEach(r => { if (r > tr) out.push(m[r].slice(0, 1)); });
    if (want('pair')) rs.forEach(r => { if (r > tr && has(r, 2) && r < 16) out.push(m[r].slice(0, 2)); });
    if (want('triple')) rs.forEach(r => { if (r > tr && has(r, 3)) out.push(m[r].slice(0, 3)); });
    if (want('3+1')) rs.forEach(r => { if (r > tr && has(r, 3)) { const k = kick(m, [r], 1, 1); if (k) out.push(m[r].slice(0, 3).concat(k)); } });
    if (want('3+2')) rs.forEach(r => { if (r > tr && has(r, 3)) { const k = kick(m, [r], 1, 2); if (k) out.push(m[r].slice(0, 3).concat(k)); } });
    const runs = (need, L, minL, push) => {
        const lens = tg ? [L] : Array.from({ length: 12 }, (_, i) => i + minL).filter(x => x <= 12);
        for (const len of lens) for (let topR = Math.max(tr + 1, 3 + len - 1); topR <= 14; topR++) {
            const seg = []; for (let r = topR - len + 1; r <= topR; r++) seg.push(r);
            if (seg.every(r => has(r, need))) push(seg);
        }
    };
    if (want('seq')) runs(1, tg && tg.n, 5, seg => out.push(seg.flatMap(r => m[r].slice(0, 1))));
    if (want('pseq')) runs(2, tg && tg.n / 2, 3, seg => out.push(seg.flatMap(r => m[r].slice(0, 2))));
    if (want('plane')) runs(3, tg && tg.n / 3, 2, seg => out.push(seg.flatMap(r => m[r].slice(0, 3))));
    if (want('plane1')) runs(3, tg && tg.n / 4, 2, seg => { const k = kick(m, seg, seg.length, 1); if (k) out.push(seg.flatMap(r => m[r].slice(0, 3)).concat(k)); });
    if (want('plane2')) runs(3, tg && tg.n / 5, 2, seg => { const k = kick(m, seg, seg.length, 2); if (k) out.push(seg.flatMap(r => m[r].slice(0, 3)).concat(k)); });
    if (want('4+2')) rs.forEach(r => { if (r > tr && has(r, 4)) { const k = kick(m, [r], 2, 1); if (k) out.push(m[r].concat(k)); } });
    if (want('4+22')) rs.forEach(r => { if (r > tr && has(r, 4)) { const k = kick(m, [r], 2, 2); if (k) out.push(m[r].concat(k)); } });
    // 炸弹、王炸
    if (!tg || tg.t !== 'rocket') rs.forEach(r => { if (has(r, 4) && (!tg || tg.t !== 'bomb' || r > tr)) out.push(m[r].slice()); });
    if (m[16] && m[17]) out.push([m[16][0], m[17][0]]);
    return out.filter(c => { const a = analyze(c); return a && beats(a, tg); });
}

/* ---------- 拆牌（估算几手出完） ---------- */
function plan(hand, useSeq = true, pairFirst = false) {
    const m = byRank(hand), cnt = {};
    for (const r in m) cnt[r] = m[r].length;
    const groups = [];
    const takeN = (r, k) => { cnt[r] -= k; return m[r].splice(0, k); };
    if (cnt[16] && cnt[17]) groups.push({ t: 'rocket', r: 17, cards: [takeN(16, 1)[0], takeN(17, 1)[0]] });
    for (let r = 3; r <= 15; r++) if (cnt[r] === 4) groups.push({ t: 'bomb', r, cards: takeN(r, 4) });
    const pseqs = () => {
        for (let s = 3; s <= 12; s++) { let e = s; while (e <= 14 && cnt[e] === 2) e++; if (e - s >= 3) { const cards = []; for (let r = s; r < e; r++) cards.push(...takeN(r, 2)); groups.push({ t: 'pseq', r: e - 1, cards }); s = e - 1; } }
    };
    if (pairFirst) pseqs();
    if (useSeq) {
        for (;;) {
            let best = null;
            for (let s = 3; s <= 10; s++) { let e = s; while (e <= 14 && cnt[e] >= 1) e++; if (e - s >= 5 && (!best || e - s > best[1] - best[0])) best = [s, e]; }
            if (!best) break;
            const cards = []; for (let r = best[0]; r < best[1]; r++) cards.push(...takeN(r, 1));
            groups.push({ t: 'seq', r: best[1] - 1, cards });
        }
        // 顺子尾巴能接上的单张：把顺子延长（不拆对子）
        for (const g of groups.filter(x => x.t === 'seq')) {
            let r = g.r + 1;
            while (r <= 14 && cnt[r] === 1) { g.cards.push(...takeN(r, 1)); g.r = r; r++; }
        }
    }
    // 飞机
    for (let s = 3; s <= 13; s++) { let e = s; while (e <= 14 && cnt[e] === 3) e++; if (e - s >= 2) { const cards = []; for (let r = s; r < e; r++) cards.push(...takeN(r, 3)); groups.push({ t: 'plane', r: e - 1, len: e - s, cards }); s = e - 1; } }
    pseqs();
    for (let r = 3; r <= 15; r++) if (cnt[r] === 3) groups.push({ t: 'triple', r, len: 1, cards: takeN(r, 3) });
    for (let r = 3; r <= 15; r++) if (cnt[r] === 2) groups.push({ t: 'pair', r, cards: takeN(r, 2) });
    for (let r = 3; r <= 17; r++) if (cnt[r] === 1) groups.push({ t: 'single', r, cards: takeN(r, 1) });
    // 三张/飞机带上小单或小对
    const singles = groups.filter(g => g.t === 'single' && g.r < 15).sort((a, b) => a.r - b.r);
    const pairs = groups.filter(g => g.t === 'pair' && g.r < 14).sort((a, b) => a.r - b.r);
    for (const g of groups.filter(x => x.t === 'triple' || x.t === 'plane').sort((a, b) => a.r - b.r)) {
        const k = g.len || 1;
        const pool = singles.length >= k ? singles : pairs.length >= k ? pairs : null;
        if (!pool) continue;
        const ks = pool.splice(0, k);
        ks.forEach(x => { g.cards.push(...x.cards); x.used = true; });
    }
    const res = groups.filter(g => !g.used);
    res.forEach(g => { g.an = analyze(g.cards); });
    return res;
}
function bestPlan(hand) { let best = null; for (const [q, p] of [[true, false], [true, true], [false, false]]) { const x = plan(hand, q, p); if (!best || x.length < best.length) best = x; } return best; }
const turns = hand => hand.length ? bestPlan(hand).length : 0;
const minus = (hand, cs) => hand.filter(x => !cs.includes(x));
const isBomb = an => an && (an.t === 'bomb' || an.t === 'rocket');

function aiLead(hand, oppN) {
    const g = bestPlan(hand);
    if (g.length === 1) return g[0].cards;
    const big = g.filter(x => isBomb(x.an));
    const norm = g.filter(x => !isBomb(x.an)).sort((a, b) => a.an.r - b.an.r || b.cards.length - a.cards.length);
    if (!norm.length) return big[0].cards;
    if (norm.length === 1 && big.length) return big[0].cards; // 先炸再走
    const avoid = t => (oppN === 1 && t === 'single') || (oppN === 2 && t === 'pair');
    const ok = norm.filter(x => !avoid(x.an.t));
    if (ok.length) {
        // 小牌优先；手里还多的时候先甩多张牌型
        const low = ok.filter(x => x.an.r <= 11 && x.cards.length >= 5);
        return (low.length ? low[0] : ok[0]).cards;
    }
    // 只剩会被对方接走的单/对：出最大的
    return norm[norm.length - 1].cards;
}
function aiFollow(hand, tg, oppN) {
    const cs = gen(hand, tg);
    if (!cs.length) return null;
    const win = cs.find(c => c.length === hand.length);
    if (win) return win;
    const base = turns(hand);
    const norm = [], bombs = [];
    for (const c of cs) {
        const an = analyze(c);
        if (isBomb(an)) bombs.push(c);
        else norm.push({ c, an, d: turns(minus(hand, c)) - base });
    }
    if (oppN <= 2 && tg.t === 'single') { // 对面快走完了：顶最大的
        if (norm.length) return norm.sort((a, b) => b.an.r - a.an.r)[0].c;
    }
    if (norm.length) {
        norm.sort((a, b) => a.d - b.d || a.an.r - b.an.r);
        const b = norm[0];
        const precious = b.an.r >= 15 && b.d >= 1 && oppN >= 9 && tg.r < 11;
        if (!precious) return b.c;
    }
    if (bombs.length && (oppN <= 6 || turns(minus(hand, bombs[0])) <= 2)) return bombs[0];
    return null;
}
function bidStrength(hand) {
    const c = counts(hand);
    let s = (c[17] ? 4 : 0) + (c[16] ? 3 : 0) + (c[15] || 0) * 2 + (c[14] || 0);
    for (const r in c) if (c[r] === 4) s += 4;
    s += Math.max(0, 8 - turns(hand));
    return s;
}

/* ================= 界面（v1.1 牌桌） ================= */
const CROWN = '<svg viewBox="0 0 20 16" class="dd-crown"><path d="M2 14V5l4.5 4L10 2l3.5 7L18 5v9z" fill="currentColor"/></svg>';
const badge = (lord, me) => `<span style="display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 9px;border-radius:999px;font-size:12px;font-weight:600;white-space:nowrap;${lord ? 'background:#1d1d1f;color:#e7c46e' : 'background:#f0eee8;color:#6e6e73'}">${lord ? '<svg viewBox="0 0 20 16" style="width:13px;height:11px;display:block"><path d="M2 14V5l4.5 4L10 2l3.5 7L18 5v9z" fill="#e7c46e"/></svg>地主' : '农民'}</span>`;

GA.reg({
    id: 'ddz',
    name: '斗地主',
    desc: '二人斗地主，叫分抢地主',
    icon: '<rect x="4" y="5" width="10" height="14" rx="2"/><path d="M10 5.3l7.2 1.9a2 2 0 0 1 1.4 2.4l-2.4 9a2 2 0 0 1-2.4 1.4"/><path d="M7 9.5h4M7 12.5h2.5"/>',
    order: 12,
    _t: { analyze, beats, gen, aiLead, aiFollow, bestPlan, rankOf },
    mount(el, api) {
        const ta = api.char.name, me = api.user.name;
        let G = null, timers = [], firstBid = Math.random() < .5 ? 'u' : 't';
        let sel = new Set(), hintList = null, hintIx = 0, dealAnim = false;
        const rec = () => api.store.get('rec', { w: 0, l: 0, score: 0 });

        el.innerHTML = `
<div class="dd-table" data-tb>
  <div class="dd-top">
    <div class="dd-seat"><i>${api.esc((ta || '?').slice(0, 1))}</i><b>${api.esc(ta)}</b></div>
    <div class="dd-oback" data-oback></div>
  </div>
  <div class="dd-corner">
    <div class="dd-bot" data-bottom></div>
    <span class="dd-mul" data-mul></span>
  </div>
  <button type="button" class="dd-rule" data-a="rule">规则</button>
  <div class="dd-tip" data-tip hidden>两人各 17 张，叫分高的当地主，拿 3 张底牌先出。<br>牌型和普通斗地主一样；对方不要，你就重新出。<br>炸弹、王炸、春天都会翻倍。</div>
  <div class="dd-mid">
    <div class="dd-zone t" data-oplay></div>
    <div class="dd-center" data-center></div>
    <div class="dd-zone u" data-uplay></div>
  </div>
</div>
<div class="dd-ctl" data-btns></div>
<div class="dd-hand" data-hand></div>`;
        const $ = s => el.querySelector(s);
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms * (window.__gaSpeed || 1)); timers.push(t); };
        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 90 });
            if (!api.alive()) return;
            api.say(t || api.rnd(fb));
        };

        const cardHtml = (id, cls = '', style = '') => {
            const r = rankOf(id), s = suitOf(id);
            if (r >= 16) return `<div class="dd-cd joker ${r === 17 ? 'red' : ''} ${cls}" data-id="${id}" style="${style}"><b>${r === 17 ? '大' : '小'}</b><i>王</i>${CROWN}</div>`;
            return `<div class="dd-cd ${s === 1 || s === 3 ? 'red' : ''} ${cls}" data-id="${id}" style="${style}"><b${r === 10 ? ' class="ten"' : ''}>${rankLabel(r)}</b><i>${SUITS[s]}</i><s>${SUITS[s]}</s></div>`;
        };
        const backHtml = (cls = '', style = '') => `<div class="dd-cd back ${cls}" style="${style}"></div>`;
        const playHtml = (cards, txt, side, fly) => cards && cards.length
            ? `<div class="dd-row ${fly ? 'fly-' + side : ''}">${sortHand(cards).map(id => cardHtml(id, 'sm')).join('')}</div>${fly && cards.length >= 2 ? `<span class="dd-type">${TYPE_NAME[analyze(cards)?.t] || ''}</span>` : ''}`
            : txt ? `<span class="dd-say ${fly ? 'pop' : ''}">${txt}</span>` : '';

        /* ---------- 手牌：扇形 / 叠两排 ---------- */
        function layoutHand() {
            const box = $('[data-hand]');
            const cards = [...box.querySelectorAll('.dd-cd')];
            const n = cards.length;
            const H0 = el.parentElement ? el.parentElement.clientHeight : 400, W0 = el.clientWidth;
            const sz = H0 < 340 ? 'sm' : (W0 > 560 && H0 > 540) ? 'lg' : (H0 > 600 || W0 > 480) ? 'md' : '';
            for (const k of ['sm', 'md', 'lg']) el.classList.toggle('dd-' + k, sz === k);
            const pad = 8, cw = box.clientWidth - pad * 2;
            if (!n) { box.style.height = '0px'; return; }
            const W = cards[0].offsetWidth || 46, H = cards[0].offsetHeight || 64;
            const minStep = W * .36;
            const two = n > 10 && (cw - W) / (n - 1) < minStep;
            box.classList.toggle('two', two);
            const rows = two ? [cards.slice(0, Math.ceil(n / 2)), cards.slice(Math.ceil(n / 2))] : [cards];
            const rowOff = Math.round(H * .5);
            rows.forEach((row, ri) => {
                const m = row.length; if (!m) return;
                const step = m > 1 ? Math.min(W * .6, (cw - W) / (m - 1)) : 0;
                const tot = W + step * (m - 1);
                const off = Math.max(0, (cw - tot) / 2);
                row.forEach((c, i) => {
                    const t = m > 1 ? i / (m - 1) - .5 : 0; // -.5..+.5
                    const rot = two ? 0 : t * Math.min(16, m * 1.1);
                    const dy = two ? 0 : Math.abs(t) * Math.abs(t) * Math.min(18, m * 1.2);
                    c.style.left = (pad + off + i * step) + 'px';
                    c.style.top = (14 + ri * rowOff) + 'px';
                    c.style.zIndex = ri * 30 + i + 1;
                    c.style.setProperty('--rot', rot.toFixed(2) + 'deg');
                    c.style.setProperty('--dy', dy.toFixed(1) + 'px');
                    if (dealAnim) c.style.animationDelay = (ri * row.length + i) * 28 + 'ms';
                });
            });
            box.style.height = (14 + H + (two ? rowOff : 0) + (two ? 4 : Math.min(18, n * 1.2) * .25 + 4)) + 'px';
        }
        function drawHand() {
            const box = $('[data-hand]');
            box.innerHTML = sortHand(G.hand.u).map(id => cardHtml(id, (sel.has(id) ? 'on' : '') + (dealAnim ? ' deal' : '') + (G.fresh && G.fresh.has(id) ? ' nw' : ''))).join('');
            layoutHand();
            dealAnim = false;
        }
        const ro = new ResizeObserver(() => layoutHand());
        ro.observe($('[data-hand]')); ro.observe(el);
        // 点选 / 滑选
        let drag = null;
        const hand = $('[data-hand]');
        const cardAt = (x, y) => { const e = document.elementFromPoint(x, y); const c = e && e.closest('.dd-cd'); return c && hand.contains(c) ? c : null; };
        const toggle = c => { const id = +c.dataset.id; if (G.fresh) { G.fresh = null; hand.querySelectorAll('.nw').forEach(x => x.classList.remove('nw')); } if (sel.has(id)) sel.delete(id); else sel.add(id); c.classList.toggle('on', sel.has(id)); hintList = null; updBtns(); };
        hand.addEventListener('pointerdown', e => {
            if (!G || G.phase === 'over') return;
            const c = cardAt(e.clientX, e.clientY); if (!c) return;
            drag = new Set([c]); toggle(c);
            try { hand.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        });
        hand.addEventListener('pointermove', e => {
            if (!drag) return;
            const c = cardAt(e.clientX, e.clientY);
            if (c && !drag.has(c)) { drag.add(c); toggle(c); }
        });
        const endDrag = () => { drag = null; };
        hand.addEventListener('animationend', e => e.target.classList && e.target.classList.remove('deal'));
        hand.addEventListener('pointerup', endDrag); hand.addEventListener('pointercancel', endDrag);

        /* ---------- 绘制 ---------- */
        let flyT = null, flyU = null; // 刚出的牌才飞入
        function drawSeats() {
            const lord = G.lord;
            api.sub('ta', `剩 ${G.hand.t.length} 张` + (G.turn === 't' && G.phase !== 'over' ? ' · 想想…' : ''));
            api.info('ta', lord ? badge(lord === 't') : '');
            api.info('me', lord ? badge(lord === 'u') : '');
            api.turn(G.phase === 'over' ? null : G.turn === 'u' ? 'me' : 'ta');
        }
        // 桌面够高时，底牌摆在桌子正中间（否则放右上角）
        const roomy = () => (el.classList.contains('dd-md') || el.classList.contains('dd-lg')) && $('.dd-mid').clientHeight > 300;
        function drawTable() {
            const lord = G.lord;
            const n = G.hand.t.length;
            $('[data-oback]').innerHTML = Array.from({ length: n }, (_, i) => backHtml('xs', `--i:${i - (n - 1) / 2}`)).join('');
            $('[data-oback]').style.setProperty('--n', n);
            $('[data-oplay]').innerHTML = playHtml(G.shown.t, G.shownTxt.t, 't', flyT);
            $('[data-uplay]').innerHTML = playHtml(G.shown.u, G.shownTxt.u, 'u', flyU);
            flyT = flyU = null;
            const c = $('[data-center]');
            $('[data-tb]').classList.toggle('roomy', !!roomy());
            if (G.phase === 'bid') {
                c.innerHTML = `<div class="dd-pile">${G.bottom.map(() => backHtml('md')).join('')}</div><div class="dd-ct">${G.bid ? `当前 ${G.bid} 分` : '叫分抢地主'}</div>`;
            } else if (G.reveal) {
                c.innerHTML = `<div class="dd-pile flip">${G.bottom.map(id => cardHtml(id, 'md')).join('')}</div><div class="dd-ct">${G.lord === 'u' ? '底牌归你' : `底牌归 ${api.esc(ta)}`}</div>`;
            } else if (lord && roomy()) {
                c.innerHTML = `<div class="dd-pile pale">${G.bottom.map(id => cardHtml(id, 'md')).join('')}</div><div class="dd-ct">底牌 · ${G.bid} 分 ×${G.mult}</div>`;
            } else c.innerHTML = '';
            const inCorner = lord && !G.reveal && !roomy();
            $('[data-bottom]').innerHTML = inCorner ? G.bottom.map(id => cardHtml(id, 'xs')).join('') : '';
            $('[data-mul]').textContent = inCorner ? `${G.bid} 分 ×${G.mult}` : '';
            $('[data-mul]').hidden = !inCorner;
        }
        function drawAll() { drawSeats(); drawTable(); drawHand(); updBtns(); }
        function btn(a, t, cls = '') { return `<button type="button" class="ga-btn ${cls}" data-a="${a}">${t}</button>`; }
        function updBtns() {
            const b = $('[data-btns]');
            if (!G) return;
            if (G.phase === 'bid' && G.turn === 'u') {
                const cur = G.bid || 0;
                const opts = [btn('bid0', '不叫', 'ghost')];
                for (let k = cur + 1; k <= 3; k++) opts.push(btn('bid' + k, k + ' 分', k === 3 ? 'dd-gold' : 'ghost'));
                b.innerHTML = opts.join('');
            } else if (G.phase === 'play' && G.turn === 'u' && !G.reveal) {
                if (!b.querySelector('[data-a=play]')) b.innerHTML = btn('pass', '不出', 'ghost') + btn('hint', '提示', 'ghost') + btn('play', '出牌');
                b.querySelector('[data-a=pass]').disabled = !G.last;
                const an = analyze([...sel]);
                b.querySelector('[data-a=play]').disabled = !an || !beats(an, G.last && G.last.an);
            } else if (G.phase === 'over') {
                b.innerHTML = btn('new', '再来一局');
            } else b.innerHTML = `<div class="dd-wait">${G.phase === 'bid' ? `${api.esc(ta)} 在叫分` : G.reveal ? '翻底牌' : `${api.esc(ta)} 出牌中`}<span class="ga-dots"><i></i><i></i><i></i></span></div>`;
        }
        const meSub = t => api.sub('me', t || '');

        /* ---------- 流程 ---------- */
        function newGame() {
            timers.forEach(clearTimeout); timers = [];
            api.closeResult && api.closeResult();
            const deck = api.shuffle(Array.from({ length: 54 }, (_, i) => i));
            G = {
                hand: { u: deck.slice(0, 17), t: deck.slice(17, 34) }, bottom: deck.slice(34, 37),
                phase: 'bid', turn: firstBid, bid: 0, bidder: null, bids: 0, lord: null, mult: 1, reveal: false,
                last: null, lastBy: null, shown: { u: null, t: null }, shownTxt: { u: '', t: '' }, plays: { u: 0, t: 0 }, said: {},
            };
            firstBid = firstBid === 'u' ? 't' : 'u';
            sel = new Set(); hintList = null; dealAnim = true;
            $('[data-tip]').hidden = true;
            drawAll();
            bidTurn();
        }
        function bidTurn() {
            if (G.turn === 'u') { meSub('看看手牌，叫几分？'); drawSeats(); updBtns(); return; }
            meSub(''); drawSeats(); updBtns();
            later(() => {
                const s = bidStrength(G.hand.t);
                let want = s >= 13 ? 3 : s >= 9 ? 2 : s >= 6 ? 1 : 0;
                if (want <= G.bid) want = 0;
                doBid('t', want);
            }, 800);
        }
        function doBid(side, k) {
            G.shownTxt[side] = k ? `叫 ${k} 分` : '不叫';
            if (side === 't') flyT = 1; else flyU = 1;
            G.bids++;
            if (k) { G.bid = k; G.bidder = side; }
            drawAll();
            if (k === 3 || G.bids >= 2) {
                if (!G.bidder) { meSub('都不叫，重新发牌'); later(newGame, 1200); return; }
                return later(() => startPlay(G.bidder), 600);
            }
            G.turn = side === 'u' ? 't' : 'u';
            bidTurn();
        }
        function startPlay(lord) {
            G.lord = lord; G.phase = 'play'; G.turn = lord; G.reveal = true;
            G.shownTxt = { u: '', t: '' };
            meSub('');
            drawAll();
            const lt = lord === 'u' ? `${me}当了地主` : '你当了地主';
            talk(`二人斗地主开始了，${lt}，底分${G.bid}分。说一句开局的话，20字内。`,
                lord === 't' ? ['地主是我，乖乖认输吧。', '这把我叫的，你可别手软。'] : ['你是地主？那我可要好好斗一斗。', '底牌给你了，看你怎么打。']);
            later(() => {
                G.reveal = false;
                G.hand[lord] = G.hand[lord].concat(G.bottom);
                G.fresh = lord === 'u' ? new Set(G.bottom) : null;
                drawAll();
                turnStart();
            }, 1300);
        }
        function turnStart() {
            if (G.phase !== 'play') return;
            hintList = null; hintIx = 0;
            if (G.turn === 'u') {
                meSub(G.last ? `管上 ${TYPE_NAME[G.last.an.t]}，或者不出` : '轮到你出牌');
                G.shown.u = null; G.shownTxt.u = '';
                drawAll();
            } else {
                meSub('');
                G.shown.t = null; G.shownTxt.t = '';
                drawAll();
                later(taPlay, 700 + Math.random() * 500);
            }
        }
        function taPlay() {
            const h = G.hand.t, oppN = G.hand.u.length;
            const cs = G.last ? aiFollow(h, G.last.an, oppN) : aiLead(h, oppN);
            if (!cs) return doPass('t');
            doPlay('t', cs);
        }
        function doPass(side) {
            G.shownTxt[side] = '不出'; G.shown[side] = null;
            if (side === 't') flyT = 1; else flyU = 1;
            G.last = null; G.lastBy = null; // 二人局：一方不出，另一方重新出
            G.turn = side === 'u' ? 't' : 'u';
            sel = new Set();
            drawAll(); turnStart();
        }
        function doPlay(side, cs) {
            const an = analyze(cs);
            G.hand[side] = minus(G.hand[side], cs);
            G.shown[side] = cs; G.shownTxt[side] = '';
            if (side === 't') flyT = 1; else flyU = 1;
            G.last = { an, cards: cs }; G.lastBy = side; G.plays[side]++;
            if (isBomb(an)) {
                G.mult *= 2;
                const tb = $('[data-tb]'); tb.classList.remove('boom'); void tb.offsetWidth; tb.classList.add('boom');
                api.say(side === 't' ? api.rnd(['炸！', '尝尝这个。', '不好意思，炸了。']) : api.rnd(['……你居然有炸弹。', '好狠。', '行，你厉害。']));
            }
            if (side === 'u') { sel = new Set(); G.fresh = null; }
            if (!G.hand[side].length) { drawAll(); return end(side); }
            const n = G.hand[side].length;
            if (side === 't' && n <= 2 && !G.said.t) {
                G.said.t = 1;
                talk(`斗地主里你只剩${n}张牌了，马上要赢${me}，得意地说一句，20字内。`, [`我只剩 ${n} 张了哦。`, '报牌！你挡得住吗？']);
            } else if (side === 'u' && n <= 2 && !G.said.u) {
                G.said.u = 1;
                talk(`斗地主里${me}只剩${n}张牌了，你有点紧张，说一句，20字内。`, ['等等，你怎么就剩这么点了！', '不行，我得拦住你。']);
            }
            G.turn = side === 'u' ? 't' : 'u';
            turnStart();
        }
        function end(win) {
            G.phase = 'over';
            const lord = G.lord, loser = win === 'u' ? 't' : 'u';
            let spring = false;
            if (win === lord && G.plays[loser] === 0) spring = true;
            if (win !== lord && G.plays[lord] <= 1) spring = true;
            if (spring) G.mult *= 2;
            const pts = G.bid * G.mult;
            const r = rec();
            if (win === 'u') { r.w++; r.score += pts; } else { r.l++; r.score -= pts; }
            api.store.set('rec', r);
            G.shown[loser] = loser === 't' ? G.hand.t.slice() : null;
            G.shownTxt[loser] = loser === 'u' ? `剩 ${G.hand.u.length} 张` : '';
            meSub('');
            drawAll();
            if (win === 'u') talk(`二人斗地主${me}赢了你${spring ? '，还打了个春天' : ''}。说一句不服或认输的话，25字内。`, ['这把牌不好……再来！', '好吧，你赢了，下把我不会手软。']);
            else talk(`二人斗地主你赢了${me}${spring ? '，还打了个春天' : ''}。说一句得意的话，25字内。`, ['承让～再来一把？', '这把我赢啦，服不服？']);
            const role = lord === 'u' ? '地主' : '农民';
            later(() => api.result({
                win: win === 'u',
                title: (win === 'u' ? `${role}赢了` : `${role}输了`) + (spring ? ' · 春天' : ''),
                sub: `底分 ${G.bid} × ${G.mult} 倍 = ${win === 'u' ? '+' : '−'}${pts} 分`,
                html: `<div style="display:flex;justify-content:center;gap:18px;color:#8a8a8e;font-size:13px"><span>累计积分 <b style="color:#1d1d1f">${r.score > 0 ? '+' : ''}${r.score}</b></span><span>${r.w} 胜 ${r.l} 负</span></div>`,
                again: newGame,
            }), 1000);
        }

        function hint() {
            if (!hintList) {
                const h = G.hand.u, oppN = G.hand.t.length;
                if (G.last) {
                    const base = turns(h);
                    hintList = gen(h, G.last.an).map(c => { const an = analyze(c); return { c, k: (isBomb(an) ? 100 : 0) + (turns(minus(h, c)) - base) * 10 + an.r }; }).sort((a, b) => a.k - b.k).map(x => x.c);
                } else {
                    const first = aiLead(h, oppN);
                    const rest = gen(h, null).filter(c => c.length <= 2 || c.length >= 5).sort((a, b) => analyze(a).r - analyze(b).r);
                    hintList = [first, ...rest.filter(c => c.join() !== first.join())];
                }
                hintIx = 0;
            }
            if (!hintList.length) { api.toast('没有能管上的牌'); return; }
            sel = new Set(hintList[hintIx % hintList.length]); hintIx++;
            const keep = hintList, k = hintIx;
            drawHand(); updBtns();
            hintList = keep; hintIx = k;
        }

        el.addEventListener('click', e => {
            const a = e.target.closest('[data-a]')?.dataset.a;
            if (a === 'rule') { $('[data-tip]').hidden = !$('[data-tip]').hidden; return; }
            if (!e.target.closest('[data-tip]')) $('[data-tip]').hidden = true;
            if (!a || !G) return;
            if (a.startsWith('bid') && G.phase === 'bid' && G.turn === 'u') doBid('u', +a.slice(3));
            else if (a === 'new') newGame();
            else if (G.phase === 'play' && G.turn === 'u' && !G.reveal) {
                if (a === 'hint') hint();
                else if (a === 'pass' && G.last) doPass('u');
                else if (a === 'play') {
                    const cs = [...sel], an = analyze(cs);
                    if (!an) { api.toast('这不是有效的牌型'); return; }
                    if (!beats(an, G.last && G.last.an)) { api.toast('管不上'); return; }
                    doPlay('u', cs);
                }
            }
        });

        el._t = () => G && { phase: G.reveal ? 'reveal' : G.phase, turn: G.turn, hand: G.hand, last: G.last && G.last.cards, lord: G.lord, bid: G.bid, mult: G.mult };
        newGame();
        return () => { timers.forEach(clearTimeout); timers = []; ro.disconnect(); };
    },
});
})();

/* ===== 13_uno.js ===== */
// 游戏厅 · UNO 一对一：108 张，跳过/反转(=跳过)/+2/变色/+4，喊 UNO（忘喊罚 2 张），角色本地 AI 出牌选色。
// v1.1：牌桌布局（对方牌背在上、牌堆和弃牌在中、手牌扇形在下），名牌/剩余张数交给外壳座位，结局用 api.result。
(function () {
'use strict';
if (!window.GA) return;

const COLORS = ['r', 'y', 'g', 'b'];
const CNAME = { r: '红', y: '黄', g: '绿', b: '蓝', w: '黑' };
const CHEX = { r: '#d0574a', y: '#e2b03a', g: '#4f9a6a', b: '#4a78b0', w: '#2a2a2e' };
function makeDeck() {
    const d = []; let id = 0;
    for (const c of COLORS) {
        d.push({ id: id++, c, v: '0' });
        for (let k = 0; k < 2; k++) {
            for (let n = 1; n <= 9; n++) d.push({ id: id++, c, v: String(n) });
            for (const v of ['skip', 'rev', '+2']) d.push({ id: id++, c, v });
        }
    }
    for (let k = 0; k < 4; k++) { d.push({ id: id++, c: 'w', v: 'wild' }); d.push({ id: id++, c: 'w', v: '+4' }); }
    return d; // 108
}
const ICON = {
    skip: '<circle cx="12" cy="12" r="7"/><path d="M7 17L17 7"/>',
    rev: '<path d="M6 9.5h10.5l-3-3M18 14.5H7.5l3 3"/>',
};
const QUAD = '<i class="uu-q"><b class="r"></b><b class="b"></b><b class="y"></b><b class="g"></b></i>';
function face(v) {
    if (v === 'skip' || v === 'rev') return `<svg viewBox="0 0 24 24" class="uu-ic">${ICON[v]}</svg>`;
    if (v === 'wild') return QUAD;
    if (v === '+4') return `${QUAD}<span class="uu-v p4">+4</span>`;
    return `<span class="uu-v${v === '+2' ? ' p2' : ''}">${v}</span>`;
}
const corner = v => v === 'skip' ? '⊘' : v === 'rev' ? '⇄' : v === 'wild' ? '' : v;
const cname = c => `${c.c === 'w' ? '' : CNAME[c.c]}${c.v === 'skip' ? '跳过' : c.v === 'rev' ? '反转' : c.v === 'wild' ? '变色' : c.v}`;

GA.reg({
    id: 'uno',
    name: 'UNO',
    desc: '同色或同数字，先出完赢',
    icon: '<rect x="3.5" y="5" width="10" height="14" rx="2"/><rect x="10.5" y="5" width="10" height="14" rx="2" transform="rotate(10 15.5 12)"/><path d="M7 10v3.5a1.5 1.5 0 0 0 3 0V10"/>',
    order: 13,
    _t: { makeDeck },
    mount(el, api) {
        const ta = api.char.name, me = api.user.name, esc = api.esc;
        let S = null, timers = [], firstU = true, flyFrom = null, dealAnim = false;
        const tilt = {}; // 弃牌堆里每张牌的随机角度
        const rec = () => api.store.get('rec', { w: 0, l: 0 });

        el.innerHTML = `
<div class="uu-table" data-tb>
  <div class="uu-top"><div class="uu-seat"><i>${esc((ta || '?').slice(0, 1))}</i><b>${esc(ta)}</b></div><div class="uu-oback" data-ob></div></div>
  <div class="uu-mid">
    <button type="button" class="uu-pile" data-a="draw" aria-label="抽牌"><span class="uu-stk"><i></i><i></i><i></i></span><em data-dn></em></button>
    <div class="uu-disc" data-disc></div>
  </div>
  <div class="uu-cur" data-cur></div>
  <div class="uu-picker" data-picker hidden><div class="uu-pt">选一个颜色</div><div class="uu-pg">${COLORS.map(c => `<button type="button" class="uu-pc ${c}" data-col="${c}">${CNAME[c]}</button>`).join('')}</div></div>
  <button type="button" class="uu-rule" data-a="rule">规则</button>
  <div class="uu-tip" data-tip hidden>出一张同颜色或同数字/符号的牌；黑色牌随时能出并改颜色。<br>跳过、反转：对方停一回合。+2 / +4：对方抽牌并停一回合。<br>出到剩一张时要按「UNO!」，忘了罚抽 2 张。先出完的赢。</div>
</div>
<div class="uu-ctl" data-btns></div>
<div class="uu-hand" data-hand></div>`;
        const $ = s => el.querySelector(s);
        const wait = ms => new Promise(r => { const t = setTimeout(r, ms * (window.__gaSpeed || 1)); timers.push(t); });
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms * (window.__gaSpeed || 1)); timers.push(t); };
        const meSub = t => api.sub('me', t || '');
        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 90 });
            if (!api.alive()) return;
            api.say(t || api.rnd(fb));
        };
        const cardHtml = (c, cls = '', attr = '') => `<div class="uu-cd ${c.c} ${cls}" ${attr}><em>${corner(c.v)}</em><span class="uu-ov">${face(c.v)}</span><em class="br">${corner(c.v)}</em></div>`;

        /* ---------- 规则 ---------- */
        const top = () => S.disc[S.disc.length - 1];
        const playable = c => c.c === 'w' || c.c === S.color || c.v === top().v;
        function drawN(side, n) {
            const got = [];
            for (let i = 0; i < n; i++) {
                if (!S.deck.length) {
                    const t = S.disc.pop();
                    S.deck = api.shuffle(S.disc); S.disc = [t];
                    if (!S.deck.length) break;
                }
                const c = S.deck.pop(); S[side].push(c); got.push(c);
            }
            if (side === 'u' && S.u.length > 1) S.unoCalled = false;
            return got;
        }
        function bestColor(hand) {
            const n = { r: 0, y: 0, g: 0, b: 0 };
            hand.forEach(c => { if (c.c !== 'w') n[c.c]++; });
            const m = Math.max(...Object.values(n));
            return m ? api.rnd(COLORS.filter(c => n[c] === m)) : api.rnd(COLORS);
        }
        function aiChoose(hand) {
            const opts = hand.filter(playable);
            if (!opts.length) return null;
            const oppN = S.u.length;
            const per = { r: 0, y: 0, g: 0, b: 0 };
            hand.forEach(c => { if (c.c !== 'w') per[c.c]++; });
            let best = null, bv = -1e9;
            for (const c of opts) {
                let v = 0;
                if (c.v === '+4') v = oppN <= 2 ? 60 : opts.length === 1 ? 5 : -40;
                else if (c.v === 'wild') v = oppN <= 2 ? 8 : opts.length === 1 ? 4 : -20;
                else {
                    v = 10 + per[c.c] * 3;
                    if (/^\d$/.test(c.v)) v += +c.v / 3;
                    else v += oppN <= 3 ? 25 : 6;
                    if (c.v === '+2') v += oppN <= 3 ? 10 : 2;
                    if (c.c === S.color) v += 2;
                }
                v += Math.random();
                if (v > bv) { bv = v; best = c; }
            }
            return best;
        }

        /* ---------- 尺寸档位 ---------- */
        function sizeClass() {
            const H0 = el.parentElement ? el.parentElement.clientHeight : 400, W0 = el.clientWidth;
            const sz = H0 < 340 ? 'sm' : (W0 > 560 && H0 > 540) ? 'lg' : (H0 > 600 || W0 > 480) ? 'md' : '';
            for (const k of ['sm', 'md', 'lg']) el.classList.toggle('uu-' + k, sz === k);
        }
        /* ---------- 手牌：扇形 / 叠两排 ---------- */
        function layoutHand() {
            sizeClass();
            const box = $('[data-hand]');
            const cards = [...box.querySelectorAll('.uu-cd')];
            const n = cards.length, pad = 8;
            const cw = box.clientWidth - pad * 2;
            if (!n) { box.style.height = '0px'; return; }
            const W = cards[0].offsetWidth || 50, H = cards[0].offsetHeight || 74;
            const two = n > 8 && (cw - W) / (n - 1) < W * .34;
            const rows = two ? [cards.slice(0, Math.ceil(n / 2)), cards.slice(Math.ceil(n / 2))] : [cards];
            const rowOff = Math.round(H * .48);
            rows.forEach((row, ri) => {
                const m = row.length; if (!m) return;
                const step = m > 1 ? Math.min(W * .72, (cw - W) / (m - 1)) : 0;
                const off = Math.max(0, (cw - (W + step * (m - 1))) / 2);
                row.forEach((c, i) => {
                    const t = m > 1 ? i / (m - 1) - .5 : 0;
                    const rot = two ? 0 : t * Math.min(18, m * 2);
                    const dy = two ? 0 : t * t * Math.min(20, m * 2);
                    c.style.left = (pad + off + i * step) + 'px';
                    c.style.top = (16 + ri * rowOff) + 'px';
                    c.style.zIndex = ri * 40 + i + 1;
                    c.style.setProperty('--rot', rot.toFixed(2) + 'deg');
                    c.style.setProperty('--dy', dy.toFixed(1) + 'px');
                    if (dealAnim) c.style.animationDelay = (ri * rows[0].length + i) * 45 + 'ms';
                });
            });
            box.style.height = (16 + H + (two ? rowOff : 0) + 8) + 'px';
        }

        /* ---------- 画 ---------- */
        function draw() {
            const my = S.turn === 'u' && (S.phase === 'play' || S.phase === 'drawn');
            // 座位
            api.sub('ta', `${S.t.length} 张`);
            api.info('ta', S.t.length === 1 && S.phase !== 'over' ? '<span style="display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:#d0574a;color:#fff;font-size:12px;font-weight:700;letter-spacing:.04em">UNO!</span>' : '');
            api.info('me', S.unoCalled && S.u.length <= 2 && S.phase !== 'over' ? '<span style="display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:#d0574a;color:#fff;font-size:12px;font-weight:700;letter-spacing:.04em">UNO!</span>' : '');
            api.turn(S.phase === 'over' ? null : S.turn === 'u' ? 'me' : 'ta');
            // 对方牌背
            const n = S.t.length;
            $('[data-ob]').innerHTML = Array.from({ length: Math.min(n, 20) }, (_, i) => `<div class="uu-cd back xs" style="--i:${i - (Math.min(n, 20) - 1) / 2}"></div>`).join('');
            $('[data-ob]').dataset.n = n + ' 张';
            // 牌堆
            $('[data-dn]').textContent = S.deck.length;
            $('[data-a=draw].uu-pile').disabled = !(my && S.phase === 'play');
            $('[data-a=draw].uu-pile').classList.toggle('ready', my && S.phase === 'play' && !S.u.some(playable));
            // 弃牌：最上面三张叠着
            const ds = S.disc.slice(-3);
            $('[data-disc]').innerHTML = `<div class="uu-ring" style="--cc:${CHEX[S.color]}"></div>` + ds.map((c, i) => {
                if (tilt[c.id] == null) tilt[c.id] = (Math.random() * 24 - 12).toFixed(1);
                const last = i === ds.length - 1;
                return cardHtml(c, 'big' + (last && flyFrom ? ' fly-' + flyFrom : ''), `style="--t:${tilt[c.id]}deg;z-index:${i + 1}"`);
            }).join('');
            flyFrom = null;
            $('[data-cur]').innerHTML = `<i style="background:${CHEX[S.color]}"></i>${CNAME[S.color]}色`;
            // 手牌
            const box = $('[data-hand]');
            box.innerHTML = S.u.map((c, i) => {
                const ok = my && (S.phase === 'drawn' ? c === S.drawn : playable(c));
                return cardHtml(c, (my ? (ok ? 'ok' : 'dim') : '') + (c === S.drawn && S.phase === 'drawn' ? ' new' : '') + (dealAnim ? ' deal' : ''), `data-i="${i}" role="button"`);
            }).join('');
            layoutHand(); dealAnim = false;
            // 按钮
            $('[data-picker]').hidden = S.phase !== 'color';
            const b = $('[data-btns]');
            const unoOn = S.grace || (my && S.u.length === 2 && !S.unoCalled);
            const unoBtn = `<button type="button" class="ga-btn uu-uno${S.grace ? ' hot' : ''}" data-a="uno"${unoOn ? '' : ' disabled'}>UNO!</button>`;
            if (S.phase === 'color') b.innerHTML = '<div class="uu-wait">点上面的颜色</div>';
            else if (S.phase === 'drawn' && S.turn === 'u') b.innerHTML = `<button type="button" class="ga-btn ghost" data-a="keep">留着</button>${unoBtn}<button type="button" class="ga-btn" data-a="playdrawn">出这张</button>`;
            else if (S.phase === 'over') b.innerHTML = '<button type="button" class="ga-btn" data-a="new">再来一局</button>';
            else if (S.grace) b.innerHTML = unoBtn;
            else if (my) b.innerHTML = `<button type="button" class="ga-btn ghost" data-a="draw">抽一张</button>${unoBtn}`;
            else b.innerHTML = `<div class="uu-wait">${esc(ta)} 出牌中<span class="ga-dots"><i></i><i></i><i></i></span></div>`;
        }

        /* ---------- 流程 ---------- */
        function newGame() {
            timers.forEach(clearTimeout); timers = [];
            api.closeResult && api.closeResult();
            const deck = api.shuffle(makeDeck());
            S = { deck, disc: [], u: [], t: [], color: 'r', turn: firstU ? 'u' : 't', phase: 'play', drawn: null, unoCalled: false, grace: false, said: {}, pendingWild: null };
            firstU = !firstU;
            for (let i = 0; i < 7; i++) { S.u.push(S.deck.pop()); S.t.push(S.deck.pop()); }
            let i = S.deck.length - 1;
            while (!/^\d$/.test(S.deck[i].v)) i--;
            const f = S.deck.splice(i, 1)[0];
            S.disc.push(f); S.color = f.c;
            $('[data-tip]').hidden = true;
            dealAnim = true;
            draw();
            talk(`UNO 一对一开局了，${S.turn === 'u' ? me + '先出' : '你先出'}。说一句开局的话，20字内。`, ['来吧，看谁先喊 UNO。', '这次我可要赢你。', '+4 准备好了吗？']);
            startTurn();
        }
        function startTurn() {
            if (S.phase === 'over') return;
            S.drawn = null;
            if (S.turn === 'u') {
                S.phase = 'play';
                meSub(S.u.some(playable) ? '出一张亮着的牌' : '没有能出的，抽一张');
                draw();
            } else {
                S.phase = 'wait'; meSub(''); draw();
                wait(750 + Math.random() * 400).then(() => { if (api.alive()) taTurn(); });
            }
        }
        async function taTurn() {
            if (S.phase === 'over') return;
            let c = aiChoose(S.t);
            if (!c) {
                const [d] = drawN('t', 1);
                api.sub('ta', `${S.t.length} 张 · 抽了一张`); draw();
                await wait(600); if (!api.alive()) return;
                if (d && playable(d)) c = d;
                else return pass('t');
            }
            const col = c.c === 'w' ? bestColor(S.t.filter(x => x !== c)) : null;
            playCard('t', c, col);
        }
        function pass(side) {
            S.turn = side === 'u' ? 't' : 'u';
            startTurn();
        }
        async function playCard(side, c, col) {
            const h = S[side];
            h.splice(h.indexOf(c), 1);
            S.disc.push(c);
            S.color = c.c === 'w' ? col : c.c;
            S.drawn = null;
            flyFrom = side;
            const other = side === 'u' ? 't' : 'u';
            S.phase = 'wait';
            if (side === 'u') meSub(c.c === 'w' ? `变成${CNAME[col]}色` : '');
            draw();
            if (side === 't' && c.c === 'w') api.sub('ta', `${S.t.length} 张 · 换成${CNAME[col]}色`);
            if (!h.length) return end(side);
            if (h.length === 1) {
                if (side === 't') {
                    api.say('UNO！');
                    if (!S.said.t) {
                        S.said.t = 1;
                        later(() => talk(`UNO 里你只剩最后一张牌了，马上要赢${me}，得意地说一句，20字内。`, ['最后一张啦，你拦得住吗？', '嘿嘿，我要赢了哦。']), 900);
                    }
                } else if (!S.unoCalled) {
                    S.grace = true; meSub('只剩一张了！快按 UNO'); draw();
                    await wait(1700); if (!api.alive()) return;
                    if (S.grace) {
                        S.grace = false;
                        drawN('u', 2);
                        api.toast('忘喊 UNO，罚抽 2 张');
                        api.say(api.rnd(['抓到了！没喊 UNO，罚两张～', '你忘喊 UNO 啦，罚！']));
                    }
                    draw();
                }
                if (side === 'u' && S.u.length === 1 && !S.said.u) {
                    S.said.u = 1;
                    talk(`UNO 里${me}只剩最后一张牌了，你有点慌，说一句，20字内。`, ['等等！你怎么就剩一张了！', '不行不行，我要拦住你。']);
                }
            }
            let next = other;
            if (c.v === 'skip' || c.v === 'rev') next = side;
            else if (c.v === '+2' || c.v === '+4') {
                const n = c.v === '+2' ? 2 : 4;
                drawN(other, n);
                next = side;
                if (side === 't') api.say(api.rnd(c.v === '+4' ? ['+4，接好～', '不好意思，再抽四张吧。'] : ['+2，拿去。', '抽两张吧～']));
                else api.say(api.rnd(['……你好狠。', '又让我抽牌！', '记住了。']));
                draw();
            }
            await wait(side === 'u' ? 300 : 450); if (!api.alive()) return;
            S.turn = next;
            startTurn();
        }
        function end(side) {
            S.phase = 'over'; S.grace = false;
            const r = rec();
            if (side === 'u') r.w++; else r.l++;
            api.store.set('rec', r);
            meSub(''); api.sub('ta', `${S.t.length} 张`);
            draw();
            if (side === 'u') talk(`UNO 一对一${me}先出完牌赢了你。说一句不服或认输的话，25字内。`, ['好吧，你赢了，再来一把！', '可恶……下次我一定赢。']);
            else talk(`UNO 一对一你先出完牌赢了${me}。说一句得意或安慰的话，25字内。`, ['我赢啦～再来一局？', '承让承让，下把让你先出。']);
            later(() => api.result({
                win: side === 'u',
                title: side === 'u' ? '出完了，你赢了' : `${ta} 先出完了`,
                sub: side === 'u' ? `${ta} 手里还剩 ${S.t.length} 张` : `你手里还剩 ${S.u.length} 张`,
                html: `<div style="text-align:center;color:#8a8a8e;font-size:13px">战绩 ${r.w} 胜 ${r.l} 负</div>`,
                again: newGame,
            }), 900);
        }
        function userPlay(c) {
            if (c.c === 'w') { S.pendingWild = c; S.phase = 'color'; meSub('选一个颜色'); draw(); return; }
            playCard('u', c);
        }

        /* ---------- 交互 ---------- */
        el.addEventListener('click', e => {
            if (!S) return;
            const a0 = e.target.closest('[data-a]')?.dataset.a;
            if (a0 === 'rule') { $('[data-tip]').hidden = !$('[data-tip]').hidden; return; }
            if (!e.target.closest('[data-tip]')) $('[data-tip]').hidden = true;
            const col = e.target.closest('[data-col]');
            if (col && S.phase === 'color') { const c = S.pendingWild; S.pendingWild = null; playCard('u', c, col.dataset.col); return; }
            const cd = e.target.closest('[data-i]');
            if (cd && S.turn === 'u') {
                const c = S.u[+cd.dataset.i];
                if (!c) return;
                if (S.phase === 'play' && playable(c)) userPlay(c);
                else if (S.phase === 'drawn' && c === S.drawn) userPlay(c);
                else if (S.phase === 'play') api.toast(`要出${CNAME[S.color]}色${top().c === 'w' ? '' : '，或者 ' + corner(top().v)}`);
                return;
            }
            const a = a0;
            if (!a) return;
            if (a === 'new') { if (S.phase === 'over') newGame(); }
            else if (a === 'uno') {
                if (S.grace) { S.grace = false; S.unoCalled = true; meSub(''); api.say(api.rnd(['哼，被你喊到了。', '反应挺快嘛。'])); draw(); }
                else if (S.turn === 'u' && S.u.length === 2) { S.unoCalled = true; api.toast('UNO！'); draw(); }
            } else if (a === 'draw' && S.turn === 'u' && S.phase === 'play') {
                const [d] = drawN('u', 1);
                if (d && playable(d)) { S.drawn = d; S.phase = 'drawn'; meSub('抽到一张能出的'); draw(); }
                else { meSub('抽了一张，出不了'); S.phase = 'wait'; draw(); wait(650).then(() => { if (api.alive()) pass('u'); }); }
            } else if (a === 'playdrawn' && S.phase === 'drawn' && S.drawn) userPlay(S.drawn);
            else if (a === 'keep' && S.phase === 'drawn') pass('u');
        });
        const hand = $('[data-hand]');
        hand.addEventListener('animationend', e => e.target.classList && e.target.classList.remove('deal'));
        const ro = new ResizeObserver(() => layoutHand());
        ro.observe(hand); ro.observe(el);

        el._t = () => S && { phase: S.phase, turn: S.turn, u: S.u.map(c => c.c + c.v), t: S.t.length, color: S.color, top: top().c + top().v, grace: S.grace, deck: S.deck.length, total: S.deck.length + S.disc.length + S.u.length + S.t.length };
        el._rig = f => { f(S); draw(); };
        newGame();
        return () => { timers.forEach(clearTimeout); timers = []; ro.disconnect(); };
    },
});
})();

/* ===== 14_mahjong.js ===== */
// 游戏厅 · 麻将（简化）：万/条/筒 108 张，2–4 人。摸牌、打牌、碰、胡（4 组 + 1 对，可自摸可点炮）。不吃不杠。
// AI 本地启发式出牌（留对子/搭子，先打孤张），能胡就胡、碰大多会碰。模型只在开局和胡牌时说一句。
(function () {
'use strict';
if (!window.GA) return;
const SUITS = ['万', '条', '筒'];
const SC = ['m', 's', 'p'];
const L = {
    start: ['洗好了，开打。', '今天手气应该不错。', '别想让我放炮。'],
    pong: ['碰！', '这张我要了。', '碰，谢啦。'],
    win: ['胡了！', '自摸，哈哈。', '不好意思，胡了。'],
    lose: ['又让你胡了……', '这把手气太差了。', '下把一定赢回来。'],
    draw: ['流局了，谁也没胡。'],
};
const name = t => `${t % 9 + 1}${SUITS[(t / 9) | 0]}`;
function canWin(hand, melds) {
    const need = 4 - melds;
    if (hand.length !== need * 3 + 2) return false;
    const c = Array(27).fill(0); hand.forEach(t => c[t]++);
    const sets = (n) => {
        if (!n) return true;
        let i = 0; while (i < 27 && !c[i]) i++;
        if (i >= 27) return false;
        if (c[i] >= 3) { c[i] -= 3; if (sets(n - 1)) { c[i] += 3; return true; } c[i] += 3; }
        if (i % 9 <= 6 && c[i + 1] && c[i + 2]) { c[i]--; c[i + 1]--; c[i + 2]--; const ok = sets(n - 1); c[i]++; c[i + 1]++; c[i + 2]++; if (ok) return true; }
        return false;
    };
    for (let i = 0; i < 27; i++) if (c[i] >= 2) { c[i] -= 2; const ok = sets(need); c[i] += 2; if (ok) return true; }
    return false;
}
function keepScore(hand, t) { // 这张牌对手牌的「有用程度」
    let s = 0;
    for (const x of hand) {
        if (x === t) s += 3;
        else if (((x / 9) | 0) === ((t / 9) | 0)) { const d = Math.abs(x - t); if (d === 1) s += 2; else if (d === 2) s += 1; }
    }
    const n = t % 9; if (n === 0 || n === 8) s -= 0.5;
    return s;
}
function aiDiscard(hand) {
    let best = null, bv = Infinity;
    for (const t of new Set(hand)) { const rest = hand.slice(); rest.splice(rest.indexOf(t), 1); const v = keepScore(rest, t) + Math.random() * 0.3; if (v < bv) { bv = v; best = t; } }
    return best;
}
GA.mahjongLogic = { canWin, aiDiscard, name };

GA.reg({
    id: 'mahjong', name: '麻将', desc: '摸打碰胡，简化规则', order: 14, group: 'cards',
    icon: '<rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M9 8h6M12 8v8M9.5 13h5"/>',
    players: { min: 2, max: 4, note: '简化规则：只碰不吃不杠，4 组 + 1 对即可胡' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        let wall = [], H = {}, M = {}, R = {}, cur = 0, drawn = -1, sel = -1, token = 0, over = true, wait = null, dealer = 0;
        const who = p => p.kind === 'user' ? '你' : p.name;
        const meI = P.findIndex(p => p.kind === 'user');
        const sortH = h => h.sort((a, b) => a - b);
        const tile = (t, cls = '') => `<span class="mj-t s-${SC[(t / 9) | 0]} ${cls}"><b>${t % 9 + 1}</b><i>${SUITS[(t / 9) | 0]}</i></span>`;

        function menu() {
            token++; over = true;
            const rec = api.store.get('rec', { n: 0, w: 0 });
            el.innerHTML = `<div class="mj-menu"><div class="mj-prev">${[0, 13, 22].map(t => tile(t)).join('')}</div>
  <div class="mj-mt">麻将</div><div class="mj-ms">万 · 条 · 筒 108 张，${P.length} 人<br>摸一张打一张，可以碰，凑齐 4 组 + 1 对就胡</div>
  <button type="button" class="ga-btn mj-go" data-mj="go">开局</button>
  <div class="mj-rec">${rec.n ? `已玩 ${rec.n} 局 · 你胡了 ${rec.w} 次` : ''}</div></div>`;
            api.turnP(null);
        }
        function frame() {
            const opp = P.map((p, i) => i).filter(i => i !== meI);
            el.innerHTML = `<div class="mj-wrap">
  <div class="mj-opps">${opp.map(i => `<div class="mj-opp" data-op="${i}"><div class="mj-oh"><span class="mj-on">${esc(P[i].name)}</span><em data-cnt="${i}"></em></div><div class="mj-melds" data-ml="${i}"></div></div>`).join('')}</div>
  <div class="mj-table">
    <div class="mj-center"><b data-wall></b><span>余牌</span></div>
    <div class="mj-rivers">${P.map((p, i) => `<div class="mj-river"><div class="mj-rn">${esc(who(p))}${i === dealer ? '<small>庄</small>' : ''}</div><div class="mj-rt" data-rv="${i}"></div></div>`).join('')}</div>
  </div>
  <div class="mj-me">
    <div class="mj-melds mine" data-ml="${meI}"></div>
    <div class="mj-hand" data-hand></div>
    <div class="mj-acts" data-acts></div>
  </div></div>`;
        }
        function render() {
            const w = el.querySelector('[data-wall]'); if (!w) return;
            w.textContent = wall.length;
            P.forEach((p, i) => {
                const rv = el.querySelector(`[data-rv="${i}"]`); if (rv) rv.innerHTML = R[i].map((t, k) => tile(t, k === R[i].length - 1 && wait && wait.from === i ? 'hot' : '')).join('');
                const ml = el.querySelector(`[data-ml="${i}"]`); if (ml) ml.innerHTML = M[i].map(t => `<span class="mj-meld">${tile(t)}${tile(t)}${tile(t)}</span>`).join('');
                const cn = el.querySelector(`[data-cnt="${i}"]`); if (cn) cn.innerHTML = `<span class="mj-backs">${'<i></i>'.repeat(Math.min(H[i].length, 14))}</span>${H[i].length} 张`;
                const op = el.querySelector(`[data-op="${i}"]`); if (op) op.classList.toggle('cur', i === cur && !over);
                api.infoP(p.id, String(H[i].length));
            });
            const hd = el.querySelector('[data-hand]');
            const myH = H[meI];
            if (hd) {
                const base = myH.slice(); if (drawn >= 0 && cur === meI) base.splice(base.indexOf(drawn), 1);
                const items = sortH(base).map(t => ({ t, d: false }));
                if (drawn >= 0 && cur === meI) items.push({ t: drawn, d: true });
                hd.innerHTML = items.map((x, k) => `<button type="button" class="mj-hb${x.d ? ' new' : ''}${k === sel ? ' sel' : ''}" data-mj="h" data-k="${k}" data-t="${x.t}">${tile(x.t)}</button>`).join('');
                hd.classList.toggle('mine', cur === meI && !over && !wait && drawnReady());
            }
        }
        const drawnReady = () => H[meI].length % 3 === 2;
        function acts(btns) { const a = el.querySelector('[data-acts]'); if (a) a.innerHTML = btns.map(([k, t, g]) => `<button type="button" class="ga-btn${g ? ' ghost' : ''}" data-mj="${k}">${t}</button>`).join(''); }

        function start() {
            token++; over = false; wait = null; sel = -1;
            wall = api.shuffle([...Array(108)].map((_, i) => (i / 4) | 0));
            P.forEach((p, i) => { H[i] = sortH(wall.splice(0, 13)); M[i] = []; R[i] = []; api.subP(p.id, ''); api.outP(p.id, false); });
            dealer = Math.floor(Math.random() * P.length); cur = dealer;
            frame(); render();
            const c = api.chars[0]; api.sayAs(c.id, api.rnd(L.start));
            turn(true);
        }
        function turn(drawIt) {
            if (over) return;
            const p = P[cur];
            if (!api.multi) api.turn(p.kind === 'user' ? 'me' : 'ta'); else api.turnP(p.id);
            if (drawIt) {
                if (!wall.length) return end(null, null);
                drawn = wall.pop(); H[cur].push(drawn);
            } else drawn = -1;
            sel = -1; render();
            if (p.kind === 'user') {
                const can = canWin(H[cur], M[cur].length);
                acts(can ? [['tsumo', '自摸 胡'], ['hint', '点牌打出', true]] : [['hint', '点两下打出', true]]);
                const hb = el.querySelector('[data-mj=hint]'); if (hb) hb.disabled = true;
            } else {
                acts([]);
                const my = ++token;
                setTimeout(() => {
                    if (!api.alive() || my !== token || over) return;
                    if (canWin(H[cur], M[cur].length)) return end(cur, null);
                    discard(cur, aiDiscard(H[cur]));
                }, window.__mjFast ? 10 : 650 + Math.random() * 350);
            }
        }
        function discard(i, t) {
            const h = H[i]; h.splice(h.indexOf(t), 1); sortH(h);
            R[i].push(t); drawn = -1; sel = -1;
            api.subP(P[i].id, `打 ${name(t)}`);
            // 依次看别人能不能胡 / 碰
            const order = P.map((_, k) => (i + 1 + k) % P.length).filter(k => k !== i);
            const winners = order.filter(k => canWin(H[k].concat([t]), M[k].length));
            const pongs = order.filter(k => H[k].filter(x => x === t).length >= 2);
            wait = { from: i, t };
            render();
            const w = winners[0];
            if (w != null && P[w].kind !== 'user') return setTimeout(() => { if (api.alive() && !over) { R[i].pop(); H[w].push(t); end(w, i); } }, window.__mjFast ? 10 : 500);
            if (winners.includes(meI) || pongs.includes(meI)) {
                const b = [];
                if (winners.includes(meI)) b.push(['ron', `胡 ${name(t)}`]);
                if (pongs.includes(meI) && !winners.includes(meI)) b.push(['pong', `碰 ${name(t)}`]);
                b.push(['pass', '过', true]);
                cur = i; render(); acts(b);
                return;
            }
            const pg = pongs.find(k => P[k].kind !== 'user' && Math.random() < 0.75);
            if (pg != null) return setTimeout(() => { if (api.alive() && !over) doPong(pg); }, window.__mjFast ? 10 : 500);
            next(i);
        }
        function next(i) { wait = null; cur = (i + 1) % P.length; turn(true); }
        function doPong(k) {
            const { from, t } = wait; R[from].pop();
            for (let n = 0; n < 2; n++) H[k].splice(H[k].indexOf(t), 1);
            M[k].push(t); wait = null; cur = k;
            api.subP(P[k].id, `碰 ${name(t)}`);
            if (P[k].kind === 'char' && Math.random() < 0.5) api.sayAs(P[k].id, api.rnd(L.pong));
            turn(false);
        }
        async function end(w, from) {
            over = true; token++; wait = null; acts([]);
            const my = token;
            api.turnP(null); render();
            const rec = api.store.get('rec', { n: 0, w: 0 }); rec.n++; if (w === meI) rec.w++; api.store.set('rec', rec);
            const wp = w != null ? P[w] : null;
            const how = wp ? (from == null ? '自摸' : `${who(P[from])} 点炮`) : '流局';
            const hand = wp ? sortH(H[w].slice()) : [];
            if (wp) {
                const sp = wp.kind === 'char' ? wp : api.rnd(api.chars);
                api.thinkAs(sp.id);
                const t = await api.aiAs(sp.id, wp === sp ? `你们在打麻将，你刚${from == null ? '自摸' : '胡'}了。用你的口吻说一句，20 字内。` : `你们在打麻将，${wp.kind === 'user' ? api.me.name : wp.name} 刚胡了（${how}）。用你的口吻说一句，20 字内。`, { maxTokens: 80, quiet: true });
                if (!api.alive() || my !== token) return;
                api.sayAs(sp.id, t || api.rnd(wp === sp ? L.win : L.lose));
            }
            await api.sleep(window.__mjFast ? 100 : 1000);
            if (!api.alive() || my !== token) return;
            const o = { winners: wp ? [wp.id] : [], title: !wp ? '流局' : wp.kind === 'user' ? '你胡了' : `${wp.name} 胡了`, sub: how,
                html: wp ? `<div class="mj-win">${M[w].map(t => `<span class="mj-meld">${tile(t)}${tile(t)}${tile(t)}</span>`).join('')}${hand.map(t => tile(t)).join('')}</div>` : '',
                ranking: P.map((p, i) => ({ id: p.id, text: i === w ? '胡牌' : i === from ? '点炮' : '' })), again: start, againText: '再来一局' };
            if (!api.multi) o.win = wp ? wp.kind === 'user' : null;
            api.result(o);
        }
        const onClick = e => {
            const b = e.target.closest('[data-mj]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.mj;
            if (a === 'go') start();
            else if (a === 'h') {
                if (over || wait || cur !== meI || !drawnReady()) return;
                const k = +b.dataset.k;
                if (sel === k) { discard(meI, +b.dataset.t); acts([]); return; }
                sel = k; render();
                acts(canWin(H[meI], M[meI].length) ? [['tsumo', '自摸 胡'], ['out', `打出 ${name(+b.dataset.t)}`, true]] : [['out', `打出 ${name(+b.dataset.t)}`]]);
            } else if (a === 'out') {
                const hb = el.querySelector('.mj-hb.sel'); if (!hb || over || cur !== meI) return;
                discard(meI, +hb.dataset.t); acts([]);
            } else if (a === 'tsumo') { if (!over && cur === meI && canWin(H[meI], M[meI].length)) end(meI, null); }
            else if (a === 'ron') { if (wait) { const { from, t } = wait; R[from].pop(); H[meI].push(t); end(meI, from); } }
            else if (a === 'pong') { if (wait) { acts([]); doPong(meI); } }
            else if (a === 'pass') {
                if (!wait) return; acts([]);
                const { from, t } = wait;
                const pg = P.map((_, k) => (from + 1 + k) % P.length).filter(k => k !== from && k !== meI && P[k].kind !== 'user' && H[k].filter(x => x === t).length >= 2)[0];
                if (pg != null && Math.random() < 0.75) doPong(pg); else next(from);
            }
        };
        el.addEventListener('click', onClick);
        menu();
        GA._mjPeek = () => ({ over, cur, meI, wait: !!wait, hand: H[meI] ? H[meI].slice() : [], wall: wall.length, acts: [...el.querySelectorAll('[data-acts] [data-mj]')].map(x => x.dataset.mj) });
        return () => { token++; over = true; el.removeEventListener('click', onClick); };
    },
});
})();

/* ===== 20_soup.js ===== */
// 游戏厅 · 海龟汤（v1.2 多人）：单人挑战（角色出题你猜）/ 你出题（角色们轮流问你）/ 多人合作（一位角色出题，你和其他角色一起猜）。
// 汤底只交给出题人：角色出题时汤底只在 JS 里，揭晓前从不渲染。
(function () {
'use strict';
if (!window.GA) return;

/* 内置题：温和、不血腥。k = 猜中真相要说到的关键点（每组同义词）；y / n = 没有 AI 时按关键词判断「是 / 不是」 */
const SOUPS = [
    { id: 'lift', t: '电梯', q: '一个人住在 20 楼。每天出门坐电梯直接到 1 楼；回家却只坐到 12 楼，再爬楼梯上去。只有下雨天，他才会直接坐到 20 楼。为什么？', a: '他个子很矮，只够得到 12 楼的按钮。下雨天他带着伞，可以用伞去按 20 楼的按钮。',
      k: [['矮', '个子', '身高', '小孩', '够不着', '够不到'], ['按钮', '按', '够'], ['伞']], y: ['矮', '个子', '身高', '高度', '够', '按', '按钮', '伞', '手', '小孩'], n: ['锻炼', '减肥', '运动', '坏', '鬼', '怕', '邻居', '钱'] },
    { id: 'call', t: '深夜的电话', q: '男人住进一家酒店，半夜给隔壁房间打了个电话，接通后一句话没说就挂了，然后安心地睡着了。为什么？', a: '隔壁的人打呼噜太响，吵得他睡不着。他打电话把隔壁的人吵醒，呼噜声停了，他趁机赶紧睡着。',
      k: [['呼噜', '打鼾', '鼾'], ['吵', '声音', '噪音', '响'], ['醒', '吵醒', '叫醒']], y: ['吵', '声音', '噪音', '响', '呼噜', '鼾', '睡不着', '醒', '隔壁', '打扰', '安静'], n: ['鬼', '认识', '朋友', '情人', '害怕', '钱', '恶作剧'] },
    { id: 'water', t: '一杯水', q: '一个男人走进店里，向老板要一杯水。老板却突然大叫一声吓唬他。男人说了声「谢谢」，就走了。为什么？', a: '男人一直在打嗝，想喝水止嗝。老板吓了他一跳，打嗝就好了，所以他道谢离开。',
      k: [['打嗝', '嗝'], ['吓', '惊吓', '吓一跳']], y: ['嗝', '打嗝', '吓', '惊', '治', '好了', '止', '身体', '不舒服', '帮'], n: ['抢', '认识', '仇', '钱', '渴', '喝醉', '警察'] },
    { id: 'twins', t: '不是双胞胎', q: '两个女孩同一年、同一天、同一个时辰出生，父母也是同一对，可她们却说自己不是双胞胎。为什么？', a: '她们是三胞胎里的两个。',
      k: [['三胞胎', '三个', '多胞胎', '还有一个']], y: ['三', '多胞胎', '还有', '姐妹', '另一个', '其他'], n: ['领养', '骗', '假', '撒谎', '不同父母', '克隆'] },
    { id: 'snow', t: '雪地脚印', q: '雪地中间有一间小木屋。早上大家发现，雪地上只有一串走进木屋的脚印，没有走出来的，可屋里一个人也没有。为什么？', a: '那个人是倒着走出来的，脚印看起来像是走进去的。',
      k: [['倒着', '倒退', '后退', '反着', '背着'], ['走出', '出来', '离开']], y: ['倒', '退', '反', '背', '出来', '走了', '离开', '脚印', '方向'], n: ['飞', '鬼', '消失', '藏', '地道', '雪化', '直升机'] },
    { id: 'hair', t: '没湿的头发', q: '两个人一起在大雨里走了很久，一个撑着伞，一个什么都没带，也没戴帽子。回到家，没带伞的那个人头发一点都没湿。为什么？', a: '没带伞的那个人是光头，根本没有头发。',
      k: [['光头', '秃', '没有头发', '没头发', '剃']], y: ['光头', '秃', '头发', '没有', '剃', '和尚'], n: ['伞', '帽子', '躲', '车', '雨停', '雨衣', '屋檐'] },
    { id: 'window', t: '二十楼的窗', q: '一个人从 20 楼的窗户跳了下去，却一点伤都没有。为什么？', a: '他是擦玻璃的工人，站在窗外的吊篮上，是从窗外跳进了屋里。',
      k: [['擦窗', '擦玻璃', '清洁', '吊篮', '工人', '窗外'], ['跳进', '屋里', '里面', '往里', '室内']], y: ['擦', '玻璃', '清洁', '工作', '吊篮', '外面', '窗外', '屋里', '里面', '进'], n: ['气垫', '降落伞', '超人', '摔', '梦', '游泳池', '一楼'] },
    { id: 'doctor', t: '医生的儿子', q: '爸爸带着儿子去医院看病，走进诊室，医生一看就说：「这是我儿子。」爸爸却一点也不惊讶。为什么？', a: '医生是男孩的妈妈。',
      k: [['妈妈', '母亲', '妻子', '老婆', '女的', '女医生']], y: ['妈', '母亲', '女', '妻子', '老婆', '家人', '认识'], n: ['继父', '亲爹', '骗', '偷', '收养', '叔叔', '两个爸爸'] },
    { id: 'light', t: '闯红灯', q: '一个卡车司机在单行道上逆行，还闯了好几个红灯，旁边的交警看见了却没有拦他。为什么？', a: '因为他那时是在走路，没有开车。',
      k: [['走路', '步行', '没开车', '走着', '行人', '没开']], y: ['走', '步行', '没开', '行人', '下班', '人行道'], n: ['认识', '警车', '救护', '急事', '贿赂', '没看见', '交警睡'] },
    { id: 'barber', t: '两个理发师', q: '小镇只有两家理发店。一家的理发师头发乱糟糟，另一家的理发师发型特别整齐。镇上的人都去找头发乱的那位。为什么？', a: '镇上只有这两个理发师，他们互相给对方理发。头发整齐的那位，发型是乱发那位剪的，所以乱发那位手艺更好。',
      k: [['互相', '对方', '彼此', '给对方'], ['剪的', '理的', '手艺']], y: ['互相', '对方', '彼此', '剪', '手艺', '技术', '只有两'], n: ['便宜', '价格', '亲戚', '帅', '近', '朋友'] },
    { id: 'three', t: '三个人', q: '两个妈妈和两个女儿一起去吃饭，点了三份甜品，结果每人刚好一份。为什么？', a: '她们是外婆、妈妈和女儿三个人。妈妈既是外婆的女儿，又是女儿的妈妈。',
      k: [['外婆', '奶奶', '姥姥', '三代', '祖孙'], ['三个人', '只有三', '既是']], y: ['三个', '三代', '外婆', '奶奶', '姥姥', '既是', '一家', '同时', '亲戚'], n: ['不吃', '减肥', '分', '饱', '多点', '服务员'] },
    { id: 'bday', t: '四个生日', q: '有个人已经十八岁了，可他说自己只过过四个真正的生日。为什么？', a: '他是 2 月 29 日出生的，四年才有一次这一天。',
      k: [['2月29', '二月二十九', '29号', '闰年', '四年一次', '闰']], y: ['日期', '二月', '2月', '闰', '29', '四年', '特殊', '日子'], n: ['病', '国外', '忘', '穷', '不过', '孤儿', '没钱'] },
    { id: 'chess', t: '下棋', q: '两个人下了十盘棋，每人都赢了五盘，没有一盘平局。可他们一盘都没跟对方下过。为什么？', a: '他们各自在和别的人下棋，并不是互相对弈。',
      k: [['别人', '其他人', '不同的对手', '各自'], ['不是互相', '没跟对方', '不是对手']], y: ['别人', '其他', '各自', '对手', '不同', '分别'], n: ['电脑', '作弊', '平局', '时间', '网上', '规则'] },
    { id: 'ladder', t: '涨潮', q: '一条船停在港口，船边挂着一副绳梯，露出水面的有 10 级。涨潮后水面升高了 1 米，露出水面的还是 10 级。为什么？', a: '船也会随着水面一起浮上来，所以绳梯露出水面的部分不变。',
      k: [['船', '浮', '漂'], ['一起', '跟着', '随着', '也升']], y: ['浮', '漂', '船也', '一起', '跟着', '随', '上升'], n: ['收', '剪', '绳子长', '拉', '没涨', '假'] },
    { id: 'fridge', t: '冰箱', q: '住在冰天雪地里的人，家里外面到处都是冰，可他们还是很愿意买冰箱。为什么？', a: '外面太冷了，东西放在外面会冻成冰块。冰箱里反而比外面暖和，用来保鲜、防止食物冻住。',
      k: [['冻', '结冰', '冻住', '冻硬'], ['暖', '保温', '温度高', '比外面暖']], y: ['冻', '冰', '暖', '温度', '保', '冷', '食物', '外面太冷'], n: ['钱', '面子', '装饰', '送人', '电', '夏天'] },
    { id: 'dark', t: '停电', q: '晚上家里停电了，一点光都没有。小姑娘却照样在房间里把一本书读完了。为什么？', a: '她看不见，读的是盲文书，用手指摸着读，不需要光。',
      k: [['盲文', '摸', '手指'], ['看不见', '盲', '眼睛']], y: ['盲', '摸', '手', '眼睛', '看不见', '特殊的书', '凸'], n: ['手电', '蜡烛', '手机', '月光', '背', '听书', '夜视'] },
    { id: 'goal', t: '三比零', q: '一场足球比赛结束，比分是 3 比 0，可是整场比赛没有一个男人进球。为什么？', a: '这是一场女子足球比赛，进球的都是女球员。',
      k: [['女', '女足', '女子', '女生']], y: ['女', '女生', '女足', '女子', '球员', '性别'], n: ['乌龙', '弃权', '机器人', '小孩', '判', '点球'] },
    { id: 'hand', t: '写不完的信', q: '她每天都给同一个人写信，写完却从不寄出去，对方却每天都能读到。为什么？', a: '她写给的是同桌（或家里的人），每天直接把信放进对方的书包里，根本不用邮寄。',
      k: [['同桌', '同学', '家人', '身边', '住一起', '室友'], ['直接', '亲手', '放进', '递', '书包']], y: ['同桌', '同学', '身边', '旁边', '直接', '给', '放', '书包', '认识', '天天见'], n: ['邮', '网', '手机', '鬼', '日记', '自己'] },
];
/* 每道题的分类和三级提示（方向 / 关键线索 / 接近答案） */
const CH = {
    lift: ['普通', ['和他的身体有关', '和电梯按钮的位置有关', '他太矮，只够得到 12 楼的按钮；下雨天可以用伞去按']],
    call: ['简单', ['他打电话是为了解决一个困扰', '和声音有关', '隔壁在打呼噜，他打电话把人吵醒，好趁安静先睡']],
    water: ['简单', ['男人身体有点小状况', '要水和被吓一跳，目的是一样的', '他在打嗝，被吓一下就好了']],
    twins: ['简单', ['双胞胎指的是两个人', '她们家那天出生的不止两个', '她们是三胞胎里的两个']],
    snow: ['普通', ['脚印的方向会骗人', '和他走路的方式有关', '他是倒着走出去的']],
    hair: ['简单', ['问题不在雨，也不在伞', '和他的头有关', '他是光头']],
    window: ['普通', ['他不是往楼下跳', '和他的职业有关', '他是擦窗工人，从窗外的吊篮跳进了屋里']],
    doctor: ['简单', ['医生和孩子是一家人', '医生不是爸爸', '医生是孩子的妈妈']],
    light: ['简单', ['司机这时没在工作', '他没有开车', '他是走路的行人']],
    barber: ['普通', ['镇上只有这两位理发师', '理发师自己也要理发', '他们互相剪头，整齐的发型出自乱发那位之手']],
    three: ['普通', ['人数没你想的那么多', '有人既是妈妈又是女儿', '外婆、妈妈、女儿三代人，一共三个']],
    bday: ['普通', ['和他出生的日子有关', '那一天不是每年都有', '他生在 2 月 29 日']],
    chess: ['普通', ['他们没有互相下', '他们的对手是别人', '两人各自和不同的人下棋']],
    ladder: ['普通', ['想想船会不会动', '船和水面的关系', '船随着水一起浮上来了']],
    fridge: ['普通', ['冰箱在这里不是用来降温的', '外面实在太冷了', '冰箱比外面暖和，防止食物冻住']],
    dark: ['普通', ['她不需要光', '她用别的方式读书', '她看不见，读的是盲文书']],
    goal: ['简单', ['进球的人确实不是男人', '和比赛的性质有关', '这是一场女子足球比赛']],
    hand: ['普通', ['她们离得很近', '信根本不需要邮寄', '她直接把信放进身边那个人的书包里']],
};
const MORE = [
    { id: 'bus', c: '简单', t: '让座', q: '公交车上，小李看到一位女士站着，赶紧起身让座，女士却生气地瞪了他一眼。为什么？', a: '那位女士并没有怀孕，只是有点胖。小李把她当成孕妇让座，让她很尴尬。',
      k: [['怀孕', '孕妇'], ['胖', '没怀孕', '误会']], h: ['想想小李为什么特意给她让座', '小李把她当成了需要照顾的人', '他以为她怀孕了，其实她没有'] },
    { id: 'sleep', c: '简单', t: '七天没睡', q: '一个人整整七天没有睡觉，却一点也不困，精神特别好。为什么？', a: '他晚上都睡了，只是白天没睡而已。',
      k: [['晚上', '夜里', '夜间', '夜晚']], h: ['注意「没有睡觉」说的是什么时候', '他的作息很正常', '他只是白天不睡，晚上照常睡'] },
    { id: 'tea', c: '简单', t: '一杯茶', q: '男人发现茶里有只苍蝇，让服务员换一杯。新茶端来，他尝了一口就说：「这还是刚才那杯！」他怎么知道的？', a: '他之前已经往茶里加了糖。服务员只是捞掉苍蝇端回来，他一尝是甜的就知道了。',
      k: [['糖', '甜']], h: ['和味道有关', '发现苍蝇之前，他对茶做过一件事', '他早就加了糖，「新茶」却是甜的'] },
    { id: 'truck', c: '简单', t: '卡住的卡车', q: '一辆大卡车卡在桥洞下面，进退不得，大人们想了半天办法。路过的小孩说了一句话，问题马上解决了。他说了什么？', a: '「把轮胎放掉一点气。」轮胎瘪一点，车就矮了，可以开出来。',
      k: [['轮胎', '车胎', '轮子'], ['气', '放气', '漏气']], h: ['想想怎么让卡车变矮', '办法和轮子有关', '给轮胎放掉一点气'] },
    { id: 'letter', c: '普通', t: '空白信', q: '每个月她都会收到一封远方寄来的信，信里只有一张白纸，一个字都没有。可她每次收到都很开心。为什么？', a: '她和远方的家人约好：寄来一张白纸，就代表「我一切都好」，不用写字也能报平安。',
      k: [['平安', '都好', '没事', '安全'], ['约好', '约定', '暗号', '代表']], h: ['信的内容不重要，重要的是什么', '这是她们之间的约定', '白纸就代表「我一切平安」'] },
    { id: 'shoe', c: '普通', t: '一只鞋', q: '火车开动时，女人的一只新鞋掉出了窗外。她想了想，把另一只也扔了出去。为什么？', a: '只剩一只鞋对她没用了。把另一只也扔下去，捡到的人就能凑成一双穿。',
      k: [['一双', '凑', '成对', '配'], ['捡', '别人', '路人']], h: ['她是在为别人着想', '只有一只鞋是没用的', '让捡到的人能凑成一双'] },
    { id: 'gas', c: '普通', t: '砸窗的奶奶', q: '半夜，一位老奶奶拿砖头砸碎了邻居家的窗户。第二天，邻居一家却提着礼物来感谢她。为什么？', a: '她闻到邻居家煤气泄漏，敲门没人应，就砸窗通风、把人叫醒，救了一家人。',
      k: [['煤气', '燃气', '泄漏', '中毒'], ['救', '通风', '叫醒']], h: ['老奶奶是在帮忙', '她闻到了奇怪的味道', '邻居家煤气泄漏，砸窗是为了救人'] },
    { id: 'bridge', c: '普通', t: '过桥', q: '桥中间有个哨兵，每 5 分钟出来看一次，看到有人过桥就赶回去。走完这座桥要 6 分钟，可还是有人顺利过去了。怎么做到的？', a: '他先往前走将近 5 分钟，在哨兵出来前转身往回走。哨兵以为他是从对面来的，就把他「赶回」了对面——正是他要去的方向。',
      k: [['转身', '往回', '回头', '反方向', '倒着'], ['赶回', '赶走', '对面', '以为']], h: ['利用哨兵的规则', '让哨兵以为他在往反方向走', '走到快一半时转身，被哨兵「赶回」了对岸'] },
    { id: 'monopoly', c: '普通', t: '破产', q: '一个男人把他的车推到一家酒店门口，马上就知道自己破产了。为什么？', a: '他在玩大富翁，他的棋子是一辆小车，停在了别人盖了酒店的格子上，付不起钱就破产了。',
      k: [['大富翁', '游戏', '桌游', '棋盘', '地产'], ['棋子', '格子', '玩']], h: ['这件事没发生在真的马路上', '他在玩一个游戏', '大富翁：小车棋子停在了别人的酒店上'] },
    { id: 'stamp', c: '普通', t: '烧邮票', q: '一个收藏家花大价钱买下一枚珍贵的邮票，当场就把它烧了，还很高兴。为什么？', a: '这种邮票世上只有两枚，他手里已经有一枚。烧掉另一枚，他那枚就成了独一无二的，价值翻了好几倍。',
      k: [['两枚', '另一枚', '已经有', '一对'], ['唯一', '独一无二', '孤品', '值钱', '升值']], h: ['他算的是一笔账', '他手里还有一枚一样的', '世上只剩他那一枚，更值钱了'] },
    { id: 'fish', c: '困难', t: '罗密欧与朱丽叶', q: '罗密欧和朱丽叶一动不动地躺在地上，旁边是一滩水和一地碎玻璃，屋里的猫正舔着爪子。发生了什么？', a: '罗密欧和朱丽叶是两条金鱼。猫打翻了鱼缸，鱼缸摔碎，金鱼离开了水。',
      k: [['鱼', '金鱼'], ['鱼缸', '打翻', '撞翻', '碰倒']], h: ['罗密欧和朱丽叶不是人', '碎玻璃原来是一个容器', '它们是金鱼，猫打翻了鱼缸'] },
    { id: 'diver', c: '困难', t: '山火里的潜水员', q: '一场山火被扑灭后，人们在烧焦的树林里发现一个穿着潜水服的人。附近根本没有海。怎么回事？', a: '救火飞机去湖里取水时，把正在湖里潜水的人一起兜了上来，倒在了火场上。',
      k: [['飞机', '直升机', '取水', '吊桶', '水桶'], ['湖', '水库', '潜水', '兜']], h: ['他是从天上来的', '和灭火的方式有关', '救火飞机从湖里取水，把潜水员也兜了上来'] },
    { id: 'ward', c: '困难', t: '周五的病房', q: '医院里有一间病房，每周五早上都会有病人突然去世，医生查了很久也找不到原因。最后发现了什么？', a: '每周五早上清洁工来打扫，会拔掉呼吸机的插头，插上吸尘器。',
      k: [['清洁工', '保洁', '打扫', '吸尘'], ['插头', '拔', '电源', '呼吸机']], h: ['和每周固定出现的人有关', '问题出在电上', '清洁工拔了呼吸机的插头去插吸尘器'] },
    { id: 'match', c: '困难', t: '半根火柴', q: '沙漠里，一个男人倒在地上，手里紧紧握着半根火柴，四周没有任何脚印。为什么？', a: '他和同伴乘热气球遇险，必须有人跳下去减轻重量。大家用火柴抽签，他抽到了短的那根。',
      k: [['热气球', '气球', '飞'], ['抽签', '短', '减重', '跳下']], h: ['他是从空中下来的', '火柴是用来做决定的', '热气球超重，用火柴抽签，他抽中了短的'] },
    { id: 'pack', c: '困难', t: '背包', q: '荒野里有个人死了，背上背着一个没打开的包，周围什么都没有。发生了什么？', a: '他在跳伞，背上的包是降落伞，没有打开。',
      k: [['降落伞', '跳伞', '伞包', '伞'], ['没打开', '打不开', '失灵', '没开']], h: ['他是从高处下来的', '包里的东西本来能救他', '那个包是降落伞，没打开'] },
    { id: 'music', c: '困难', t: '音乐停了', q: '音乐停了，女人也死了。为什么？', a: '她是马戏团里蒙着眼走钢丝的演员，靠音乐判断走到了哪里。音乐提前停了，她以为到头了，一步踩空。',
      k: [['钢丝', '走钢丝', '杂技', '马戏'], ['蒙眼', '看不见', '靠音乐', '判断']], h: ['她在表演', '她看不见，全靠音乐判断位置', '蒙眼走钢丝，音乐提前停了，她踩空了'] },
    { id: 'turtle', c: '恐怖', t: '海龟汤', q: '男人在海边的餐厅点了一碗海龟汤，只喝了一口就放下勺子，哭了起来。那天晚上，他再也没有回家。为什么？', a: '多年前他遭遇海难，漂在荒岛上快饿死时，同伴端给他一碗「海龟汤」。如今尝到真正的海龟汤，他才明白当年喝的根本不是海龟……也明白了那位没能回来的同伴去了哪里。',
      k: [['海难', '荒岛', '漂流', '遇难'], ['不是海龟', '味道不一样', '当年', '以前喝过'], ['同伴', '人肉', '人']], h: ['他以前喝过「海龟汤」', '当年那碗汤的味道和这碗不一样', '海难时同伴给他喝的「海龟汤」根本不是海龟'] },
    { id: 'lighthouse', c: '恐怖', t: '灯塔', q: '灯塔看守人晚上早早关了灯去睡觉。第二天早上看到报纸，他整个人都崩溃了。为什么？', a: '他关灯之后，夜里一艘船看不到灯塔，撞上礁石沉了，报纸登的就是这条新闻。',
      k: [['灯塔', '关灯', '灯'], ['船', '沉', '撞', '触礁']], h: ['和他的工作有关', '他关掉的那盏灯很重要', '没有灯塔的光，一艘船撞上礁石沉了'] },
    { id: 'lick', c: '恐怖', t: '舔手', q: '女孩一个人在家，夜里害怕，就把手垂到床边，感觉到熟悉的舌头舔了舔她的手，她安心睡着了。第二天早上，她在浴室镜子上看到一行字。写的是什么？', a: '「人也会舔手。」昨晚舔她手的根本不是她的狗，而是藏在床底下的人。',
      k: [['人也会', '不是狗', '人舔'], ['床底', '床下', '藏']], h: ['她以为舔手的是她养的宠物', '屋里还有别人', '镜子上写着「人也会舔手」——床下藏着人'] },
    { id: 'clown', c: '恐怖', t: '小丑雕像', q: '保姆给孩子的父母打电话：「孩子睡了。我能把客厅那个小丑雕像用布盖上吗？它一直盯着我。」父母一听，让她马上抱着孩子出门报警。为什么？', a: '家里根本没有小丑雕像。那是一个打扮成小丑、一动不动站在客厅里的陌生人。',
      k: [['没有雕像', '没有小丑', '不是雕像', '根本没有'], ['人', '陌生人', '活的', '真人']], h: ['父母很清楚家里有什么', '家里根本没有这件东西', '那个「雕像」是一个站着不动的活人'] },
    { id: 'corners', c: '恐怖', t: '四个角', q: '暴风雪夜，四个登山队员躲进一间空木屋。为了不睡着，每人站一个墙角，轮流沿墙跑到下一个角拍醒下一个人，一整夜都没断过。天亮后，他们却吓坏了。为什么？', a: '四个人这样轮流跑，第四个人跑到下一个角时那里是空的，游戏本该停下。一整夜都没断，说明那个空角落里一直有「第五个人」。',
      k: [['五个', '第五', '多一个', '多了一个'], ['空', '停', '不可能', '没人']], h: ['算一算这个游戏需要几个人', '四个人不可能一直不断', '必须有第五个人，可屋里只有他们四个'] },
    { id: 'windows', c: '恐怖', t: '画像', q: '一个人在山里迷路，找到一间小屋过夜。墙上挂满了人像画，画里的人好像都在盯着他，他一夜没睡好。天亮后他才发现，那些根本不是画。是什么？', a: '那些是窗户。昨晚盯着他看的，是窗外一张张真实的脸。',
      k: [['窗户', '窗'], ['外面', '窗外', '真人', '脸', '人']], h: ['那些「画」白天看起来不一样', '它们能让人看到外面', '都是窗户，昨晚是窗外的人在看他'] },
    { id: 'backseat', c: '恐怖', t: '闪灯的卡车', q: '深夜，女人独自开车回家。后面一辆卡车一直跟着她，还不停闪大灯，她吓坏了。到家后卡车司机冲过来，她却连声向司机道谢。为什么？', a: '卡车司机从高处看到她车后座藏着一个拿刀的人。每次那人要起身，他就闪大灯照过去吓住他，一路护送她到家。',
      k: [['后座', '车里', '藏', '后面有人'], ['闪', '照', '吓', '保护', '提醒']], h: ['卡车司机是好人', '危险就在她自己的车上', '后座藏着人，司机闪灯是为了吓住他'] },
];
SOUPS.forEach(s => { const x = CH[s.id]; if (x) { s.c = x[0]; s.h = x[1]; } });
SOUPS.push(...MORE);

const CATS = ['简单', '普通', '困难', '恐怖'];
const HL = ['方向', '关键线索', '接近答案'];
const MODES = { solo: '单人挑战', host: '你出题', coop: '多人合作' };
const ANS4 = ['是', '不是', '不重要', '无法确定'];
const STAMP = { 是: 'a0', 不是: 'a1', 不重要: 'a2', 接近了: 'a3', 无法确定: 'a4' };
const L = {
    open: ['我这有一碗汤，你来尝尝？', '准备好了吗？只能问是不是哦。', '这碗汤我熬了好久，猜猜看。'],
    是: ['嗯，方向对了。', '是的，继续。', '有点意思。', '对。'],
    不是: ['想歪了。', '不对哦。', '不是这样。', '换个方向。'],
    不重要: ['这个不重要。', '跟这个没关系。', '别在这上面纠结。'],
    无法确定: ['这个说不准。', '汤底里没提到这个。', '不好说，换个问法？'],
    接近了: ['哎，很接近了！', '快摸到边了。', '再大胆一点。'],
    win: ['……被你猜到了。', '对，就是这样！你好厉害。', '答对了，这碗汤你喝明白了。'],
    miss: ['还差一点，再问问看？', '不太对，关键的地方没说到。', '不是这样哦。'],
    close: ['沾边了，但还差关键的一块。', '方向对了，再具体一点。'],
    peek: ['这就放弃啦？汤底给你。', '好吧好吧，揭晓答案。', '下次再坚持一下嘛。'],
    ask: ['让我想想……', '我来问一个。', '嗯……'],
    got: ['我猜到了！', '是不是这样？', '我有个大胆的想法。'],
    solved: ['嘿嘿，被我猜中了吧。', '这碗汤我喝明白了。', '不难嘛。'],
    lost: ['好吧，这碗我认输。', '原来是这样！想不到。', '你这题出得也太刁钻了。'],
};
const GENQ = ['这件事和钱有关吗？', '有人受伤或者去世了吗？', '主角是故意这么做的吗？', '这件事发生在晚上吗？', '还有别的人参与吗？', '和主角的职业有关吗？', '主角身体有什么特殊情况吗？', '汤面里有东西不是它看起来的样子吗？', '和天气有关吗？', '有动物参与吗？', '主角事后后悔了吗？', '和时间有关吗？', '是一场误会吗？', '主角认识对方吗？', '这件事发生在室内吗？', '有人在说谎吗？'];

/* 判定的规范化 */
function normA(a) {
    a = String(a || '').trim();
    if (/接近|差不多|快了|是也不是|部分/.test(a)) return '接近了';
    if (/无法确定|不确定|不知道|说不准|不好说|无法判断/.test(a)) return '无法确定';
    if (/^(不是|否|不对|错)/.test(a)) return '不是';
    if (/无关|不重要|没关系|不相关/.test(a)) return '不重要';
    if (/^(是|对|yes)/i.test(a)) return '是';
    return '';
}
const hasAny = (t, arr) => (arr || []).some(w => w && t.includes(w));
const STOPB = new Set(['什么', '为什么', '是不', '不是', '是因', '因为', '有关', '关吗', '这个', '那个', '他们', '她们', '一个', '是否', '是吗', '了吗', '的吗', '他是', '她是', '这件', '件事', '没有', '有没', '可以']);
function bigrams(t) {
    const s = String(t || '').replace(/[^\u3400-\u9fffA-Za-z0-9]/g, ' ');
    const out = new Set();
    s.split(/\s+/).forEach(w => { for (let i = 0; i + 1 < w.length; i++) { const b = w.substr(i, 2); if (!STOPB.has(b)) out.add(b); } });
    return out;
}
const overlap = (a, b) => { let n = 0; a.forEach(x => { if (b.has(x)) n++; }); return n; };
/* 没有 AI 时：按关键词判断 */
function localAsk(s, q) {
    const keyHits = (s.k || []).filter(g => hasAny(q, g)).length;
    const hy = hasAny(q, s.y || (s.k || []).flat()), hn = hasAny(q, s.n);
    if (keyHits >= 2) return '接近了';
    if (hy && !hn) return '是';
    if (hn && !hy) return '不是';
    if (hy && hn) return '接近了';
    const qb = bigrams(q), inA = overlap(qb, bigrams(s.a)), inQ = overlap(qb, bigrams(s.q));
    if (inA >= 2 && inA > inQ) return '接近了';
    if (inA >= 1 && inA > inQ) return '是';
    if (inQ) return '无法确定';
    return '不重要';
}
function localGuess(s, t) {
    const k = s.k || [];
    if (k.length) {
        const hit = k.filter(g => hasAny(t, g)).length;
        const need = Math.max(1, Math.ceil(k.length * 0.6));
        return { ok: hit >= need, close: hit > 0 && hit < need };
    }
    const ab = bigrams(s.a), n = overlap(bigrams(t), ab), r = n / Math.max(4, Math.min(ab.size, 14));
    return { ok: r >= 0.45, close: r >= 0.18 };
}
function keyList(k) {
    if (!Array.isArray(k)) return [];
    return k.map(x => Array.isArray(x) ? x.map(String).filter(Boolean) : [String(x)]).filter(x => x.length).slice(0, 5);
}
/* 没写提示的题（自制 / 现编）：从汤底自动生成三级提示 */
function autoHints(s) {
    const k = s.k || [];
    const a = String(s.a || '');
    const cut = Math.max(6, Math.round([...a].length * 0.45));
    return [
        k.length ? `真相里有 ${k.length} 个关键点，先想想故事里最反常的地方` : '先想想故事里最反常的地方，它为什么会发生',
        k.length ? `关键词：${k[0][0]}` : `汤底开头：「${[...a].slice(0, 4).join('')}…」`,
        [...a].slice(0, cut).join('') + '……',
    ];
}
const hintsOf = s => (Array.isArray(s.h) && s.h.length >= 3 ? s.h : autoHints(s)).slice(0, 3);

const ICON = '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 20.5h8"/><path d="M9 7.5c0-1.2 1.2-1.6 1.2-2.8M13.2 7.5c0-1.2 1.2-1.6 1.2-2.8"/>';
const IC = {
    spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15.5H5.5A1.5 1.5 0 0 1 4 18z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15.5h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    pen: '<path d="M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16 4 20z"/><path d="M14 7l3 3"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4V16A2.5 2.5 0 0 1 4 13.5z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
};
/* 开始页舞台：一碗冒热气的汤（银灰） */
const STAGE = `<svg viewBox="0 0 240 150" class="sp-art" aria-hidden="true">
  <ellipse cx="120" cy="132" rx="78" ry="8" fill="#d9dbe1"/>
  <path d="M174 70l34-30" stroke="#b7bac3" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="210" cy="38" rx="9" ry="6" fill="#c9ccd3" transform="rotate(-40 210 38)"/>
  <path d="M52 78h136a68 52 0 0 1-136 0z" fill="#fff" stroke="#cfd2d9" stroke-width="2"/>
  <path d="M70 112h100" stroke="#eceef2" stroke-width="2"/>
  <ellipse cx="120" cy="78" rx="68" ry="12" fill="#b9bdc7"/>
  <ellipse cx="120" cy="80" rx="58" ry="8" fill="#a9aeb9"/>
  <g class="sp-turtle"><ellipse cx="146" cy="78" rx="10" ry="4.5" fill="#7d828e"/><circle cx="158" cy="76.5" r="3" fill="#7d828e"/></g>
  <circle cx="98" cy="79" r="2" fill="#d6d9df"/><circle cx="110" cy="83" r="1.4" fill="#d6d9df"/>
  <g class="sp-steam" stroke="#b4b8c1" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M96 58c-7-8 7-12 0-22s6-12 0-20"/><path d="M120 54c-7-8 7-12 0-22s6-12 0-20"/><path d="M144 58c-7-8 7-12 0-22s6-12 0-20"/>
  </g>
  <g class="sp-qm"><circle cx="186" cy="20" r="13" fill="#2a2b30"/><text x="186" y="25.5" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">?</text></g>
</svg>`;

GA.reg({
    id: 'soup', name: '海龟汤', desc: '出题、提问、猜真相', icon: ICON, order: 20, group: 'words',
    players: { min: 2, max: 6, note: '多人合作需要至少 2 位角色' },
    mount(el, api) {
        const { esc, svg } = api;
        const chars = api.chars;
        const P = id => api.player(id) || (id === 'me' ? api.me : chars[0]);
        const nm = id => (P(id) || {}).name || 'TA';
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { play: 0, win: 0, peek: 0, done: [] };
        if (!Array.isArray(st.done)) st.done = [];
        if (!Array.isArray(st.hist)) st.hist = [];
        st.rot = st.rot | 0; st.hostN = st.hostN | 0; st.hostKeep = st.hostKeep | 0;
        let custom = api.store.get('custom', []);
        if (!Array.isArray(custom)) custom = [];
        const saveSt = () => api.store.set('st', st);
        const cfg = Object.assign({ mode: 'solo', cat: '全部' }, api.store.get('cfg', {}));
        if (!MODES[cfg.mode] || (cfg.mode === 'coop' && chars.length < 2)) cfg.mode = 'solo';
        const saveCfg = () => api.store.set('cfg', cfg);
        let quiet = false; // AI 失败过一次后，兜底不再反复弹提示
        let g = null;      // 当前这碗汤
        let last = 'bank'; // 上一碗怎么来的，「再来一碗」沿用
        let armKey = '', armT = 0, making = false, timers = [];
        const later = (fn, ms) => { const t = setTimeout(() => { timers = timers.filter(x => x !== t); fn(); }, ms); timers.push(t); };
        const solved = () => SOUPS.filter(s => st.done.includes(s.id)).length;
        const pool = () => {
            if (cfg.cat === '自制') return custom;
            return cfg.cat === '全部' ? SOUPS : SOUPS.filter(s => s.c === cfg.cat);
        };
        const aiJ = async (pid, task, ctx, max) => {
            const r = await api.aiJSONAs(pid, task, null, { maxTokens: max, quiet, ctx });
            if (r == null) quiet = true;
            return r;
        };
        const hostOf = mode => mode === 'host' ? 'me' : chars[st.rot % chars.length].id;
        const guessersOf = (mode, host) => mode === 'host' ? chars.map(p => p.id) : mode === 'coop' ? ['me', ...chars.filter(p => p.id !== host).map(p => p.id)] : ['me'];

        function seatsIdle() {
            api.turnP(null);
            api.players.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); api.outP(p.id, false); });
            api.subP('me', `猜中 ${st.win} 碗`);
        }
        function seats() {
            if (!g) return seatsIdle();
            api.players.forEach(p => {
                if (p.id === g.host) { api.subP(p.id, '出题人'); api.infoP(p.id, ''); }
                else if (g.guessers.includes(p.id)) { const n = g.asked[p.id] || 0; api.subP(p.id, n ? `问了 ${n}` : '猜题'); api.infoP(p.id, ''); }
                else { api.subP(p.id, '旁观'); api.infoP(p.id, ''); }
            });
            const c = el.querySelector('[data-cnt]'); if (c) c.textContent = `第 ${g.total} 问`;
        }

        /* ---------- 开始页 ---------- */
        function home(noSay) {
            g = null; making = false; clearArm(); timers.forEach(clearTimeout); timers = [];
            el.classList.add('sp-fit');
            seatsIdle();
            const m = cfg.mode;
            const p = pool();
            const nCat = c => c === '全部' ? SOUPS.length : c === '自制' ? custom.length : SOUPS.filter(s => s.c === c).length;
            el.innerHTML = `<div class="sp-menu">
  <div class="sp-seg" role="tablist">${Object.keys(MODES).map(k => `<button type="button" class="${m === k ? 'on' : ''}${k === 'coop' && chars.length < 2 ? ' lock' : ''}" data-sp="mode" data-v="${k}">${MODES[k]}</button>`).join('')}</div>
  <div class="sp-stage">${STAGE}<span class="sp-chip">已解开 ${solved()} / ${SOUPS.length}</span><span class="sp-chip r">${esc(modeLine(m))}</span></div>
  <div class="sp-cats">${['全部', ...CATS, '自制'].map(c => `<button type="button" class="${cfg.cat === c ? 'on' : ''}" data-sp="cat" data-v="${c}">${c}<small>${nCat(c)}</small></button>`).join('')}</div>
  <div class="sp-mcs">
    ${m === 'host'
        ? `<button type="button" class="sp-mc dark" data-sp="write"><i>${svg(IC.pen)}</i><b>自己写一碗</b><span>写好汤面汤底</span></button>`
        : `<button type="button" class="sp-mc dark" data-sp="ai"><i>${svg(IC.spark)}</i><b>现熬一碗</b><span>${esc(nm(hostOf(m)))} 现编新题</span></button>`}
    <button type="button" class="sp-mc" data-sp="bank"><i>${svg(IC.book)}</i><b>${m === 'host' ? '题库挑一碗' : '题库来一碗'}</b><span>${cfg.cat === '全部' ? '' : esc(cfg.cat) + ' · '}${p.length} 道题</span></button>
  </div>
  <div class="sp-rule"><button type="button" data-sp="rules">规则</button><button type="button" data-sp="hist">记录</button><button type="button" data-sp="write">自制题 ${custom.length}</button></div>
  <div class="sp-rules" data-rules hidden><p>${rulesText(m)}</p></div>
  <div class="sp-rec">喝过 ${st.play} 碗 · 猜中 ${st.win} · 看汤底 ${st.peek} · 出题 ${st.hostN}</div>
</div>`;
            if (!noSay) api.sayAs(chars[0].id, api.rnd(L.open));
        }
        function modeLine(m) {
            if (m === 'host') return `你出题 · ${chars.length} 人来猜`;
            if (m === 'coop') return `${nm(hostOf(m))} 出题 · ${chars.length} 人一起猜`;
            return `${nm(hostOf(m))} 出题`;
        }
        function rulesText(m) {
            const a = '<em>是</em><em>不是</em><em>不重要</em><em>无法确定</em>';
            if (m === 'host') return `你来当出题人：你能看到汤面和汤底，角色们轮流提问，你用 ${a} 回答。TA 们想通了会直接猜真相，由你判定对不对。可以给提示，也可以随时公布汤底。`;
            if (m === 'coop') return `一位角色出题，你和其他角色一起猜。你问完一个问题，别的角色也会接着问；谁先说出真相，大家一起赢。每轮换一位出题人。`;
            return `${esc(nm(hostOf('solo')))} 出一碗汤（一个离奇的小故事），你来提问，TA 回答 ${a}（问到点子上会说<em>接近了</em>）。想通了点「猜汤底」，卡住了可以要三级提示，实在不行就「看汤底」。`;
        }
        function histView() {
            const r = el.querySelector('[data-rules]');
            if (!r) return;
            const rows = st.hist.slice(0, 20).map(h => `<li><b>${esc(h.t)}</b><span>${esc(h.m)} · ${esc(h.h)} 出题 · ${h.n} 问</span><em class="${h.ok ? 'ok' : ''}">${esc(h.r)}</em></li>`).join('');
            r.innerHTML = rows ? `<ul class="sp-hist">${rows}</ul>` : '<p>还没有记录，先喝一碗吧。</p>';
        }

        /* ---------- 自制题 ---------- */
        function writeView() {
            g = null; clearArm();
            el.classList.remove('sp-fit');
            el.innerHTML = `<div class="sp-menu sp-write">
  <div class="sp-fh"><b>自制海龟汤</b><span>只存在本地，出题时可以用</span></div>
  <div class="ga-card sp-form">
    <input type="text" maxlength="12" data-f="t" placeholder="题目名（可不填）">
    <textarea maxlength="200" rows="3" data-f="q" placeholder="汤面：一个离奇的小故事，以问句结尾"></textarea>
    <textarea maxlength="300" rows="3" data-f="a" placeholder="汤底：真相是什么"></textarea>
    <div class="sp-f3">${HL.map((x, i) => `<input type="text" maxlength="60" data-f="h${i}" placeholder="提示 ${i + 1} · ${x}（可不填）">`).join('')}</div>
    <div class="sp-ferr" data-ferr></div>
  </div>
  <div class="sp-fa"><button type="button" class="ga-btn ghost" data-sp="back">返回</button><button type="button" class="ga-btn" data-sp="save">保存</button></div>
  ${custom.length ? `<div class="sp-cl">${custom.map((s, i) => `<div class="sp-ci"><b>${esc(s.t)}</b><span>${esc(s.q)}</span><button type="button" class="ga-btn sm" data-sp="usec" data-i="${i}">出这碗</button><button type="button" class="sp-x" data-sp="delc" data-i="${i}" aria-label="删除">×</button></div>`).join('')}</div>` : ''}
</div>`;
        }
        function saveCustom() {
            const v = k => (el.querySelector(`[data-f=${k}]`)?.value || '').trim();
            const q = v('q'), a = v('a');
            const err = el.querySelector('[data-ferr]');
            if (q.length < 6 || a.length < 4) { err.textContent = '汤面和汤底都要写（汤面至少 6 个字）'; return; }
            const h = [v('h0'), v('h1'), v('h2')];
            const s = { id: 'u' + Date.now().toString(36), c: '自制', t: v('t') || q.replace(/[，。？！,.?!].*$/, '').slice(0, 6) || '自制汤', q, a, u: 1 };
            if (h.every(Boolean)) s.h = h;
            custom.unshift(s); custom = custom.slice(0, 50);
            api.store.set('custom', custom);
            api.toast('已保存');
            writeView();
        }

        function pickSoup() {
            const p = pool();
            if (!p.length) return null;
            const left = p.filter(s => !st.done.includes(s.id));
            return api.rnd(left.length ? left : p);
        }

        async function makeAI() {
            if (making) return;
            making = true; last = 'ai';
            const host = hostOf(cfg.mode === 'host' ? 'solo' : cfg.mode);
            const btn = el.querySelector('[data-sp=ai]');
            if (btn) { el.querySelectorAll('.sp-mc').forEach(b => { b.disabled = true; }); btn.classList.add('busy'); btn.querySelector('b').textContent = '熬汤中'; btn.querySelector('span').innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>'; }
            api.thinkAs(host); api.turnP(host);
            const style = cfg.cat === '恐怖' ? '可以有点悬疑、细思极恐，但不要血腥细节' : cfg.cat === '困难' ? '难度高一点，真相要出人意料' : '不要血腥、不要死亡和暴力，可以温馨、好笑或有点小悬疑';
            const o = await aiJ(host, `你要给大家出一道原创的「海龟汤」推理题：汤面是一个离奇的小故事，汤底是合理又出人意料的真相。${style}。再列出猜中真相必须说到的 2~4 个关键点（每个给几个同义词），以及由浅到深的三级提示（方向、关键线索、接近答案）。
输出 JSON：{"t":"题目名，2~6字","q":"汤面，70字以内，以问句结尾","a":"汤底，100字以内","k":[["关键点","同义词"]],"h":["方向提示","关键线索","接近答案"]}`, '', 900);
            if (!api.alive() || !making) return;
            making = false;
            let s = null;
            if (o && typeof o.q === 'string' && typeof o.a === 'string' && o.q.trim().length > 6 && o.a.trim().length > 4) {
                const k = keyList(o.k);
                s = { id: 'ai', c: cfg.cat === '自制' || cfg.cat === '全部' ? '' : cfg.cat, t: String(o.t || '新汤').slice(0, 10), q: o.q.trim().slice(0, 160), a: o.a.trim().slice(0, 240), k, ai: 1 };
                if (Array.isArray(o.h) && o.h.filter(x => typeof x === 'string' && x.trim()).length >= 3) s.h = o.h.slice(0, 3).map(x => String(x).trim().slice(0, 60));
            } else {
                api.toast('没编出来，先从题库来一碗');
                s = pickSoup() || api.rnd(SOUPS);
            }
            play(s, cfg.mode === 'host' ? 'solo' : cfg.mode);
        }

        /* ---------- 对局 ---------- */
        function play(s, mode) {
            mode = mode || cfg.mode;
            if (mode === 'coop' && chars.length < 2) mode = 'solo';
            clearArm(); timers.forEach(clearTimeout); timers = [];
            const host = hostOf(mode);
            g = { s, mode, host, guessers: guessersOf(mode, host), log: [], asked: {}, total: 0, hint: 0, over: '', guessMode: false, busy: false, pend: null, ci: 0, started: mode !== 'host', solver: '' };
            api.secretFor(host, s.a); // 汤底只交给出题人：角色出题时只存在 JS 里，从不渲染
            st.play++; saveSt();
            el.classList.remove('sp-fit');
            const youHost = mode === 'host';
            el.innerHTML = `<div class="sp-play m-${mode}">
  <div class="sp-tkw"><div class="sp-tk" data-tk>
    <div class="sp-tk-h"><span class="sp-tag">汤面</span><b>${esc(s.t)}</b>${s.ai ? '<em>现编</em>' : s.c ? `<em>${esc(s.c)}</em>` : ''}<span class="sp-gap"></span><span class="sp-cnt" data-cnt>第 0 问</span><span class="sp-fold" data-foldtxt></span></div>
    <p>${esc(s.q)}</p>
  </div></div>
  ${youHost ? '<div class="sp-sec" data-sec></div>' : ''}
  <div class="sp-log" data-log><div class="sp-tipline">${youHost ? `你是出题人 · ${chars.map(p => esc(p.name)).join('、')} 来猜` : mode === 'coop' ? `${esc(nm(host))} 出题 · 大家一起猜` : `${esc(nm(host))} 回答：<b>是</b> · <b>不是</b> · <b>不重要</b> · <b>无法确定</b>`}</div></div>
  <div class="sp-bar" data-bar>${youHost ? hostBar('start') : guessBar(mode)}</div>
</div>`;
            if (youHost) {
                const hs = hintsOf(s);
                el.querySelector('[data-sec]').appendChild(api.secretFor('me', `<div class="sp-secb"><p>${esc(s.a)}</p><ol>${hs.map((h, i) => `<li><i>${HL[i]}</i>${esc(h)}</li>`).join('')}</ol></div>`, { title: '汤底 · 只有你能看', hint: '点一下查看汤底和提示，别让 TA 们看到' }));
                api.sayAs(chars[0].id, api.rnd(['你来出题？好，我们准备好了。', '让我看看你的汤有多难。', '来吧，我们会猜出来的。']));
            } else {
                api.sayAs(host, s.ai ? api.rnd(['这碗是我刚熬的，猜猜看？', '新鲜出锅，问吧。']) : api.rnd(L.open));
                const inp = el.querySelector('[data-q]');
                inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
            }
            fold(false);
            seats(); api.turnP('me');
            const bd = el.closest('.ga-body'); if (bd) bd.scrollTop = 0;
        }
        function guessBar(mode) {
            return `<div class="sp-mode" data-modetip hidden><span>${svg(IC.bulb)}猜汤底：把你想到的真相写出来</span><button type="button" data-sp="cancel">取消</button></div>
    <div class="sp-in"><input type="text" maxlength="80" enterkeyhint="send" autocomplete="off" data-q placeholder="问一个是不是的问题"><button type="button" class="ga-btn sp-send" data-sp="send" aria-label="发送">问</button></div>
    <div class="sp-acts"><button type="button" class="sp-act" data-sp="guess">${svg(IC.bulb)}<span>猜汤底</span></button><button type="button" class="sp-act" data-sp="hint">${svg(IC.key)}<span>提示</span><em data-hn>3</em></button>${mode === 'coop' ? `<button type="button" class="sp-act" data-sp="others">${svg(IC.chat)}<span>让TA们问</span></button>` : ''}<button type="button" class="sp-act ghost" data-sp="peek">${svg(IC.eye)}<span>看汤底</span></button></div>`;
        }
        function hostBar(kind) {
            if (kind === 'start') return `<div class="sp-hq"><span>看好汤底再开始，角色们会轮流提问</span></div><div class="sp-ans two"><button type="button" class="ga-btn ghost" data-sp="swap">换一碗</button><button type="button" class="ga-btn" data-sp="begin">开始提问</button></div>`;
            if (kind === 'wait') return `<div class="sp-hq wait"><span class="ga-dots"><i></i><i></i><i></i></span><span>${esc(nm(g.pend ? g.pend.pid : chars[0].id))} 在想…</span></div>${hostTools()}`;
            if (kind === 'ask') return `<div class="sp-hq"><b>${esc(nm(g.pend.pid))} 问</b><span>${esc(g.pend.text)}</span></div><div class="sp-ans">${ANS4.map((a, i) => `<button type="button" class="sp-ab a${i}" data-ans="${a}">${a}</button>`).join('')}</div>${hostTools()}`;
            if (kind === 'guess') return `<div class="sp-hq g"><b>${esc(nm(g.pend.pid))} 猜</b><span>${esc(g.pend.text)}</span></div><div class="sp-ans three"><button type="button" class="sp-ab a0" data-judge="ok">猜中了</button><button type="button" class="sp-ab a3" data-judge="close">接近了</button><button type="button" class="sp-ab a1" data-judge="no">不对</button></div>${hostTools()}`;
            return '';
        }
        const hostTools = () => `<div class="sp-acts"><button type="button" class="sp-act" data-sp="givehint"${g.hint >= 3 ? ' disabled' : ''}>${svg(IC.key)}<span>给提示</span><em>${3 - g.hint}</em></button><button type="button" class="sp-act ghost" data-sp="reveal">${svg(IC.eye)}<span>公布汤底</span></button></div>`;
        function setHostBar(kind) {
            const b = el.querySelector('[data-bar]'); if (!b) return;
            b.innerHTML = hostBar(kind);
            b.classList.toggle('pending', kind === 'ask' || kind === 'guess');
            scrollEnd();
        }
        function fold(on) {
            const tk = el.querySelector('[data-tk]'); if (!tk) return;
            tk.classList.toggle('fold', on);
            const t = el.querySelector('[data-foldtxt]'); if (t) t.textContent = g && g.log.length ? (on ? '展开' : '收起') : '';
        }

        function addRow(html) {
            const box = el.querySelector('[data-log]');
            if (!box) return null;
            const n = api.el(html);
            box.appendChild(n);
            scrollEnd();
            return n;
        }
        /* 提问的一行：你的在右边（深色气泡），角色的在左边带小头像 */
        function qRow(pid, q, guess) {
            if (pid === 'me' && g.mode !== 'host') return addRow(`<div class="sp-q${guess ? ' guess' : ''}"><div class="sp-qb">${esc(q)}</div></div>`);
            return addRow(`<div class="sp-q ta${guess ? ' guess' : ''}">${api.avatarP(pid, 'sp-av')}<div class="sp-qb"><small>${esc(nm(pid))}</small>${esc(q)}</div></div>`);
        }
        const aRow = who => addRow(`<div class="sp-a${who === 'me' ? ' me' : ''}"><span class="sp-stamp wait"><span class="ga-dots"><i></i><i></i><i></i></span></span><span class="sp-say"></span></div>`);
        function fillA(row, label, cls, say) {
            if (!row) return;
            row.querySelector('.sp-stamp').className = 'sp-stamp ' + cls;
            row.querySelector('.sp-stamp').textContent = label;
            row.querySelector('.sp-say').textContent = say || '';
        }
        function scrollEnd() {
            const body = el.closest('.ga-body');
            if (body) requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
        }
        function setBusy(b) {
            if (!g) return;
            g.busy = b;
            if (!b) api.turnP('me');
            el.querySelectorAll('[data-bar] button, [data-bar] input').forEach(x => { x.disabled = b; });
            const h = el.querySelector('[data-sp=hint]'); if (h && !b) h.disabled = g.hint >= 3;
        }
        function setGuessMode(on) {
            g.guessMode = on;
            const inp = el.querySelector('[data-q]');
            el.querySelector('[data-modetip]').hidden = !on;
            el.querySelector('[data-bar]').classList.toggle('guess', on);
            inp.placeholder = on ? '真相是……' : '问一个是不是的问题';
            el.querySelector('[data-sp=send]').textContent = on ? '猜' : '问';
            el.querySelector('[data-sp=guess]').hidden = on;
            inp.focus();
        }
        const logText = (n = 10) => g.log.slice(-n).map(x => x.h ? `（出题人给的提示：${x.h}）` : `${nm(x.pid)}${x.g ? '猜' : '问'}：${x.q} —— ${x.a}`).join('\n');
        const hostCtx = () => `你是这局海龟汤的出题人。\n汤面：${g.s.q}\n汤底（只有你知道，绝对不能透露）：${g.s.a}`;

        function submit() {
            if (!g || g.over || g.busy || g.mode === 'host') return;
            const inp = el.querySelector('[data-q]');
            const t = inp.value.trim();
            if (!t) { inp.focus(); return; }
            inp.value = '';
            fold(true);
            if (g.guessMode) guess('me', t); else ask('me', t);
        }

        /* 出题人（角色）回答一个问题 */
        async function hostAnswer(pid, q) {
            const s = g.s;
            const recent = logText(6);
            const o = await aiJ(g.host, `${pid === 'me' ? '对方' : nm(pid)}现在问：「${q}」\n${recent ? '之前的问答：\n' + recent + '\n' : ''}对方现在问的问题，请根据汤底如实判断，a 只能是「是」「不是」「不重要」「无法确定」「接近了」之一（问到关键点附近但不完全对时用「接近了」；和真相无关用「不重要」；汤底里没有信息判断时用「无法确定」）。say 是你的一句简短反应（15字以内，绝不能泄露汤底）。\n输出 JSON：{"a":"是","say":"……"}`, hostCtx(), 200);
            if (!api.alive() || !g) return null;
            let a = o && normA(o.a), say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 40) : '';
            if (!a) { a = localAsk(s, q); say = api.rnd(L[a]); }
            return { a, say };
        }
        async function ask(pid, q) {
            g.asked[pid] = (g.asked[pid] || 0) + 1; g.total++;
            seats();
            qRow(pid, q);
            setBusy(true); api.turnP(g.host); api.thinkAs(g.host);
            const row = aRow();
            const r = await hostAnswer(pid, q);
            if (!r || !g || g.over) return;
            g.log.push({ pid, q, a: r.a });
            fillA(row, r.a, STAMP[r.a] || 'a2', r.say);
            api.sayAs(g.host, r.a + (r.say ? '。' + r.say.replace(/^[，。,\s]+/, '') : ''));
            setBusy(false); scrollEnd();
            if (g.mode === 'coop' && pid === 'me') { later(() => othersAsk(1), 500); return; }
            el.querySelector('[data-q]')?.focus();
        }
        /* 出题人（角色）判定一次猜测 */
        async function guess(pid, t) {
            const s = g.s;
            g.asked[pid] = (g.asked[pid] || 0) + 1; g.total++; seats();
            qRow(pid, (pid === 'me' ? '我猜：' : '') + t, true);
            setBusy(true); api.turnP(g.host); api.thinkAs(g.host);
            const row = aRow();
            const o = await aiJ(g.host, `${pid === 'me' ? '对方' : nm(pid)}猜的真相：「${t}」\n对方猜的真相是否说中了汤底的核心（关键点基本说到就算对，不要求字字相同）？没说中但有一部分对时 close 为 true。say 用你的口吻评价一句（25字以内）；没说中时可以暗示还差哪一块，但绝不能直接说出答案。\n输出 JSON：{"ok":false,"close":false,"say":"……"}`, hostCtx(), 200);
            if (!api.alive() || !g || g.over) return;
            let ok, close, say;
            if (o && typeof o.ok === 'boolean') { ok = o.ok; close = !!o.close; say = String(o.say || '').trim().slice(0, 60); }
            else { const r = localGuess(s, t); ok = r.ok; close = r.close; say = ''; }
            if (!say) say = api.rnd(ok ? L.win : close ? L.close : L.miss);
            g.log.push({ pid, q: t, g: 1, a: ok ? '猜中' : close ? '接近' : '不对' });
            fillA(row, ok ? '猜中' : close ? '接近' : '不对', ok ? 'a0 big' : close ? 'a3 big' : 'a1 big', say);
            api.sayAs(g.host, say);
            setBusy(false);
            if (ok) { g.solver = pid; finish('win'); return; }
            if (pid === 'me') setGuessMode(false);
            scrollEnd();
        }

        /* 角色（猜题的一方）想一步：提问或者猜真相 */
        async function charMove(pid) {
            const mine = g.log.filter(x => !x.h).length;
            const canGuess = mine >= 4;
            const mustGuess = mine >= 4 && mine % 7 === 6;
            const o = await aiJ(pid, `你在玩海龟汤，负责猜。根据汤面和已有的问答推理。${mustGuess ? '现在请大胆猜一次完整的真相（type 为 "guess"）。' : canGuess ? '如果你觉得已经想通了，就直接猜完整的真相（type 为 "guess"）；否则' : ''}提一个能用「是/不是」回答的问题，帮助缩小范围，不要重复问过的问题。\n输出 JSON：{"type":"ask","text":"问题或你猜的真相，40字以内"}`,
                `汤面：${g.s.q}\n${g.log.length ? '已有的问答：\n' + logText(12) : '还没有人提问。'}`, 220);
            if (!api.alive() || !g || g.over) return null;
            if (o && typeof o.text === 'string' && o.text.trim().length >= 3) {
                const type = o.type === 'guess' && canGuess ? 'guess' : 'ask';
                return { pid, type, text: o.text.trim().replace(/^我猜[：:]?/, '').slice(0, 80) };
            }
            /* 兜底：常见问题；问够了就拿答「是」的问题拼一个猜测 */
            const asked = new Set(g.log.map(x => x.q));
            const yes = g.log.filter(x => x.a === '是' || x.a === '接近了').map(x => x.q.replace(/[吗？?。]+$/, '').replace(/^(是不是|是|有|和)/, ''));
            if (canGuess && (mustGuess || Math.random() < 0.18)) {
                return { pid, type: 'guess', text: yes.length ? '我觉得关键在于：' + yes.slice(-3).join('，') : '主角是在帮别人，只是方式很奇怪' };
            }
            const pool = GENQ.filter(q => !asked.has(q));
            return { pid, type: 'ask', text: api.rnd(pool.length ? pool : GENQ) };
        }
        /* 多人合作：其他角色接着问 n 个 */
        async function othersAsk(n) {
            if (!g || g.over || g.busy) return;
            const others = g.guessers.filter(id => id !== 'me');
            if (!others.length) return;
            setBusy(true);
            for (let k = 0; k < n; k++) {
                const pid = others[g.ci++ % others.length];
                api.turnP(pid); api.thinkAs(pid);
                const m = await charMove(pid);
                if (!m || !g || g.over) return;
                api.sayAs(pid, m.type === 'guess' ? api.rnd(L.got) : m.text);
                g.busy = false;
                if (m.type === 'guess') await guess(pid, m.text); else await ask(pid, m.text);
                if (!g || g.over) return;
                setBusy(true);
            }
            setBusy(false);
            el.querySelector('[data-q]')?.focus();
        }

        /* ---------- 你出题：角色轮流提问，你来回答 ---------- */
        async function hostNext() {
            if (!g || g.over || g.mode !== 'host') return;
            if (g.total >= 40) { finish('stump'); return; }
            const pid = g.guessers[g.ci++ % g.guessers.length];
            g.pend = { pid };
            setHostBar('wait');
            api.turnP(pid); api.thinkAs(pid);
            const m = await charMove(pid);
            if (!m || !g || g.over) return;
            g.pend = m;
            g.asked[pid] = (g.asked[pid] || 0) + 1; g.total++; seats();
            g.pend.row = qRow(pid, m.type === 'guess' ? '我猜：' + m.text : m.text, m.type === 'guess');
            api.sayAs(pid, m.type === 'guess' ? api.rnd(L.got) : m.text);
            api.turnP('me');
            setHostBar(m.type);
        }
        function hostAns(a) {
            if (!g || !g.pend || g.pend.type !== 'ask') return;
            const p = g.pend; g.pend = null;
            g.log.push({ pid: p.pid, q: p.text, a });
            const r = aRow('me'); fillA(r, a, STAMP[a], '');
            later(hostNext, 450);
            setHostBar('wait');
        }
        function hostJudge(j) {
            if (!g || !g.pend || g.pend.type !== 'guess') return;
            const p = g.pend; g.pend = null;
            const lab = j === 'ok' ? '猜中' : j === 'close' ? '接近' : '不对';
            g.log.push({ pid: p.pid, q: p.text, g: 1, a: lab });
            const r = aRow('me'); fillA(r, lab, j === 'ok' ? 'a0 big' : j === 'close' ? 'a3 big' : 'a1 big', '');
            if (j === 'ok') { g.solver = p.pid; finish('caught'); return; }
            api.sayAs(p.pid, j === 'close' ? '接近了？那我再想想。' : api.rnd(['不对啊……', '可恶，再来。', '好吧，换个思路。']));
            later(hostNext, 600);
            setHostBar('wait');
        }
        function giveHint() {
            if (!g || g.over || g.hint >= 3) return;
            const h = hintsOf(g.s)[g.hint];
            g.hint++;
            g.log.push({ h });
            addRow(`<div class="sp-hint"><span class="sp-tag">提示 ${g.hint} · ${HL[g.hint - 1]}</span><p>${esc(h)}</p></div>`);
            if (g.mode === 'host') { const b = el.querySelector('[data-sp=givehint]'); if (b) { b.querySelector('em').textContent = 3 - g.hint; b.disabled = g.hint >= 3; } }
            else {
                const hn = el.querySelector('[data-hn]'); if (hn) hn.textContent = 3 - g.hint;
                const b = el.querySelector('[data-sp=hint]'); if (b) b.disabled = g.hint >= 3;
                api.sayAs(g.host, api.rnd(['给你个提示，别说我偏心。', '好吧，提示一下。', '再给你一点线索。']));
            }
        }

        /* 两次确认的按钮（看汤底 / 公布汤底） */
        function arm(key, b, label) {
            if (armKey === key) { clearArm(); return true; }
            clearArm();
            armKey = key; b.classList.add('arm'); const sp = b.querySelector('span'); sp.dataset.t = sp.textContent; sp.textContent = label;
            armT = setTimeout(clearArm, 3000);
            return false;
        }
        function clearArm() {
            clearTimeout(armT); armKey = '';
            el.querySelectorAll('.sp-act.arm').forEach(b => { b.classList.remove('arm'); const sp = b.querySelector('span'); if (sp && sp.dataset.t) sp.textContent = sp.dataset.t; });
        }
        async function peek() {
            if (!g || g.over || g.busy) return;
            finish('peek');
            api.thinkAs(g.host);
            const t = await api.aiAs(g.host, `大家放弃了，你揭晓了海龟汤的汤底。用你的口吻说一句，可以小小得意或安慰，20字以内。`, { maxTokens: 80, quiet: true, ctx: hostCtx() });
            if (!api.alive()) return;
            api.sayAs(g.host, t || api.rnd(L.peek));
        }

        /* kind: win 猜中 / peek 看汤底 / caught 你出题被猜中 / reveal 你公布汤底 / stump 问满了没人猜中 */
        function finish(kind) {
            const s = g.s;
            clearArm(); timers.forEach(clearTimeout); timers = [];
            g.over = kind;
            const youHost = g.mode === 'host';
            let winners, win, title, res;
            if (youHost) {
                st.hostN++;
                if (kind === 'caught') { winners = [g.solver]; win = false; title = `${nm(g.solver)} 猜中了`; res = `${nm(g.solver)} 猜中`; }
                else { st.hostKeep++; winners = ['me']; win = true; title = '没人猜中！'; res = '难倒大家'; }
            } else if (kind === 'win') {
                st.win++; if (!s.ai && !s.u && !st.done.includes(s.id)) st.done.push(s.id);
                winners = g.guessers.slice(); win = true;
                title = g.solver === 'me' ? '猜中了！' : `${nm(g.solver)} 猜中了！`; res = g.solver === 'me' ? '你猜中' : `${nm(g.solver)} 猜中`;
            } else { st.peek++; winners = [g.host]; win = false; title = '汤底揭晓'; res = '看了汤底'; }
            st.hist.unshift({ t: s.t, m: MODES[g.mode], h: g.host === 'me' ? '你' : nm(g.host), n: g.total, r: res, ok: youHost ? kind !== 'caught' : kind === 'win', d: Date.now() });
            st.hist = st.hist.slice(0, 30);
            st.rot++;
            saveSt();
            api.turnP(null);
            el.querySelector('[data-bar]').hidden = true;
            fold(false);
            addRow(`<div class="sp-bottom"><span class="sp-tag dark">汤底</span><p>${esc(s.a)}</p></div>`);
            const ranking = api.players.map(p => ({ id: p.id, text: p.id === g.host ? '出题人' : p.id === g.solver ? `猜中 · 问了 ${g.asked[p.id] || 0}` : g.guessers.includes(p.id) ? `问了 ${g.asked[p.id] || 0}` : '旁观' }))
                .sort((a, b) => (winners.includes(b.id) - winners.includes(a.id)));
            const ns = api.multi ? `下一轮出题：${g.mode === 'host' ? '你' : nm(hostOf(g.mode))}` : '';
            api.result({
                win, winners, ranking: api.multi ? ranking : undefined,
                title,
                sub: `一共 ${g.total} 问${g.hint ? ` · 提示 ${g.hint}` : ''}`,
                html: `<div class="ga-g-soup sp-rs"><span class="sp-tag dark">汤底 · ${esc(s.t)}</span><p>${esc(s.a)}</p>${ns ? `<small>${esc(ns)}</small>` : ''}</div>`,
                again: () => again(g.mode),
                againText: '再来一碗',
            });
            if (youHost) {
                const sp = kind === 'caught' ? g.solver : chars[0].id;
                api.thinkAs(sp);
                api.aiAs(sp, kind === 'caught' ? '你在海龟汤里猜中了对方出的题，得意地说一句，20字以内。' : '对方出的海龟汤你们没猜出来，看到汤底后说一句，20字以内。', { maxTokens: 80, quiet: true, ctx: `汤面：${s.q}\n汤底：${s.a}` })
                    .then(t => { if (api.alive()) api.sayAs(sp, t || api.rnd(kind === 'caught' ? L.solved : L.lost)); });
            }
        }
        function again(mode) {
            if (mode === 'host') { const s = pickSoup(); if (s) { play(s, 'host'); return; } home(); return; }
            if (last === 'ai') { home(); makeAI(); } else play(pickSoup() || api.rnd(SOUPS), mode);
        }
        function startBank() {
            last = 'bank';
            const s = pickSoup();
            if (!s) { api.toast(cfg.cat === '自制' ? '还没有自制题，先写一碗' : '这个分类没有题'); if (cfg.cat === '自制') writeView(); return; }
            play(s, cfg.mode);
        }

        /* ---------- 事件 ---------- */
        const onClick = e => {
            const tk = e.target.closest('[data-tk]');
            if (tk && g && g.log.length && el.contains(tk)) { fold(!tk.classList.contains('fold')); return; }
            const ans = e.target.closest('[data-ans]');
            if (ans && !ans.disabled) { hostAns(ans.dataset.ans); return; }
            const jd = e.target.closest('[data-judge]');
            if (jd && !jd.disabled) { hostJudge(jd.dataset.judge); return; }
            const b = e.target.closest('[data-sp]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.sp;
            if (a === 'mode') {
                const v = b.dataset.v;
                if (v === 'coop' && chars.length < 2) { api.toast('多人合作要再邀请至少 1 位角色'); api.setup(); return; }
                cfg.mode = v; saveCfg(); home(true);
            }
            else if (a === 'cat') { cfg.cat = b.dataset.v; saveCfg(); home(true); }
            else if (a === 'ai') makeAI();
            else if (a === 'bank') startBank();
            else if (a === 'rules' || a === 'hist') {
                const r = el.querySelector('[data-rules]'); const was = b.classList.contains('on');
                el.querySelectorAll('.sp-rule button').forEach(x => x.classList.remove('on'));
                if (a === 'hist') histView(); else r.innerHTML = `<p>${rulesText(cfg.mode)}</p>`;
                r.hidden = was; b.classList.toggle('on', !was); if (!was) requestAnimationFrame(() => r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
            }
            else if (a === 'write') writeView();
            else if (a === 'back') home(true);
            else if (a === 'save') saveCustom();
            else if (a === 'usec') { const s = custom[+b.dataset.i]; if (s) { last = 'bank'; play(s, cfg.mode); } }
            else if (a === 'delc') { custom.splice(+b.dataset.i, 1); api.store.set('custom', custom); writeView(); }
            else if (a === 'send') submit();
            else if (a === 'guess') { if (g && !g.over && !g.busy) setGuessMode(true); }
            else if (a === 'cancel') { if (g && !g.busy) setGuessMode(false); }
            else if (a === 'hint') { if (g && !g.busy) giveHint(); }
            else if (a === 'givehint') giveHint();
            else if (a === 'others') othersAsk(Math.min(2, g.guessers.length - 1));
            else if (a === 'peek') { if (g && !g.over && !g.busy && arm('peek', b, '确定看？')) peek(); }
            else if (a === 'reveal') { if (g && !g.over && arm('reveal', b, '确定公布？')) finish('reveal'); }
            else if (a === 'swap') { if (g && !g.started) { st.play--; const s = pickSoup(); if (s) play(s, 'host'); } }
            else if (a === 'begin') { if (g && !g.started) { g.started = true; fold(true); hostNext(); } }
        };
        el.addEventListener('click', onClick);
        home();
        return () => { clearArm(); timers.forEach(clearTimeout); el.removeEventListener('click', onClick); g = null; making = false; };
    },
});
})();

/* ===== 22_draw.js ===== */
// 游戏厅 · 你画我猜：①你画 TA 猜（画板 + 你给提示词，TA 一步步猜）②TA 出题你猜（TA 想一个词，一条条给描述）。
(function () {
'use strict';
if (!window.GA) return;

/* 词库：词|关键词（第一个是类别）|三条由模糊到具体的描述 */
const RAW = `苹果|水果,红,圆,甜,果|一种水果;红红的，也有青的;一天一个，医生远离我
香蕉|水果,黄,弯,长,猴子|一种水果;弯弯的，黄色;猴子最爱吃
西瓜|水果,绿,圆,夏天,红瓤|一种水果;外面绿里面红;夏天切开吃最爽
葡萄|水果,紫,一串,酸,酒|一种水果;一串一串的;可以酿成酒
草莓|水果,红,小,籽,甜|一种水果;表面有很多小籽;红红的，常放在蛋糕上
菠萝|水果,黄,刺,叶子,酸甜|一种水果;外皮扎手，头上有叶子;吃之前要泡盐水
樱桃|水果,红,小,两个,梗|一种水果;小小的、红红的;常常两颗连在一起
柠檬|水果,黄,酸,泡水|一种水果;黄色，特别酸;切片泡水喝
猫|动物,宠物,喵,胡子,毛|一种动物;很多人家里养;喵～
狗|动物,宠物,汪,尾巴,忠诚|一种动物;人类最好的朋友;汪汪叫
兔子|动物,耳朵,长,胡萝卜,跳|一种动物;耳朵很长;爱吃胡萝卜
鱼|动物,水,游,鳞,鳍|一种动物;住在水里;会吐泡泡
大象|动物,鼻子,长,大,耳朵|一种动物;个子特别大;鼻子很长
长颈鹿|动物,脖子,长,高,斑点|一种动物;身上有斑点;脖子特别长
熊猫|动物,黑白,竹子,国宝,圆|一种动物;黑白两色;爱吃竹子
企鹅|动物,黑白,南极,冰,走|一种动物;住在很冷的地方;走路摇摇摆摆
蝴蝶|动物,翅膀,花,飞,虫|一种小虫子;翅膀很漂亮;在花丛里飞
蜗牛|动物,壳,慢,爬,触角|一种小动物;背着一个壳;爬得特别慢
蛇|动物,长,爬,舌头,鳞|一种动物;没有腿;身体很长，会吐信子
鸭子|动物,嘎,水,黄,嘴|一种动物;会游泳;嘎嘎叫
猪|动物,胖,鼻子,粉,哼|一种动物;胖胖的;鼻子大大的，哼哼叫
老虎|动物,条纹,王,森林,凶|一种动物;身上有条纹;额头上有个王字
狮子|动物,鬃毛,草原,吼,王|一种动物;草原之王;脖子上一圈鬃毛
鸟|动物,飞,翅膀,羽毛,巢|一种动物;有翅膀;在树上做窝
螃蟹|动物,钳子,横着,海,壳|一种动物;有两个大钳子;横着走
章鱼|动物,海,触手,八,墨|一种海里的动物;有很多条腿;会喷墨
蛋糕|食物,甜,生日,奶油,蜡烛|一种吃的;很甜，有奶油;过生日一定有
冰淇淋|食物,冰,甜,夏天,凉,甜筒|一种吃的;夏天最爱;放久了会化
汉堡|食物,面包,肉,快餐,夹|一种吃的;快餐店里有;两片面包夹着肉
披萨|食物,饼,圆,芝士,切|一种吃的;圆圆的，切成一块一块;上面有芝士
面条|食物,长,碗,筷子,煮|一种吃的;长长的;用筷子吸溜吸溜
饺子|食物,包,馅,过年,皮|一种吃的;皮里包着馅;过年常吃
鸡蛋|食物,蛋,圆,壳,蛋黄|一种吃的;外面有壳;里面有蛋黄
棒棒糖|食物,糖,甜,圆,棍|一种零食;很甜;一个圆圆的糖插在棍子上
寿司|食物,米饭,日本,鱼,卷|一种吃的;用米饭做的;日本料理
包子|食物,包,馅,蒸,早餐|一种吃的;蒸出来的;早餐常见，有肉馅菜馅
咖啡|饮料,杯,苦,提神,喝|一种饮料;有点苦;早上喝提神
奶茶|饮料,杯,珍珠,甜,吸管|一种饮料;甜甜的;里面有珍珠
雨伞|物品,下雨,撑,雨,伞|出门可能要带;可以撑开;下雨天用
眼镜|物品,眼,戴,近视,镜片|戴在脸上的东西;有两个圈;近视的人需要
手机|物品,电话,屏幕,打,玩|每天都离不开;长方形，有屏幕;能打电话
杯子|物品,喝,水,装,把手|用来装东西的;喝水用;有的有把手
钥匙|物品,开,锁,门,串|很小的东西;常常一串一串;用来开锁
台灯|物品,灯,亮,书桌,开关|放在桌子上的;晚上用;一按就亮
椅子|家具,坐,腿,靠背|一种家具;有四条腿;用来坐的
床|家具,睡,枕头,被子|一种家具;每天都要用;晚上躺在上面睡觉
电视|电器,看,屏幕,遥控,节目|一种电器;客厅里常有;用遥控器换台
冰箱|电器,冷,食物,门,厨房|一种电器;放在厨房;里面冷冷的，放食物
书|物品,读,页,字,学习|一种东西;一页一页的;用来读的
铅笔|文具,写,画,橡皮,削|一种文具;用来写字画画;写错了可以擦
剪刀|文具,剪,刀,纸,两个圈|一种工具;有两个圈套手指;用来剪东西
时钟|物品,时间,指针,圆,滴答|挂在墙上的;有指针;看时间用
气球|物品,吹,飞,绳,圆|很轻的东西;要吹气;一松手就飞走
礼物|物品,盒子,蝴蝶结,送,惊喜|一个盒子;外面有蝴蝶结;送给别人的
帽子|衣物,戴,头,遮阳|穿戴的东西;戴在头上;可以遮太阳
袜子|衣物,脚,穿,双|穿戴的东西;一双一双的;穿在脚上
裙子|衣物,穿,女生,夏天|穿戴的东西;夏天常穿;女生穿得多
围巾|衣物,脖子,冬天,暖,长|穿戴的东西;冬天用;围在脖子上
鞋子|衣物,脚,穿,鞋带,走路|穿戴的东西;穿在脚上;有的有鞋带
口罩|物品,嘴,鼻子,戴,脸|戴在脸上的;遮住嘴和鼻子;感冒时要戴
牙刷|物品,牙,刷,早晚,牙膏|每天都要用;早晚各一次;挤上牙膏用
镜子|物品,照,脸,反射|挂在墙上或放在桌上;能看见自己;出门前照一照
吉他|乐器,弹,弦,音乐|一种乐器;有六根弦;抱在怀里弹
钢琴|乐器,琴键,黑白,弹|一种乐器;有黑白键;用手指弹
相机|物品,拍照,咔嚓,镜头|一种东西;有镜头;咔嚓一下拍照
耳机|物品,耳朵,听,音乐,线|一种东西;戴在耳朵上;听音乐用
信封|物品,信,邮票,寄|装东西的;里面放信;贴上邮票寄出去
蜡烛|物品,火,光,生日,烧|一种东西;点着会发光;生日蛋糕上会插
风筝|玩具,飞,线,天空,放|一种玩具;要有风;用线放到天上
足球|运动,踢,球,门,圆|一种球;用脚踢;球场上二十二个人抢
篮球|运动,投,球,篮筐,橙|一种球;橙色的;往篮筐里投
自行车|交通,骑,轮子,两个轮,蹬|一种交通工具;有两个轮子;用脚蹬着走
汽车|交通,车,开,轮子,四个轮|一种交通工具;有四个轮子;要考驾照才能开
飞机|交通,飞,天空,机场,翅膀|一种交通工具;在天上飞;从机场起飞
火车|交通,铁轨,车厢,长,站|一种交通工具;很长，有很多节;在铁轨上跑
轮船|交通,船,海,水,航行|一种交通工具;在水上走;能开到海对面
公交车|交通,站,大巴,乘客,路线|一种交通工具;有固定的站;很多人一起坐
火箭|交通,太空,发射,飞,宇航|一种飞行器;往天上冲;把人送进太空
太阳|自然,天,热,圆,光|在天上;白天才能看见;很热很亮
月亮|自然,晚上,圆,弯,中秋|在天上;晚上才有;会从弯变圆
星星|自然,天,晚上,闪,五角|在天上;晚上一闪一闪;常画成五个角
云|自然,天,白,飘,棉花|在天上;白白的;像棉花糖一样飘
彩虹|自然,七色,雨后,天,桥|在天上;下完雨才可能出现;有七种颜色
雪人|自然,雪,冬天,胡萝卜,堆|冬天才有;用雪堆起来的;鼻子是胡萝卜
山|自然,高,爬,石头,顶|很大很高;可以去爬;顶上可能有雪
树|植物,绿,叶子,木,高|一种植物;很高;有很多叶子
花|植物,香,花瓣,送,开|一种植物;有很多花瓣;可以送人
仙人掌|植物,刺,沙漠,绿,扎|一种植物;长在沙漠里;浑身是刺
蘑菇|植物,伞,森林,雨后,菌|长在森林里;像一把小伞;下完雨冒出来
向日葵|植物,黄,太阳,瓜子,花|一种花;黄色的，很大;总是朝着太阳
闪电|自然,雷,天,亮,雨|在天上;一闪而过;后面跟着打雷
火|自然,热,烧,红,烫|很烫;红红的，会跳动;可以用来做饭取暖
房子|建筑,家,住,屋顶,窗|人住在里面;有门有窗;三角形屋顶
城堡|建筑,公主,王子,塔,大|一种很大的建筑;童话里常有;公主住在里面
桥|建筑,河,过,连接|一种建筑;架在河上;让人从这边走到那边
灯塔|建筑,海边,光,船,高|一种建筑;在海边;晚上给船指路
帐篷|物品,露营,睡,野外,三角|一种东西;去野外用;搭起来睡在里面
医生|职业,病,医院,白大褂,听诊器|一种职业;穿白大褂;生病了去找他
警察|职业,抓,坏人,制服,警车|一种职业;穿制服;抓坏人
厨师|职业,做饭,帽子,厨房,菜|一种职业;戴高高的白帽子;在厨房里做菜
老师|职业,学校,上课,黑板,学生|一种职业;在学校里;站在讲台上讲课
宇航员|职业,太空,头盔,火箭,月球|一种职业;穿着厚厚的衣服戴头盔;去太空
小丑|职业,马戏,红鼻子,笑,化妆|一种人;在马戏团;红鼻子，逗人笑
机器人|物品,机器,铁,电,人|像人又不是人;铁做的;用电，会动会说话
外星人|幻想,太空,飞碟,绿,眼睛|不是地球上的;坐飞碟来的;常被画成大眼睛
天使|幻想,翅膀,光环,白,善良|不是人间的;背上有翅膀;头上有光环
美人鱼|幻想,海,尾巴,公主,鱼|童话里的;住在海里;上半身是人，下半身是鱼
鬼|幻想,吓,白,飘,夜|让人害怕;晚上出来;白白的，飘来飘去
爱心|形状,心,爱,喜欢,红|一个形状;代表喜欢;常是红色的
皇冠|物品,国王,头,金,戴|戴在头上的;金灿灿的;国王和公主戴
眼睛|身体,看,两个,眨|身体的一部分;有两个;用来看东西
手|身体,五指,拿,握|身体的一部分;有五根指头;用来拿东西
牙齿|身体,嘴,咬,白,刷|身体的一部分;在嘴里;白白的，要每天刷
`;
const WORDS = RAW.trim().split('\n').map(l => { const [w, k, c] = l.split('|'); return { w, k: k.split(','), c: c.split(';') }; });

const L = {
    drawStart: ['画吧，我看着呢。', '你画，我来猜！', '画得抽象一点我也能猜到。'],
    guessRight: ['猜对了！我们果然有默契。', '哈，我就知道！', '这都被我猜到了。'],
    guessLost: ['我认输……到底是什么呀？', '太难了，下次画清楚点嘛。', '完全没猜到，好吧。'],
    think: ['让我想想……', '嗯……'],
    clueStart: ['我想好了一个词，你猜猜？', '想好啦，听提示。', '这个词你肯定知道。'],
    wrong: ['不对哦。', '差一点？不对。', '再想想。', '不是这个。'],
    youWin: ['你怎么这么快就猜到了！', '对啦！', '答对了，厉害。'],
    youLose: ['哈哈，是「{w}」啦。', '没猜到吧，答案是「{w}」。'],
};

/* ---------- 本地「猜」：按提示词在词库里找最像的 ---------- */
function localGuess(hints, wrong, answer) {
    const pool = WORDS.filter(x => !wrong.includes(x.w));
    const score = x => hints.reduce((s, h) => s + (x.k.some(k => h.includes(k) || k.includes(h)) ? 2 : 0) + (x.c.some(c => c.includes(h)) ? 1 : 0), 0);
    const ranked = pool.map(x => ({ x, s: score(x) })).filter(o => o.s > 0).sort((a, b) => b.s - a.s);
    const ans = pool.find(x => x.w === answer);
    // 提示越多越可能猜中答案（答案在词库里时）
    if (ans) {
        const as = score(ans);
        const top = ranked[0] ? ranked[0].s : 0;
        const p = as <= 0 ? 0.08 * hints.length : as >= top ? 0.55 + 0.15 * hints.length : 0.25 + 0.1 * hints.length;
        if (Math.random() < p) return ans.w;
    }
    const cand = ranked.filter(o => o.x.w !== answer).slice(0, 4);
    if (cand.length) return cand[Math.floor(Math.random() * cand.length)].x.w;
    const rest = pool.filter(x => x.w !== answer);
    return rest.length ? rest[Math.floor(Math.random() * rest.length)].w : '不知道';
}
const norm = s => String(s || '').replace(/[\s「」『』"'“”。，,.!！?？、]/g, '').toLowerCase();
const same = (g, w) => { g = norm(g); w = norm(w); return !!g && (g === w || (g.includes(w) && g.length - w.length <= 1)); };

const ICON = '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/><path d="M14.5 6.5l3 3"/>';
const IC = {
    pen: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/>',
    eraser: '<path d="M8.5 19.5h11"/><path d="M4.6 14.6l9-9a2 2 0 0 1 2.8 0l2 2a2 2 0 0 1 0 2.8l-8.3 8.3a2.6 2.6 0 0 1-1.8.8H7.6L4.6 17.4a2 2 0 0 1 0-2.8z"/><path d="M9 10.2l4.8 4.8"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    clear: '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    chat: '<path d="M4 5.5h16v10H10l-4.5 4v-4H4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>',
    shuffle: '<path d="M4 7h3.5c4 0 5 10 9 10H20M4 17h3.5c1.6 0 2.7-1.6 3.6-3.5M13 10.5C13.9 8.6 15 7 16.5 7H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
};
const COLORS = ['#111111', '#c0574a', '#4f7cac', '#5f9a6e', '#d2a54a']; // 画笔颜色（功能色，界面本身只用黑白灰）
/* 开始页舞台：一个画板、一支笔 */
const STAGE = `<svg viewBox="0 0 240 150" class="dw-art" aria-hidden="true">
  <rect x="50" y="14" width="140" height="118" rx="6" fill="#fff" stroke="#e0e0e0" stroke-width="1.5"/>
  <g class="dw-doodle" fill="none" stroke="#111" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4">
    <circle cx="160" cy="40" r="10"/>
    <path d="M74 112V78l26-22 26 22v34z"/><path d="M93 112V92h14v20"/>
    <path d="M136 112c0-14 8-22 8-34"/><circle cx="144" cy="70" r="8"/>
    <path d="M62 120h118" stroke="#bdbdbd"/>
  </g>
  <g transform="translate(200 64) rotate(35)"><rect x="-4" y="-30" width="8" height="42" rx="2" fill="#fff" stroke="#111" stroke-width="1.6"/><path d="M-4 12l4 9 4-9z" fill="#111"/></g>
</svg>`;

GA.reg({
    id: 'draw', name: '你画我猜', desc: '你画 TA 猜，或 TA 描述你猜', icon: ICON, order: 22,
    mount(el, api) {
        const { esc, svg } = api;
        const ch = api.char.name;
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { drawWin: 0, drawPlay: 0, guessWin: 0, guessPlay: 0, score: 0, seen: [] };
        if (!Array.isArray(st.seen)) st.seen = [];
        const saveSt = () => api.store.set('st', st);
        let quiet = false;
        let G = null;          // 当前一局
        let offs = [];         // 画板的事件解绑

        const unbind = () => { offs.forEach(f => f()); offs = []; };
        const pick = n => {
            let pool = WORDS.filter(x => !st.seen.includes(x.w));
            if (pool.length < n) { st.seen = []; pool = WORDS.slice(); }
            return api.shuffle(pool).slice(0, n);
        };
        const markSeen = w => { st.seen.push(w); if (st.seen.length > 90) st.seen = st.seen.slice(-90); saveSt(); };
        const fit = on => el.classList.toggle('dw-fit', on);
        const seatsIdle = () => { api.turn(null); api.sub('ta', ''); api.info('ta', ''); api.info('me', ''); api.sub('me', `总分 ${st.score}`); };

        /* ---------- 开始页 ---------- */
        function home() {
            unbind(); G = null; fit(true); seatsIdle();
            el.innerHTML = `<div class="dw-menu">
  <div class="dw-stage">${STAGE}</div>
  <div class="dw-mcs">
    <button type="button" class="dw-mc dark" data-dw="pickw"><i>${svg(IC.pen)}</i><b>你画 TA 猜</b><span>TA 猜中 ${st.drawWin} / ${st.drawPlay}</span></button>
    <button type="button" class="dw-mc" data-dw="gstart"><i>${svg(IC.chat)}</i><b>TA 出题你猜</b><span>总分 ${st.score}</span></button>
  </div>
  <div class="dw-rule"><span>画画不许写字，猜词越早分越高</span><button type="button" data-dw="rules">规则</button></div>
  <div class="dw-rules" data-rules hidden><p><b>你画 TA 猜</b>：挑一个词画出来，画好后给 ${esc(ch)} 最多 3 个提示词，TA 一次次猜，你说对不对。</p><p><b>TA 出题你猜</b>：${esc(ch)} 想一个词，一条条给描述，第 1 条就猜中得 5 分，每多一条少 1 分。</p></div>
</div>`;
            api.say(api.rnd(['画画还是猜词？', '今天谁画谁猜？', '我准备好了，来吧。']));
        }
        /* 选词 */
        function pickWord() {
            unbind(); G = null; fit(true); seatsIdle();
            const ws = pick(3);
            el.innerHTML = `<div class="dw-pick">
  <div class="dw-ph"><button type="button" class="dw-back" data-dw="home">${svg(IC.back)}<span>玩法</span></button><b>选一个词画给 ${esc(ch)}</b></div>
  <div class="dw-words">${ws.map((x, i) => `<button type="button" data-dw="word" data-w="${esc(x.w)}" style="--r:${(i - 1) * 3}deg"><small>${esc(x.k[0])}</small><b>${esc(x.w)}</b><em>${x.w.length} 字</em></button>`).join('')}</div>
  <button type="button" class="ga-btn ghost dw-shuf" data-dw="shuffle">${svg(IC.shuffle)}<span>换一批</span></button>
</div>`;
            api.say(api.rnd(['画什么好呢？挑一个吧。', '挑个难的也行，我能猜到。']));
        }

        /* ================= ① 你画 TA 猜 ================= */
        function drawStart(w) {
            const word = WORDS.find(x => x.w === w) || { w, k: [], c: [] };
            G = { m: 'draw', word, strokes: [], tool: 'pen', color: COLORS[0], hints: [], wrong: [], tries: 0, over: false, busy: false, png: '' };
            fit(true);
            el.innerHTML = `<div class="dw-play">
  <div class="dw-top"><span class="dw-secret">${svg(IC.eye)}你要画<b>${esc(word.w)}</b></span><span class="dw-gap"></span><span class="dw-tip" data-tip>不许写字哦</span></div>
  <div class="dw-board" data-board><canvas data-cv></canvas>
    <div class="dw-chips" data-chips></div>
    <div class="dw-tools" data-tools>
      <button type="button" class="dw-tb on" data-dw="tool" data-t="pen" aria-label="笔">${svg(IC.pen)}</button>
      <button type="button" class="dw-tb" data-dw="tool" data-t="eraser" aria-label="橡皮">${svg(IC.eraser)}</button>
      <span class="dw-sep"></span>
      ${COLORS.map((c, i) => `<button type="button" class="dw-col${i ? '' : ' on'}" data-dw="color" data-c="${c}" style="--c:${c}" aria-label="颜色"></button>`).join('')}
      <span class="dw-sep"></span>
      <button type="button" class="dw-tb" data-dw="undo" aria-label="撤销">${svg(IC.undo)}</button>
      <button type="button" class="dw-tb" data-dw="clear" aria-label="清空">${svg(IC.clear)}</button>
    </div>
    <div class="dw-guess" data-guess hidden></div>
  </div>
  <div class="dw-bar" data-bar><button type="button" class="ga-btn dw-done" data-dw="done">画好了，让 ${esc(ch)} 猜</button></div>
</div>`;
            api.turn('me'); api.sub('ta', '等你画完'); api.info('me', '画画中'); api.sub('me', '');
            api.say(api.rnd(L.drawStart));
            setupCanvas();
        }

        function setupCanvas() {
            const cv = el.querySelector('[data-cv]');
            const box = el.querySelector('[data-board]');
            const ctx = cv.getContext('2d');
            // 笔画坐标存在开局时的画板比例里（宽 = 1），改尺寸时整张等比缩放居中，不变形也不裁掉
            const size = () => {
                const r = box.getBoundingClientRect();
                const d = Math.min(2, window.devicePixelRatio || 1);
                const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
                if (!G.aspect) G.aspect = h / w;
                if (cv.width === Math.round(w * d) && cv.height === Math.round(h * d)) return;
                cv.width = Math.round(w * d); cv.height = Math.round(h * d);
                redraw();
            };
            const view = () => { const W = cv.width, H = cv.height, k = Math.min(W, H / (G.aspect || 1)); return { k, ox: (W - k) / 2, oy: (H - k * (G.aspect || 1)) / 2 }; };
            const lw = (s, k) => s.e ? 0.07 * k : Math.max(2.5, 0.011 * k);
            const stroke = (s, from) => {
                const { k, ox, oy } = view();
                ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.strokeStyle = s.e ? '#fff' : (s.c || '#1d1d1f');
                ctx.lineWidth = lw(s, k);
                ctx.beginPath();
                const P = s.p, i0 = Math.max(0, from || 0);
                ctx.moveTo(ox + P[i0][0] * k, oy + P[i0][1] * k);
                for (let i = i0 + 1; i < P.length; i++) ctx.lineTo(ox + P[i][0] * k, oy + P[i][1] * k);
                if (P.length - i0 === 1) ctx.lineTo(ox + P[i0][0] * k + 0.1, oy + P[i0][1] * k + 0.1);
                ctx.stroke();
            };
            const redraw = () => {
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
                for (const s of G.strokes) stroke(s, 0);
            };
            G.redraw = redraw;
            G.cv = cv;
            G.view = view;
            let cur = null;
            const pt = e => {
                const r = cv.getBoundingClientRect(), sc = cv.width / r.width, { k, ox, oy } = view();
                return [((e.clientX - r.left) * sc - ox) / k, ((e.clientY - r.top) * sc - oy) / k];
            };
            const down = e => {
                if (!G || G.m !== 'draw' || G.locked) return;
                e.preventDefault();
                try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
                cur = { e: G.tool === 'eraser', c: G.color, p: [pt(e)] };
                G.strokes.push(cur);
                stroke(cur, 0);
                el.querySelector('[data-tools]')?.classList.add('dim');
            };
            const move = e => {
                if (!cur) return;
                e.preventDefault();
                const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
                const list = evs.length ? evs : [e];
                const n0 = cur.p.length;
                for (const ev of list) cur.p.push(pt(ev));
                stroke(cur, n0 - 1);
            };
            const up = () => { cur = null; el.querySelector('[data-tools]')?.classList.remove('dim'); };
            cv.addEventListener('pointerdown', down);
            cv.addEventListener('pointermove', move);
            cv.addEventListener('pointerup', up);
            cv.addEventListener('pointercancel', up);
            const ro = new ResizeObserver(() => size());
            ro.observe(box);
            offs.push(() => ro.disconnect());
            size();
        }

        function toPNG() {
            // 裁出画了东西的那一块、缩成 200px 的正方形小图（dataURL），给结算卡用
            const src = G.cv, W = src.width, H = src.height, { k, ox, oy } = G.view();
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            for (const s of G.strokes) if (!s.e) for (const [x, y] of s.p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
            if (x1 < x0) { x0 = y0 = 0; x1 = y1 = 1; }
            const cx = ox + (x0 + x1) / 2 * k, cy = oy + (y0 + y1) / 2 * k;
            const sz = Math.min(W, H, Math.max((x1 - x0) * k, (y1 - y0) * k) * 1.2 + 0.08 * k);
            const sx = Math.max(0, Math.min(W - sz, cx - sz / 2)), sy = Math.max(0, Math.min(H - sz, cy - sz / 2));
            const s = document.createElement('canvas');
            s.width = s.height = 200;
            const c = s.getContext('2d');
            c.fillStyle = '#fff'; c.fillRect(0, 0, 200, 200);
            c.drawImage(src, sx, sy, sz, sz, 0, 0, 200, 200);
            try { return s.toDataURL('image/png'); } catch (e) { return ''; }
        }
        function chips() {
            const box = el.querySelector('[data-chips]'); if (!box || !G) return;
            box.innerHTML = G.hints.map(h => `<span class="dw-chip">${esc(h)}</span>`).join('') + G.wrong.map(w => `<span class="dw-chip x">${esc(w)}</span>`).join('');
        }
        function drawDone() {
            if (!G.strokes.some(s => !s.e && s.p.length)) { api.toast('先画点什么吧'); return; }
            G.locked = true;
            G.png = toPNG();
            el.querySelector('[data-tools]').hidden = true;
            el.querySelector('[data-board]').classList.add('locked');
            el.querySelector('[data-tip]').textContent = '画好了';
            showHintBar();
            api.say(api.rnd(['嗯……这画的是啥？给个提示嘛。', '让我仔细看看……给点提示？']));
        }
        const infoDraw = () => { api.info('me', `提示 ${G.hints.length}/3`); api.sub('ta', G.tries ? `猜了 ${G.tries} 次` : '在看你的画'); };
        function showHintBar() {
            const bar = el.querySelector('[data-bar]');
            api.turn('me'); infoDraw();
            el.querySelector('[data-guess]').hidden = true;
            bar.innerHTML = `<div class="dw-dots">${[0, 1, 2].map(i => `<i class="${i < G.hints.length ? 'used' : ''}"></i>`).join('')}<span>第 ${G.hints.length + 1} 个提示词，不能写答案</span><button type="button" class="dw-link" data-dw="giveup">${svg(IC.eye)}揭晓</button></div>
<div class="dw-in"><input type="text" maxlength="12" enterkeyhint="send" autocomplete="off" data-q placeholder="比如：${esc(G.word.k[1] || '颜色')}"><button type="button" class="ga-btn" data-dw="hint">提示</button></div>`;
            const inp = bar.querySelector('[data-q]');
            inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sendHint(); } });
        }
        function showJudge(g, say) {
            const gb = el.querySelector('[data-guess]');
            gb.hidden = false;
            gb.innerHTML = `<small>${esc(ch)} 猜</small><b>${esc(g)}</b>${say ? `<span>${esc(say)}</span>` : ''}`;
            gb.classList.remove('pop'); void gb.offsetWidth; gb.classList.add('pop');
            el.querySelector('[data-bar]').innerHTML = `<div class="dw-judge"><button type="button" class="ga-btn ghost" data-dw="no">不对</button><button type="button" class="ga-btn" data-dw="yes">猜对了！</button></div>`;
            api.turn('me');
        }
        async function sendHint() {
            if (G.busy || G.over) return;
            const inp = el.querySelector('[data-q]');
            const h = (inp.value || '').trim();
            if (!h) { inp.focus(); return; }
            if (norm(h).includes(norm(G.word.w)) || (G.word.w.length >= 2 && [...G.word.w].filter(c => h.includes(c)).length >= Math.min(2, G.word.w.length))) { api.toast('提示里不能有答案的字'); return; }
            inp.value = '';
            G.hints.push(h); chips(); infoDraw();
            G.busy = true;
            el.querySelector('[data-bar]').innerHTML = `<div class="dw-wait"><span class="ga-dots"><i></i><i></i><i></i></span>${esc(ch)} 在猜</div>`;
            const gb = el.querySelector('[data-guess]');
            gb.hidden = false; gb.innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>';
            api.think(); api.turn('ta');
            const o = await api.aiJSON(`你们在玩「你画我猜」。你看不清对方的画，只能根据对方陆续给的提示词猜一个常见的词（物品、动物、食物、自然、职业等）。\n对方给的提示词：${G.hints.map(x => '「' + x + '」').join('、')}。${G.wrong.length ? '你已经猜错过：' + G.wrong.join('、') + '，不要再猜这些。' : ''}\n猜一个词，再用你的口吻说一句（20字以内）。\n输出 JSON：{"guess":"词","say":"..."}`, null, { maxTokens: 140, quiet });
            if (!api.alive() || !G || G.m !== 'draw') return;
            G.busy = false;
            let g = o && typeof o.guess === 'string' ? o.guess.trim().replace(/[「」"]/g, '').slice(0, 10) : '';
            let say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 50) : '';
            if (!g || G.wrong.includes(g)) { if (o == null) quiet = true; g = localGuess(G.hints, G.wrong, G.word.w); say = ''; }
            if (!say) say = api.rnd([`是「${g}」吗？`, `我猜……「${g}」！`, `这个……「${g}」？`]);
            G.tries++; G.last = g; infoDraw();
            api.say(say);
            showJudge(g, '');
        }
        function judge(ok) {
            if (G.busy || G.over) return;
            if (ok) { endDraw(true); return; }
            G.wrong.push(G.last); chips();
            if (G.hints.length >= 3) { endDraw(false); return; }
            api.say(api.rnd(['啊？不是吗……再给个提示！', '可恶，再来。', '那你再提示一下嘛。']));
            showHintBar();
        }
        async function endDraw(win) {
            G.over = true;
            st.drawPlay++; if (win) st.drawWin++;
            markSeen(G.word.w); saveSt();
            api.turn(null); api.info('me', '');
            el.querySelector('[data-bar]').innerHTML = '';
            const word = G.word.w, hints = G.hints.length, png = G.png;
            api.result({
                win, title: win ? '被猜中啦！' : '没猜中',
                sub: win ? `${ch} 猜了 ${G.tries} 次 · 用了 ${hints} 个提示` : `${ch} 猜了 ${G.tries} 次都没猜到`,
                html: `<div class="ga-g-draw dw-rs">${png ? `<img src="${png}" alt="">` : ''}<div><small>答案</small><b>${esc(word)}</b></div></div>`,
                again: pickWord, againText: '再画一题',
            });
            api.think();
            const t = await api.ai(win ? `你们在玩你画我猜，对方画了「${word}」，你猜中了。开心地说一句，20字以内。` : `你们在玩你画我猜，对方画的是「${word}」，你没猜中。用你的口吻说一句（可以撒娇或吐槽画得太抽象），20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(win ? L.guessRight : L.guessLost));
        }

        /* ================= ② TA 出题你猜 ================= */
        const pts = () => Math.max(1, 6 - G.shown);
        async function guessStart() {
            unbind(); fit(true);
            const word = pick(1)[0];
            G = { m: 'guess', word, clues: [], shown: 0, tries: 0, wrong: [], over: false, busy: true };
            el.innerHTML = `<div class="dw-play dw-gplay">
  <div class="dw-wordcard"><div class="dw-blank">${[...word.w].map(() => '<i></i>').join('')}</div><span>${esc(ch)} 想了一个 ${word.w.length} 字的词</span><em data-pts></em></div>
  <div class="dw-clues" data-clues><div class="dw-loading"><span class="ga-dots"><i></i><i></i><i></i></span>${esc(ch)} 在想题</div></div>
  <div class="dw-chips static" data-wrong></div>
  <div class="dw-bar" data-bar></div>
</div>`;
            api.think(); api.turn('ta'); api.sub('ta', '出题人'); api.info('me', '');
            const o = await api.aiJSON(`你们在玩「你画我猜」的猜词环节。你心里想的词是「${word.w}」（对方不知道）。请给出 4 条描述提示，从很模糊到比较明显，每条 20 字以内，用你的口吻，绝对不能出现「${word.w}」这个词或其中的字。\n输出 JSON：{"clues":["...","...","...","..."]}`, null, { maxTokens: 300, quiet });
            if (!api.alive() || !G || G.m !== 'guess') return;
            let clues = o && Array.isArray(o.clues) ? o.clues.map(x => String(x || '').trim().slice(0, 40)).filter(x => x && ![...word.w].some(c => x.includes(c))) : [];
            if (clues.length < 3) { if (o == null) quiet = true; clues = word.c.slice(); }
            G.clues = clues.slice(0, 4);
            if (G.clues.length < 4) G.clues.push(`最后一条：第一个字是「${word.w[0]}」`);
            G.busy = false;
            api.say(api.rnd(L.clueStart));
            el.querySelector('[data-clues]').innerHTML = G.clues.map((c, i) => `<div class="dw-clue back" data-i="${i}"><span>${i + 1}</span><p></p></div>`).join('');
            nextClue();
            const bar = el.querySelector('[data-bar]');
            bar.innerHTML = `<div class="dw-in"><input type="text" maxlength="12" enterkeyhint="send" autocomplete="off" data-q placeholder="你猜是……"><button type="button" class="ga-btn" data-dw="gsend">猜</button></div>
<div class="dw-acts"><button type="button" class="dw-act" data-dw="more">${svg(IC.plus)}再给条提示</button><button type="button" class="dw-act ghost" data-dw="gquit">${svg(IC.flag)}不猜了</button></div>`;
            bar.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sendGuess(); } });
            api.turn('me');
            updLeft();
        }
        function updLeft() {
            const p = el.querySelector('[data-pts]'); if (p) p.textContent = G.over ? '' : `猜中 +${pts()}`;
            api.info('me', G.over ? '' : `可得 ${pts()} 分`);
            api.sub('ta', `提示 ${G.shown}/${G.clues.length}`);
            const m = el.querySelector('[data-dw=more]'); if (m) m.disabled = G.shown >= G.clues.length;
        }
        function nextClue() {
            if (G.shown >= G.clues.length) return false;
            const i = G.shown++;
            const c = el.querySelector(`.dw-clue[data-i="${i}"]`);
            if (c) { c.classList.remove('back'); c.classList.add('flip'); c.querySelector('p').textContent = G.clues[i]; }
            el.querySelectorAll('.dw-clue').forEach(x => x.classList.toggle('cur', x === c));
            const box = el.querySelector('[data-clues]');
            if (c && box) requestAnimationFrame(() => { box.scrollTop = Math.max(0, c.offsetTop + c.offsetHeight - box.clientHeight + 4); });
            updLeft();
            return true;
        }
        function sendGuess() {
            if (!G || G.over || G.busy) return;
            const inp = el.querySelector('[data-q]');
            const g = inp.value.trim();
            if (!g) { inp.focus(); return; }
            inp.value = '';
            G.tries++;
            if (same(g, G.word.w)) { endGuess(true); return; }
            G.wrong.push(g);
            el.querySelector('[data-wrong]').innerHTML = G.wrong.map(w => `<span class="dw-chip x">${esc(w)}</span>`).join('');
            if (G.shown >= G.clues.length) { endGuess(false); return; }
            api.say(api.rnd(L.wrong));
            nextClue();
            inp.focus();
        }
        async function endGuess(win) {
            G.over = true;
            const p = win ? pts() : 0;
            st.guessPlay++; if (win) { st.guessWin++; st.score += p; }
            markSeen(G.word.w); saveSt();
            api.turn(null); updLeft(); api.sub('me', `总分 ${st.score}`);
            el.querySelectorAll('.dw-blank i').forEach((x, i) => { x.textContent = G.word.w[i]; x.classList.add('on'); });
            el.querySelector('[data-bar]').innerHTML = '';
            const word = G.word.w, shown = G.shown;
            api.result({
                win, title: win ? `猜中了 +${p}` : '没猜中',
                sub: win ? `看了 ${shown} 条提示 · 总分 ${st.score}` : `总分 ${st.score}`,
                html: `<div class="ga-g-draw dw-rs"><div class="dw-rs-w">${[...word].map(c => `<i>${esc(c)}</i>`).join('')}</div></div>`,
                again: guessStart, againText: '再来一题',
            });
            api.think();
            const t = await api.ai(win ? `你们在玩猜词，你想的词是「${word}」，对方看了 ${shown} 条提示就猜中了。用你的口吻夸一句或假装不服气，20字以内。` : `你们在玩猜词，你想的词是「${word}」，对方没猜中。用你的口吻公布答案并说一句，20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(win ? L.youWin : L.youLose).replace('{w}', word));
        }

        /* ---------- 事件 ---------- */
        const onClick = e => {
            const b = e.target.closest('[data-dw]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.dw;
            if (a === 'pickw' || a === 'shuffle') pickWord();
            else if (a === 'rules') { const r = el.querySelector('[data-rules]'); r.hidden = !r.hidden; b.classList.toggle('on', !r.hidden); }
            else if (a === 'word') drawStart(b.dataset.w);
            else if (a === 'gstart') guessStart();
            else if (a === 'home') home();
            else if (!G) return;
            else if (a === 'tool') { G.tool = b.dataset.t; el.querySelectorAll('[data-dw=tool]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (a === 'color') { G.color = b.dataset.c; G.tool = 'pen'; el.querySelectorAll('[data-dw=color]').forEach(x => x.classList.toggle('on', x === b)); el.querySelectorAll('[data-dw=tool]').forEach(x => x.classList.toggle('on', x.dataset.t === 'pen')); }
            else if (a === 'undo') { G.strokes.pop(); G.redraw(); }
            else if (a === 'clear') { G.strokes = []; G.redraw(); }
            else if (a === 'done') drawDone();
            else if (a === 'hint') sendHint();
            else if (a === 'yes') judge(true);
            else if (a === 'no') judge(false);
            else if (a === 'giveup') { if (!G.busy && !G.over) endDraw(false); }
            else if (a === 'gsend') sendGuess();
            else if (a === 'more') { if (!G.over && !G.busy && nextClue()) api.say(api.rnd(['好吧，再给你一条。', '这都猜不到？'])); }
            else if (a === 'gquit') { if (!G.over && !G.busy) endGuess(false); }
        };
        el.addEventListener('click', onClick);
        home();
        return () => { unbind(); el.removeEventListener('click', onClick); G = null; };
    },
});
})();

/* ===== 23a_idiom_data.js ===== */
/* 成语接龙词库：常用 11000 条（按常用度排序，前 7208 条来自 THUOCL 成语词表 MIT），首尾字拼音。由 ref/xiaoshouji2.html 的 __v139gCY 精简而来。
   w=成语连写(每条4字) t=字+默认读音(2位62进制) x=例外(3位序号+位置0首1尾+读音) */
window.__GA_IDIOM={"sy":"a ai aing an ang ao ba bai ban bang bao bei ben beng bi bia bian biao bie bin bing bo boo bu ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou chu chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo da dai dan dang dao de deng di dian diao die ding diu dong dou du duan dui dun duo duu e eer en er fa fan fang fe fei fen feng fo fou fu ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang guen gui gun guo ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo i j ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun kai kan kang kao ke ken keng kong kou ku kua kuai kuan kuang kui kun kuo la lai lan lang lao laun le lei leng li lian liang liao lie lin ling liu long lou lu luan lue lun luo ma mai man mang mao mei men meng mi mian miao mie min ming miu mo mou mu na nai nan nang nao ne nei neng ni nian niang niao nie ning niu nong nou nu nuan nue nuo ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ran rang rao re ren reng ri rong roo rou ru ruan rui run ruo sa sai san sang sao se sen seng sh sha shai shan shang shao she shen sheng shi shou shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ta tai tan tang tao te teng ti tian tiao tie ting tong tou tu tuan tui tun tuo wa wai wan wang wei wen weng wo wu xhi xi xia xian xiang xiao xie xin xing xiong xiu xu xua xuan xue xun ya yan yang yao ye yen yi yie yin ying yong you yu yuan yue yun za zai zan zang zao ze zei zen zeng zh zha zhai zhan zhang zhao zhe zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo","w":"坚定不移随时随地全力以赴丰富多彩余波未平脱颖而出实事求是一如既往众所周知一年一度因地制宜千方百计息息相关层出不穷引人注目当务之急滥用职权深入人心见义勇为敲诈勒索名不虚传来之不易名副其实下落不明坚持不懈源源不断络绎不绝弄虚作假不可思议不正之风小心翼翼长治久安如火如荼不折不扣后顾之忧纸醉金迷力所能及供不应求一目了然显而易见持之以恒成千上万大街小巷可想而知安居乐业齐心协力得天独厚一见钟情艰苦奋斗全心全意独一无二不约而同紧锣密鼓五花八门一应俱全应运而生与众不同触目惊心屡见不鲜无独有偶行之有效不知不觉大势所趋千家万户心有余悸不得而知前所未有迫不及待雪上加霜迫在眉睫此起彼伏脚踏实地意想不到错综复杂无可厚非源远流长举一反三循序渐进不遗余力不言而喻讨价还价深恶痛绝三位一体截然不同记忆犹新喜闻乐见家喻户晓日新月异取而代之莫名其妙名列前茅排忧解难各式各样玩忽职守任重道远奋发有为举足轻重比比皆是卓有成效落地生根势在必行史无前例理所当然耳熟能详由来已久一模一样厉行节约恶性循环铤而走险举世瞩目再接再厉足不出户翻天覆地非同寻常挨家挨户不翼而飞参差不齐水涨船高沸沸扬扬先发制人轩然大波土生土长出人意料统筹兼顾明察暗访刻不容缓融为一体焕然一新以身作则潜移默化风口浪尖有条不紊归根结底发扬光大旗帜鲜明万无一失可见一斑一视同仁相辅相成淋漓尽致耳目一新不了了之热火朝天有目共睹久而久之视而不见自强不息以权谋私继往开来赞不绝口义不容辞未雨绸缪一举一动绳之以法尽如人意有所作为对症下药出谋划策四面八方首当其冲马不停蹄不以为然必由之路所作所为一蹴而就人满为患身体力行精益求精大吃一惊竭尽全力拭目以待无家可归哭笑不得铺张浪费不知所措座无虚席可乘之机琳琅满目卷土重来铺天盖地理直气壮面目全非忧心忡忡在所难免燃眉之急不绝于耳津津乐道立竿见影议论纷纷与日俱增衣食住行急功近利根深蒂固博大精深大有可为轰轰烈烈惊心动魄不亦乐乎何去何从独立自主相得益彰取信于民耐人寻味别开生面水泄不通接二连三无能为力难以为继陷入僵局感同身受不知去向匪夷所思背道而驰难以置信拳打脚踢一帆风顺掉以轻心畅所欲言习以为常漏洞百出出乎意料一脉相承当之无愧肆无忌惮寥寥无几顺藤摸瓜助人为乐欢聚一堂泪流满面接踵而至直言不讳义无反顾力不从心遍地开花慕名而来纷至沓来兴致勃勃家常便饭措手不及心急如焚一席之地栩栩如生眼花缭乱雪中送炭得不偿失安然无恙深入浅出自始至终捉襟见肘拒之门外望而却步默默无闻顺理成章难能可贵来龙去脉不谋而合如出一辙提心吊胆徇私舞弊一无所知锲而不舍别有用心大打出手同舟共济雨后春笋兢兢业业泣不成声无人问津应有尽有引以为戒异军突起波澜壮阔无可奈何归根到底品学兼优司空见惯推波助澜微乎其微相提并论束手无策信以为真死灰复燃苦不堪言争分夺秒集思广益蛮不讲理自力更生有的放矢严阵以待建功立业人山人海溃不成军国计民生年事已高绿水青山半壁江山求同存异蛛丝马迹鱼龙混杂扑朔迷离熙熙攘攘一技之长大江南北屈指可数交相辉映公之于众一拍即合絮絮叨叨一丝不苟相依为命微不足道大有作为良莠不齐令人瞩目迎刃而解从天而降不合时宜现身说法新陈代谢声势浩大高高在上合情合理量力而行不切实际针锋相对责无旁贷高瞻远瞩千千万万明目张胆连锁反应适得其反摇身一变跃跃欲试聚精会神承前启后杯水车薪一网打尽开花结果慷慨解囊素不相识长此以往无可争辩格格不入蔚然成风生机勃勃吃苦耐劳昏迷不醒金字招牌大相径庭堂而皇之如数家珍争先恐后浓墨重彩大刀阔斧惊慌失措所剩无几高官厚禄一心一意井然有序一波三折形迹可疑炙手可热身临其境二话不说流连忘返热泪盈眶销声匿迹打击报复尽心尽力一以贯之恍然大悟置之不理轻而易举人来人往青山绿水齐头并进一筹莫展百花齐放各执一词志同道合绞尽脑汁首屈一指水到渠成物美价廉众说纷纭各自为政语重心长德才兼备乐此不疲方兴未艾五颜六色无动于衷锦上添花荒淫无度推陈出新畅通无阻独树一帜省吃俭用无济于事情不自禁不足为奇忍无可忍埋头苦干郁郁葱葱事半功倍不省人事分门别类别出心裁明明白白热情洋溢大张旗鼓防不胜防惊魂未定蒙混过关错落有致一点一滴入不敷出我行我素深思熟虑趋之若鹜无微不至溢于言表车水马龙同心同德无所适从变本加厉壮士断腕雄心勃勃崭露头角以点带面学以致用心中有数五湖四海审时度势不择手段大起大落不厌其烦一针见血四通八达不可开交春暖花开天经地义悬而未决一言不发蜂拥而至扬长而去水落石出大开眼界载歌载舞子虚乌有了如指掌历历在目徇私枉法风云变幻公正廉洁茁壮成长千丝万缕奋不顾身轻描淡写不解之缘有意无意顾名思义有声有色流离失所诸如此类一清二楚众志成城救死扶伤梦寐以求逍遥法外按捺不住信誓旦旦不计其数缺一不可脱胎换骨真心实意对簿公堂不辱使命狂风暴雨日复一日白发苍苍山清水秀随心所欲浩浩荡荡不堪设想叹为观止不由自主天下第一如愿以偿取长补短所见所闻近在咫尺一言一行惨不忍睹一无所获既得利益呼之欲出一厢情愿黄金时代无与伦比无中生有轰动一时街头巷尾掷地有声戛然而止念念不忘偷工减料津津有味改头换面据为己有大同小异刮目相看令人发指目瞪口呆三三两两雷厉风行风雨无阻江郎才尽美轮美奂货真价实三令五申和睦相处感慨万千拾金不昧因人而异一纸空文双管齐下脱口而出曾几何时逃之夭夭心甘情愿一朝一夕倾家荡产有利可图证据确凿万众一心古色古香刻骨铭心东窗事发开门见山蒸蒸日上艰苦卓绝承上启下振奋人心风起云涌乱七八糟浑身解数一意孤行大有人在年复一年水土不服绝无仅有奄奄一息生生不息从头到尾迫不得已公平合理独善其身恰到好处一触即发说三道四不胜枚举各抒己见意味深长聪明才智生死存亡蠢蠢欲动摇摇欲坠世外桃源滔滔不绝欣欣向荣添砖加瓦相差无几来势汹汹有朝一日疑难杂症指日可待每况愈下精打细算真知灼见遥遥无期代代相传勇往直前好景不长另辟蹊径朝气蓬勃见怪不怪一劳永逸目不暇接热气腾腾脍炙人口无所事事甚嚣尘上时不我待打成一片一成不变怀恨在心总而言之支支吾吾艰苦创业不务正业身无分文别具一格治病救人岌岌可危丰功伟绩他山之石避重就轻按部就班急转直下一举两得兴高采烈同心协力侃侃而谈恼羞成怒天壤之别咄咄逼人千篇一律寸步难行嘘寒问暖不失时机直截了当白手起家人去楼空置若罔闻瞠目结舌长途跋涉有说有笑严于律己群策群力前车之鉴一拥而上违法乱纪大政方针痛定思痛始终如一数不胜数啼笑皆非不闻不问不相上下自给自足有生之年打草惊蛇守望相助鼓舞人心三五成群铿锵有力接踵而来赏心悦目夜以继日起早贪黑爱不释手手足无措一分为二不可多得喜出望外口口相传只争朝夕气喘吁吁猝不及防不甘示弱亡羊补牢意气风发摩拳擦掌喜怒哀乐千差万别酸甜苦辣惟妙惟肖自相矛盾中流砥柱真相大白早出晚归繁荣昌盛异口同声喜气洋洋大是大非自食其力言传身教浴血奋战大惊小怪转危为安见缝插针平易近人古今中外怨声载道人声鼎沸千里迢迢融会贯通整装待发得心应手守土有责破口大骂不可磨灭永无止境犹豫不决火眼金睛袖手旁观苦口婆心游刃有余始终不渝发家致富耿耿于怀油然而生害群之马权宜之计背井离乡支离破碎皆大欢喜大名鼎鼎合二为一风吹草动依依不舍秋高气爽挺身而出掩人耳目姗姗来迟实至名归事与愿违翩翩起舞名目繁多凤毛麟角忍气吞声耳濡目染天伦之乐一气呵成千载难逢满目疮痍堆积如山一无所有追根溯源精神抖擞人心惶惶朝夕相处当仁不让不依不饶设身处地名胜古迹焦头烂额无缘无故日积月累旷日持久不胫而走忍俊不禁成群结队接连不断无稽之谈债台高筑因材施教居安思危手忙脚乱轻重缓急应接不暇矢志不渝触手可及发人深省破门而入异曲同工自言自语左邻右舍乐在其中以身试法养家糊口众矢之的心平气和若隐若现繁荣富强哗众取宠纵横交错空穴来风叫苦不迭因势利导德高望重舆论哗然有恃无恐人命关天气势磅礴昙花一现息事宁人日日夜夜荡然无存欢欣鼓舞惊天动地艰难险阻险象环生数一数二切身体会以假乱真风风雨雨天寒地冻负债累累任劳任怨走投无路令行禁止重蹈覆辙无时无刻成家立业炎黄子孙剑拔弩张将心比心大手大脚一览无余为所欲为名正言顺纸上谈兵川流不息夜深人静美不胜收善始善终枝繁叶茂意料之外斩钉截铁风云人物大有裨益防微杜渐无影无踪举手之劳中西合璧走马上任拍手称快小心谨慎海纳百川来历不明汗流浃背七嘴八舌本末倒置不顾一切混淆视听热血沸腾左右为难风平浪静如履薄冰先天不足招摇撞骗解疑释惑不速之客心服口服东拼西凑一落千丈原原本本火上浇油就事论事没完没了劳民伤财危言耸听天马行空煞费苦心自欺欺人讳莫如深断章取义五彩缤纷进退两难改过自新一口咬定急于求成严惩不贷疲惫不堪百折不挠一家老小大显身手头破血流浑水摸鱼不容置疑孜孜不倦长久之计闻名遐迩千辛万苦指手画脚赫赫有名灭顶之灾如影随形风调雨顺无所作为茶余饭后痛哭流涕高屋建瓴走马观花步调一致蒙在鼓里屡教不改歪风邪气失之交臂漫天要价平心而论不在话下担惊受怕约定俗成廉洁奉公果不其然晴天霹雳正本清源不负众望瞬息万变不可逾越靠天吃饭语焉不详悲痛欲绝前赴后继翻山越岭临危受命忐忑不安不拘一格有机可乘漫山遍野赞叹不已而立之年不假思索不屈不挠潸然泪下礼尚往来条条框框灵机一动引人入胜若无其事熟视无睹骇人听闻趋利避害供过于求交口称赞精力充沛冠冕堂皇分道扬镳荷枪实弹老生常谈彻头彻尾活灵活现安身立命风雨同舟游手好闲心灰意冷耸人听闻网开一面精兵强将电闪雷鸣星罗棋布谈何容易三缄其口众目睽睽混为一谈不能自拔多才多艺不欢而散井井有条鳞次栉比自以为是腾空而起不动声色稳扎稳打似曾相识空空如也危在旦夕开诚布公可歌可泣口诛笔伐釜底抽薪口口声声举世闻名光明正大一门心思不一而足文山会海德艺双馨顾全大局能上能下胆战心惊坚韧不拔起死回生全神贯注死里逃生一马当先平安无事厚积薄发无理取闹当机立断八方支援深情厚谊名存实亡如释重负雷打不动一望无际与世隔绝门可罗雀大摇大摆将信将疑勤勤恳恳心旷神怡柴米油盐心照不宣半途而废半信半疑无计可施轻装上阵一塌糊涂震撼人心后来居上并驾齐驱不时之需自告奋勇东山再起锒铛入狱轻车简从通力合作石沉大海隐姓埋名愤愤不平一鼓作气心安理得千头万绪冰天雪地后起之秀谨言慎行时过境迁必争之地唯利是图居高临下事无巨细无孔不入势不可挡烟消云散席地而坐豁然开朗义愤填膺不进则退身先士卒一概而论敷衍了事高枕无忧巧立名目万不得已震耳欲聋今非昔比拉帮结派无忧无虑手舞足蹈千呼万唤各取所需遥遥领先杳无音信相濡以沫先入为主横七竖八痛心疾首千军万马可有可无化整为零阳奉阴违沉默寡言你追我赶顺手牵羊渐入佳境听之任之束手就擒心无旁骛以防万一振聋发聩杳无音讯情有可原尽力而为投机取巧小题大做约法三章不屑一顾自圆其说人尽其才迎来送往财大气粗从容应对随波逐流望子成龙鸡毛蒜皮肃然起敬公平交易束之高阁因噎废食另起炉灶打破常规饮食起居青黄不接面面俱到天涯海角语无伦次箭在弦上朗朗上口舍近求远置身事外鞠躬尽瘁活蹦乱跳不寒而栗明辨是非言简意赅鸟语花香避而不谈头头是道安营扎寨风尘仆仆前无古人无可非议无所不能筋疲力尽一来二去张灯结彩一哄而上不由分说难以预料酣畅淋漓南辕北辙自由自在风风火火冒名顶替保家卫国年富力强不义之财事出有因见死不救模棱两可中饱私囊三天两头一贫如洗没日没夜见贤思齐戒备森严千奇百怪麻痹大意满载而归至高无上一草一木扬长避短同甘共苦铜墙铁壁孜孜以求抱头痛哭移风易俗独具匠心追悔莫及久负盛名冷嘲热讽泛滥成灾横冲直撞沾沾自喜有血有肉争奇斗艳精神恍惚盘根错节大兴土木老泪纵横雄心壮志瞒天过海丧心病狂目不转睛相安无事和而不同乐善好施快马加鞭人心向背无关紧要入土为安峰回路转闻所未闻手无寸铁据理力争不虚此行漏网之鱼乘风破浪出类拔萃有求必应挖空心思暴露无遗价廉物美千疮百孔矢口否认嗤之以鼻春意盎然原封不动无可比拟三番五次登高望远板上钉钉杞人忧天心满意足无所不在举手投足动荡不安东张西望三足鼎立物归原主不远万里空中楼阁家长里短通宵达旦一掷千金言之凿凿挥汗如雨天衣无缝如鱼得水僧多粥少互相推诿本来面目来者不拒欣喜若狂呕心沥血精耕细作汗马功劳稍纵即逝远见卓识千钧一发不攻自破奋发图强运筹帷幄同归于尽声情并茂喜笑颜开就地取材谈笑风生一本正经按兵不动真刀真枪春风化雨天罗地网摩肩接踵飞来横祸胸有成竹花样翻新依山傍水虎视眈眈万事大吉萎靡不振独占鳌头古往今来舍己救人欲罢不能敲锣打鼓穷凶极恶化险为夷休戚与共相映成趣按图索骥不偏不倚穿针引线闭门造车迎头赶上入乡随俗不堪一击有识之士出尔反尔如痴如醉天翻地覆毁于一旦只言片语仁人志士不期而遇疲于奔命放眼世界妙趣横生气势汹汹大海捞针似是而非差强人意含辛茹苦风华正茂贪赃枉法招兵买马披荆斩棘风雨飘摇殚精竭虑尽善尽美跃然纸上豪言壮语以偏概全前功尽弃重操旧业诗情画意各自为战鬼鬼祟祟扪心自问用心良苦恰如其分经久不息千姿百态步履蹒跚休养生息风靡一时不明不白重男轻女唇枪舌剑家破人亡东倒西歪行色匆匆十全十美包罗万象不劳而获百感交集互通有无国泰民安西装革履百年不遇扶危济困和衷共济纹丝不动人才辈出艰难困苦步履维艰付之一炬众望所归一干二净一走了之红白喜事同仇敌忾粗制滥造崇山峻岭回味无穷不近人情生死未卜敬而远之不紧不慢励精图治知法犯法颠倒黑白门庭若市两败俱伤开阔眼界劳逸结合心血来潮洁身自好盛况空前动之以情十有八九偷梁换柱传为佳话灰头土脸信手拈来偃旗息鼓大获全胜患难与共守株待兔全军覆没忙忙碌碌浮想联翩慷慨激昂安家落户真情实感形影不离湖光山色问心无愧长年累月乍暖还寒多管闲事后继有人踌躇满志背水一战天南海北花花绿绿一语道破拨乱反正苦心经营雾里看花科班出身振振有词声泪俱下看家本领不辞而别敷衍塞责一蹶不振放任自流只字不提趁热打铁东躲西藏痛不欲生风和日丽万里长城周而复始一往无前乘胜追击煞有介事温文尔雅夺眶而出内忧外患一锤定音操之过急心潮澎湃翻来覆去斤斤计较吉祥如意积劳成疾甜言蜜语漠不关心大声疾呼杂乱无章临危不惧奋起直追顶天立地一鸣惊人一盘散沙道听途说不管不顾言行一致两全其美以讹传讹是非曲直如意算盘兴风作浪一生一世风吹日晒一尘不染胆大妄为百家争鸣功亏一篑前因后果不置可否富丽堂皇专心致志轻举妄动一丝一毫顾此失彼于事无补粉墨登场千变万化重见天日无法无天大错特错颗粒无收不以为意坐立不安花言巧语心惊胆战势均力敌气急败坏留有余地标新立异步步为营积重难返喃喃自语表面文章一字一句游山玩水自暴自弃有心无力不得人心囤积居奇一知半解绚丽多彩明知故犯花团锦簇情真意切灵丹妙药毛骨悚然名不副实浑然一体左顾右盼欢天喜地像模像样海阔天空受制于人扼腕叹息独当一面心惊肉跳危机四伏如法炮制彬彬有礼异想天开源头活水不远千里固步自封为人师表弥留之际如日中天物尽其用一语中的大快人心屡试不爽面红耳赤迥然不同难言之隐泾渭分明大浪淘沙三六九等华而不实扣人心弦大失所望破烂不堪不可告人驾轻就熟心领神会你死我活一衣带水恋恋不舍遍体鳞伤忽冷忽热神采奕奕翻箱倒柜干净利落独断专行处心积虑切中要害朴实无华和蔼可亲地广人稀后悔莫及乘虚而入四分五裂英姿飒爽望尘莫及阴差阳错谦虚谨慎出其不意虎头蛇尾蜻蜓点水抽丝剥茧分崩离析千山万水并行不悖奔走相告有问必答铁证如山量体裁衣狂轰滥炸完璧归赵无可奉告不可动摇软硬兼施疏而不漏闷闷不乐急中生智监守自盗心心相印人杰地灵身不由己不堪回首生老病死捷报频传粗心大意开宗明义瓢泼大雨感人肺腑任人唯亲惴惴不安沁人心脾言外之意昏昏欲睡无精打采不出所料行云流水一穷二白无所畏惧出人头地无所顾忌切肤之痛赤子之心大功告成拍案叫绝扬眉吐气举国上下得过且过趁火打劫乌烟瘴气见仁见智寸步不离风光旖旎有口皆碑各得其所不痛不痒济济一堂返璞归真不慌不忙利欲熏心才华横溢既成事实为国捐躯平起平坐称心如意各有千秋叱咤风云不知所终胡说八道一反常态雁过拔毛毅然决然打抱不平颐养天年怦然心动呼风唤雨绘声绘色适可而止漫不经心艰苦朴素隐隐约约金碧辉煌先睹为快功成名就言谈举止闻风而动掩耳盗铃家徒四壁枪林弹雨如虎添翼价值连城见势不妙以儆效尤不伦不类身败名裂波光粼粼旁若无人轻车熟路节衣缩食默不作声肝胆相照尽心竭力兼容并蓄无懈可击行家里手延年益寿夸大其词伤筋动骨跋山涉水前仆后继攻城略地负隅顽抗捕风捉影越俎代庖文人墨客好吃懒做祸不单行莫衷一是无拘无束牢不可破指名道姓坚如磐石艰难曲折人云亦云悬崖勒马雨过天晴一举成名变幻莫测与人为善激浊扬清灯火辉煌光天化日人心所向七零八落沧海桑田令人作呕风雨交加心力衰竭回心转意望而生畏一无是处养儿防老出言不逊光明磊落惨绝人寰化为乌有万家灯火煽风点火力挽狂澜荡气回肠赤身裸体诚心诚意矫枉过正大气磅礴名噪一时苍白无力相亲相爱神清气爽妙语连珠慌慌张张姹紫嫣红吞吞吐吐见多识广如临大敌有备无患百废待兴大雨倾盆独辟蹊径胡言乱语催人泪下积少成多心力交瘁一己之私初出茅庐大大咧咧浑然天成真心诚意南来北往多如牛毛心急火燎颠沛流离逆水行舟慌不择路发号施令投其所好故伎重演照本宣科移花接木人人自危共商国是单枪匹马在天之灵声嘶力竭多此一举鱼目混珠老实巴交舟车劳顿稀奇古怪不堪入目愁眉不展百年大计细枝末节一窍不通落荒而逃和盘托出美中不足不甘寂寞狭路相逢饮水思源绰绰有余战火纷飞名利双收思前想后大庭广众精疲力竭人人皆知幸灾乐祸两袖清风答非所问简明扼要一事无成相形见绌惊涛骇浪麻木不仁觥筹交错舍生忘死寿终正寝拔苗助长除恶务尽风驰电掣妄自菲薄毫不讳言自生自灭有板有眼议论风生孤立无援沆瀣一气喋喋不休念念有词弄巧成拙人财两空亭台楼阁亲密无间终身大事坚不可摧天花乱坠风吹雨打异乎寻常千言万语亦步亦趋惩前毖后扶老携幼攻守同盟白雪皑皑充耳不闻青梅竹马安于现状一针一线大好河山人才济济咎由自取高人一等藏污纳垢上行下效口干舌燥灯红酒绿能说会道所向披靡招架不住自觉自愿嗷嗷待哺砸锅卖铁厚德载物闪烁其词神通广大风餐露宿大风大浪细水长流喜上眉梢了然于胸判若两人关门大吉火冒三丈胡作非为街谈巷议年逾古稀筚路蓝缕自作主张过街老鼠天南地北坑蒙拐骗高不可攀酒足饭饱啧啧称赞怒不可遏头晕目眩夕阳西下残缺不全引经据典花花公子饮鸩止渴滥竽充数有名无实五谷丰登若有所思号啕大哭坐而论道真才实学无足轻重雅俗共赏拥政爱民泪如雨下怒气冲冲独到之处下不为例任人唯贤左右逢源如获至宝论资排辈无伤大雅泥沙俱下感天动地欲言又止事不关己精美绝伦衣衫褴褛一扫而空排山倒海九牛一毛灰飞烟灭一团和气推心置腹鬼斧神工永垂不朽无穷无尽墨守成规惊弓之鸟波涛汹涌孤注一掷血流如注毛遂自荐大动干戈水乳交融繁花似锦人浮于事开天辟地柳暗花明饥肠辘辘手下留情谨小慎微过犹不及大肆宣传蝇头小利口耳相传众口难调晕头转向走南闯北不可理喻殊途同归窃窃私语其貌不扬求贤若渴蜂拥而上摇旗呐喊各有所长人情世故半身不遂秘而不宣借题发挥朝令夕改改弦更张怨天尤人循规蹈矩家家户户当头一棒哄堂大笑传宗接代完美无缺金榜题名黯然失色救亡图存虚张声势博采众长招摇过市大而化之事倍功半不可收拾心灵手巧愚公移山水深火热一扫而光无依无靠花甲之年一念之差抛头露面打退堂鼓以牙还牙两手空空刚正不阿哑口无言宾至如归忙里偷闲发人深思无所不包一臂之力裹足不前知难而退神情恍惚三言两语心不在焉隔靴搔痒昭然若揭肺腑之言惺惺相惜从容不迫铁面无私悲欢离合山珍海味孤军奋战深山老林东奔西跑文质彬彬顶礼膜拜一丝不挂头疼脑热天下为公里应外合一见如故路见不平大发雷霆狼吞虎咽执迷不悟待人接物洗心革面同病相怜不治之症神采飞扬衣食父母舍我其谁言过其实势如破竹反目成仇知己知彼咬牙切齿以理服人大惊失色纷纷扬扬万马奔腾赤手空拳生死关头韬光养晦意气用事废寝忘食身经百战分内之事点睛之笔怒火中烧素未谋面风声鹤唳自立门户光彩夺目病入膏肓满不在乎愁眉苦脸百里挑一有利有弊一览无遗多多益善昏昏沉沉好大喜功妻离子散巧夺天工守口如瓶如坐针毡循循善诱张冠李戴无声无息患得患失政出多门悠然自得自作聪明受宠若惊唇齿相依娇生惯养平淡无奇八仙过海五光十色与世长辞正襟危坐尽人皆知繁文缛节吹毛求疵暗度陈仓克己奉公遮天蔽日大千世界倒行逆施因循守旧一面之词滴水不漏非此即彼万人空巷兼收并蓄不同凡响生死攸关垂涎欲滴瞻前顾后推而广之自投罗网高风亮节扶摇直上平分秋色一诺千金自行其是顾虑重重窗明几净开源节流唉声叹气量入为出随行就市一飞冲天因小失大落叶归根分秒必争面面相觑屡战屡败深更半夜坐以待毙视若无睹巍然屹立鸦雀无声亭亭玉立以小见大去伪存真短兵相接琴棋书画兴师动众千夫所指风云突变如饥似渴有气无力广开言路威风凛凛百年之后四脚朝天见利忘义捧腹大笑不胜其烦出生入死休戚相关各就各位炉火纯青浅尝辄止身强力壮五脏六腑贪官污吏破釜沉舟好逸恶劳罪有应得年轻力壮三十而立举棋不定郁郁寡欢纠缠不清吞云吐雾明哲保身抛砖引玉双喜临门大红大紫历久弥坚望眼欲穿捷足先登出于无奈鞭长莫及平心静气含苞待放如梦初醒谢天谢地称兄道弟马到成功骨瘦如柴辗转反侧千锤百炼春寒料峭归心似箭痛改前非四面楚歌生离死别良师益友后继无人蓬头垢面土崩瓦解在所不惜化为泡影上下一心杀人灭口不苟言笑垂头丧气眼疾手快海市蜃楼好高骛远一笑了之气壮山河非同小可笑逐颜开为非作歹言犹在耳高谈阔论素昧平生由浅入深讳疾忌医知易行难信口开河十字路口旗鼓相当装聋作哑分庭抗礼门当户对劈头盖脸无价之宝忍辱负重政通人和唾手可得乔装打扮峥嵘岁月天网恢恢高山流水言听计从不声不响春光明媚自私自利付诸东流心烦意乱快人快语画龙点睛胡思乱想歪门邪道引火烧身竭泽而渔弱肉强食寸草不生明争暗斗私相授受堂堂正正治国安邦同流合污畅行无阻立足之地凶多吉少一文不值逐字逐句万象更新费尽心机铩羽而归从中渔利微言大义眉飞色舞做贼心虚连绵不断匹夫有责重于泰山视死如归不怀好意入木三分忘乎所以扫地出门老调重弹授业解惑一股脑儿多事之秋短小精悍碌碌无为痴人说梦无关痛痒劫后余生抑扬顿挫不可限量掌上明珠大处着眼岿然不动水漫金山牵肠挂肚登峰造极度日如年浩如烟海大公无私别有洞天变化多端霸王别姬字正腔圆天旋地转防患未然九死一生惊世骇俗药到病除曲径通幽半路出家芸芸众生反复推敲生龙活虎登堂入室一马平川踉踉跄跄大难不死一本万利心悦诚服人间天堂野心勃勃斗志昂扬假公济私春华秋实后患无穷独来独往不可偏废阳春白雪旁征博引一年半载饥寒交迫欺上瞒下骑虎难下装模作样举目无亲挥金如土畏首畏尾无地自容投桃报李原形毕露眼高手低断壁残垣天之骄子欲盖弥彰栋梁之才肆意妄为强词夺理不二法门损人利己厚此薄彼内外交困以邻为壑郑重其事光怪陆离恶意中伤天上人间精诚团结夙夜在公访贫问苦有生力量过目不忘喧宾夺主病从口入懵懵懂懂旧病复发深谋远虑花好月圆不知所云交头接耳出神入化强加于人春风得意颐指气使陈词滥调东奔西走穷困潦倒不可一世神乎其神抚今追昔长袖善舞表里如一寅吃卯粮例行公事寒冬腊月刨根问底自得其乐捏一把汗六神无主躲躲闪闪半夜三更冷眼旁观勃然大怒先声夺人人多势众天长地久先斩后奏力排众议穷途末路机不可失听天由命戒骄戒躁得寸进尺草木皆兵养老送终众口一词从长计议得意之作说一不二回天乏术头晕眼花地大物博慎终追远笑容可掬功德无量虚无缥缈官官相护四平八稳有生以来善罢甘休开疆拓土金蝉脱壳大言不惭天真烂漫山穷水尽软弱无力丰衣足食荒无人烟概莫能外爱莫能助忧国忧民咄咄怪事璀璨夺目暴风骤雨说来说去感激不尽血雨腥风始作俑者张牙舞爪丧尽天良望闻问切自不待言崇洋媚外升官发财平白无故兼容并包心神不宁不冷不热勉为其难日夜兼程连篇累牍纵横捭阖扶正祛邪舍本逐末贪得无厌深居简出浑浑噩噩另眼相看酩酊大醉沽名钓誉反复无常鹤立鸡群求之不得当头棒喝比翼齐飞飞黄腾达百尺竿头惶恐不安知难而进口出狂言杀鸡取卵蜂拥而来哭哭啼啼盛极一时误打误撞婀娜多姿死去活来经年累月齐心合力耳闻目睹驰名中外嫌贫爱富宁缺毋滥心向往之心事重重付之东流恨之入骨弱不禁风悔不当初高朋满座身怀六甲知足常乐睡眼惺忪古为今用鼻青脸肿言行不一绿草如茵摇头晃脑各个击破长篇大论落井下石步步高升各行其是顺水推舟匠心独运乱作一团从头至尾左思右想点石成金群龙无首近亲繁殖命中注定风花雪月一败涂地混淆是非雍容华贵刀光剑影死于非命大雨滂沱无以复加百无聊赖改名换姓精疲力尽夸夸其谈大权在握一线生机正大光明长驱直入怡然自得利令智昏垂涎三尺节外生枝情投意合黯然神伤显山露水龙凤呈祥衣锦还乡兵戎相见深仇大恨声名狼藉严丝合缝仗义执言依然如故血气方刚对答如流勤学苦练雕梁画栋妇孺皆知举重若轻知无不言待价而沽言之有物义正词严迷途知返变化无常高耸入云一呼百应逢山开路退避三舍人文荟萃苦中作乐从善如流卧薪尝胆生搬硬套非亲非故昂首挺胸鬼使神差叫苦连天大势已去无奇不有百年树人戮力同心开国元勋不卑不亢流言蜚语委曲求全选贤任能居心叵测有志之士小恩小惠挑拨离间别具匠心慢条斯理革故鼎新谆谆教导罪大恶极万念俱灰装点门面坐享其成平步青云音容笑貌诚惶诚恐达官贵人奇形怪状黑灯瞎火打得火热秋后算账狼狈不堪披星戴月街坊邻里民不聊生依依惜别相见恨晚贼喊捉贼一日千里促膝谈心花天酒地寡不敌众杀一儆百近水楼台深入骨髓一板一眼目无法纪望其项背为非作恶唯我独尊反躬自省评头论足重整旗鼓物是人非草长莺飞奋笔疾书体无完肤大放厥词刚柔相济万紫千红弹丸之地心驰神往体贴入微毁誉参半心浮气躁好说歹说深得人心一笔勾销劫富济贫察言观色令人神往鼓鼓囊囊不毛之地将错就错魂牵梦萦拿手好戏自知之明字斟句酌嬉笑怒骂一箭双雕群雄逐鹿为期不远急不可耐高歌猛进不辞劳苦同日而语硕果仅存饱经沧桑倒背如流勾心斗角油盐酱醋英雄本色包打天下和风细雨以防不测年近古稀夺门而出一见倾心不着边际出乎预料炯炯有神虚位以待养尊处优徒劳无功闻风丧胆耀武扬威贪污腐化故弄玄虚兼而有之上下其手一面之缘镜花水月事在人为十万火急聪明伶俐聚沙成塔深不可测牢骚满腹清水衙门心花怒放尸位素餐七手八脚添油加醋巧取豪夺开路先锋雷电交加珠联璧合坐吃山空口若悬河风度翩翩一哄而散如鲠在喉出奇制胜大义凛然一唱一和逆来顺受小巧玲珑暴跳如雷云淡风轻曲高和寡传经送宝改弦易辙牵强附会从轻发落满腔热忱消极怠工气焰嚣张先知先觉飞檐走壁易如反掌一笑置之展翅高飞马首是瞻连绵不绝惨淡经营连绵起伏严刑峻法人所共知一五一十路人皆知咬文嚼字触景生情抱残守缺桀骜不驯万劫不复粉身碎骨上天入地原来如此好事多磨锱铢必较伤天害理惹是生非钻牛角尖背信弃义白头偕老赤膊上阵成双成对大义灭亲发财致富寄人篱下各色人等一路平安滴水穿石大有文章死而后已源源不绝过从甚密日以继夜求全责备寸步不让投石问路根深叶茂灭绝人性功成身退如雷贯耳舍己为人穷乡僻壤普天同庆马马虎虎旁敲侧击先见之明倒打一耙谈天说地无事生非骄傲自满力争上游心如刀绞拖泥带水离经叛道吃哑巴亏用之不竭奇装异服春回大地插科打诨推己及人将计就计无可置疑强人所难分文不取引狼入室心狠手辣若即若离不分彼此南征北战以退为进不拘小节死心塌地汹涌澎湃真枪实弹温情脉脉损公肥私贻笑大方摇头叹息优哉游哉天生丽质贤妻良母斯文扫地敢作敢为粗茶淡饭以身殉职趁虚而入缩手缩脚死而复生糖衣炮弹安安稳稳汗牛充栋出谋献策望洋兴叹蹑手蹑脚礼仪之邦熟门熟路鱼水深情亡国灭种醍醐灌顶气象万千嫉恶如仇盛气凌人多灾多难七上八下投鼠忌器安分守己男女老少首善之区民怨沸腾健步如飞相敬如宾大煞风景妙不可言直抒胸臆风云际会矢志不移满城风雨助纣为虐不敢苟同昂首阔步耳聪目明几次三番进退维谷叶落归根文过饰非灿烂辉煌百年好合狐假虎威成败得失浓妆艳抹谋财害命改邪归正一了百了散兵游勇恣意妄为彪形大汉胆大包天天各一方栉风沐雨磨刀霍霍各持己见杂七杂八一手遮天一言难尽风言风语十年寒窗不乏其人子子孙孙血战到底瓮中捉鳖少言寡语国色天香战无不胜拨云见日虚晃一枪空前绝后精神焕发如临深渊缓兵之计鸿篇巨制拍案而起画蛇添足朝思暮想凶神恶煞大肆挥霍改朝换代胡搅蛮缠乌合之众大禹治水无恶不作谁是谁非空头支票雄伟壮观神出鬼没争风吃醋引以为荣滴水成冰姓甚名谁天下太平长命百岁忘恩负义感情用事照章办事容光焕发传为美谈穷兵黩武一路顺风雷霆万钧为国为民自食其果半推半就茅塞顿开蛊惑人心头重脚轻念兹在兹趾高气扬得而复失随遇而安旧事重提形单影只阴魂不散纲举目张死气沉沉滂沱大雨话不投机一言九鼎烟波浩渺弹尽粮绝投笔从戎斗转星移豪情壮志婆婆妈妈强弩之末各尽所能大惑不解十恶不赦大展宏图得意洋洋言无不尽似懂非懂见财起意由表及里声东击西捶胸顿足令人捧腹光辉灿烂克敌制胜闭关锁国歌功颂德动人心魄关怀备至避实就虚鱼贯而出高抬贵手苦思冥想心心念念条分缕析与世无争迎风招展闲言碎语大雅之堂唯唯诺诺提纲挈领千人一面三思而行调兵遣将大吉大利谆谆告诫长生不老无坚不摧眉开眼笑火树银花一手包办四书五经固若金汤孤家寡人无师自通三顾茅庐大腹便便歌舞升平势不两立养精蓄锐一往情深苦尽甘来优柔寡断冥思苦想闻风而逃结结巴巴杀人放火营私舞弊不修边幅拉拉扯扯枯燥无味指鹿为马盖棺定论久别重逢悔过自新泛泛而谈投机倒把赴汤蹈火奇谈怪论上下同心腰缠万贯饥不择食教学相长大材小用出师不利博览群书众星捧月追本溯源窥见一斑千真万确单刀直入乐不可支和气生财民富国强瓜熟蒂落机关算尽无的放矢满打满算天女散花各不相让俯拾皆是陈规陋习惨无人道无为而治浮光掠影一潭死水一泻千里零零星星得意门生毕恭毕敬物极必反笑而不答荣华富贵疑神疑鬼日理万机宁死不屈颠扑不破光宗耀祖精雕细刻图谋不轨成竹在胸忠心耿耿有钱有势相持不下返老还童反唇相讥一花独放哀鸿遍野造谣中伤十面埋伏飞扬跋扈争强好胜既往不咎零敲碎打日进斗金难兄难弟尔虞我诈喜新厌旧自顾不暇因祸得福兹事体大略胜一筹鼎鼎大名老当益壮举不胜举身外之物量力而为孤苦伶仃心直口快飒爽英姿血肉相连众叛亲离不惑之年杀鸡儆猴赶尽杀绝千难万险举世无双胆大心细沧海一粟洋洋得意名落孙山以貌取人拐弯抹角表里不一乐极生悲疾风骤雨牙牙学语无边无际情同手足公而忘私三更半夜天长日久行尸走肉挑三拣四忿忿不平龙腾虎跃息息相通奇货可居言而无信慷慨陈词画地为牢匠心独具龙马精神无机可乘荒诞不经结党营私人丁兴旺悔之晚矣神来之笔生不逢时盲人摸象百花争艳寥寥可数为民请命腹背受敌恃强凌弱为富不仁得意忘形丢三落四大家闺秀厚颜无耻响彻云霄三长两短斩草除根万水千山过眼云烟解囊相助假戏真做坚贞不屈挥霍无度草菅人命管中窥豹寒来暑往舍生取义发愤图强扬汤止沸苟延残喘鲜艳夺目和颜悦色索然无味颜面扫地作壁上观隔岸观火进退失据离乡背井沾亲带故别无二致挑肥拣瘦认祖归宗腥风血雨兴趣盎然开怀畅饮人仰马翻不徇私情涂脂抹粉通情达理何乐不为六亲不认孤芳自赏冷暖自知无妄之灾弦外之音富可敌国真凭实据人情冷暖不学无术浪子回头世道人心阿谀奉承自我牺牲天朗气清绝处逢生巧舌如簧不值一驳鳏寡孤独造谣惑众轻手轻脚引吭高歌层峦叠嶂晚节不保推三阻四眉清目秀树大招风英雄辈出身家性命奉公守法歪打正着真情实意鱼死网破不能自已火急火燎百发百中猴年马月略知一二临阵脱逃喜形于色从中作梗玩世不恭作茧自缚品头论足世风日下星火燎原瘦骨嶙峋其乐无穷明察秋毫鱼贯而入反败为胜熙来攘往翻云覆雨远走高飞惜字如金贻害无穷失魂落魄有头有脸虚怀若谷等闲视之纷纷扰扰首尾相连五体投地虚与委蛇画饼充饥黑白分明争权夺利与民同乐学贯中西滔天罪行徒有虚名水天一色万古长青白驹过隙食不果腹十之八九爱憎分明生死相依鱼与熊掌地主之谊熟能生巧旗开得胜锋芒毕露翻江倒海反客为主下里巴人各色各样大权独揽言之有理生灵涂炭偷鸡摸狗一叶障目玉汝于成孑然一身一颦一笑置之度外不白之冤胆小怕事吐故纳新金童玉女渔翁得利招贤纳士丧权辱国言不由衷破涕为笑道貌岸然为民除害碧空如洗骄奢淫逸忠贞不渝心慈手软名满天下具体而微悲天悯人固执己见一刀两断鹿死谁手无可救药一官半职江河日下妄自尊大囫囵吞枣三心二意花枝招展饱经风霜夫唱妇随揠苗助长满山遍野含饴弄孙丝丝入扣偏听偏信七情六欲以柔克刚闭门不出枕戈待旦破旧立新头昏眼花罄竹难书魂飞魄散破镜重圆毫无疑义动人心弦暗无天日血流成河信口雌黄愤世嫉俗打情骂俏厉兵秣马有伤风化红杏出墙精忠报国街坊四邻兵临城下心如刀割慈眉善目藏龙卧虎腾云驾雾风烛残年三头六臂鬼迷心窍挥洒自如文武双全后发制人狼狈为奸公事公办别有风味义正辞严金科玉律貌合神离狗急跳墙借酒浇愁男尊女卑花里胡哨装腔作势无病呻吟本固邦宁气吞山河忆苦思甜兵荒马乱摧枯拉朽奇花异草入情入理常胜将军铮铮铁骨事不宜迟自相残杀难舍难分妙手回春奇耻大辱变化莫测山崩地裂卧虎藏龙周游列国祸国殃民稳操胜券凶相毕露以毒攻毒不惜工本有始有终坐冷板凳风雪交加切中时弊天昏地暗前仰后合悲观厌世珠光宝气生死与共用武之地一来一往事必躬亲金戈铁马血光之灾国富民强多难兴邦多愁善感大逆不道在劫难逃昏天黑地灰心丧气精兵简政自讨苦吃后会无期卖官鬻爵由近及远死不瞑目恍如隔世如此而已情窦初开聚众滋事悲从中来噤若寒蝉一望无垠卿卿我我一吐为快铁板钉钉畸轻畸重口是心非中庸之道去粗取精苍松翠柏至理名言物华天宝大喜过望草草了事分毫不差自作自受百依百顺作恶多端一哄而起逍遥自在刻舟求剑想入非非卓尔不群智勇双全才子佳人藕断丝连斯斯文文泰然自若闻过则喜大步流星尾大不掉泰然处之虎头虎脑宠辱不惊自身难保深明大义一病不起故步自封尊师重道无迹可寻骁勇善战能言善辩善男信女常备不懈心存芥蒂无出其右拂袖而去敲山震虎各执己见老骥伏枥襟怀坦白战战兢兢童叟无欺垂死挣扎比翼双飞八面玲珑永不磨灭自愧不如丢人现眼串通一气居心不良老谋深算粗枝大叶因时制宜合而为一人事不省言而有信聊胜于无问寒问暖精明能干颠倒是非一元复始啧有烦言哑然失笑礼义廉耻老态龙钟漫无边际男女有别坐收渔利感激涕零童心未泯感恩戴德冲昏头脑天方夜谭捉摸不定气宇轩昂极目远眺高深莫测扭扭捏捏见钱眼开左右开弓狂风骤雨面黄肌瘦有勇有谋百口莫辩高山仰止兴师问罪水滴石穿心腹大患大书特书改天换地恩将仇报弥天大谎来者不善人间地狱谦谦君子龙飞凤舞幡然悔悟古道热肠鸡犬升天故态复萌手到擒来怀才不遇人心不古触类旁通余音绕梁数典忘祖师出有名滚瓜烂熟分而治之及时行乐战天斗地楚楚动人何必当初虚情假意干净利索半死不活海誓山盟臭不可闻肝肠寸断一统天下自吹自擂删繁就简分外妖娆不露声色转眼之间打入冷宫如胶似漆三教九流龇牙咧嘴旖旎风光同床异梦人心涣散鸡飞狗跳糊里糊涂朝发夕至欢声雷动盛情难却谈虎色变罪加一等世态炎凉以德报怨乔迁之喜殃及池鱼大雨如注庞然大物瓜田李下授人以柄论功行赏塞上江南起承转合小家子气人亡政息东施效颦饭来张口乘人之危远涉重洋不三不四妖魔鬼怪削足适履形势逼人抱成一团功名利禄良辰吉日百战不殆奖罚分明不堪入耳洋为中用附庸风雅孟母三迁生气勃勃国难当头泪如泉涌寓意深远闲情逸致弃之可惜若有若无一语双关飞禽走兽牛郎织女莺歌燕舞集腋成裘半生不熟百战百胜财迷心窍风霜雨雪披头散发倾巢而出咬紧牙关目中无人汗如雨下束手束脚揭竿而起拍案惊奇追根究底大家风范昼夜兼程面不改色稳如泰山搬弄是非情非得已望穿秋水风姿绰约黔驴技穷叠床架屋百般刁难闲杂人等殷鉴不远影影绰绰无亲无故不可救药火中取栗奉为圭臬生财有道笼络人心不破不立黄道吉日化零为整惶惶不安造谣生事上情下达开山鼻祖皮开肉绽嬉皮笑脸大器晚成一鼻子灰倾巢出动诲人不倦一步登天安之若素洛阳纸贵个中滋味前所未闻夜郎自大伶牙俐齿一毛不拔果然如此故土难离甘拜下风如履平地冷言冷语花前月下百鸟朝凤犬牙交错多快好省朝不保夕大江东去挂一漏万鸠占鹊巢人定胜天天作之合鱼米之乡绵延不断回头是岸吃喝玩乐作奸犯科流芳百世矫揉造作从一而终急流勇退命途多舛玩物丧志含沙射影乐不思蜀四面出击此起彼落文以载道自取灭亡养生之道封官许愿叶公好龙动辄得咎名扬四海九霄云外欺世盗名寸土不让声色犬马如梦方醒水调歌头至圣先师夜长梦多目不识丁千难万难侠肝义胆纵横驰骋执法如山罪孽深重万里无云乘兴而来打马虎眼劳燕分飞钢筋铁骨自怨自艾粉饰太平不落俗套新婚燕尔鸣金收兵蔚为大观仓皇出逃不以为耻自有公论无远弗届口说无凭不舍昼夜白头到老书声琅琅自甘堕落喜怒无常自惭形秽志士仁人九泉之下怒发冲冠东挪西借心怀鬼胎重振旗鼓刀耕火种名垂青史萍水相逢出头之日两肋插刀烽火连天断子绝孙不骄不躁仁至义尽不足挂齿舞文弄墨迷惑不解波谲云诡大难临头欲擒故纵锦衣玉食坐卧不安高头大马瑕不掩瑜风流韵事等量齐观放荡不羁迎头痛击借尸还魂光阴荏苒穷则思变生杀予夺心术不正倚老卖老榜上无名求知若渴装疯卖傻眉来眼去白山黑水衣冠楚楚火烧眉毛弄假成真痴心妄想满园春色真命天子渔翁之利兵不血刃无米之炊查无实据伤风败俗狐朋狗友满腹牢骚鸡犬不宁锦囊妙计未老先衰狐狸尾巴一石二鸟自我解嘲喝西北风搔首弄姿百密一疏大动肝火浩然之气死无对证为虎作伥千秋万代精诚所至时来运转初露锋芒血迹斑斑民脂民膏待字闺中反戈一击溘然长逝邪不压正唱对台戏寻欢作乐止于至善形形色色永无宁日树碑立传鼎鼎有名岂有此理除暴安良自鸣得意落英缤纷百无禁忌宽以待人醉生梦死风流倜傥见风使舵不见天日抖擞精神悠闲自在颠三倒四盖棺论定烂醉如泥口不择言安危与共大开大合忠言逆耳金石为开临阵磨枪悬崖绝壁拔刀相助孤陋寡闻百炼成钢抓耳挠腮难解难分温故知新屏气凝神字字珠玑千恩万谢花红柳绿鞭辟入里繁荣兴旺疾恶如仇披麻戴孝聪明智慧师道尊严大做文章等闲之辈风行一时奇珍异宝欲壑难填狡兔三窟木已成舟自寻短见推崇备至招财进宝孤军作战虚虚实实害人不浅足智多谋祸从天降青天白日问长问短全民皆兵避人耳目赏罚分明逼上梁山纨绔子弟不分伯仲庸人自扰小家碧玉十里洋场赤胆忠心官运亨通满腹经纶洁身自爱知人善任掩鼻而过卑躬屈膝讲信修睦深山密林空洞无物绵绵不绝壮志未酬左支右绌请君入瓮眼观六路功败垂成兴利除弊过河拆桥含情脉脉怅然若失忧心如焚急起直追玲珑剔透神魂颠倒名闻遐迩得道多助甘之如饴相视而笑臭味相投鼓乐齐鸣狂妄自大高出一筹丑态百出苦心孤诣凡夫俗子破绽百出真心真意祸从口出探头探脑以弱胜强身体发肤九天揽月缠绵悱恻月黑风高缺衣少食飞蛾扑火普天之下十拿九稳山高水长欢喜冤家如泣如诉千古绝唱恬不知耻一分一毫杨柳依依满面春风下情上达鞍前马后飞沙走石养痈遗患大而无当面目狰狞长吁短叹浪迹天涯振臂一呼逼不得已夜不闭户蝇营狗苟自我表现悬崖峭壁坚强不屈洋洋自得蛮横无理睹物思人明日黄花另谋高就迂回曲折四海一家百年难遇怵目惊心鸟枪换炮杀气腾腾万全之策夙兴夜寐顽固不化离心离德逢凶化吉威风八面作威作福巾帼英雄以暴易暴东拉西扯师出无名成人之美满盘皆输桃红柳绿寸土必争随声附和秀色可餐先礼后兵信马由缰万箭穿心浩气长存精妙绝伦成王败寇欺人太甚不留余地姑息养奸耳提面命戎马生涯孤掌难鸣仰面朝天贫病交加以德服人鸡犬相闻阴谋诡计替天行道毫无二致朝三暮四暴殄天物古木参天拱手让人巴山蜀水冰清玉洁天下大乱山盟海誓出口成章七七八八书香世家淡然处之自命不凡衣不蔽体闭口不言立此存照不疾不徐窈窕淑女稍逊一筹金鸡独立能文能武客死他乡天崩地裂吊儿郎当善有善报刚愎自用南腔北调人以群分好自为之有来有往铁石心肠今生今世尖酸刻薄落花流水耳听八方喜不自胜望文生义情意绵绵遇水架桥包办代替逢场作戏旁观者清面目可憎小鸟依人缄口不言畏缩不前胸怀大志一决胜负一叶知秋互为表里井底之蛙装神弄鬼物以类聚风轻云淡鸡飞蛋打无往不胜因陋就简败兴而归魂不守舍媒妁之言功德圆满略逊一筹乘其不备良辰美景以眼还眼不乏先例紫气东来宽宏大量风华绝代口传心授杯弓蛇影恶语相加如醉如痴适逢其时三番两次不上不下低声下气火上加油日薄西山目空一切项庄舞剑泥牛入海心高气傲降格以求唇亡齿寒香消玉殒富国强兵爱屋及乌不求甚解屈打成招拔刀相向称王称霸独步天下门户之见名山大川自掘坟墓志得意满半真半假分化瓦解人微言轻一星半点不识时务心腹之患才貌双全天下无敌穷奢极欲有色眼镜少不更事外强中干身首异处冷若冰霜独木难支忘战必危旁门左道贩夫走卒学无止境口齿伶俐二龙戏珠坐井观天喜从天降同室操戈鱼跃龙门话里有话不甚了了力透纸背聊以自慰反求诸己完好无缺调虎离山血肉横飞开卷有益正气凛然解甲归田覆水难收七拼八凑酗酒滋事拈花惹草吃里扒外杂乱无序明火执仗天下一家皇亲国戚俯拾即是广种薄收不自量力告老还乡声如洪钟词不达意听而不闻予取予求豆蔻年华因果报应痛快淋漓放虎归山有福同享风俗人情特立独行同床共枕一拥而入苦大仇深出以公心路不拾遗过眼烟云手足之情满腹狐疑本乡本土声色俱厉家道中落面授机宜物竞天择探囊取物病魔缠身强颜欢笑正人君子人神共愤惠风和畅暮气沉沉轻言细语决一死战毫不介意梳妆打扮安然无事否极泰来尸横遍野楚楚可怜春色满园一表人才谬以千里自讨没趣旭日东升弹无虚发回天无力克勤克俭来日方长骨肉相连公正无私伯仲之间恶有恶报光芒万丈呆若木鸡博学多才黯淡无光挤眉弄眼顺水人情横生枝节妻儿老小愚昧无知锦绣前程臭名远扬见机行事疾风暴雨少年老成南橘北枳五大三粗闭关自守清规戒律俭以养德时移世易仗势欺人有言在先患难夫妻改换门庭全盘托出壮志凌云玩火自焚戴罪立功以礼相待掐头去尾至死不渝无所不有与虎谋皮国家栋梁密锣紧鼓取信于人安贫乐道唠唠叨叨患难之交刀下留人云蒸霞蔚破罐破摔牛鬼蛇神劳苦功高以卵击石兵强马壮有案可查先公后私过江之鲫膘肥体壮收回成命有棱有角回光返照空口无凭枯枝败叶横行无忌谷贱伤农君子之交握手言欢自求多福无所不知刚直不阿出人意外唯命是从不可捉摸没精打采关门闭户冤冤相报决胜千里离群索居江湖骗子不言不语弊绝风清大智大勇低三下四自成一家应付自如不咸不淡直上直下以文会友势不可当失道寡助礼崩乐坏寝食不安九五之尊自成一格除旧布新怜香惜玉三人成虎振振有辞鹬蚌相争偷天换日同心合力不共戴天目光炯炯言为心声鸣锣开道雄才大略不干不净旧话重提晨钟暮鼓时不再来倾国倾城如花似玉小脚女人爱惜羽毛茂林修竹百步穿杨五毒俱全踌躇不前未卜先知含苞欲放百思不解咫尺天涯满面红光排除异己志在四方独揽大权一定之规垂帘听政以逸待劳脚不沾地安家立业后生可畏神情自若天理难容半梦半醒自卖自夸万籁俱寂于心何忍徒劳无益邯郸学步大彻大悟能工巧匠四海为家相生相克居功自傲青出于蓝今不如昔有口难辩指桑骂槐养虎为患言归正传格物致知时运不济心神不定水火无情似水流年男耕女织望梅止渴羊肠小道自寻烦恼蜕化变质劳师动众接风洗尘拈轻怕重秀外慧中自不量力说来话长风卷残云敢作敢当穷山恶水龙争虎斗拼死拼活百折不回傲然挺立学富五车俗不可耐民生凋敝思绪万千所向无敌因人制宜弹冠相庆方寸之地成年累月群魔乱舞壁垒森严清心寡欲下回分解阴错阳差仙风道骨以身殉国鼠目寸光逼良为娼千回百转凄风冷雨益寿延年又红又专涸泽而渔目光如炬处之泰然五花大绑针头线脑一张一弛至善至美绵里藏针不越雷池手眼通天愁云惨雾不绝如缕一钱不值心慌意乱贪生怕死庖丁解牛苦难深重狼烟四起亦庄亦谐点头哈腰鉴往知来狰狞面目女娲补天春去秋来少见多怪吃里爬外惜墨如金南郭先生不懂装懂鼓乐喧天照猫画虎永志不忘光阴似箭鸣冤叫屈青史留名自视甚高是非分明破除迷信山重水复择善而从眼明手快志在千里酒酣耳热遗臭万年不祥之兆东挪西凑风雨如晦摇头摆尾泼妇骂街风雨不改不可胜数局促不安仪表堂堂欺软怕硬趋炎附势狗血淋头与时偕行飘飘欲仙偷偷摸摸一夫当关鹤发童颜大地回春沸反盈天事不过三开疆辟土有条有理悔恨交加牛刀小试洞若观火一决雌雄玉树临风出乎意外伯乐相马一息尚存云开雾散珍禽异兽比肩而立精明强干心如止水大智若愚仁义道德洋洋洒洒锦绣河山东西南北棒打鸳鸯两小无猜金风送爽冤家路窄情景交融左邻右里耍嘴皮子缘木求鱼手不释卷格杀勿论莫逆之交等米下锅变化无穷宝刀未老别无他物杀身之祸苟且偷生寥若晨星无往不利庸庸碌碌心猿意马大呼小叫河东狮吼大模大样专横跋扈淡泊明志人各有志动荡不定气贯长虹以人为镜众星拱月嫁祸于人对牛弹琴寻死觅活难分难解地老天荒飞针走线好勇斗狠头痛脑热黄粱一梦国破家亡积土成山泰山压顶塞翁失马惊恐万状勤能补拙玉石俱焚有胆有识晓以利害宾客盈门党同伐异吃穿用度分进合击高山峻岭味同嚼蜡五洲四海内查外调天下无双老气横秋文弱书生女中豪杰不容分说变幻无常炮火连天遇人不淑破铜烂铁代人受过宝刀不老瓮中之鳖平铺直叙鹦鹉学舌生死之交水来土掩评头品足金玉良言孔孟之道刻苦耐劳寿比南山君子协定青云直上白日做梦口服心服闻风而至梁上君子上下同欲不打自招朝野上下天造地设文武兼备报仇雪恨锐不可当悲喜交集一脉相传旧地重游如芒在背极乐世界当局者迷命在旦夕亲仁善邻插翅难逃立锥之地兵贵神速三阳开泰笨鸟先飞棋逢对手有凭有据要死要活傲慢无礼逆耳之言壁立千仞郎才女貌风韵犹存单刀赴会英雄豪杰出人意表诛心之论流年不利三省吾身色胆包天精神百倍外柔内刚谈古论今一命呜呼逐鹿中原至亲好友排斥异己分文未取定国安邦林林总总江山如画甘苦与共久病成医承先启后盗亦有道变动不居同声相应凄风苦雨遗世独立出水芙蓉将功补过言之成理七老八十笔走龙蛇从恶如崩长篇累牍苦乐不均满天星斗心中无数心怀叵测怒气冲天手到病除鹰击长空同声同气人财两失不可企及一面之交零打碎敲坐失良机从谏如流铸剑为犁死皮赖脸胼手胝足暗送秋波古圣先贤天理不容舐犊情深飞龙在天恩重如山无牵无挂感慨万端诚心实意坚贞不渝先人后己在所不辞惟利是图正经八百良药苦口修齐治平怒目而视图财害命女大当嫁池鱼之殃壮心不已轻歌曼舞没头没脑不知深浅难如登天赌咒发誓一介书生男大当婚重峦叠嶂杀人越货草船借箭罪责难逃奋勇当先博古通今从善如登心怀忐忑看破红尘梨花带雨男欢女爱闯荡江湖以攻为守丢卒保车爬山涉水一文不名苛捐杂税心乱如麻喷薄欲出半丝半缕变幻无穷积沙成塔目不斜视心细如发乌七八糟黄雀在后春和景明攻无不克金无足赤钟灵毓秀半斤八两生生死死土豪劣绅跳梁小丑略见一斑相貌堂堂蔚成风气远交近攻一团漆黑怡然自乐毛手毛脚惹火烧身风急浪高孤军深入天外有天回眸一笑莺飞草长好为人师暧昧不明小肚鸡肠不耻下问神经错乱事过境迁身单力薄残羹冷炙日落西山普度众生慷慨就义五子登科洗耳恭听面目一新文如其人顾影自怜另眼相待对酒当歌积善成德举世皆知节哀顺变义薄云天三皇五帝闲云野鹤汪洋大海洗手不干狗皮膏药方便之门怪力乱神蹉跎岁月大红大绿各取所长打小算盘临别赠言锦绣山河何患无辞柔情蜜意风流人物何罪之有徒有其名原封未动刀枪入库天府之国阴阳怪气家学渊源前呼后拥孝悌忠信终南捷径硕大无比马革裹尸望风而逃近悦远来悄然无声封妻荫子李代桃僵纤尘不染温文儒雅金玉满堂以观后效逸闻趣事地久天长列祖列宗贫困潦倒一家之言遮人耳目雕虫小技三跪九叩百年大业神气活现虾兵蟹将大显神通沃野千里反躬自问不顾大局话中有话利害得失坚壁清野千叮万嘱精卫填海人言可畏一片汪洋一长一短家贼难防耳鬓厮磨实心实意危如累卵正中下怀始乱终弃鬼哭狼嚎清汤寡水巧言令色负荆请罪靡靡之音风吹浪打围魏救赵一目十行开国功臣披肝沥胆震天动地公报私仇墨迹未干父慈子孝引而不发吹吹打打奉若神明张口结舌损兵折将重起炉灶视为畏途徒子徒孙首鼠两端守身如玉断垣残壁国将不国一片丹心岁月峥嵘能屈能伸万马齐喑精锐之师枯木逢春成名成家日久天长立地成佛安不忘危天下归心如箭在弦游移不定如狼似虎孤立无助砥柱中流另眼看待长话短说学非所用红男绿女同气相求众口铄金天知地知苍翠欲滴积习难改一柱擎天言多必失湮没无闻螳臂当车见猎心喜千刀万剐福如东海不败之地老成持重横冲直闯不知所以置之脑后出口伤人一通百通绵绵不断阿猫阿狗闻鸡起舞敝帚自珍色厉内荏火烧火燎富商巨贾自由放任亲临其境曲意逢迎土洋结合举案齐眉王侯将相丢盔弃甲威武不屈置之不顾凤冠霞帔积水成渊蝇头小楷缺吃少穿夫妻反目滔天大罪水火之中长幼有序弃暗投明无所不为狼子野心三朝元老茹毛饮血慷慨悲歌耳顺之年欢呼雀跃搜肠刮肚付之一笑一路风尘从心所欲难分难舍小道消息魑魅魍魉独霸一方隐忍不发胸中有数超然物外四大皆空买椟还珠鸡零狗碎阿谀逢迎生花妙笔一字千金以怨报德千沟万壑形影相随本性难移一挥而就虚度年华闭目塞听救苦救难分家析产垂暮之年拾人牙慧自食其言三纲五常尺有所短各奔前程黄粱美梦肆意横行表里山河金屋藏娇相对无言寸有所长嗟来之食不足为虑急公好义新仇旧恨贪心不足焚书坑儒若烹小鲜食不甘味油嘴滑舌全知全能国仇家恨力所不及花容月貌坎坷不平恶贯满盈横征暴敛人老珠黄言归于好漠然置之误人子弟爱民如子剥茧抽丝困兽犹斗必经之路立身处世乔装改扮不敢造次同出一辙震古烁今争名夺利放浪形骸选贤与能六畜兴旺金玉良缘作如是观孔武有力卷帙浩繁备而不用青红皂白独出心裁万里迢迢大恩大德赞口不绝江东父老等而下之南柯一梦江洋大盗山明水秀面有难色披坚执锐渺无人烟天渊之别公正廉明君子好逑闭门思过眉目传情攻心为上大敌当前点头之交插翅难飞以一当十修旧利废苦口良药见惯不惊就地正法好好先生得失成败有始无终生生世世比肩接踵狗血喷头坐卧不宁冷眼相待甜酸苦辣泽被后世勤学好问哀而不伤伉俪情深身价百倍三生有幸目不暇给情深义重大音希声九九归一户枢不蠹上兵伐谋黄钟大吕睚眦必报心宽体胖不平则鸣秋收冬藏门禁森严冤家对头英雄气短安土重迁白纸黑字干脆利落寡廉鲜耻两面三刀一丘之貉内外夹攻威胁利诱一手一脚温柔敦厚窒碍难行坐言起行缓不济急鱼肉百姓马放南山无关大局死有余辜后会有期死得其所弃笔从戎兄弟阋墙班门弄斧虚有其表道德文章意气相投文韬武略万物之灵鼾声如雷畏葸不前胸无大志借刀杀人外圆内方欲速不达千娇百媚同生共死心明眼亮驷马难追大梦初醒漆黑一团权宜之策趋吉避凶芒刺在背绝顶聪明点铁成金一时半刻有头有尾步步登高三姑六婆全军覆灭淡而无味贼心不死马到功成鸿鹄之志是是非非言之无物鸡鸣狗盗娇小玲珑明枪暗箭怡情养性泪眼汪汪斑驳陆离宾朋满座富国强民见异思迁哼哼唧唧从容就义出头露面荒谬绝伦排除万难捐弃前嫌舌战群儒诡计多端舍本求末书香门第才高八斗敌众我寡老鼠过街不可言传三从四德忠孝节义日甚一日业精于勤破竹之势归去来兮学而不厌打家劫舍杀人如麻包藏祸心百万雄师愚不可及无名小卒黄袍加身五谷不分不忍卒读怨气冲天不知好歹欢蹦乱跳竹篮打水非我族类呼天抢地水木清华愁肠百结如切如磋近乡情怯海枯石烂萧规曹随秦晋之好任其自然戎马倥偬一清二白临渊羡鱼理屈词穷虎口拔牙前思后想削铁如泥太平无事溢美之辞一片焦土抱头鼠窜流落他乡虎背熊腰有害无利天荒地老死不悔改面如土色流芳千古遁入空门触目皆是邪门歪道天大地大老奸巨猾收之桑榆七扭八歪利害相关呼朋唤友了若指掌云泥之别无影无形低吟浅唱粗中有细忘年之交力不能及踟蹰不前不分胜负以德报德十室九空溜须拍马初露头角聚少成多打落水狗以绝后患人生如梦十指连心离题万里干脆利索誉满天下击中要害片言只语七零八碎军令如山驰骋疆场无所忌惮昏天暗地经天纬地好心好意披红戴花法力无边嫣然一笑器宇轩昂计上心来电光石火轻如鸿毛龙蛇混杂今夕何夕攀龙附凤触景伤情歃血为盟攻其不备失之东隅万寿无疆看家本事有头无尾秋毫无犯亲痛仇快未定之天知我罪我一脉相通春风满面父债子还吉星高照傲然屹立生拉硬扯挨门挨户扭亏增盈树大根深乳臭未干天人之际汪洋恣肆反攻倒算心口不一未能免俗乐而忘返故技重演天摇地动人困马乏故作高深洞天福地各有所好关门打狗孝子贤孙低眉顺眼有口难言徇情枉法斩尽杀绝之乎者也天塌地陷痴男怨女血海深仇山光水色杜绝后患事无大小一己之见士农工商协力同心笑里藏刀心惊胆寒谈情说爱雁过留声财运亨通兼善天下谋事在人恭贺新禧神气十足丧家之犬习焉不察哭天喊地混世魔王回天之力荟萃一堂不成体统翩翩少年祸起萧墙鹏程万里横扫千军承欢膝下劳而无功俯首帖耳左拥右抱人烟稠密见所未见调和鼎鼐四体不勤走马看花馋涎欲滴各为其主仪态万方草莽英雄寻花问柳以己度人敷衍搪塞亘古未有恶语中伤直抒己见公私兼顾雄姿英发暮鼓晨钟要言不烦星星之火先忧后乐余音袅袅趁人之危从容自如卑鄙无耻明德惟馨春秋笔法雍容大度洞房花烛浮皮潦草瞎子摸象踽踽独行赏心乐事碍手碍脚无所不及疾言厉色防微虑远娓娓而谈丹凤朝阳老马识途英姿勃勃人地生疏创业维艰诡谲多变不死不活装傻充愣好言好语七弯八拐裙带关系是非颠倒珠圆玉润大有起色判若云泥狗尾续貂汗流满面迟疑不决三年五载雕龙画凤新人新事城下之盟年深日久高人一筹借花献佛仁心仁术借古喻今一无所得弃恶从善举国一致饱学之士付诸一炬金枝玉叶用其所长摩肩擦踵日行千里动如脱兔便宜行事行将就木坐怀不乱开山祖师恶语伤人男婚女嫁螳臂挡车不可名状阳关大道言不及义礼贤下士分身无术脱缰之马妖言惑众默默无言白面书生葬身鱼腹似笑非笑损人害己恃才傲物知彼知己大厦将倾不肖子孙声誉鹊起玄之又玄不可言喻血债累累纵横天下金声玉振秉笔直书遗老遗少敬业乐群人面桃花心比天高洋洋大观琼浆玉液惟命是从无所不至气息奄奄以此类推逝者如斯不尴不尬吹糠见米迟暮之年明知故问一望无边扼腕长叹良莠不分文人相轻曾经沧海铁树开花烈火烹油浓妆淡抹别有滋味衣香鬓影下逐客令大慈大悲兴利除害熔于一炉当耳边风情深似海克己复礼须发皆白泄露天机毁家纾难心如死灰不敢问津心醉神迷大权旁落正正经经竭尽心力里通外国慌作一团一无所成积非成是一点半点饮食男女能者多劳重温旧梦虎落平阳当耳旁风浓荫蔽日食古不化仰人鼻息福星高照皓首穷经此伏彼起直捣黄龙绿林好汉寂寂无闻神色自若荒诞无稽巨细无遗晓以大义五味俱全语不惊人良禽择木人非草木巴山夜雨举止大方酒池肉林还我河山生吞活剥日上三竿以身许国抱薪救火前俯后仰小国寡民连中三元黄发垂髫东风浩荡长歌当哭神乎其技长江天堑杳无踪迹晨光熹微令人喷饭棋高一着文武之道文治武功青面獠牙呆头呆脑修桥补路杀身成仁食不知味甘心情愿罢黜百家朝朝暮暮明心见性好色之徒寻根究底冥顽不灵博闻强记一往直前猖獗一时自高自大船坚炮利嘉言懿行轻徭薄赋明眸皓齿兴味索然喷云吐雾海晏河清山水相连一鳞半爪儿女亲家抱头大哭不教而诛干柴烈火天高地厚鲍鱼之肆悬梁刺股遐迩闻名清风明月大发慈悲内圣外王兔死狐悲龙生九子天诛地灭秣马厉兵岁月蹉跎引车卖浆铸成大错姑妄听之不得善终和衣而卧屁滚尿流富贵荣华修心养性不仁不义仪态万千胆小如鼠沉心静气风流才子无所用心百无一用百花争妍寸步难移无人之境养痈成患击楫中流老有所终知恩报恩人多嘴杂沉鱼落雁铭心刻骨帝王将相虚应故事学海无涯饿殍遍野雏鹰展翅图穷匕见无名小辈闲言闲语秉公办理月明星稀多谋善断刨根究底一望而知一时之选血性男儿气味相投闭月羞花胯下之辱含笑九泉惊喜交加永矢弗谖物换星移安邦定国喊冤叫屈势如水火积谷防饥愁云惨淡丹书铁券料事如神同气连枝若有所失没齿难忘饱食终日无关宏旨杯盘狼藉杞人之忧识文断字三山五岳人才难得讲经说法耳根清净玉树琼枝切齿痛恨子丑寅卯参差错落钩心斗角不知就里添枝加叶天外飞来奇技淫巧倒果为因文人学士惺惺作态泰山北斗改恶从善仗义疏财转弯抹角怒火冲天有约在先跃马扬鞭长夜漫漫威信扫地曲里拐弯夸父逐日踏破铁鞋舍身求法枉费心机遥遥相对盖世英雄得陇望蜀食不下咽利害攸关没头苍蝇扶危救困刀枪剑戟大头小尾在此一举当断不断忠肝义胆身无长物成群结伙冲口而出暗箭伤人不药而愈杳无踪影目不忍睹海角天涯招蜂引蝶恩断义绝不识抬举力有未逮离奇古怪片甲不留不知凡几清廉正直油腔滑调一触即溃邪不胜正糟糠之妻熬更守夜桃之夭夭源源而来济世救人娓娓动听一天一地头昏目眩莫此为甚亲如手足空话连篇百孔千疮唇红齿白水中捞月以直报怨言人人殊谬种流传艺高胆大名垂千古七十二行十二金钗如痴如狂海底捞针沁人肺腑自命清高酒后失言明升暗降国无宁日贼眉鼠眼相辅而行不落窠臼相沿成习春花秋月择邻而居官逼民反求仁得仁临危授命好事之徒神机妙算筋疲力竭云谲波诡独断独行绫罗绸缎班师回朝渺无音讯说长道短秋水伊人侧目而视光复旧物水性杨花罪恶滔天魂不附体行有余力东跑西颠包罗万有海阔天高胡服骑射居大不易三妻四妾参差不一肥头大耳夸父追日无可讳言不知轻重鼎足而立碧空万里宁折不弯乐天知命不知死活月下老人绣花枕头男盗女娼敬谢不敏视如珍宝废话连篇万古流芳好整以暇结发夫妻归根结蒂剑胆琴心束手待毙另请高明穷且益坚匹夫之勇蓬荜生辉明镜高悬自轻自贱赤地千里移山填海争前恐后拆东补西空谷幽兰视同儿戏灿若繁星乘龙快婿日月如梭宵衣旰食穿凿附会形容憔悴竹报平安坐地分赃百废待举东郭先生开物成务敬老尊贤不名一文极而言之宛转悠扬同心戮力躬行实践割据一方身历其境奉天承运定于一尊看菜吃饭不矜细行花香鸟语放火烧山分文不值饱经风雨红颜薄命衣不解带不足为训过而能改宏图大志雨打风吹视为儿戏小康之家明媒正娶前倨后恭令人齿冷低声细语所见略同千山万壑感慨系之一个半个躬逢其盛强奸民意养家活口四面受敌千门万户物阜民丰人穷志短星移斗转兵不厌诈来去无踪混淆黑白借古讽今支吾其词嫁狗随狗光可鉴人长幼尊卑不辨真伪地灵人杰始终不懈家贫如洗龙盘虎踞尽释前嫌狼奔豕突不吝赐教琼楼玉宇长风破浪俯首听命粥少僧多双宿双飞鲜衣怒马福寿双全死乞白赖非驴非马额手称庆述而不作每下愈况宽宏大度物伤其类回肠荡气有眼无珠决一胜负彼此彼此弹尽援绝祛病延年碧血丹心万头攒动认贼作父惟我独尊走为上策一碧万顷天打雷劈月朗星稀袒胸露背身心交瘁不如归去明月清风雀屏中选游必有方买空卖空袅袅婷婷料峭春寒锦绣江山感恩图报孤魂野鬼山摇地动加官进爵率土之滨束手无措寻踪觅迹铮铮铁汉笔墨官司绝代佳人聪明睿智隔墙有耳争强斗狠天涯咫尺先入之见半懂不懂吴下阿蒙斜风细雨厚古薄今应答如流一曝十寒同心共济蚕食鲸吞月朗风清有来无回百川归海无所不通远亲近邻有勇无谋博闻强识惠而不费杳无人烟正心诚意慎终如始鸡鸣犬吠一语破的河清海晏冰雪聪明虎踞龙盘世态人情破门而出书香人家幕天席地百业萧条郁郁苍苍海底捞月好学不倦尊姓大名暮色苍茫俯仰之间忠孝两全鱼贯而行奴颜婢膝朴素无华颠来倒去隐名埋姓假手于人半新不旧遥遥在望凿壁偷光车载斗量美人迟暮抱打不平事缓则圆无可置喙地利人和蟾宫折桂谈笑自如冰雪严寒心灰意懒以战养战愣头愣脑岁寒三友一言为定四海升平难乎其难环肥燕瘦传为笑谈山长水远怪模怪样立功赎罪能掐会算是非得失撒泼打滚进退有度狗拿耗子不足为凭名震一时暗箭难防不容置喙以丰补歉豁达大度令人起敬君臣佐使八面威风福寿康宁有闻必录黯然销魂形影相吊股掌之上止戈为武瞎子摸鱼公平正直投鞭断流茕茕孑立堂皇富丽昏头昏脑倚强凌弱急不及待人多手杂逞强好胜夜阑人静纯属骗局以人为鉴绕梁三日垂手可得酣然入梦贪财好色八方支持子为父隐狗仗人势慎重其事不过尔尔浑身是胆古稀之年寸草春晖脑满肠肥画中有诗肝脑涂地挨门逐户人模狗样云消雾散朝秦暮楚区区小事大巧若拙羽扇纶巾敢怒敢言时移势易柔肠寸断一无所长举止言谈尺寸之功罪该万死沾花惹草文武全才虽死犹生无补于事一唱三叹草蛇灰线用尽心机地动山摇东歪西倒杏花春雨弹指之间敏而好学细微末节母慈子孝别树一帜长生不死好声好气一箭之遥祸福相依有耻且格心口如一万世师表万语千言奉为至宝诲淫诲盗不相为谋浮生若梦吉凶祸福名缰利锁前车可鉴五方杂处十字街口混混沌沌泛泛之交交口赞誉顾盼生辉鱼肉乡里狂风恶浪父为子隐流年似水音容宛在鸡鸣狗吠才疏学浅人世沧桑别来无恙钟鸣鼎食来处不易逼人太甚瓜分豆剖赤身露体卖国求荣狂涛巨浪安家乐业改弦易张置之死地低头哈腰手疾眼快相机而动百年之好有凤来仪心无挂碍谈笑自若寓意深长嫉贤妒能楼台亭阁养虎遗患鹊巢鸠占锄强扶弱诗中有画债多不愁一男半女为善最乐深信不疑老于世故白云苍狗转战千里清静无为旭日初升春满人间阴曹地府人事不知辩才无碍海不扬波焚膏继晷庄周梦蝶极目远望相形失色十字街头忸怩作态调和阴阳知情不举用兵如神霄壤之别偏信则暗响遏行云观者如云百花生日不分轩轾我见犹怜即兴之作积年累月义结金兰翩若惊鸿兄友弟恭如丧考妣敲骨吸髓横行天下寻根问底罪恶深重有口无心正直无私流言飞语问鼎中原百般折磨出将入相开花结实以身试险公道合理送往迎来血口喷人衮衮诸公落草为寇凤凰于飞是非之心离乡别井口蜜腹剑避实击虚七窍生烟雕栏玉砌青枝绿叶说千道万明眸善睐首尾两端财不露白披沙拣金衣冠禽兽人寿年丰略高一筹水光山色奸淫掳掠六道轮回柳绿花红永垂青史自愧弗如刀山火海刻骨仇恨畸重畸轻足不出门摇尾乞怜一片冰心积小成大死不足惜弄巧反拙初试锋芒大仁大义绿肥红瘦夫子自道哭天抹泪煞费心机走为上计莫可奈何笼中之鸟决一雌雄民胞物与小人得志铁壁铜墙穷奢极侈扬幡招魂硕大无朋狗头军师神思恍惚徐娘半老贵在知心驽马十驾佶屈聱牙以古为镜引以为耻鼎足之势称心满意不值一哂藏头露尾芬芳馥郁危急存亡私心杂念百读不厌借坡下驴儿女情长篡党夺权草草收兵太平盛世将功赎罪刁钻古怪四方八面不识好歹得意之色十二万分弃如敝屣火上添油相煎何急洞察秋毫两虎相争弥天大祸稍胜一筹喃喃细语残兵败将悠游自在大吹大擂送旧迎新漫天开价蜚短流长聚讼纷纭一物不知深恶痛疾餐风露宿一孔之见屡次三番大谬不然贪小失大百足之虫轻于鸿毛于今为烈丢盔卸甲雍容典雅六根清净无从置喙排难解纷诗礼传家非分之想驻颜有术白手兴家宽大为怀以夷制夷后悔不及晓风残月金口玉言脉脉含情神不守舍戴高帽子丑态毕露崛地而起少安毋躁涕泪交加森严壁垒不足为据坦然自若酒囊饭袋相反相成急如星火妇人之仁夜不成寐新来乍到血染沙场不求闻达不生不灭不蔓不枝史不绝书撒豆成兵峨冠博带一抔黄土杀鸡骇猴首善之地饱经忧患脸红耳赤法不阿贵期期艾艾缩衣节食轻装简从所费不赀积毁销骨唾面自干浩浩汤汤真伪莫辨福无双至猜拳行令不无小补勇者不惧青灯黄卷官样文章转忧为喜心焦如焚一枕黄粱逢山开道意在言外宝马香车追根求源铁嘴钢牙借贷无门放纵不羁倏忽之间开国元老命里注定一笑一颦三宫六院金刚怒目余味无穷文采风流众口相传五里雾中老羞成怒天不作美犯上作乱知人论世数见不鲜言笑晏晏骨肉至亲整军经武天清气朗拒人千里绳锯木断打铁趁热艰深晦涩恒河沙数旁枝末节面如死灰不避艰险少不经事无隙可乘酒肉朋友闭门读书三拳两脚谆谆善诱以守为攻狼心狗肺过路财神霞光万道驰名天下离合悲欢亦复如是见利思义父母之邦万里长征血泪斑斑何足挂齿稀世之宝议论纷纭进道若退迁怒于人豺狼虎豹百废俱兴半文半白掎角之势别有天地惊慌失色大有可观要而言之恻隐之心栉比鳞次岁月不居无始无终夹枪带棒曲不离口旷世奇才香车宝马寓情于景狗屁不通弃旧图新深宅大院凭空捏造趑趄不前四肢百骸莫可名状截长补短痛入骨髓兔死狗烹哀兵必胜仰之弥高苦海无边别出新意形销骨立一日三省位极人臣荒唐无稽雪泥鸿爪存而不论临渴掘井生死不渝莫测高深东游西逛酒色财气寻章摘句开门揖盗文房四宝风月无边寝不安席纷纷攘攘再三再四从容自若安如泰山志大才疏油光可鉴斩关夺隘若明若暗瞒上欺下愧不敢当清闲自在剑及履及豪放不羁人情世态冷血动物囊萤映雪大得人心一口一声下笔千言贼头贼脑余音缭绕一往而深弥天大罪显露头角沉郁顿挫千金一诺争妍斗艳大喊大叫拉拉杂杂密不通风为人作嫁风流云散姑妄言之予取予夺滴水成河江天一色油光水滑万万千千蛇蝎心肠日月经天临机应变步人后尘索然寡味大发议论薪尽火传异香扑鼻抚今思昔兵多将广老之将至俯仰无愧言出法随巫山云雨再造之恩大中至正天差地远独往独来说东道西兵无常势不揣冒昧笔酣墨饱东摇西摆不容置辩乐而不淫百岁之后誓死不屈能者为师视死如生生财之道浪迹江湖东游西荡不测之忧加油添醋牛高马大爱财如命管鲍之交入地无门恩怨分明和光同尘骨肉离散顿足捶胸虱多不痒相机行事好善乐施宾客如云来者可追摇唇鼓舌含英咀华自我陶醉炼石补天安步当车昼伏夜行骨肉相残对症之药自我吹嘘自出机杼来回来去瞬息之间密密层层诱敌深入程门立雪风土人情人之常情杜鹃啼血饿虎扑食旧调重弹周公吐哺名重一时载沉载浮无人之地蓬生麻中富商大贾竖子成名一笔抹杀膏腴之地道路以目推三推四胸无点墨误入歧途舍己为公瘦骨如柴妙手偶得顾盼生姿放马后炮卓然不群诸恶莫作人弃我取浓眉大眼外方内圆杳如黄鹤酒后无德断线风筝十目所视芝兰之室吹牛拍马荦荦大者钻心刺骨无可名状三十六行鼎新革故小户人家尖嘴猴腮碎尸万段无所不晓谓予不信人间天上焚林而猎舍身为国无风起浪茫无头绪五行八作风行草偃适逢其会奇光异彩瓦釜雷鸣败军之将落落大方外刚内柔直认不讳急赤白脸众怒难犯白璧无瑕弃若敝屣仁义之师名山胜水白色恐怖昏头转向疮痍满目龙潭虎穴顺时而动皇天后土香火不绝沐猴而冠露水夫妻功高震主江河行地山南海北沧海遗珠油头粉面拈花微笑人面兽心抽刀断水嘻皮笑脸梅妻鹤子云中白鹤婆娑起舞人心大快捉刀代笔屏声静气表里一致深山幽谷焚琴煮鹤稗官野史花花世界恶声恶气不情之请流水无情万死不辞下车伊始长乐未央流离颠沛不违农时游目骋怀黯然伤神扬名四海天兵天将人情之常过门不入创巨痛深超凡入圣成败利钝东征西讨千依百顺追根问底血盆大口串亲访友耸入云霄进德修业盘根问底君子固穷过河卒子忍辱偷生有进无退八万四千衣锦夜行人心难测非同儿戏大题小做敬若神明罪魁祸首挂冠求去千难万苦小手小脚千姿万态鲸吞蚕食一误再误玉洁冰清视为知己不见经传一掷百万风吹云散克己慎行喟然长叹蚍蜉撼树知止不殆芙蓉出水转悲为喜大张声势断井颓垣风中之烛多言多语卖文为生民生在勤没轻没重持盈保泰清风两袖大放悲声视民如伤四时八节威风扫地一时三刻迟疑不定梦幻泡影慨然应允人来客往形只影单虎口逃生骄兵必败穷极无聊顾盼自雄以古喻今窥豹一斑传诵一时地覆天翻不识大体治丝益棼知命之年指腹为婚由衷之言绝路逢生甘居人后终成泡影临事而惧呵欠连天行成于思鸾凤和鸣口出不逊一蹴可几气喘如牛计上心头形格势禁险遭不测连战皆捷吉人天相犁庭扫穴安邦治国穿红着绿肆虐横行激昂慷慨鞍马劳顿爽心悦目取精用宏以古为鉴慷慨赴义中外合璧目无尊长假仁假义规行矩步漫天遍野眼明心亮穷山僻壤瞠乎其后麻姑献寿一无所求载舟覆舟民贵君轻选贤举能事出无奈小时了了星星点点骨鲠在喉和气致祥空谷足音文理不通孺子可教坐拥书城如坐春风乱臣贼子未为不可千秋万世头角峥嵘七步成诗迎神赛会丝竹管弦怀璧其罪天理昭昭纡尊降贵不徐不疾羽毛丰满黄口小儿临深履薄水碧山青易地而处残渣余孽留恋不舍开科取士漫无止境意义深长臧否人物仓皇失措牛之一毛履险如夷食言而肥成千成万历历可见求神问卜操纵自如老王卖瓜殚精竭力不知所言反哺之情三朋四友塞北江南目迷五色有案可稽挖肉补疮切磋琢磨出师有名饕餮之徒年高德劭江汉朝宗逐句逐字观者云集一隅之地观者如堵五马分尸旦夕之间欺人之谈进身之阶五短身材扬清抑浊刀光血影以管窥豹荒淫无道瓮声瓮气擒贼擒王不可言状亢龙有悔怨天怨地自由泛滥无功受禄放浪不羁鹅毛大雪毫无逊色风行水上高头讲章一言中的出于意外贫贱不移慨当以慷础润而雨名士风流抑郁寡欢听其自然肤如凝脂黄钟毁弃杳无人迹百折不屈千峰万壑忧谗畏讥见风转舵免开尊口夫贵妻荣存亡续绝一瓣心香踌躇不决百折千回乘隙而入面无人色青山不老黑白混淆富贵逼人口含天宪李广难封博学多闻知足不辱鬼头鬼脑初生之犊仰不愧天吴头楚尾半壁河山不差毫厘犀牛望月杯中之物杳无消息宠辱皆忘含血喷人牛头马面马前泼水诚心正意沦落风尘才德兼备田连阡陌天理人情百弊丛生可乘之隙万贯家财恩威并重玉液琼浆迟疑观望夙夜匪懈画栋雕梁寂然无声笨嘴拙舌一箭之地欲扬先抑吉日良辰朗朗乾坤肉眼凡胎求过于供青灯古佛铜壶滴漏泥古不化慷慨激扬装潢门面薄技在身目不忍视不关痛痒罚不当罪谈天论地名实相副不差上下关心民瘼睥睨一切母以子贵经纬万端惩一儆百梦笔生花草率从事酒绿灯红月圆花好知遇之恩略窥一斑奇花异卉好骑者堕左右两难人心叵测三心两意九死不悔飞珠溅玉出乖露丑天王老子大度包容翩翩公子心神恍惚人多口杂庐山真面鼻孔朝天一悲一喜避难就易活龙活现晕晕沉沉解民倒悬不知肉味报仇雪耻鸟尽弓藏小惩大诫饱以老拳权倾天下未竟之志手脚干净不改其乐大肆铺张刻画入微东扯西拉曲意迎合三寸之舌铁马金戈洒扫应对冯唐易老肉食者鄙识途老马天堂地狱仆仆风尘漫天叫价铁画银钩啼饥号寒涕泗横流饶有风趣日暮途穷负重致远徒托空言月白风清付诸一笑声气相通追风逐日教导有方苟且偷安相忍为国枭首示众久闻大名国富民安骇浪惊涛月晕而风吟风弄月雪里送炭如之奈何茫然若失翩翩风度半生半熟五劳七伤杯觥交错天不假年整旧如新东藏西躲开合自如风刀霜剑胶柱鼓瑟龙精虎猛性命交关半饥半饱不可胜计大地春回民膏民脂脸红耳热鬼话连篇惟精惟一恍如梦境迁客骚人人欢马叫威震天下吐气扬眉卑鄙龌龊心急如火鼻青眼肿一丘一壑老僧入定官官相卫勇冠三军信赏必罚憎爱分明一言兴邦桂子飘香以勤补拙离情别绪市井无赖悠悠荡荡量才录用不露锋芒宦海浮沉清新俊逸英姿焕发话里带刺有隙可乘风清月朗月满则亏百万雄兵举措失当民不畏死残汤剩饭好生之德不贪为宝喘息未定一命归西不服水土博采众议乐业安居酒醉饭饱富贵不淫宜室宜家言简意深陈陈相因缩头缩脑打躬作揖面有菜色桑间濮上偶一为之心旌摇曳引以为憾将功折罪片瓦不留丈二和尚扇枕温衾藏之名山王祥卧冰柔肠百转从宽发落音信杳无等因奉此生而知之明珠暗投秋月春风奉为楷模香草美人殿堂楼阁一路货色乐以忘忧因循苟且金鼓齐鸣嚣张一时男女老幼神闲气定允执厥中狂涛骇浪有负众望横眉怒目孤儿寡妇武艺超群搬石砸脚相时而动慎始敬终大人先生乱世英雄有财有势齐驱并进严于律已福地洞天寻幽探胜烽火四起光风霁月齐家治国亡国之音关山阻隔千古罪人昂头挺胸榆木疙瘩儿女之情餐风饮露无踪无影剜肉补疮清风朗月逸趣横生出敌不意怙恶不悛朝生暮死将本求利以心传心摧眉折腰治国安民味如嚼蜡涕泪交流吉凶未卜千古不朽拈花一笑神完气足贿赂公行却之不恭星月交辉聊备一格各有所短喜逐颜开过目成诵无边无垠日月无光凌云之志哀哀父母脚不点地求贤如渴荦荦大端门户之争一字之师安如磐石降尊纡贵南征北讨羊续悬鱼满脸春风绝世佳人颠簸不破急人之困为渊驱鱼竭忠尽智墙头马上相煎太急出师无名纵虎归山不咎既往存心不良毁誉不一万应灵药凤凰来仪傻头傻脑年深月久张皇失措卧床不起众寡悬殊言必有据不顾死活山鸣谷应国而忘家郁郁不乐一身二任瓜瓞绵绵胜友如云桃花流水枝节横生抚掌大笑残花败柳探赜索隐诗酒风流济困扶危知足知止永生永世苦心积虑济世安邦超然独立将门虎子竹篱茅舍臭名昭彰粉妆玉砌鸢飞鱼跃片瓦无存案牍劳形片言只字丰姿绰约春风雨露光焰万丈笔下生花豺狼当道别无长物涂炭生灵不厌其详丹青妙手叨陪末座犬马之劳没头没脸万古长存间不容发气壮如牛十年生聚损己利人道骨仙风推本溯源万事亨通腹心之疾齐烟九点告贷无门诸子百家骑马找马满坑满谷擦脂抹粉陌路相逢倾城倾国不知进退无头无尾卖身投靠不虞之誉粉妆玉琢骚人墨客一无可取扶弱抑强丹心碧血言近旨远傲霜斗雪子曰诗云抑强扶弱不立文字爱钱如命三三五五神工鬼斧秋风落叶万应灵丹挫骨扬灰信笔涂鸦沉思默想厚今薄古匹夫无罪洪福齐天铭记不忘泛泛之谈轻诺寡信群而不党百媚千娇淡妆浓抹落落寡合荒淫无耻悔之不及兵连祸结旧瓶新酒惊喜若狂万目睽睽相逢恨晚井井有序朝乾夕惕天随人愿兴致索然多嘴多舌旷古未有饮马长江群起效尤救灾恤患蚁穴溃堤穷愁潦倒穷形尽相不亢不卑前程万里历历可数信口胡言骂不绝口褒衣博带纲纪废弛应付裕如食而不化以身报国铮铮有声招降纳叛坚苦卓绝居无求安应对如流杀鸡吓猴天公地道举贤任能无事生事顺水顺风一字千钧乘热打铁超群出众取义成仁稳操胜算一代楷模福至心灵安内攘外你唱我和燕瘦环肥报应不爽呢喃细语穷寇莫追贪天之功现世现报不世之功手胼足胝一笔抹煞不可终日狂风怒号丛山峻岭隐恶扬善流水行云秀才造反行己有耻劈风斩浪出入人罪琴心剑胆不欺暗室后生小子曲突徙薪雨淋日晒韦编三绝沉滓泛起讷言敏行何足为奇耐人咀嚼出没无常一身是胆落拓不羁勃然变色奔走呼号反骄破满骨肉团圆北门锁钥人心惟危浅斟低唱大张挞伐与民更始逸兴遄飞仁民爱物济世安民残暴不仁袅袅娜娜倾盆大雨面红耳热久经风霜七折八扣独运匠心水月观音羚羊挂角百端待举仙山琼阁眼尖手快削职为民人中之龙风流潇洒康庄大道半新半旧世代书香没齿不忘咸与维新何足道哉白衣秀士弦外之意梨园子弟补偏救弊珍馐美馔非分之财看风使舵牵牛织女近在眉睫冷水浇头惊才绝艳尧天舜日一切众生至亲骨肉破玩意儿扬清激浊横槊赋诗如花似锦良知良能天地不容八府巡按公诸同好顺水行舟鼎足而三改名易姓里勾外连胸有丘壑万里鹏程力不能支怒形于色优胜劣败贻人口实达官显宦粗通文墨如是我闻绿叶成荫小试锋芒改过迁善惊喜交集不知其详授受不亲翻箱倒箧不古不今攻其无备不甘后人聪明一世老弱残兵依法炮制习非成是天理良心功名富贵一画开天水月镜花吴带当风七擒七纵勾魂摄魄连日连夜渔人之利如鸟兽散不安于室悔罪自新如芒刺背日丽风和存亡绝续见机而作无大不大无一不知无可不可不声不气一心一力无所不可天不绝人不日不月无天无日一事不知有一得一人不自安无大无小不上不落无一不备一人之交一死一生无恶不为不识之无无所不作一心一路百无一成万不失一一德一心一心一德无千无万百不当一有天无日不当不正无为而成百不失一一心无二人心如面不食之地一心一计无相无作无为自成有心有意无万大千人千人万一日之长一心一腹不识不知有一无二一手一足无所不容一成不易有己无人一家一火无动为大无空不入不当人子不问不闻如出一口百世一人老大无成不知所可老而不死知人之明有我无人一得之见不足为意百无一是同心一意乐不可言不言而信言而不信百不一存苦不可言不今不古一家之作出一头地一无长物不知所出一无所能一无所闻不了不当百无一能百无一失无情无义有口无行不直一文可心如意不可胜言不文不武以意为之口不应心心不应口文人无行无声无色无乎不可大有见地十不当一手不应心万死一生出有入无心上心下成人之善一生一代如无其事头一无二自出一家同心一力言不尽意成一家言一无所取无如之何一语中人天道人事不知高下不劳而成以一知万不经之语有声无气无所不备小小不言百死一生人一己百风行一世不绝如发见所不见文风不动不得不尔一得之功力不自胜春风风人一清如水不名一格心不由意不以为奇不得其所一身五心有文无行不臣之心有无相通百无所成百事无成无明无夜一虎不河口出大言无施不可神而明之不世之业不愧不作一家无二无为之治众口如一无所用之急人之难无所容心不经之谈不得其死一家一计一心同功言行若一无名之师人心所归不可胜道何所不有言不及行事不有余百不一遇不经之说一家之学不存不济高而不危一心同归贵不可言有年无月生生不已意气自如以心问心相生相成似有如无人不聊生计无所之故人之意一之为甚如天之福天下为家无尽无穷言不顾行无为自化言之有故无风生浪疾不可为一言千金天年不齐绝口不道成事不说一家之计不因不由人自为战不及之法一定不易一日万里日出不穷有嘴无心自然而然何所不为以不济可分文不名大天白日同德一心同心一德不足为法大辩不言有风有化天生天化相与为一落花无言风马不接不即不离知地知天无往不复天高地下一以当百有头无脑不根之谈不步人脚道在人为满不在意以言举人大方之家不齿于人安身之地无名火气一目之士不谋而同一败如水心不两用相门有相不知自爱言笑自如不根之论不易一字一字不易如手如足不通水火万人之敌一坐一起从天而下一定不移如不胜衣无地可容一世之雄天无二日见事风生见事生风三人为众一体同心一心同体不敢后人齐心一力言者不知有声无实无私有意天道无亲不知头脑不易之论行若无事一文如命神色不动人面狗心不好意思天生天杀时不可失一面之识无可如何无方之民大大落落以言取人人百其身义不生财东风人面情不自已无私之光不可胜举有死无二天长地老心知其意情同一家十死一生不知自量一日三月心小志大来日大难无地自处有事之秋无恶不造一脚不移天年不测百无一堪方外之人道不相谋如有所失半三不四直口无言百不获一百不一贷无如之奈言不由中一门同气将无作有不名一钱一钱不名兵出无名名高天下之死不渝一卧不起长春不老人众胜天了不可见言之有礼不丰不杀地平天成天成地平天平地成一口同声不得开交一见如旧言不达意难以为情不学无识目不知书人事不醒一言半语未知万一无敌天下自相水火名不虚得一面如旧不胜其苦一知半见万口一谈人强胜天一目五行无言可对书不尽言一身两头无旧无新万世一时死心落地胆大心小不相闻问不相问闻同日而言大失人望闻所不闻不因人热风云之志不解之仇不足轻重神色不惊不饥不寒一家之辞风云不测万世不易头面人物有气无烟一日万机人己一视一路风清有志无时千水万山一举万里一面之辞无千待万水火无交一步一鬼言是人非无形无影脸无人色纷纷不一心开目明其乐不穷千里之足风雨不测有头有脑不知所错千生万死为小失大高下在心言论风生好恶不同食生不化不讳之门不同戴天世道人情得人死力无风作浪不绝如带白头不终马如流水不值一笑无形之罪一生九死开口见心不测之罪一人有庆不期而然一表人物一代风流事无二成至人无梦视人如子小大由之乐而不荒好梦不长度外之人千金之家无往不克不拔之志两世为人罗之一目有才无命有口难分不阴不阳风门水口击其不意大谋不谋无家无室应天从人为德不终名不虚立白首之心一朝之患言之不预出其不备百世不易居之不疑无情无彩才大如海悲不自胜大人虎变百世之利不露神色不禁不由一言两语博而不精一举千里乘其不意千金之子半文不白目空一世战无不克名下无虚生花之笔不自满假一日之雅无所重轻不赏之功通同一气天夺之年一国三公急不可待积不相能高不可登不拔一毛无关大体心口相应合两为一事不师古为仁不富一偏之见乐不可极一时之权理所不容不恶而严无稽之言大节不夺美言不信信言不美流言风语书生之见移有足无格不相入难于上天心手相应以口问心天行时气以日为年书不尽意自作解人分文不直一面之雅不间不界行不胜衣一廉如水心满意得死而无悔死而无怨一尘不到风情月意画一之法千金一笑一笑千金有天没日计无所出意气自若大经大法功成不居一夕一朝一字不苟安心乐意不知起倒千古一时一龙一蛇色胆如天一以当十目不忍见画虎不成不期而同傲不可长心无二用不管一二心腹之交无动于中人自为政日月不居一毫不差归之若水出入生死出死入生入死出生后手不接一挥而成安心落意动不失时法出一门急如风火一反其道出奇不穷顺天从人一时之秀情深一往一字一珠金玉之言一不扭众变色之言一笔不苟意气相得心手相忘两意三心万口一词一朝千里语长心重不羁之民谈不容口如风过耳乐而不厌一迎一和出自意外反面无情无征不信自信不疑天命有归天假之年一重一掩自新之路一方之任不知利害一日三秋立人达人天与人归各不相谋一字一泪半面不忘不断如带耳后生风不避水火水火不避千里同风大吹大打千语万言因人成事无伤大体不测之祸耳食之言斗南一人迷而不反一目数行万夫不当不值一顾不绝如线独得之见无怨无德闻风而起青山一发秀而不实不可言宣以耳为目四时之气有目无睹在人耳目穷日之力一枝一节一天星斗疑行无成不讳之路千里之志横行不法语言无味无声无臭三夫之言同日而道百里之才道而不径十死不问孤行一意政令不一不顾前后同心合意水火不辞计无复之以一奉百一夫之用不了而了穷不失义开云见天云开见天置水之情称家有无头上安头大逆无道一还一报以人废言一日三复无虑无思无思无虑不法常可食为民天闭口无言流水高山立马万言日月如流众多非一无足重轻一命之荣不声不吭神意自若言之有序目不别视无情无绪言笑自若四战之地二心三意六神不安悔之无及日有万机一见了然独善一身不分青白等而上之心如金石牛口之下一相情原三十三天一世龙门若不胜衣草头天子天地长久不讳之朝春风一度一谷不登言外之味师心自是一饭之德一晦一明望云之情不直一钱不成三瓦通共有无通无共有动地惊天言行抱一道义之交不恤人言日下无双不羁之才不知甘苦不舞之鹤解人难得出人望外不可胜算专心一意风流千古通家之好不忙不暴强而后可无端生事至死不变浮而不实鱼大水小以一持万半面之交身无长处不悱不发心不由主张大其事百计千心知命不忧水清无鱼言必有中不急之务风木之思理之当然浮一大白闻一知十得失在人面是心非再不其然惨无天日金石之言何所不至百世之师门不夜关一顾千金笑不可仰酒地花天东山之志大名难居万口一辞生不遇时一射之地王公大人不经世故而今而后才气过人风前月下深文大义无边风月相因相生无颠无倒论世知人半解一知顺人应天顺天应人应天顺人不同流俗一口三舌面不改容人才出众不知高低脚心朝天安之若命出入无间言笑不苟困而不学一得之愚于心无愧一举三反千人所指天高日远当立之年人心丧尽眼高手生出言无状百口难分高下其手机不容发小往大来千载一日少气无力不郎不秀一寒如此心乡往之食不重肉食不重味一毫不苟地上天官兽心人面别作一眼得手应心杀一利百不挠不屈目无下尘口无择言出言有章胆大心雄乐成人美公明正大天从人原目无余子寡人之疾死而不朽寂若无人不胜其任一口同音心同止水无尽无休义不取容日不我与正身清心一步一趋以终天年无论如何无名之朴闻风而兴和而不唱一介不取局外之人执而不化得不补失不赞一词言不二价言行相顾一相情愿加人一等不挠不折千言万说明见万里口角生风不露形色知人下士半信不信杳不可闻杀人如草一谷不升百世不磨木人石心白头如新反水不收别有人间一隅之见视人如伤闻一知二变生不测终始如一无情少面腹心之患一线之路知命乐天心如古井日短心长无明业火话不相投以容取人不识东家目交心通一夫之勇素不相能一孔不达不可移易见可而进大行大市令不虚行一长半短见机而行力不胜任面如满月顿口无言人中龙虎安身为乐无风扬波白头而新惟日不足人生朝露水色山光一马一鞍小子后生不随以止一气浑成几不欲生人心归向出没不常人非物是漫不经意正言不讳比众不同一切万物风清月明于飞之乐其道无由不教而杀文丝不动不分玉石玉石不分直道而行一了百当武不善作行不副言锋不可当寡不胜众百年之业心如火焚用非其人死亡无日不教之教于家为国高下在口百事大吉清天白日天清日白义不反顾见风是雨尾生之信满而不溢不近道理出奇无穷走头无路瓮天之见一笑了事重气轻生眼花心乱积重不反不安其室执意不从心长力短花天锦地千里无烟观望不前举步生风一接如旧一偏之论夺人所好心如铁石一日万几风情月思独有千古风月无涯自业自得天高听下千兵万马风言影语一言半辞高下在手重足而立千里一曲一毫千里水远山长如日方中了不长进成千论万众虎同心不僧不俗皮相之见平心定气心平气定同年而语开心见胆恶不去善人急计生同德同心急不择言家破人离千秋人物胆大如斗待理不理别有心肠贼人心虚百无是处同利相死春山如笑心腹之忧安身之处笔头生花以力服人混然天成一日三覆地老天昏天从人愿惨无人理坐树不言高山仰之三星在天师心自用耻言人过一手托天不做不休一剑之任口耳之学白手成家在家出家臭不可当百中百发河不出图秘而不言不时之须高下任心痛心绝气无家可奔无妄之忧言必有物知小谋大大马金刀不奈之何渐不可长千古不磨高天厚地日以为常旷古一人心花怒发莫知所为智小言大高傲自大千里之任白黑不分情深意重下笔有神满坐风生道不举遗人心莫测乐山乐水日不移影胆大于身有加无已趁心如意百口同声忘年之好声气相求成日成夜不入时宜天年不遂极重不反头出头没巧不可接无虑无忧无妄之祸百年好事誉不绝口一脉同气密云不雨尽其所长兼人之勇贪而无信不食烟火全无心肝至当不易看人行事天下独步情不可却一寸赤心大缪不然以水投水风不鸣条乐天安命死里求生下笔如神知一万毕薄情无义愤不欲生流水落花水流花落心腹之病心腹之疾安然如故退有后言百喙如一有气没力热心苦口目不识书轻身下气见义当为万全之计了然无闻小异大同语不投机人怨天怒天怒人怨臣心如水无妄之福卑不足道一吹一唱终其天年一根一板一鼓一板一字一板同功一体归心如箭为德不卒目知眼见见笑大方礼无不答如狼如虎说地谈天无所措手同然一辞长年三老机事不密半低不高长安道上发短心长心长发短面色如土众心如城心到神知百舌之声云过天空计无付之无伤无臭千虑一得一长两短齐心同力风雨时若一之已甚当之有愧日慎一日半死半生命世之才水满金山目无三尺其味无穷无所依归马上功成言三语四语四言三破家为国不次之迁所当无敌同日而论有目共见玉成其事谲而不正勇而无谋以毛相马以水济水口不二价一日三岁四战之国雄文大手马尘不及天老地荒迷天大罪半面之旧不偏不党月明千里没世不忘无适无莫终天之恨出入将相言之过甚无与为比千载一时一时千载无迹可求一旦一夕当行出色百下百全身不遇时风雨如盘造言生事惨然不乐不足与谋化日光天有声没气河山之德上下同门三头两日同心断金不丰不俭略识之无无知妄作有国难投行不苟合谈论风生守正不回千金一刻一刻千金经世之才心如木石人死留名并为一谈独步一时轻薄无行平心易气时不我与清净无为不知世务有何面目将天就地济世安人疑事无功高门大户无肠可断目下十行轻薄无知漫不加意出言成章一字千秋直言无隐以大恶细一蹴而成成败论人快心满意家至人说身无择行死不改悔人欲横流经国之才无施不效云情雨意善自为谋不为已甚日长一线出口入耳肥头大面翻天作地一介之善疾恶如风遇事生风方面大耳玉关人老风雷之变浑然无知回天转地才大难用才气无双不染一尘一毫不染两头三面三头两面一丝两气人我是非降心下气一饭千金隐忍不言东风马耳马耳东风口角风情二心两意不登大雅目牛无全目无全牛绝世无双不易之典成算在心不习地土无何有乡马牛其风一牛鸣地行步如飞千载一合敌不可假低心下意良莠不一无德而称风行草从影形不离九流人物言听事行令行如流百折不移不期而会视日如年淡而不厌不择生冷不识一丁一丁不识重足一迹不知颠倒反眼不识理不忘乱风木之悲文似其人以一儆百寸心千古神不收舍以水救水山穷水绝老天拔地分毫不取见弃于人怨天忧人有本有源风雨不透文不加点风尘之变临难不避言文行远一长二短不茶不饭寂然不动无父无君月下花前一寸丹心风清月白戮力一心胆大心粗心粗胆大有以善处白日青天眼中有铁反手可得神兵天将得意忘言奋身不顾开心见肠不识泰山心如坚石血气之勇水尽山穷水穷山尽知名当世流言飞文世俗之见无翼而飞当世无双相知有素强作解人高才大德势不两存爱人以德没世无闻白头之叹同心合德一至于此无所可否虎不食儿功高不赏从风而服成己成物一缘一会情见于色事无常师忘其所以穷天极地必不得已一干人犯开云见日云开见日同声相求先得我心言无二价母难之日马壮人强人强马壮马耳春风将无做有心回意转意转心回变化不穷功成行满不绝若线一室生春计出万死以为后图云心水性归十归一余光分人举目千里专心一志相习成风长夜难明一蛇两头困而学之敌不可纵迷人眼目正正气气人极计生轻生重义重义轻生思所逐之后来之秀食不二味利出一孔兵不由将顾小失大化外之民仁义之兵风语不透思不出位无肠公子同声一辞行不从径要而论之所向无前片言一字同心叶力众口一辞一举两全安分知足食不求甘狗心狗行七大八小不习水土骨化风成百年之约高谈大论阒无一人雪月风花独有千秋轻死重气高情远意亡国之声以言为讳人急智生高才大学独行其道用心用意不遗寸长无私有弊不食马肝食不终味顿足不前就正有道前言往行有物有则真龙天子合胆同心同心合胆一介之才明教不变难乎为情用一当十攘人之美风虎云龙龙虎风云云龙风虎千里结言名山事业一日千丈春风和气乐而忘死言多伤行平地起家头破血出行不履危无了无休无休无了杜门不出风流罪过巴人下里无间是非食不充口无拳无勇风云月露月露风云神至之笔若有所亡无根无蒂避人眼目风举云飞不吐不茹林下风气千里神交杜口无言安心乐业一言半句恬不为意赞声不绝独异于人法无二门风车云马风马云车纯一不杂持之有故冰心一片举一废百五心六意不轻然诺不务空名天香国色公平无私怀土之情仁同一视迫不可待安心定志假力于人不痴不聋不愤不启心若死灰风行雨散语妙天下箭不虚发百岁之好有根有底方头不律无服之丧不愧下学开心见诚迷而不返信步而行一坐尽惊细大不捐言扬行举一双两好得失相半语重心沉无名之璞自出心裁千虑一失听其自流高名大姓高姓大名视同路人无昼无夜惊心夺目故入人罪信而好古犬马之力起居无时善气迎人一民同俗不足介意头足异所用天因地得马失马心术不端身心交病毛发之功有征无战天生地设云天雾地声气相投半上半下天随人原事半功百足高气强同心竭力出其不虞风车雨马如花似月目不苟视千岁一时视死若生名从主人不识起倒一钱如命半上落下好梦难成金石之交计无由出此事体大回生起死身无寸铁不可胜记不可胜纪心细于发风尘之会天假其年二三其意计不反顾不便水土别有心肝无颜落色成千累万语重情深一隅之说不安于位四方之志济人利物雨过天青重山复水错落不齐众心成城桃花人面善与人交道头知尾暮夜无知视若路人付之一叹言不逮意行易知难道大莫容一乱涂地无远不届白天见鬼来情去意改行为善三三四四空腹高心意出望外坐树无言九天九地周而不比天工人代心如寒灰垂手而得前古未有交口同声当家立事流血千里平治天下理不胜辞平地风波平地风雷口快心直口直心快公正不阿爱国如家一蹶不兴泪下如雨不次之位劳心苦思竹马之交反脸无情一纸千金明公正气耳食之谈东洋大海降心相从足高气扬善马熟人相安相受主一无适指日可下刻不待时量才而为通天达地言语道断人亡家破回天倒日万古长春烟花风月自相鱼肉奉如神明云散风流不夷不惠鬼神不测神鬼不测无根而固达人知命视民如子犬马之年白头相守民不堪命阙一不可不足齿数金石之功举世无敌众口同声日月重光浆水不交山眉水眼见义必为目不邪视重望高名身不由主善门难开风烛之年足足有余去就之分方寸不乱别出手眼无间可乘久居人下爱人利物转日回天东风过耳林下高风临难不恐以辞取人痛心入骨出言吐气千年一律划一不二无所回避自相惊忧不抗不卑江山如故皮相之谈一蹴而得重逆无道耳食之论事以密成雄视一世济世之才容头过身出神入定目不见睫言来语去无般不识无坚不陷未风先雨滔天之罪人生如寄千载一逢气义相投义气相投十风五雨十雨五风五风十雨远不间亲同心并力丹心如故决不待时天人共鉴多情多义尊无二上舍己从人举措不当自负不凡有本有原雨散风流赤心相待一秉大公足不履影山穷水断有家难奔扬扬自得药石之言眼穿心死人亡物在物在人亡死别生离月露之体进退无所心贯白日正色直言直言正色实与有力间不容息末如之何大本大宗弱不胜衣非意相干遂心如意像心如意任其自流金人之缄一弛一张违心之论众寡不敌自救不暇黄人守日多文为富八方风雨色如死灰心焦如火浑然自成马面牛头横草之功非分之念下笔成文言中事隐大明法度混然一体有嘴没心点水不漏一瞑不视多故之秋一力承当天道好还小德出入有借无还众人国士时无再来待时而动意气飞扬心惊胆落明发不寐黯然无色渺不足道赏不当功情见乎言万赖无声万世无疆鞭长不及情至意尽爱如己出自我作古不谋同辞两头白面长目飞耳高节清风清风高节丝发之功言从计行言行计从一知片解雷动风行万年无疆缄口无言直言无讳目无王法闻声相思冠绝一时枉道事人无名英雄白水鉴心流落失所不可造次昂头天外不堪其忧不蔓不支独行其是五色无主身远心近一介不苟玉堂人物一元大武同恶相求向上一路不忘故旧临危不顾神往神来不牧之地打死老虎没而不朽火海刀山万户千门即小见大不值一钱反身自问适以相成视下如伤名过其实自始自终惨不忍言天宝当年一念之误人心皇皇始终若一终始若一愤不顾身三头六面风言雾语江流日下不知寝食经国大业下车之始相去无几言出祸从从令如流辞不达意地北天南有枝有叶自作门户泛泛之人有头没脑国色天姿天姿国色立身扬名一般无二寻事生非若有所丧以白为黑以黑为白话不虚传判然不同罪当万死妙绝时人白首相知望尘不及八面见光一表人材施而不费混作一谈体大思精日来月往日往月来一诺无辞提心在口道山学海道高望重断无此理言语路绝千秋万古万古千秋望风而降黑天白日食不兼肉食不兼味天灾人祸人非土木百足不僵恩德如山轻言轻语功一美二徒乱人意靡然成风劳形苦心顺风而呼言听行从一索成男立身行己明公正道正明公道茫无所知无丝有线无有伦比神不附体中道而废东道主人巧言利口安如太山柔而不犯将门有将指不胜屈上雨旁风一朝之忿势倾天下不可奈何无功而禄末路之难意气扬扬有名亡实忘形之交水米无交一唱百和虎口余生十口相传别开一格毁不危身扫地无余一板三眼快人快事中立不倚别有风趣神头鬼面乐山爱水破死忘生傍若无人耳闻目见目见耳闻机变如神东风化雨道学先生天开地辟好天良夜狗行狼心狼心狗行得胜头回事在必行八斗之才千古一律千古一辙奋不顾命一字长城心照情交水明山秀水秀山明秀水明山重睹天日后悔无及入骨相思一波万波利不亏义千载一会青云万里方正不阿心雄万夫祸从口生一叶迷山百举百全朝不及夕独出己见开口见胆如石投水如水投石大计小用千生万劫一木难支鸡犬不安分形同气力可拔山至死不悟大杀风景风和日美人荒马乱生不逢辰一琴一鹤安闲自得兵无常形中心摇摇惊心破胆比年不登文无加点火热水深如鱼似水似水如鱼矢不虚发喻之以理才高气清报效万一九流百家心满原足危言正色正色危言气得志满气满志得志满气得轻身重义轻死重义转败为成不衫不履秀才人情水菜不交易子而食淡然置之气涌如山观机而作无背无侧名公巨人如梦如醉如醉如梦超然不群道高德重喜行于色一佛出世誓死不二谈议风生弱不好弄探口而出哑口无声法出多门精义入神默而识之异地相逢来去分明意得志满意满志得志满意得转海回天指天画地不羞当面血风肉雨乐道好古永世无穷日试万言安忍无亲风花雪夜马入华山根生土长食不累味好景不常计日而待耻居人下风举云摇大车以载不堪言状年高望重神仙中人云树之思声闻过情巧语花言家无二主不知痛痒从风而靡新学小生有教无类不修小节千了万当名声过实大张其词张大其词不识高低杀身成义无孔不钻文行出处走伏无地手不释书书不释手头高头低口角春风助人下石重气轻命言归和好心存目想大直若屈白首一节风吹马耳天下为笼久假不归神飞气扬死声活气金鼓连天乐不极盘七步之才河目海口不加思索不差毫发不忮不求百城之富不挑之祖安生乐业漠不相关闻风远扬贵人多忘立谈之间论议风生言行相诡法不徇情八荒之外无胫而行渔人得利闲言长语天之戮民无挂无碍三夫之对成家立计好为事端胸中无数无缝天衣久久不忘天夺之魄如履如临知己之遇山高水险大功毕成情理难容无衣之赋老成见到好语如珠不可摸捉如虎生翼有勇知方安闲自在同心共胆谈吐风生谈吐生风女大难留七事八事家无常礼马如游龙立命安身年头月尾并世无两毛发不爽生死肉骨质而不野势不可遏心照神交变化如神死有余罪秋风过耳志足意满积重不返穷大失居满舌生花信而有征千金一掷一篑之功天下莫敌相顾失色大喜若狂一丝不紊运用自如出鬼入神出入神鬼鬼出神入神出鬼入汗马之功神到之笔胸无成竹不识马肝鱼水相投动心骇目骇心动目道同义合授人口实薄寒中人才识过人耳目众多无如奈何友风子雨妙语惊人快心满志雨露之恩连理之木古调不弹古井不波一介之士千载一弹留连不舍楚天云雨天保九如昂然自得入井望天乐道安命喜见于色无毁无誉举止自若论千论万说千说万要害之地积以为常无胫而来先行后闻计出万全非常之谋胆大泼天家败人亡始终不易食指大动进可替不进退无门流落风尘虎狼之势出于意表十生九死作浪兴风不勤而获毕力同心同心毕力官官相为目不交睫头上末下时运不齐志高气扬经济之才漫天过海一笑百媚目光如鼠民生国计乌有先生言和意顺扫地以尽应变无方鱼水相欢遗风古道故旧不弃狗马声色声色狗马临难不惧落落难合出门如宾触目经心礼顺人情不费之惠山长水阔金风玉露观机而动作作有芒白首如新见景生情流风回雪正身明法听风听水易口以食百虑一致一致百虑眉目如画三年之艾无尤无怨欺人自欺地上天宫长夜之饮闻风破胆出语成章宁死不辱林下清风人非木石山高水低以火救火平地青云按兵不举明公正义议不反顾一高二低巧作名目冷心冷面水流云散舍己就人人怨神怒神怒人怨止谈风月十日之饮见几而作两两三三未形之患明若观火竿头一步马中关五海水难量问罪之师不识局面金石之计一字兼金深山长谷一喷一醒鼻头出火心灰意败以耳代目急不择路誓不两立从善若流一闻千悟千回万转九世之仇一发千钧白头相并一日九迁开诚相见人微望轻当头对面谈空说有富在知足心去难留扫地无遗汗不敢出三清四白百了千当千了百当得意扬扬扬扬得意欢若平生白日升天无任之禄不念旧恶无精打彩灰心短气一轨同风人来客去学究天人尺寸之地年谷不登坐视不救浪迹天下家道从容随人作计昂然自若教一识百有损无益物以群分妙处不传光前绝后绝后光前仁心仁闻余声三日行不由径三朝五日身轻言微身微言轻放言高论危言高论自相残害改是成非鸡不及凤清心少欲云心鹤眼仙风道气情见力屈逞心如意守正不阿心满愿足正名定分七生七死七死七生乐天任命爱生恶死学如登山朝不谋夕百依百从钻天入地心腹重患舍死忘生忘生舍死铁打心肠不劣方头方头不劣鱼米之地移天易日危言危行没世不渝自我作故金石可开心慌意急貌是心非一成一旅计无所施二分明月日月丽天石破天惊天惊石破死重泰山不言而谕斗升之水逐物不还手脚无措指日而待善善从长变化不测言近意远口腹之累见神见鬼非异人任望风而靡三长四短七言八语面面相看一言丧邦家散人亡没没无闻罪应万死文过其实托之空言在色之戒目成心许下马看花心寒胆落人取我与不敢自专丧家之狗里出外进岁月如流不厌其繁大胆包身语短情长无遮大会水阔山高无耻之尤寿满天年日月交食千思万想马如游鱼行踪无定星前月下一命归阴茫然不解死心踏地以人择官自取其祸心惊肉战出敌意外风趣横生论心定罪出言吐语千头万序以鹿为马黑地昏天天昏地黑一坐皆惊为恶不悛以类相从百忍成金能不称官顿腹之言不复堪命骇人闻见理所必然贵人善忘迷而知反见义敢为用心竭力法海无边贫而乐道鸡犬不闻祸福无门无可置辩束身自好日引月长为法自弊同声共气一路福星千方万计人材出众各行其志魂飞天外国无二君弦无虚发独木不林临文不讳声求气应声应气求坐不重席如痴如梦玉成其美乐善好义心荡神摇无际可寻断发文身文身断发下愚不移读不舍手正正之旗国士无双仁人义士容膝之地束手无计高山景行脆而不坚大请大受坐不安席长生久视掠人之美腹心相照功高望重深情厚意坐不垂堂神情不属音容如在乐善不倦东南之美致之度外以古非今同明相照名垂万古信口开合功盖天下改恶为善意合情投顺天应时应天顺民满座风生一索得男丧明之痛目动言肆一坐尽倾择善而行坚执不从辞不达义居不重席甘败下风摸头不着众所共知法无可贷春风野火张大其辞亲上成亲如醉如狂会家不忙仁人君子适如其分如蹈水火市道之交明堂正道问十道百无可比伦百巧成穷招是生非破瓜之年日久年深神醉心往守节不移大题小作小题大作渺无人迹格杀不论退如山移羞面见人河清三日一发破的奇想天开千灾百难流落天涯犬马之报作贼心虚秘而不露解衣衣人当行本色暗箭中人邪不干正河门海口以法为教分毫不爽计出无聊东流西上无毛大虫风信年华白发丹心计日可待以石投水以水投石急于事功使心别气久归道山淡水交情一吠百声风言醋语得马生灾负手之歌直言正论无计可奈天机云锦马上墙头绝色佳人错落高下日久月深枝大于本骇目惊心惊心惨目惊心骇目白首不渝苟且之心无须之祸暗淡无光天道宁论天灾地变指日成功马龙车水马水车龙计日以待废然而反明月入怀一差半错出文入武入文出武百二河山百二山河祸福之门克肩一心桑中之喜小受大走末大不掉登高一呼参天两地鸡犬不惊坐卧不离意气高昂变危为安多言数穷绝世独立汗马之劳百折不摧地下修文后福无量铁笔无私金石之坚金石不渝同恶相济身首异地现钟不打学无常师自弃自暴古貌古心愧悔无地面如灰土意前笔后面墙而立墙面而立朗月清风金声玉色日月入怀成年古代胆破心寒破胆寒心观往知来小己得失盘石之安无党无偏无咎无誉无偏无党并日而食面面相睹众流归海不主故常鼎分三足鼎足三分三分鼎足天生尤物面如冠玉高门大屋触目伤心矢石之难足不窥户掩其不备反风灭火突如其来以老卖老低首下心言行相副代马依风长安少年协心同力意气洋洋马去马归道合志同道同志合天崩地解亡不待夕丘山之功万绪千头名德重望祸福相生分形连气恩有重报分三别两泼天大祸各安生业身退功成论辩风生七相五公春雨如油黑天墨地漫地漫天一柱承天一呵而就作言造语人浮于食柔声下气词言义正进退为难一肢一节通风报信五花杀马无名孽火爱人好士德容言功德言容功后进之秀无幽不烛察己知人五言长城云交雨合盛水不漏一表非俗杜绝人事计行言听言听计行不可枚举日东月西持人长短百计千方有始有卒力学不倦弃之度外意在笔前超然自得道不拾遗倍道而行安若泰山行不逾方无可比象汗颜无地灿然一新海水群飞先声后实谈言微中马上看花海内无双色胆迷天匪石之心犬马之养百尺无枝如龙似虎足兵足食足食足兵出尘不染月下老儿不爽毫发毫发不爽以文乱法计然之策钟鼓之色覆亡无日千载一遇一班一辈二童一马自拔来归百载树人溢美之言七足八手一支半节寸地尺天日中为市万别千差寸草不留相待如宾名同实异异名同实四分五落爽然自失兵车之会千古独步学老于年生公说法不避汤火白日作梦风景不殊不可乡迩未足轻重断决如流决断如流不拘细行生众食寡视财如命风雨如磐安于一隅云净天空日饮无何百战百败惟所欲为能言快语饭来开口风情月债同盘而食轻言肆口说是道非计出无奈遮人眼目举止不凡秋高气和通天彻地恩山义海义海恩山得马折足以养伤身飞短流长飞流短长没世无称二三其德贪生恶死文不对题一斑半点岁不我与出世离群北道主人赤心报国时望所归不亦善夫狗眼看人门生故旧人神同嫉天覆地载眼空四海机难轻失南山可移无束无拘大贤虎变正始之音行师动众酒色之徒恶居下流众少成多百巧千穷称心快意诗以言志路绝人稀二姓之好极天际地冤天屈地不逞之徒不轨之徒情投意和楚楚可人东南之宝富家大室富室大家一命鸣呼救民水火心劳意攘罪不胜诛遗笑大方半间不界敬事不暇铁案如山西山日薄三命而俯白日见鬼心往神驰众口交传另开生面吹灰之力洗心回面抚心自问所在皆是孤行己意死中求活临风对月门无杂客海北天南责有所归倒悬之苦流水桃花钟鼎之家不废江河山遥水远水远山遥义形于色安身乐业齐心并力文献之家邪不敌正水米无干五行俱下夷然自若德胜头回胆战心摇南风不竞灯火万家龙断之登回山倒海名垂后世一齐众楚进退无路志在四海朝生夕死飞眼传情手高手低将相之器山寒水冷上好下甚成仁取义盖世之才万代千秋公是公非气壮河山虚己受人三分鼎立作古正经拖人下水渊源有自黑天半夜惊心骇神四至八道黑天摸地怀柔天下心忙意急无计所奈分毫不值缩地补天正直无邪胸有成算钟鼎人家画地成图哄动一时游谈无根临财不苟一至于斯儿女成行正色敢言祸中有福含笑入地恭而有礼不矜不伐计然之术信而有证雷令风行悬车之年大法小廉小廉大法流移失所情急智生智小谋大言与心违二满三平三平二满美人香草大含细入回山转海呼天叫地西风落叶爱才如命目空余子言高语低君命无二言方行圆意在笔先衣食不周不知纪极切切在心家藏户有眉花眼笑树上开花心忙意乱意乱心忙日月其除百下百着防不及防口坠天花眉语目笑鼎足而居无平不颇家成业就巧立名色虎步龙行龙行虎步看人眉眼华不再扬放心解体边尘不惊苗而不秀无偏无倚甘心情原心甘情原艰难玉成靡然从风国之干城一泻万里水到鱼行堂堂一表一表堂堂欣然自得笑傲风月口如悬河三老四少万家生佛日丽风清逐日追风兵不厌权奉公不阿不哼不哈数往知来倒打一瓦面无惭色令人注目久要不忘四海承风出山泉水伤心惨目交淡若水交臂失之不壹而三反间之计日异月新月异日新马不解鞍神龙见首短中取长一隅三反亲如骨肉高人逸士轻言寡信千依万顺石赤不夺胆战心寒心寒胆战言出祸随急风暴雨过时黄花穷而后工改行从善以功补过风起水涌一叶报秋覆地翻天魂不负体安危相易十发十中两相情原确然不群十光五色风云变态忿不顾身千回百折面若死灰费力劳心独行独断掩口而笑胸有成略触目如故佳人才子北风之恋天空海阔力小任重七开八得明赏不费重手累足家累千金穿井得人正言厉色谈过其实计将安出有女怀春知过能改两虎相斗多情多感一床两好舌桥不下如日方升花朝月夜月夜花朝吃着不尽一字连城轻薄无礼风轻云净口多食寡沉重寡言车在马前安国富民富国安民心劳日拙情深骨肉东山复起地角天涯天涯地角誓同生死千古奇闻英声欺人流水游龙眼内无珠金针度人国耳忘家点头会意众好众恶竹马之友口耳相承唯所欲为火烛小心迎风待月犬马之疾之死靡二慈明无双顺风吹火心荡神迷急功好利不可向迩泣不可仰古井无波高情远致言无伦次不落边际独是独非宾来如归谋为不轨千思万虑积重难反言信行果言行信果如虎得翼东流西落十行俱下出云入泥人生若寄视死若归情同骨肉平步登天分寸之末妙想天开超世之才无其伦比以恶报恶披发入山出浅入深方寸万重孤行己见人手一册问牛知马妖不胜德同恶相助十寒一暴一暴十寒高义薄云红情绿意强食自爱流口常谈秋月春花视同一律今雨新知旧雨新知计不返顾亡国大夫貌合心离高飞远举天渊之隔晏然自若怡然自若眼花耳热龙神马壮神龙马壮秋色平分多鱼之漏极往知来平地登云危如朝露表里相应从井救人信守不渝乐此不倦无涯之戚转败为胜明来暗往百计千谋百谋千计哀感天地四海他人阿其所好首身分离因风吹火退食自公作金石声情见势屈为人说项政清人和无病自炙含糊不明以水洗血救过不暇出死断亡腹饱万言风清弊绝胡行乱为不宁唯是百怪千奇鸡鸣而起色若死灰万籁无声金石交情交浅言深误作非为流言惑众漫天遍地口齿生香白华之怨头足倒置指天为誓旁门小道城下之辱持平之论快意当前地主之仪死生存亡林下风度林下风致长恶不悛言重九鼎置之高阁云程万里泣下如雨五行并下移天换日道长论短道长争短论长道短论短道长说短道长五谷不升同类相从九流十家水宿山行触手生春备多力分心旷神飞面面相窥神飞色舞七上八落三战三北当家立计忙中有失另有洞天桂玉之地河鱼之疾无疆之休善刀而藏尽欢而散千里犹面低回不已量如江海文人墨士如牛负重执迷不反贪墨成风遗害无穷倚马千言未达一间寸铁杀人疾言怒色万载千秋老朽无能百衣百随家给人足人给家足人足家给斯事体大罪不容诛恬不为怪无胫而至拔地摇山鬼功神力用非所学轻财重义重财轻义重义轻财求名夺利坐食山空了了可见背前面后性命关天事过情迁来好息师无所畏忌大处落墨独步当世转败为功达地知根膝行而前头足异处马翻人仰马仰人翻灰心丧意堂皇正大正大堂皇如临深谷金石良言水中捉月一泻百里杳无信息平地起雷蝉不知雪不凉不酸朝不虑夕以言徇物上下交困众人广坐下笔成章水流花谢痛心切骨出奇取胜以古方今各从其志自崖而反遗落世事假人假义随风而靡迥不犹人变态百出畅所欲为打人骂狗冷语冰人点石为金日就月将盖不由己士死知己各有所职一面之款扫除天下闭门不纳惹事生非寸步千里改恶行善良工苦心良工心苦轻财好义直上青云好善恶恶沧浪老人通前至后恩深义重义重恩深一岁三迁情深友于相惊伯有黑家白日灰头土面利己损人迟疑不断茶饭无心以词害意百顺百依遗祸无穷半痴不颠地动山摧家破身亡神清气朗多方百计暗昧之事雨顺风调引风吹火八字打开言提其耳龙行虎变雅人深致惨不忍闻连枝同气分情破爱钳口不言屈高就下食不充肠民心不壹眉头不伸补天柱地广文先生不擒二毛安如盘石知情达理假人辞色事败垂成俗不可医相克相济一行作吏一呼百诺金人缄口缺食无衣言行不贰言行不符同类相求强自取折弱水之隔披心相付身当其境高才绝学顾而言他移山回海至大至刚流风余俗诗礼之家面壁功深奉公如法七日来复一匡天下足衣足食三迁之教平头正脸明白了当身无寸缕肤受之言飞鸟依人一鳞一爪当家立业宾入如归外合里应材大难用乐尽悲来肝胆过人千了百了恶言厉色议论风发今月古月龙言凤语忠心贯日高明远识敢不承命人事代谢目光如豆一差二错天高地迥道头会尾深山穷谷入理切情逢君之恶千古绝调无其奈何耳听心受犬马之诚是非口舌小枉大直积甲如山黄梁一梦有增无已凭白无故在官言官大智如愚白眼相看登山临水临水登山风平波息四百四病不分皂白皂白不分金人三缄壶中天地无拘无碍横眉立目贻笑后人顾复之恩俭不中礼安国宁家名流巨子日旰不食累教不改面是背非渺无人踪阒其无人吾自有处先来后到荆山之玉万死犹轻多历年所求全之毁诗礼人家楚囊之情大事铺张焕然如新河清人寿得不酬失自树一帜反经合道云泥之差家见户说开眉笑眼遂心满意沉重少言持正不阿易子而教胆壮心雄知来藏往如丘而止放龙入海摸门不着画地而趋眉头眼尾中流一壶十字路头革心易行利时及物能言快说易于反手两相情愿东南之秀急不择途孤傲不群多情善感名正理顺冷言热语日出三竿一式一样志盈心满寡情薄意人穷智短分形共气九鼎一丝高见远识高识远见贼人胆虚转斗千里贪求无已盖世无双暗弱无断分心挂腹点金成铁以义断恩竿头日上没法没天火山汤海七行俱下洞如观火投传而去切骨之仇思断义绝舟水之喻灾难深重于安思危礼先一饭海不波溢切理会心高人雅士路断人稀不壹而足一代文宗望表知里倒悬之急风和日暖和风丽日日和风暖日暖风和未可厚非日月合壁破浪乘风不堪造就身名两泰失时落势刑余之人深入显出人微权轻枉己正人耳视目食目食耳视以求一逞深情底理先断后闻井中求火碧海青天犬马之决反覆无常善财难舍养虎自残朝不保暮门无杂宾金城千里逸群之才六合之内树高招风有眼如盲铁板不易急痛攻心一笑倾城大煞风趣大工告成事与心违格杀无论没世难忘付之度外分甘同苦未明求衣东山高卧高卧东山十日并出一暝不视守正不挠反治其身累足成步前古未闻动魄惊心金马玉堂玉堂金马通功易事不追既往晚节不终霜露之思认影为头优游自如白黑分明规求无度一劳久逸百顺千随千随百顺莫逆于心分毫无爽铁肠石心铁心石肠求生害仁才高行厚悬若日月急于星火败化伤风伤风败化行古志今时来运来如饥如渴如渴如饥半筹不纳意兴索然草靡风行风行草靡惠然之顾意马心猿口是心苗豁人耳目黄泉之下开山老祖见始知终改过作新三头八臂天高听卑以意逆志生灵涂地遗物识心进退无依火光烛天牙白口清漫天盖地乌天黑地分风劈流后海先河先河后海千差万错戴天履地承上起下束上起下言从计听沉吟不语结不解缘北门之管东风入律甘之若素直权无华奉行故事旁门外道敖不可长忍心害理格高意远网开三面天地经纬天经地纬疏不间亲忠不避危日高三丈一嚬一笑游戏人世手高眼低道远日暮日暮道远醉死梦生金石之策人命危浅一表非凡落荒而走人微言贱伤心疾首有目共赏鸡犬无惊望断白云破愁为笑痛深恶绝防意如城度日如岁流脍人口肉山酒海清耳悦心患至呼天神工天巧操身行世重厚寡言厚生利用利用厚生果于自信仁言利博闳大不经连明连夜师老兵破没世穷年肆行无忌官止神行悍然不顾千载一圣当面错过间不容缓间不容缕师直为壮完事大吉移山倒海以日继夜以夜继日以往鉴来云锦天章一曲阳关野无遗才同垂不朽神安气集离山调虎高举深藏不期修古有根有苗百依百随观过知仁观化听风万贯家私狐不二雄避世金马胡言乱道表里相济表里相依同业相仇掩其无备花信年华兴兵动众胡作乱为乱作胡为深山穷林卧不安席以强胜弱明如指掌三星在户不刊之论不刊之说昏庸无道万世流芳寸丝不挂计尽力穷计穷力尽八难三灾三灾八难兼爱无私生关死劫成双作对无地自厝下气怡色天壤之隔劳民动众安土重旧坐失事机情天孽海一壶千金祥风时雨疑误天下神摇意夺点金无术九牛一毫自相惊扰画虎成狗龙胡之痛云天高谊坐上琴心一反既往井然有条蛮来生作肝心涂地不得要领釜中之鱼星行夜归出公忘私铁心木肠高唱入云山河表里坐不窥堂骄兵之计形影自守终始不渝故步自画百年之柄呼天号地独步当时当家作主作法自弊面红面绿直言取祸得胜回朝诸色人等半半路路余风遗文食方于前今来古往金兰之交随声是非兵不雪刃才高意广换日偷天作歹为非春花秋实下气怡声怡声下气运之掌上罪人不孥鞭不及腹疾首痛心痛心病首横三顺四道无拾遗古是今非是古非今","t":"挨01艾01爱01皑01唉01哀01暧01碍01隘01安03按03黯03暗03岸03鞍03案03昂04嗷05傲05熬05敖05拔06八06跋06霸06巴06把06罢06百07白07摆07拜07败07柏07稗07斑08半08班08板08扮08办08搬08棒09邦09榜09绑09保0a抱0a暴0a包0a饱0a宝0a豹0a报0a鲍0a褒0a背0b北0b杯0b备0b倍0b悲0b悖0b碑0b辈0b卑0b本0c奔0c笨0c崩0d比0e必0e弊0e避0e璧0e臂0e壁0e鼻0e闭0e彼0e筚0e笔0e毙0e毕0e碧0e逼0e敝0e妣0e鄙0e遍0g变0g辩0g鞭0g边0g辨0g表0h镳0h标0h彪0h膘0h别0i鳖0i彬0j宾0j滨0j兵0k冰0k并0k病0k柄0k屏0k秉0k波0l博0l勃0l礴0l拨0l薄0l驳0l伯0l剥0l不0n步0n布0n卜0n补0n捕0n哺0n怖0n擦0o彩0p裁0p财0p才0p材0p采0p猜0p惨0q残0q惭0q餐0q灿0q蚕0q苍0r藏0r沧0r仓0r操0s草0s策0t测0t侧0t恻0t册0t参0u层0v曾0v茶0w差0w姹0w察0w插0w查0w柴0x钗0x拆0x豺0x产0y缠0y蝉0y馋0y蟾0y长0z常0z畅0z偿0z场0z肠0z伥0z唱0z怅0z娼0z猖0z潮0A巢0A嘲0A超0A车0B彻0B掣0B扯0B沉0C趁0C称0C陈0C忱0C晨0C尘0C臣0C辰0C成0D承0D城0D瞠0D乘0D诚0D惩0D程0D骋0D逞0D持0E驰0E吃0E尺0E迟0E嗤0E赤0E叱0E齿0E痴0E耻0E弛0E魑0E踟0E翅0E侈0E冲0F忡0F宠0F崇0F充0F虫0F踌0G抽0G愁0G仇0G筹0G臭0G酬0G丑0G出0H触0H楚0H处0H初0H绌0H除0H怵0H雏0H锄0H础0H传0J川0J穿0J喘0J串0J舛0J船0J窗0K闯0K创0K疮0K吹0L垂0L捶0L炊0L春0M蠢0M唇0M纯0M绰0N龊0N此0O辞0O词0O次0O疵0O慈0O刺0O从0P葱0P聪0P匆0P丛0P凑0Q猝0R粗0R簇0R促0R醋0R蜡0R窜0S篡0S瘁0T萃0T催0T摧0T璀0T悴0T脆0T寸0U存0U错0V措0V挫0V蹉0V磋0V厝0V大0W打0W达0W答0W瘩0W待0X贷0X代0X呆0X戴0X歹0X殆0X逮0X带0X袋0X惮0Y胆0Y旦0Y担0Y弹0Y眈0Y殚0Y单0Y淡0Y丹0Y当0Z荡0Z挡0Z党0Z到10道10叨10导10蹈10盗10倒10刀10得11德11登12等12灯12凳12地13底13滴13的13敌13弟13低13蒂13帝13砥13第13堤13电14颠14典14点14殿14掉15调15雕15吊15貂15刁15迭16喋16叠16蝶16定17鼎17钉17顶17仃17丁17丢18动19东19冻19栋19懂19洞19斗1a抖1a豆1a度1b独1b睹1b肚1b牍1b毒1b赌1b蠹1b读1b杜1b堵1b犊1b断1c段1c短1c端1c缎1c对1d堆1d队1d盾1e顿1e遁1e沌1e钝1e咄1f多1f夺1f躲1f舵1f堕1f恶1h额1h讹1h扼1h遏1h阿1h噩1h婀1h饿1h峨1h鹅1h恩1j二1k耳1k迩1k而1k尔1k儿1k贰1k发1l法1l伐1l乏1l罚1l翻1m饭1m反1m返1m烦1m繁1m泛1m犯1m番1m幡1m范1m凡1m贩1m访1n方1n放1n防1n芳1n非1p飞1p沸1p费1p匪1p废1p肺1p肥1p吠1p蜚1p奋1q纷1q焚1q分1q愤1q粉1q忿1q芬1q棼1q丰1r风1r蜂1r凤1r逢1r讽1r峰1r缝1r封1r锋1r奉1r烽1r冯1r佛1s否1t赴1u伏1u斧1u复1u服1u富1u负1u釜1u敷1u覆1u扶1u付1u浮1u腑1u腹1u抚1u妇1u肤1u幅1u俯1u福1u缚1u夫1u拂1u附1u父1u赋1u府1u芙1u副1u符1u尬1v改1w赅1w概1w盖1w感1x干1x赶1x肝1x敢1x甘1x竿1x刚1y纲1y钢1y高1z告1z膏1z各1A格1A阁1A戈1A隔1A歌1A革1A割1A个1A根1C亘1C耿1D更1D梗1D供1E公1E工1E共1E功1E攻1E觥1E恭1E弓1E宫1E拱1E躬1E苟1F垢1F勾1F狗1F钩1F鼓1G顾1G固1G骨1G古1G故1G孤1G沽1G谷1G蛊1G姑1G辜1G股1G瓜1H刮1H挂1H寡1H剐1H怪1I拐1I关1J惯1J观1J冠1J官1J贯1J管1J鳏1J光1K广1K逛1K归1M贵1M规1M鬼1M柜1M轨1M诡1M桂1M晷1M滚1N衮1N国1O果1O过1O裹1O锅1O哈1P海1Q害1Q骇1Q骸1Q汗1R酣1R含1R寒1R喊1R悍1R汉1R邯1R鼾1R憾1R沆1S浩1T好1T豪1T毫1T号1T嚎1T皓1T何1U合1U和1U赫1U荷1U河1U壑1U阖1U鹤1U喝1U涸1U貉1U呵1U黑1V恨1W狠1W恒1X横1X哼1X轰1Y红1Y哄1Y鸿1Y虹1Y宏1Y洪1Y闳1Y后1Z厚1Z喉1Z猴1Z吼1Z户20乎20呼20惚20互20虎20湖20忽20胡20护20狐20扈20囫20糊20怙20壶20化21花21哗21话21华21画21猾21滑21划21怀22坏22槐22环23缓23焕23患23欢23幻23奂23唤23寰23还23宦23换23恍24荒24黄24惶24皇24煌24慌24肓24簧24谎24讳25会25挥25毁25回25灰25绘25晦25恢25悔25惠25诲25秽25慧25荟25辉25喙25晖25卉25贿25昏26浑26混26魂26诨26婚26获27货27火27惑27活27豁27祸27霍27伙27计2a急2a及2a悸2a记2a继2a机2a几2a济2a集2a迹2a际2a既2a岌2a绩2a己2a纪2a鸡2a吉2a骥2a击2a棘2a积2a疾2a忌2a激2a饥2a极2a姬2a藉2a寄2a嫉2a讥2a畸2a羁2a玑2a挤2a鲫2a寂2a技2a给2a唧2a稽2a戟2a即2a佶2a掎2a假2b价2b家2b戛2b驾2b加2b甲2b嫁2b贾2b嘉2b夹2b佳2b坚2c见2c艰2c尖2c建2c鉴2c剑2c渐2c箭2c茧2c监2c兼2c简2c间2c荐2c健2c奸2c缄2c俭2c贱2c践2c降2d江2d将2d匠2d奖2d讲2d缰2d僵2d疆2d浆2d脚2e交2e绞2e角2e教2e焦2e叫2e较2e矫2e娇2e骄2e狡2e胶2e睫2f截2f竭2f接2f戒2f解2f界2f洁2f街2f皆2f节2f捷2f劫2f借2f揭2f结2f桀2f诫2f孑2f届2f杰2f嗟2f阶2f紧2g进2g尽2g津2g金2g锦2g禁2g近2g谨2g今2g筋2g斤2g噤2g襟2g巾2g精2h惊2h兢2h井2h境2h径2h睛2h静2h敬2h经2h净2h泾2h镜2h景2h鲸2h竞2h荆2h迥2i炯2i久2j就2j救2j九2j咎2j酒2j旧2j纠2j鸠2j臼2j举2k局2k拒2k聚2k据2k居2k鞠2k炬2k惧2k句2k矩2k掬2k具2k踽2k巨2k踞2k拘2k卷2l倦2l捐2l绝2m觉2m决2m爵2m崛2m嚼2m谲2m军2n钧2n君2n均2n开2o忾2o楷2o慨2o看2p侃2p堪2p坎2p慷2q抗2q亢2q伉2q康2q靠2r可2s刻2s客2s科2s颗2s渴2s克2s溘2s苛2s恳2t铿2u坑2u吭2u空2v恐2v孔2v扣2w口2w寇2w叩2w哭2x苦2x枯2x窟2x库2x夸2y胯2y脍2z快2z宽2A款2A眶2B狂2B旷2B框2B况2B愧2C溃2C睽2C聩2C篑2C岿2C亏2C窥2C喟2C困2D坤2D阔2E辣2F拉2F来2G赖2G睐2G滥2H澜2H烂2H揽2H蓝2H兰2H懒2H锒2I朗2I浪2I狼2I琅2I郎2I劳2J牢2J老2J唠2J乐2L泪2M类2M雷2M累2M擂2M垒2M冷2N愣2N力2O例2O理2O厉2O立2O利2O离2O历2O里2O雳2O礼2O栗2O漓2O励2O丽2O唳2O吏2O李2O俐2O枥2O犁2O梨2O厘2O连2P廉2P脸2P恋2P怜2P炼2P敛2P良2Q量2Q两2Q踉2Q粮2Q梁2Q凉2Q魉2Q亮2Q粱2Q料2R寥2R了2R燎2R聊2R烈2S裂2S咧2S列2S猎2S劣2S淋2T琳2T临2T鳞2T粼2T林2T凛2T邻2T令2U另2U瓴2U岭2U灵2U零2U领2U铃2U伶2U玲2U绫2U凌2U羚2U流2V留2V柳2V六2V溜2V龙2W聋2W珑2W笼2W漏2X楼2X屡2Y路2Y绿2Y禄2Y虑2Y缕2Y律2Y履2Y碌2Y庐2Y褛2Y辘2Y炉2Y露2Y戮2Y鹿2Y吕2Y录2Y驴2Y旅2Y乱2Z卵2Z鸾2Z略30掠30论31伦31纶31沦31络32落32洛32荦32罗32马33骂33麻33妈33埋34卖34买34蛮35满35漫35瞒35慢35忙36盲36芒36茫36茅37茂37冒37毛37貌37卯37美38昧38每38没38媚38眉38寐38媒38梅38门39扪39闷39蒙3a梦3a盟3a懵3a萌3a孟3a猛3a迷3b弥3b靡3b秘3b密3b米3b面3c免3c勉3c绵3c妙3d秒3d缈3d渺3d苗3d灭3e民3f泯3f敏3f名3g明3g命3g鸣3g酩3g冥3g铭3g谬3h莫3i默3i脉3i摩3i沫3i模3i漠3i寞3i墨3i末3i磨3i抹3i摸3i秣3i陌3i瘼3i缪3j谋3j目3k慕3k木3k母3k睦3k墓3k暮3k幕3k沐3k拿3l纳3l耐3m奈3m鼐3m难3n南3n喃3n男3n囊3o恼3p挠3p闹3p脑3p讷3q内3r能3s你3t拟3t旎3t逆3t泥3t呢3t年3u念3u拈3u鸟3w袅3w捏3x蹑3x臬3x孽3x宁3y狞3y扭3z牛3z忸3z弄3A浓3A农3A怒3C女3C奴3C驽3C孥3C暖3D虐3E诺3F娜3F偶3G呕3G藕3G怕3H耙3H爬3H排3I牌3I拍3I派3I湃3I盘3J盼3J判3J攀3J胖3J叛3J磐3J旁3K滂3K庞3K傍3K庖3L抛3L跑3L刨3L炮3L沛3M帔3M盆3N喷3N怦3O捧3O蓬3O鹏3O朋3O烹3O疲3P皮3P披3P脾3P劈3P匹3P屁3P蚍3P睥3P辟3P片3Q翩3Q骗3Q便3Q偏3Q胼3Q篇3Q瓢3R票3R飘3R品3T贫3T颦3T拼3T平3U瓶3U评3U凭3U萍3U迫3V魄3V破3V婆3V泼3V颇3V剖3W铺3X扑3X仆3X朴3X普3X璞3X齐3Y旗3Y泣3Y起3Y奇3Y期3Y气3Y七3Y杞3Y弃3Y其3Y妻3Y欺3Y骑3Y器3Y漆3Y岂3Y戚3Y凄3Y棋3Y砌3Y启3Y恰3Z掐3Z千40前40潜40迁40谦40浅40牵40黔40堑40歉40钱40钳40强41枪41跄41墙41敲42巧42峭42乔42壳42俏42窍42桥42悄42锲43切43窃43怯43妾43且43箧43勤44擒44亲44沁44寝44琴44秦44衾44情45轻45青45倾45晴45蜻45清45庆45罄45卿45请45顷45穷46琼46茕46求47秋47裘47逑47丘47趋48取48屈48去48驱48趣48躯48觑48曲48区48娶48祛48阒48全49权49拳49券49犬49泉49悛49缺4a雀4a确4a却4a鹊4a阙4a群4b裙4b然4c燃4c染4c苒4c攘4d让4d壤4d饶4e扰4e娆4e绕4e热4f惹4f任4g人4g仁4g忍4g认4g刃4g仞4g荏4g日4i融4j荣4j容4j戎4j蓉4j嵘4j熔4j肉4l柔4l如4m入4m辱4m茹4m儒4m乳4m孺4m软4n锐4o润4p弱4q若4q飒4r洒4r撒4r塞4s腮4s三4t散4t丧4u桑4u扫4v骚4v搔4v色4w涩4w瑟4w森4x僧4y煞4A沙4A杀4A铩4A傻4A歃4A晒4B山4C姗4C善4C潸4C跚4C煽4C闪4C删4C扇4C上4D伤4D赏4D商4D尚4D少4E稍4E梢4E烧4E哨4E劭4E舍4F舌4F涉4F蛇4F设4F赦4F射4F深4G身4G神4G审4G申4G甚4G慎4G绅4G伸4G哂4G生4H绳4H声4H盛4H胜4H升4H牲4H圣4H实4I是4I势4I史4I失4I视4I拭4I矢4I适4I试4I识4I事4I时4I拾4I世4I石4I始4I施4I食4I逝4I士4I诗4I十4I市4I室4I使4I尸4I恃4I师4I誓4I池4I舐4I虱4I守4J首4J受4J手4J收4J寿4J授4J瘦4J兽4J束4K数4K熟4K疏4K鼠4K殊4K术4K书4K树4K蜀4K输4K梳4K淑4K述4K倏4K竖4K属4K耍4L衰4M摔4M率4M霜4O双4O爽4O水4P睡4P谁4P税4P顺4Q瞬4Q说4R硕4R私4S四4S思4S肆4S司4S死4S似4S斯4S丝4S驷4S耸4T忪4T送4T诵4T擞4U搜4U素4V肃4V俗4V宿4V夙4V粟4V诉4V速4V算4W酸4W随4X碎4X祟4X遂4X髓4X岁4X虽4X笋4Y孙4Y损4Y索4Z所4Z缩4Z梭4Z锁4Z他50塔50踏50态51台51泰51胎51太51炭52叹52谈52昙52忐52贪52谭52探52袒52坦52堂53糖53汤53傥53螳53讨54逃54滔54韬54套54桃54饕54涛54特55忑55腾56体57蹄57踢57提57啼57涕57替57醍57惕57题57天58添58甜58田58填58恬58迢59条59跳59挑59眺59髫59铁5a铤5b庭5b挺5b听5b亭5b霆5b婷5b同5c统5c通5c痛5c铜5c童5c偷5d头5d投5d透5d荼5e土5e图5e涂5e兔5e吐5e徒5e途5e突5e团5f推5g退5g蜕5g囤5h吞5h脱5i唾5i沱5i拖5i跎5i托5i瓦5j挖5j蛙5j外5k歪5k万5l玩5l腕5l完5l晚5l纨5l顽5l弯5l宛5l剜5l往5m望5m忘5m亡5m网5m妄5m旺5m汪5m王5m枉5m为5n未5n味5n微5n蔚5n尾5n危5n违5n惟5n唯5n诿5n萎5n畏5n巍5n威5n位5n委5n慰5n围5n娓5n伪5n谓5n卫5n韦5n纬5n紊5o闻5o文5o问5o稳5o纹5o温5o瓮5p我5q幄5q握5q卧5q沃5q五5r无5r悟5r物5r鹜5r舞5r吾5r骛5r雾5r乌5r污5r误5r武5r屋5r务5r吴5r巫5r息5t喜5t席5t习5t熙5t夕5t细5t洗5t西5t稀5t析5t惜5t昔5t戏5t嬉5t隙5t膝5t兮5t禧5t系5t屣5t嘻5t犀5t下5u暇5u狭5u侠5u瑕5u虾5u瞎5u遐5u霞5u显5v鲜5v险5v先5v陷5v现5v闲5v线5v弦5v贤5v嫌5v仙5v纤5v宪5v咸5v巷5w详5w相5w向5w想5w香5w乡5w象5w像5w响5w祥5w项5w享5w小5x效5x晓5x销5x逍5x笑5x肖5x消5x霄5x骁5x孝5x萧5x宵5x淆5x枭5x嚣5x懈5y谢5y写5y邪5y谐5y协5y泄5y鞋5y斜5y心5z新5z信5z薪5z欣5z馨5z行5A兴5A醒5A形5A省5A星5A姓5A幸5A惺5A性5A腥5A杏5A刑5A雄5B汹5B胸5B凶5B兄5B秀5C袖5C休5C朽5C修5C绣5C羞5C栩5D絮5D序5D嘘5D吁5D需5D绪5D蓄5D虚5D徐5D酗5D旭5D叙5D须5D婿5D续5D许5D轩5F悬5F宣5F绚5F眩5F喧5F选5F玄5F谖5F雪5G学5G血5G削5G穴5G循5H徇5H讯5H逊5H勋5H驯5H峋5H寻5H训5H雅5I牙5I哑5I鸦5I揠5I涯5I睚5I言5J眼5J严5J奄5J掩5J炎5J盐5J烟5J艳5J偃5J雁5J延5J演5J焉5J咽5J厌5J颜5J湮5J嫣5J妍5J晏5J燕5J样5K扬5K恙5K洋5K养5K阳5K羊5K痒5K殃5K杨5K仰5K鸯5K央5K药5L摇5L夭5L遥5L杳5L要5L咬5L耀5L腰5L妖5L窈5L尧5L业5M夜5M野5M也5M叶5M液5M曳5M移5O一5O宜5O易5O议5O翼5O意5O异5O以5O义5O衣5O益5O疑5O溢5O已5O逸5O依5O痍5O艺5O谊5O怡5O遗5O夷5O倚5O奕5O毅5O颐5O亦5O医5O抑5O贻5O臆5O矣5O忆5O旖5O饴5O诣5O仪5O揖5O蚁5O壹5O因5Q引5Q隐5Q饮5Q音5Q阴5Q印5Q寅5Q茵5Q吟5Q垠5Q殷5Q喑5Q淫5Q荫5Q应5R影5R映5R迎5R膺5R营5R英5R蝇5R萦5R莺5R硬5R鹦5R鹰5R盈5R用5S涌5S勇5S永5S拥5S雍5S庸5S忧5T有5T由5T优5T犹5T游5T油5T尤5T幼5T诱5T悠5T友5T幽5T右5T又5T余5U与5U喻5U雨5U鱼5U语5U郁5U欲5U浴5U渝5U舆5U狱5U遇5U于5U愚5U玉5U渔5U誉5U寓5U瑜5U迂5U予5U鹬5U榆5U隅5U愈5U宇5U羽5U纡5U预5U虞5U谕5U源5V远5V缘5V愿5V怨5V原5V援5V圆5V垣5V渊5V冤5V园5V元5V院5V鸢5V猿5V约5W跃5W越5W月5W岳5W钥5W纭5X运5X云5X晕5X芸5X殒5X允5X杂5Y砸5Y再5Z在5Z载5Z灾5Z哉5Z赞60葬61赃61臧61凿62糟62早62灶62造62燥62躁62枣62皂62则63责63啧63择63泽63贼64增66憎66练67乍68炸68诈68扎68债69寨69窄69展6a崭6a战6a斩6a沾6a毡6a瞻6a辗6a绽6a占6a彰6b章6b掌6b张6b丈6b仗6b账6b嶂6b朝6c招6c赵6c照6c昭6c爪6c着6c兆6c辙6d折6d遮6d者6d真6e针6e珍6e振6e阵6e震6e枕6e争6f政6f证6f蒸6f症6f整6f正6f峥6f郑6f铮6f狰6f征6f筝6f知6g纸6g之6g致6g至6g直6g炙6g置6g志6g汁6g指6g帜6g止6g掷6g智6g支6g治6g只6g枝6g制6g执6g值6g殖6g质6g职6g栉6g趾6g枳6g咫6g织6g窒6g旨6g轾6g芝6g脂6g胝6g众6h重6h终6h衷6h中6h踵6h肿6h种6h忠6h钟6h仲6h肘6i舟6i周6i昼6i粥6i主6j助6j蛛6j瞩6j诸6j住6j柱6j筑6j注6j竹6j珠6j逐6j诛6j铸6j嘱6j烛6j驻6j杼6j抓6k转6m专6m馔6m壮6n撞6n状6n装6n庄6n坠6o追6o惴6o谆6p卓6q捉6q茁6q拙6q酌6q浊6q琢6q自6r子6r孜6r紫6r字6r姿6r锱6r恣6r兹6r龇6r赀6r趑6r总6s纵6s踪6s宗6s偬6s走6t奏6t足6u阻6u卒6u祖6u钻6v醉6w罪6w嘴6w尊6x座6y左6y作6y坐6y做6y","x":"01X16b04613406b02b06b13806p04H07315y07l16b0cN00F0cP15P0ks00F0lv13i0mP00F0pV01S0qK0040rU16b0tX1590u710D0wx10F0xz00D0Ch10F0DB10x0Er00F0IA05C0IT13i0KG16b0Ob15O0Pc16b0UY14H0VK15O0W600F0Xk16m0Yp11E0YQ05C11L00D12811u13e03P14y01L15M16m16g05219g00A1aN00E1aW00F1b912k1bG16b1cV15P1de11S1dq00F1eb0001ex06b1j815U1kQ0591kZ14w1m100g1nh00F1ow16j1p615v1pw03i1qU11S1ri10A1t206b1ug16g1wg0521xx0591As14D1AY04R1DY1521Ev11S1Fj03U1G716m1Gk14G1Hc16b1MQ12a1Ne12F1Oz0541Qg10m1Ra03i1SU16b1XG11S1Zy15O20611v20x16b21D11S21Z15C22M10b22W10A26916r27d00F27r05r28b16b28r05L28D13i29200a29h02L29E06b29Q15C2ar03i2bd11S2cc10D2cp00F2e416r2f912L2h900F2iQ14e2ni00F2oK16b2qX1522rz12a2tS05E2uy03i2uJ12P2xZ00q2zA00D2B710D2Bu05r2BP11v2BS10a2D311S2Dg16g2F700F2FI15r2Gm10F2Ha12j2Ir0282JW1592Kq14F2KS12L2LY1002MI01j2Ny03i2OO16b2R210A"};

/* ===== 23b_idiom.js ===== */
// 游戏厅 · 成语接龙（v1.2 多人）：你和邀请的角色轮流接。规则 经典(同字)/同音；玩法 标准/限时/无尽。
// 成语校验和角色出招全部用本地词库（首尾字拼音也在词库里），AI 只用来说一句台词。
// 词库在 23a_idiom_data.js（window.__GA_IDIOM），开局时才解码，加载顺序不影响。
(function () {
'use strict';
if (!window.GA) return;

/* ---------- 词库 ---------- */
const A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const d1 = c => A.indexOf(c);
let DB = null;
function db() {
    if (DB) return DB;
    const raw = window.__GA_IDIOM;
    if (!raw || !raw.w) return null;
    const sy = raw.sy.split(' ');
    const n = raw.w.length / 4;
    const W = new Array(n), F = new Int16Array(n), Lz = new Int16Array(n);
    const rd = Object.create(null);
    for (let i = 0; i + 2 < raw.t.length; i += 3) rd[raw.t[i]] = d1(raw.t[i + 1]) * 62 + d1(raw.t[i + 2]);
    const idx = Object.create(null), byF = Object.create(null), byC = Object.create(null);
    for (let i = 0; i < n; i++) {
        const w = raw.w.substr(i * 4, 4);
        W[i] = w; F[i] = rd[w[0]] ?? -1; Lz[i] = rd[w[3]] ?? -1;
    }
    for (let k = 0; k + 5 < raw.x.length; k += 6) {
        const i = d1(raw.x[k]) * 3844 + d1(raw.x[k + 1]) * 62 + d1(raw.x[k + 2]);
        const v = d1(raw.x[k + 4]) * 62 + d1(raw.x[k + 5]);
        if (raw.x[k + 3] === '0') F[i] = v; else Lz[i] = v;
    }
    for (let i = 0; i < n; i++) {
        idx[W[i]] = i;
        (byF[F[i]] = byF[F[i]] || []).push(i);
        (byC[W[i][0]] = byC[W[i][0]] || []).push(i);
    }
    DB = { sy, W, F, L: Lz, idx, byF, byC, n };
    return DB;
}
/* 能接在 prev（下标）后面的成语下标；homo=同音规则；used=已用集合；max=只取常用度前 max 条 */
function nextOf(D, prev, homo, used, max) {
    const lc = D.W[prev][3], out = [], seen = new Set();
    const push = i => { if (seen.has(i)) return; seen.add(i); if (used && used.has(i)) return; if (max != null && i >= max) return; out.push(i); };
    (D.byC[lc] || []).forEach(push);
    if (homo) (D.byF[D.L[prev]] || []).forEach(push);
    return out;
}
function linkOk(D, prev, i, homo) {
    if (prev == null) return true;
    return D.W[i][0] === D.W[prev][3] || (homo && D.F[i] === D.L[prev] && D.F[i] >= 0);
}

const L = {
    open: ['我先来，接好了哦。', '成语接龙？我可是很厉害的。', '准备好了吗，我先出。'],
    good: ['哟，接得不错。', '可以啊。', '这个我也想到了。', '嗯哼，下一个。', '轮到你了。'],
    fail: ['……一时想不起来。', '卡住了，这个我真接不上。', '等等……不行，想不出来。'],
    gloat: ['嘿嘿，接不上了吧？', '这局是我赢啦。', '下次再接再厉哦。'],
    timeout: ['时间到！', '太慢啦，时间到了。'],
    out: ['出局一个！', '少了一个对手。', '还剩我们几个了。'],
};
const RULES = { homo: '同音', same: '经典' };
const PLAYS = { std: '标准', time: '限时', endless: '无尽' };
const TIMES = [15, 20, 30];
const LEVELS = { easy: ['简单', 2500, 0.16], normal: ['普通', 6000, 0.07], hard: ['困难', 1e9, 0.025] };

const ICON = '<rect x="3" y="3.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13" width="7.5" height="7.5" rx="1.8"/><path d="M10.5 7.25h3.5a3 3 0 0 1 3 3V13"/>';
const IC = {
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    same: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8M12 8v8"/>',
    skip: '<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
    inf: '<path d="M7.5 9a3 3 0 1 0 0 6c2.5 0 6.5-6 9-6a3 3 0 1 1 0 6c-2.5 0-6.5-6-9-6z"/>',
    chart: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
};
/* 开始页舞台：两排字块，首尾相接（银灰） */
function stageSvg() {
    const tile = (x, y, c, k) => `<g class="cy-st${k ? ' ' + k : ''}"><rect x="${x}" y="${y}" width="30" height="30" rx="7" fill="${k === 'dk' ? '#2a2b30' : k === 'hot' ? '#eef0f4' : '#fff'}" stroke="${k === 'hot' ? '#8d929d' : k === 'dk' ? '#2a2b30' : '#d6d9df'}" stroke-width="1.6"/><text x="${x + 15}" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="700" fill="${k === 'dk' ? '#fff' : '#2a2b30'}">${c}</text></g>`;
    const r1 = ['一', '心', '一', '意'], r2 = ['意', '气', '风', '发'];
    return `<svg viewBox="0 0 240 150" class="cy-art" aria-hidden="true">
  ${r1.map((c, i) => tile(48 + i * 37, 22, c, i === 3 ? 'hot' : '')).join('')}
  <path d="M174 55v10H63v10" stroke="#b9bdc6" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
  ${r2.map((c, i) => tile(48 + i * 37, 78, c, i === 0 ? 'hot' : 'dk')).join('')}
  <g class="cy-st3"><rect x="48" y="124" width="30" height="22" rx="7" fill="none" stroke="#b9bdc6" stroke-width="1.6" stroke-dasharray="4 3"/><text x="63" y="139.5" text-anchor="middle" font-size="13" font-weight="700" fill="#a3a7b0">发</text></g>
</svg>`;
}

GA.reg({
    id: 'idiom', name: '成语接龙', desc: '轮流接成语，接不上就出局', icon: ICON, order: 23, group: 'words',
    players: { min: 2, max: 6, note: '轮流接龙，接不上的出局' },
    mount(el, api) {
        const { esc, svg } = api;
        const chars = api.chars;
        const D = db();
        if (!D) { el.innerHTML = '<div class="ga-empty">成语词库没有加载，重新安装一下扩展试试。</div>'; return; }
        const nm = id => (api.player(id) || {}).name || 'TA';
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { win: 0, lose: 0, best: 0 };
        if (!st.ps || typeof st.ps !== 'object') st.ps = {};
        const saveSt = () => api.store.set('st', st);
        const cfg = Object.assign({ mode: 'homo', time: 0, level: 'normal' }, api.store.get('cfg', {}));
        if (!PLAYS[cfg.play]) cfg.play = cfg.time ? 'time' : 'std';
        if (!TIMES.includes(cfg.time)) cfg.time = 20;
        if (!RULES[cfg.mode]) cfg.mode = 'homo';
        if (!LEVELS[cfg.level]) cfg.level = 'normal';
        const saveCfg = () => api.store.set('cfg', cfg);
        let G = null, timer = 0, taTimer = 0, armKey = '', armT = 0;
        const stopTimers = () => { clearInterval(timer); clearTimeout(taTimer); timer = 0; taTimer = 0; };
        const py = i => D.sy[D.L[i]] || '';
        const pyF = i => D.sy[D.F[i]] || '';
        const chainBox = () => el.querySelector('[data-chain]');
        const scrollEnd = () => { const b = chainBox(); if (b) requestAnimationFrame(() => { b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }); }); };
        const lvDots = k => [1, 2, 3].map(n => `<i class="${n <= ({ easy: 1, normal: 2, hard: 3 })[k] ? 'on' : ''}"></i>`).join('');
        const pKey = p => p.kind === 'user' ? '_me' : (p.key || p.name);

        /* ---------- 开始页 ---------- */
        function home(noSay) {
            stopTimers(); clearArm(); G = null;
            el.classList.add('cy-fit');
            api.turnP(null);
            api.players.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); api.outP(p.id, false); });
            api.subP('me', `${st.win} 胜 ${st.lose} 负`);
            const multi = chars.length > 1;
            el.innerHTML = `<div class="cy-menu">
  <div class="cy-stage">${stageSvg()}<span class="cy-chip">最长 ${st.best} 个</span><span class="cy-chip r">${multi ? `${api.players.length} 人轮流` : `和 ${esc(chars[0].name)} 对接`}</span></div>
  <div class="cy-mcs">
    <button type="button" class="cy-mc${cfg.mode === 'same' ? ' on' : ''}" data-cy="mode" data-v="same"><i>${svg(IC.same)}</i><b>经典接</b><span>尾字同字相接</span></button>
    <button type="button" class="cy-mc${cfg.mode === 'homo' ? ' on' : ''}" data-cy="mode" data-v="homo"><i>${svg(IC.sound)}</i><b>同音接</b><span>首尾同音就算</span></button>
  </div>
  <div class="cy-seg">${Object.keys(PLAYS).map(k => `<button type="button" class="${cfg.play === k ? 'on' : ''}" data-cy="play" data-v="${k}">${k === 'time' ? `限时 <em>${cfg.time}s</em>` : PLAYS[k]}</button>`).join('')}</div>
  <div class="cy-opts">
    <button type="button" class="cy-opt" data-cy="level"><span>角色</span><b>${esc(LEVELS[cfg.level][0])}</b><em class="cy-lv">${lvDots(cfg.level)}</em></button>
    <button type="button" class="cy-opt cy-rb" data-cy="rules">规则</button>
    <button type="button" class="cy-opt cy-rb" data-cy="stats">战绩</button>
  </div>
  <button type="button" class="ga-btn cy-go" data-cy="start">开始接龙</button>
  <div class="cy-rules" data-rules hidden></div>
</div>`;
            if (!noSay) api.sayAs(chars[0].id, api.rnd(['来接龙吗？我词汇量可大了。', '成语接龙，输了的人要听对方一句话。', '今天想玩哪种规则？']));
        }
        function rulesHtml() {
            return `<p>${esc(chars[0].name)} 先出一个成语，大家按顺序用上一个成语的最后一个字接下一个。<b>经典</b>必须同字；<b>同音</b>读音相同（不论声调）也算。<b>标准</b>接不上或认输就出局，剩到最后的赢；<b>限时</b>每回合 ${cfg.time} 秒，超时出局，快接有加分；<b>无尽</b>不出局，接不上只断连击，随时结束按分数排名。只认词库里的 ${D.n} 条成语。</p>`;
        }
        function statsHtml() {
            const rows = api.players.map(p => { const s = st.ps[pKey(p)] || { g: 0, w: 0, n: 0, b: 0 }; return `<li>${api.avatarP(p.id, 'cy-av')}<b>${esc(p.kind === 'user' ? '你' : p.name)}</b><span>${s.g} 局 · ${s.w} 胜 · 接了 ${s.n} 个 · 最高连击 ${s.b}</span></li>`; }).join('');
            return `<ul class="cy-stl">${rows}</ul>`;
        }

        /* ---------- 对局 ---------- */
        function opener(max) {
            for (let t = 0; t < 300; t++) {
                const i = Math.floor(Math.random() * Math.min(1500, D.n));
                if (G && G.used.has(i)) continue;
                if (nextOf(D, i, cfg.mode === 'homo', null, Math.min(max, 4000)).length >= 6) return i;
            }
            return D.idx['一心一意'] ?? 0;
        }
        function start() {
            stopTimers(); clearArm();
            const homo = cfg.mode === 'homo';
            const order = [...chars.map(p => p.id), 'me'];
            const ps = {};
            api.players.forEach(p => { ps[p.id] = { id: p.id, score: 0, n: 0, streak: 0, best: 0, out: false, outAt: 0, why: '' }; });
            G = { homo, used: new Set(), chain: [], who: [], hints: 3, over: false, turn: '', max: LEVELS[cfg.level][1], left: 0, order, cur: 0, ps, outN: 0, passes: 0, after: 0, aiN: 0, play: cfg.play, t0: 0 };
            el.classList.add('cy-fit');
            const endless = G.play === 'endless';
            el.innerHTML = `<div class="cy-play" data-homo="${homo ? 1 : 0}">
  <div class="cy-chain" data-chain></div>
  <div class="cy-dock" data-dock>
    <div class="cy-row1">
      <div class="cy-need" data-need></div>
      <div class="cy-in"><input type="text" maxlength="8" enterkeyhint="send" autocomplete="off" data-q placeholder="接一个四字成语"><button type="button" class="ga-btn" data-cy="send">接</button></div>
    </div>
    <div class="cy-row2"><span class="cy-tipb" data-tipb></span><button type="button" class="cy-act" data-cy="hint">${svg(IC.bulb)}提示 <em data-hn>3</em></button>${endless
        ? `<button type="button" class="cy-act ghost" data-cy="skip">${svg(IC.skip)}<span>跳过</span></button><button type="button" class="cy-act ghost" data-cy="end">${svg(IC.stop)}<span>结束</span></button>`
        : `<button type="button" class="cy-act ghost" data-cy="quit">${svg(IC.flag)}<span>认输</span></button>`}</div>
  </div>
</div>`;
            el.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
            const tag = `${RULES[cfg.mode]} · ${PLAYS[G.play]}${G.play === 'time' ? ' ' + cfg.time + 's' : ''} · ${LEVELS[cfg.level][0]}`;
            if (!api.multi) api.sub('ta', tag);
            api.players.forEach(p => { api.outP(p.id, false); api.infoP(p.id, ''); if (api.multi || p.id === 'me') api.subP(p.id, '0 分'); });
            if (api.multi) toast2(tag);
            const first = opener(G.max);
            api.sayAs(chars[0].id, api.rnd(L.open));
            G.cur = 0;
            play(order[0], first);
            advance();
        }
        function toast2(t) { const b = chainBox(); if (b) b.appendChild(api.el(`<div class="cy-sep">${esc(t)}</div>`)); }
        /* 一排：小头像 + 四个字块；和上一排之间画一条从尾字拐到首字的连线 */
        function addRow(who, i, fresh) {
            const box = chainBox();
            const w = D.W[i];
            box.querySelectorAll('.cy-row.new').forEach(r => r.classList.remove('new'));
            const linked = G.chain.length > 1 && !fresh;
            if (linked) box.appendChild(api.el(`<div class="cy-lk"><i></i><svg class="cy-link" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true"><path d="M88.4 0V8H11.6V16" vector-effect="non-scaling-stroke"/></svg></div>`));
            box.appendChild(api.el(`<div class="cy-row new ${who === 'me' ? 'me' : 'ta'}">${api.avatarP(who, 'cy-av')}${[...w].map((c, k) => `<span class="cy-t${k === 0 && linked ? ' head' : ''}${k === 3 ? ' tail' : ''}" style="--d:${k * 60}ms">${esc(c)}${k === 3 ? `<small>${esc(py(i))}</small>` : k === 0 && linked && G.homo ? `<small>${esc(pyF(i))}</small>` : ''}</span>`).join('')}</div>`));
            scrollEnd();
        }
        function play(who, i, fresh) {
            G.used.add(i); G.chain.push(i); G.who.push(who);
            G.passes = 0;
            const p = G.ps[who];
            if (p) {
                p.n++; p.streak++; p.best = Math.max(p.best, p.streak);
                let pts = 1;
                if (G.play === 'time' && who === 'me' && G.t0 && Date.now() - G.t0 < cfg.time * 400) pts++;
                if (p.streak >= 3 && p.streak % 3 === 0) pts++;
                p.score += pts;
                api.subP(who, `${p.score} 分`);
                api.infoP(who, p.streak >= 2 ? '×' + p.streak : '');
            }
            addRow(who, i, fresh);
            if (who === 'me' && !api.multi) api.info('me', `第 ${Math.ceil((G.chain.length + 1) / 2)} 轮`);
        }
        const alive = () => G.order.filter(id => !G.ps[id].out);
        function advance() {
            if (!G || G.over) return;
            const al = alive();
            if (G.play !== 'endless' && al.length <= 1) { finish(); return; }
            if (G.play !== 'endless' && G.ps.me.out && G.after > 40) { finish(); return; }
            let k = 0;
            do { G.cur = (G.cur + 1) % G.order.length; k++; } while (G.ps[G.order[G.cur]].out && k <= G.order.length);
            const id = G.order[G.cur];
            if (G.ps.me.out) G.after++;
            if (id === 'me') userTurn(); else charTurn(id);
        }
        const R = 25, CIRC = 2 * Math.PI * R;
        function need(thinking, who) {
            const n = el.querySelector('[data-need]');
            if (!n) return;
            if (thinking) { n.className = 'cy-need wait'; n.innerHTML = `${who ? api.avatarP(who, 'cy-nav') : ''}<span class="ga-dots"><i></i><i></i><i></i></span>`; return; }
            const last = G.chain[G.chain.length - 1];
            const timed = G.play === 'time';
            n.className = 'cy-need' + (timed ? ' timed' : '');
            n.innerHTML = `${timed ? `<svg viewBox="0 0 60 60" class="cy-ring"><circle cx="30" cy="30" r="${R}" class="bg"/><circle cx="30" cy="30" r="${R}" class="fg" data-ring style="stroke-dasharray:${CIRC};stroke-dashoffset:0"/></svg>` : ''}<b>${esc(D.W[last][3])}</b><small>${esc(py(last))}</small>${timed ? `<em data-sec>${cfg.time}</em>` : ''}`;
        }
        function userTurn() {
            if (!G || G.over) return;
            G.turn = 'me';
            api.turnP('me');
            need(false);
            setBar(true);
            tipb('');
            const inp = el.querySelector('[data-q]');
            inp.focus();
            G.t0 = Date.now();
            if (G.play === 'time') {
                G.left = cfg.time;
                tick();
                timer = setInterval(() => { G.left--; tick(); if (G.left <= 0) { clearInterval(timer); timer = 0; timeUp(); } }, 1000);
            }
        }
        function tick() {
            const r = el.querySelector('[data-ring]'), s = el.querySelector('[data-sec]'), n = el.querySelector('[data-need]');
            const left = Math.max(0, G.left);
            if (r) r.style.strokeDashoffset = String(CIRC * (1 - left / cfg.time));
            if (s) s.textContent = left;
            if (n) n.classList.toggle('warn', left <= 5);
        }
        function setBar(on) {
            el.querySelectorAll('[data-dock] input,[data-dock] button').forEach(x => { x.disabled = !on; });
            if (G && G.play === 'endless') { const e = el.querySelector('[data-cy=end]'); if (e) e.disabled = false; }
            const h = el.querySelector('[data-cy=hint]'); if (h && on) h.disabled = G.hints <= 0;
        }
        function tipb(html) { const t = el.querySelector('[data-tipb]'); if (t) t.innerHTML = html; }
        function bad(msg) {
            tipb(`<span class="bad">${esc(msg)}</span>`);
            const inp = el.querySelector('[data-q]');
            if (inp) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); clearTimeout(inp._t); inp._t = setTimeout(() => inp.classList.remove('shake'), 1200); }
        }
        /* 校验只用本地词库，不问 AI */
        function submit() {
            if (!G || G.over || G.turn !== 'me') return;
            const inp = el.querySelector('[data-q]');
            const w = inp.value.replace(/\s/g, '');
            if (!w) { inp.focus(); return; }
            if (!/^[\u3400-\u9fff]{4}$/.test(w)) { bad('要四个字的成语'); return; }
            const i = D.idx[w];
            if (i == null) { bad(`「${w}」不在成语词库里，换一个`); return; }
            if (G.used.has(i)) { bad(`「${w}」已经用过了`); return; }
            const prev = G.chain[G.chain.length - 1];
            if (!linkOk(D, prev, i, G.homo)) { bad(G.homo ? `「${w[0]}」(${pyF(i)}) 接不上「${D.W[prev][3]}」(${py(prev)})` : `要用「${D.W[prev][3]}」字开头`); return; }
            inp.value = '';
            clearInterval(timer); timer = 0;
            G.turn = '';
            play('me', i);
            advance();
        }
        function charTurn(pid) {
            G.turn = pid;
            api.turnP(pid);
            setBar(false);
            need(true, pid);
            tipb(`${esc(nm(pid))} 在想…`);
            const prev = G.chain[G.chain.length - 1];
            const fast = G.ps.me.out;
            taTimer = setTimeout(() => {
                taTimer = 0;
                if (!G || G.over) return;
                const cand = nextOf(D, prev, G.homo, G.used, G.max);
                const slip = LEVELS[cfg.level][2] + Math.min(0.1, G.chain.length * 0.003);
                if (!cand.length || Math.random() < slip) { fail(pid, cand.length ? '一时没想起来' : '接不上'); return; }
                const i = choose(cand);
                play(pid, i);
                if (Math.random() < 0.25) api.sayAs(pid, api.rnd(L.good));
                advance();
            }, fast ? 380 + Math.random() * 300 : 600 + Math.random() * 700);
        }
        /* 角色选词：简单=随便挑；普通=偏常用，偶尔使坏；困难=专挑让下家难接的 */
        function choose(cand) {
            const opts = i => { const u = new Set(G.used); u.add(i); return nextOf(D, i, G.homo, u, 6000).length; };
            if (cfg.level === 'easy') return api.rnd(cand.slice(0, 12));
            if (cfg.level === 'normal') {
                if (Math.random() < 0.3) {
                    const s = api.shuffle(cand).slice(0, 20).map(i => [i, opts(i)]).filter(x => x[1] > 0).sort((a, b) => a[1] - b[1]);
                    if (s.length) return s[0][0];
                }
                return api.rnd(cand.slice(0, 8));
            }
            const s = cand.slice(0, 60).map(i => [i, opts(i)]).sort((a, b) => a[1] - b[1]);
            const low = s.filter(x => x[1] === s[0][1]);
            return api.rnd(low)[0];
        }
        function hint() {
            if (!G || G.over || G.turn !== 'me' || G.hints <= 0) return;
            const prev = G.chain[G.chain.length - 1];
            const cand = nextOf(D, prev, G.homo, G.used, null);
            G.hints--;
            el.querySelector('[data-hn]').textContent = G.hints;
            if (G.hints <= 0) el.querySelector('[data-cy=hint]').disabled = true;
            if (!cand.length) { tipb('词库里也找不到能接的了……'); api.sayAs(chars[0].id, '这个……好像真的没得接。'); return; }
            const w = D.W[cand[0]];
            tipb(`试试 <b>${esc(w[0])}${esc(w[1])}</b><i>□□</i>`);
            api.sayAs(chars[0].id, api.rnd(['给你个提示，别说我欺负你。', '偷偷告诉你开头两个字。']));
        }
        /* 某人没接上：标准/限时出局；无尽只断连击，所有人都卡住就换个新开头 */
        function fail(pid, why) {
            if (!G || G.over) return;
            stopTimers();
            const p = G.ps[pid];
            p.streak = 0; api.infoP(pid, '');
            const prev = G.chain[G.chain.length - 1];
            const box = chainBox();
            if (G.play === 'endless') {
                G.passes++;
                box.appendChild(api.el(`<div class="cy-sep">${esc(pid === 'me' ? '你' : nm(pid))} ${esc(why)} · 连击中断</div>`));
                if (pid !== 'me') api.sayAs(pid, api.rnd(L.fail));
                if (G.passes >= G.order.length) {
                    G.passes = 0;
                    box.appendChild(api.el(`<div class="cy-sep">都接不上「${esc(D.W[prev][3])}」，换个新开头</div>`));
                    const id = G.order[(G.cur + 1) % G.order.length];
                    G.cur = (G.cur + 1) % G.order.length;
                    play(id, opener(G.max), true);
                }
                scrollEnd();
                advance();
                return;
            }
            p.out = true; p.why = why; p.outAt = ++G.outN;
            api.outP(pid, true); api.subP(pid, '出局');
            box.appendChild(api.el(`<div class="cy-sep out">${esc(pid === 'me' ? '你' : nm(pid))} ${esc(why)} · 出局</div>`));
            scrollEnd();
            const al = alive();
            if (al.length > 1 || (pid !== 'me' && al.length === 1 && false)) {
                // 还有人在：插一句台词（只有关键时刻调 AI）
                const sp = al.find(id => id !== 'me') || null;
                if (sp) taunt(sp, pid === 'me' ? `你们在玩成语接龙，${api.me.name}接不上「${D.W[prev]}」出局了。用你的口吻说一句，15字以内。` : `你们在玩成语接龙，${nm(pid)}接不上「${D.W[prev]}」出局了。用你的口吻说一句，15字以内。`, api.rnd(L.out));
                if (pid === 'me') { setBar(false); el.querySelector('[data-dock]').classList.add('watch'); tipb('你出局了，看 TA 们接完'); }
                taTimer = setTimeout(advance, 700);
                return;
            }
            finish();
        }
        async function taunt(pid, task, fb) {
            if (G.aiN >= 2) { api.sayAs(pid, fb); return; }
            G.aiN++;
            api.thinkAs(pid);
            const t = await api.aiAs(pid, task, { maxTokens: 60, quiet: true });
            if (!api.alive()) return;
            api.sayAs(pid, t || fb);
        }
        function timeUp() {
            if (!G || G.over || G.turn !== 'me') return;
            api.sayAs(chars[0].id, api.rnd(L.timeout));
            G.turn = '';
            fail('me', '超时');
        }
        function arm(key, b, label) {
            if (armKey === key) { clearArm(); return true; }
            clearArm();
            armKey = key; b.classList.add('arm'); const sp = b.querySelector('span'); sp.dataset.t = sp.textContent; sp.textContent = label;
            armT = setTimeout(clearArm, 3000);
            return false;
        }
        function clearArm() {
            clearTimeout(armT); armKey = '';
            el.querySelectorAll('.cy-act.arm').forEach(b => { b.classList.remove('arm'); const sp = b.querySelector('span'); if (sp && sp.dataset.t) sp.textContent = sp.dataset.t; });
        }
        function finish() {
            if (!G || G.over) return;
            stopTimers(); clearArm();
            G.over = true;
            const P = G.ps;
            const ids = api.players.map(p => p.id);
            let ranked, winners;
            if (G.play === 'endless') {
                ranked = ids.slice().sort((a, b) => P[b].score - P[a].score || P[b].n - P[a].n);
                const top = P[ranked[0]].score;
                winners = ranked.filter(id => P[id].score === top && top > 0);
            } else {
                const al = ids.filter(id => !P[id].out).sort((a, b) => P[b].score - P[a].score);
                const outs = ids.filter(id => P[id].out).sort((a, b) => P[b].outAt - P[a].outAt);
                ranked = [...al, ...outs];
                winners = al;
            }
            const win = winners.includes('me');
            const rounds = Math.floor(G.chain.length / Math.max(1, api.players.length));
            if (win) st.win++; else st.lose++;
            const best = G.chain.length > st.best;
            if (best) st.best = G.chain.length;
            api.players.forEach(p => {
                const k = pKey(p), s = st.ps[k] || (st.ps[k] = { g: 0, w: 0, n: 0, b: 0 });
                s.g++; if (winners.includes(p.id)) s.w++; s.n += P[p.id].n; s.b = Math.max(s.b, P[p.id].best);
            });
            saveSt();
            api.turnP(null);
            setBar(false);
            el.querySelector('[data-dock]').hidden = true;
            el.querySelectorAll('.cy-row.new').forEach(r => r.classList.remove('new'));
            const prev = G.chain[G.chain.length - 1];
            const meOut = P.me.out;
            const cand = meOut ? nextOf(D, prev, G.homo, G.used, null) : [];
            const why = G.play === 'endless' ? '无尽模式结束' : meOut ? `你${P.me.why}出局` : `${winners.length ? '坚持到了最后' : ''}`;
            const me = P.me;
            api.result({
                win, winners,
                ranking: api.multi || G.play === 'endless' ? ranked.map(id => ({ id, text: `${P[id].score} 分 · ${P[id].n} 个${P[id].best >= 2 ? ' · 连' + P[id].best : ''}${P[id].out ? ' · 出局' : ''}` })) : undefined,
                title: win ? (winners.length > 1 ? '并列第一' : '你赢了') : winners.length ? `${winners.map(nm).join('、')} 赢了` : '结束',
                sub: `${why ? why + ' · ' : ''}接了 ${G.chain.length} 个成语`,
                html: `<div class="ga-g-idiom cy-rs"><div><b>${me.score}</b><small>你的得分</small></div><div><b>${me.best}</b><small>最高连击</small></div><div><b>${G.chain.length}</b><small>本局${best ? ' · 新纪录' : '成语'}</small></div></div>${cand.length ? `<div class="ga-g-idiom cy-could">其实可以接 ${[...D.W[cand[0]]].map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}`,
                again: start, againText: '再来一局',
            });
            const sp = winners.find(id => id !== 'me') || chars[0].id;
            taunt(sp, win ? `你们在玩成语接龙，${api.me.name}赢了你。用你的口吻说一句（可以不服气、撒娇或夸对方），20字以内。` : `你们在玩成语接龙，你${winners.includes(sp) ? '赢了' : '输了'}。用你的口吻说一句，20字以内。`, api.rnd(win ? L.fail : L.gloat));
            void rounds;
        }

        const onClick = e => {
            const b = e.target.closest('[data-cy]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.cy;
            if (a === 'mode') { cfg.mode = b.dataset.v; saveCfg(); home(true); }
            else if (a === 'play') {
                const v = b.dataset.v;
                if (v === 'time' && cfg.play === 'time') cfg.time = TIMES[(TIMES.indexOf(cfg.time) + 1) % TIMES.length];
                cfg.play = v; saveCfg(); home(true);
            }
            else if (a === 'time') { cfg.play = 'time'; cfg.time = TIMES[(TIMES.indexOf(cfg.time) + 1) % TIMES.length]; saveCfg(); home(true); }
            else if (a === 'level') { const ks = Object.keys(LEVELS); cfg.level = ks[(ks.indexOf(cfg.level) + 1) % ks.length]; saveCfg(); home(true); }
            else if (a === 'rules' || a === 'stats') {
                const r = el.querySelector('[data-rules]'); const was = b.classList.contains('on');
                el.querySelectorAll('.cy-rb').forEach(x => x.classList.remove('on'));
                r.innerHTML = a === 'rules' ? rulesHtml() : statsHtml();
                r.hidden = was; b.classList.toggle('on', !was); if (!was) requestAnimationFrame(() => r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
            }
            else if (a === 'start') start();
            else if (a === 'send') submit();
            else if (a === 'hint') hint();
            else if (a === 'quit') { if (G && !G.over && G.turn === 'me' && arm('quit', b, '确定认输？')) { G.turn = ''; fail('me', '认输'); } }
            else if (a === 'skip') { if (G && !G.over && G.turn === 'me') { clearInterval(timer); timer = 0; G.turn = ''; fail('me', '跳过'); } }
            else if (a === 'end') { if (G && !G.over && arm('end', b, '确定结束？')) finish(); }
        };
        el.addEventListener('click', onClick);
        home();
        return () => { stopTimers(); clearArm(); el.removeEventListener('click', onClick); G = null; };
    },
});
})();

/* ===== 40_connect4.js ===== */
// 游戏厅 · 四子棋：7×6 玻璃棋盘，棋子落到最低空位；横竖斜连四获胜，满盘平局。
// 角色走法本地计算：简单 = 浅搜索 + 随机；普通 = 4 层；困难 = 负极大值 + α-β 7 层，中心优先排序。
(function () {
'use strict';
if (!window.GA) return;

const W = 7, H = 6, ORDER = [3, 2, 4, 1, 5, 0, 6];
/* 所有长度为 4 的窗口（69 个） */
const WINS = [];
for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [-1, 1]]) {
    const cells = [];
    for (let k = 0; k < 4; k++) { const y = r + dr * k, x = c + dc * k; if (y < 0 || y >= H || x >= W) break; cells.push(y * W + x); }
    if (cells.length === 4) WINS.push(cells);
}
const CW = Array.from({ length: W * H }, (_, i) => WINS.filter(w => w.includes(i)));
const lineAt = (b, i, p) => { for (const w of CW[i]) if (b[w[0]] === p && b[w[1]] === p && b[w[2]] === p && b[w[3]] === p) return w; return null; };
const top = (b, c) => { for (let r = H - 1; r >= 0; r--) if (!b[r * W + c]) return r; return -1; };
function evalB(b, p) {
    const q = 3 - p; let s = 0;
    for (let r = 0; r < H; r++) { if (b[r * W + 3] === p) s += 3; else if (b[r * W + 3] === q) s -= 3; }
    for (const w of WINS) {
        let a = 0, o = 0;
        for (const j of w) { const v = b[j]; if (v === p) a++; else if (v === q) o++; }
        if (a && o) continue;
        if (a === 3) s += 5; else if (a === 2) s += 2;
        if (o === 3) s -= 4; else if (o === 2) s -= 2;
    }
    return s;
}
function negamax(b, depth, alpha, beta, p, left) {
    if (!left) return 0;
    if (!depth) return evalB(b, p);
    let best = -1e9;
    for (const c of ORDER) {
        const r = top(b, c); if (r < 0) continue;
        const i = r * W + c; b[i] = p;
        const sc = lineAt(b, i, p) ? 100000 + depth : -negamax(b, depth - 1, -beta, -alpha, 3 - p, left - 1);
        b[i] = 0;
        if (sc > best) best = sc;
        if (sc > alpha) alpha = sc;
        if (alpha >= beta) break;
    }
    return best;
}
/* lvl: 0 简单 1 普通 2 困难 */
function aiMove(b, p, lvl) {
    const cols = ORDER.filter(c => top(b, c) >= 0);
    const left = b.filter(v => !v).length;
    const depth = [2, 4, 7][lvl];
    // 立即获胜 / 必须堵
    for (const who of [p, 3 - p]) for (const c of cols) { const i = top(b, c) * W + c; b[i] = who; const w = lineAt(b, i, who); b[i] = 0; if (w && (who === p || lvl > 0 || Math.random() < .7)) return c; }
    if (lvl === 0 && Math.random() < .45) return cols[Math.floor(Math.random() * cols.length)];
    let best = -1e9, pick = cols[0], scores = [];
    for (const c of cols) {
        const i = top(b, c) * W + c; b[i] = p;
        const sc = -negamax(b, depth - 1, -1e9, 1e9, 3 - p, left - 1);
        b[i] = 0; scores.push([c, sc]);
        if (sc > best) { best = sc; pick = c; }
    }
    if (lvl === 1 && Math.random() < .15) { const ok = scores.filter(s => s[1] > -50000 && s[1] >= best - 6); if (ok.length) pick = ok[Math.floor(Math.random() * ok.length)][0]; }
    return pick;
}

const chip = (k, t) => `<span class="c4-chip"><i class="c4-dot ${k}"></i>${t}</span>`;
const DIFF = ['简单', '普通', '困难'];

GA.reg({
    id: 'connect4',
    name: '四子棋',
    desc: '竖着落子，先连四子者胜',
    icon: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="8" cy="9.5" r="1.6"/><circle cx="12" cy="9.5" r="1.6"/><circle cx="16" cy="9.5" r="1.6"/><circle cx="8" cy="14.5" r="1.6" fill="currentColor"/><circle cx="12" cy="14.5" r="1.6"/><circle cx="16" cy="14.5" r="1.6" fill="currentColor"/>',
    order: 40,
    group: 'board',
    players: { min: 2, max: 2 },
    _t: { aiMove, lineAt, top },
    mount(el, api) {
        const ta = api.chars[0].id, me = api.me.name, taN = api.chars[0].name;
        let b, hist, over = true, busy = false, lvl = api.store.get('lvl', 1), first = 1, timers = [], games = 0;
        const rec = () => api.store.get('rec', { w: 0, l: 0, d: 0 });
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms * (window.__gaSpeed || 1)); timers.push(t); };

        el.innerHTML = `
<div class="c4-stage" data-st>
  <div class="c4-wrap" data-wrap>
    <svg class="c4-bd" viewBox="0 0 72 70" data-bd>
      <defs><clipPath id="c4clip"><rect x="1" y="9" width="70" height="60" rx="5"/></clipPath></defs>
      <g data-hov></g>
      <g clip-path="url(#c4clip)"><rect x="1" y="9" width="70" height="60" rx="5" class="c4-back"/><g data-holes></g><g data-pc></g></g>
      <rect x="1" y="9" width="70" height="60" rx="5" class="c4-glass"/>
      <g data-mk></g>
    </svg>
  </div>
</div>
<div class="c4-act" data-act></div>`;
        const $ = s => el.querySelector(s);
        const bd = $('[data-bd]'), wrap = $('[data-wrap]'), st = $('[data-st]');
        let holes = '';
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) holes += `<circle cx="${6 + c * 10}" cy="${14 + r * 10}" r="3.9" class="c4-hole"/>`;
        $('[data-holes]').innerHTML = holes;
        const fit = () => {
            const w = st.clientWidth - 16, h = st.clientHeight - 16;
            if (w <= 0 || h <= 0) return;
            const s = Math.max(140, Math.min(w, h * 72 / 70));
            wrap.style.width = Math.floor(s) + 'px'; wrap.style.height = Math.floor(s * 70 / 72) + 'px';
        };
        const ro = new ResizeObserver(fit); ro.observe(st);

        const talk = async (task, fb, ctx) => {
            api.thinkAs(ta);
            const t = await api.aiAs(ta, task, { maxTokens: 70, ctx });
            if (!api.alive()) return;
            api.sayAs(ta, t || api.rnd(fb));
        };
        const recTxt = () => { const r = rec(); return `${r.w} 胜 ${r.l} 负${r.d ? ' ' + r.d + ' 平' : ''}`; };
        const piece = (r, c, v, cls = '') => `<g class="c4-p ${v === 1 ? 'me' : 'ta'} ${cls}" style="--from:${-(r + 1) * 10 - 4}px"><circle cx="${6 + c * 10}" cy="${14 + r * 10}" r="4.15" class="c4-pb"/><circle cx="${6 + c * 10}" cy="${14 + r * 10}" r="2.7" class="c4-pr"/><ellipse cx="${4.6 + c * 10}" cy="${12.4 + r * 10}" rx="1.3" ry=".8" class="c4-ph"/></g>`;
        function draw(line, anim) {
            let s = '';
            for (let i = 0; i < W * H; i++) if (b[i]) s += piece(Math.floor(i / W), i % W, b[i], anim === i ? 'drop' : '');
            $('[data-pc]').innerHTML = s;
            let m = '';
            if (line) {
                line.forEach(i => { m += `<circle cx="${6 + (i % W) * 10}" cy="${14 + Math.floor(i / W) * 10}" r="4.6" class="c4-win"/>`; });
                const a = line[0], z = line[3];
                m += `<line x1="${6 + (a % W) * 10}" y1="${14 + Math.floor(a / W) * 10}" x2="${6 + (z % W) * 10}" y2="${14 + Math.floor(z / W) * 10}" class="c4-wl"/>`;
            } else if (hist.length) {
                const i = hist[hist.length - 1];
                m += `<circle cx="${6 + (i % W) * 10}" cy="${14 + Math.floor(i / W) * 10}" r=".9" class="c4-last"/>`;
            }
            $('[data-mk]').innerHTML = m;
        }
        function hover(c) {
            const g = $('[data-hov]');
            if (c == null || over || busy || top(b, c) < 0) { g.innerHTML = ''; return; }
            g.innerHTML = `<g class="c4-p me ghost"><circle cx="${6 + c * 10}" cy="4.4" r="3.6" class="c4-pb"/></g>`;
        }
        function bar() {
            const a = $('[data-act]');
            if (over) {
                a.innerHTML = `<div class="c4-menu"><div class="c4-mt">${hist && hist.length ? '再来一局？' : '选择难度'}<span>${recTxt()}</span></div><div class="c4-mb">${DIFF.map((t, i) => `<button type="button" class="ga-btn${i === lvl ? '' : ' ghost'}" data-lv="${i}">${t}</button>`).join('')}</div></div>`;
            } else {
                a.innerHTML = `<div class="c4-row"><button type="button" class="ga-btn ghost" data-a="undo"${busy || hist.length < 2 ? ' disabled' : ''}>悔棋</button><button type="button" class="ga-btn ghost" data-a="restart">重开</button></div>`;
            }
        }
        const seats = () => { api.infoP('me', chip('me', '珍珠白')); api.infoP(ta, chip('ta', '深银')); };
        const turnTo = w => {
            api.turnP(w);
            api.subP(ta, w === ta ? '思考中…' : DIFF[lvl]);
            api.subP('me', w === 'me' ? '轮到你落子' : '');
        };

        function newGame(l) {
            timers.forEach(clearTimeout); timers = [];
            api.closeResult && api.closeResult();
            if (l != null) { lvl = l; api.store.set('lvl', lvl); }
            b = new Array(W * H).fill(0); hist = []; over = false; busy = false;
            first = games++ % 2 === 0 ? 1 : 2;
            seats(); draw(); bar();
            talk(`新一局四子棋开始，难度「${DIFF[lvl]}」，${first === 1 ? me + '先手' : '你先手'}。说一句开局的话，20字内。`,
                first === 1 ? ['你先来，看你往哪儿落。', '中间那列可是好位置哦。', '这次我不会手下留情。'] : ['这局我先下咯。', '看好了，我要落子啦。', '先手归我，你接招。']);
            if (first === 2) taTurn(); else turnTo('me');
        }
        function end(who, line) {
            over = true; busy = false;
            draw(line); hover(null);
            const r = rec(); if (who === 1) r.w++; else if (who === 2) r.l++; else r.d++; api.store.set('rec', r);
            api.turnP(null); api.subP(ta, ''); api.subP('me', '');
            bar();
            if (who === 1) talk(`${me}在四子棋里连成四子赢了你，说一句不服或认输的话，20字内。`, ['居然被你连上了……再来！', '好吧，这局你赢了。', '我刚刚没看到那条斜线！']);
            else if (who === 2) talk(`你在四子棋里连成四子赢了${me}，说一句得意或安慰的话，20字内。`, ['四子连线，这局是我的。', '嘿嘿，你没发现我在布局吧？', '承让啦，要不要再来？']);
            else talk('四子棋下满了，平局，说一句话，20字内。', ['平局，旗鼓相当嘛。', '谁都没赢，再来一局定胜负。']);
            later(() => api.result({
                win: who === 1 ? true : who === 2 ? false : null,
                title: who === 1 ? '四子连线，你赢了' : who === 2 ? `${taN}赢了` : '平局',
                sub: `${DIFF[lvl]} · 第 ${hist.length} 手${who ? '' : ' · 棋盘下满'} · 战绩 ${recTxt()}`,
                again: () => newGame(),
            }), line ? 1200 : 400);
        }
        function drop(c, v) {
            const r = top(b, c); if (r < 0) return null;
            const i = r * W + c; b[i] = v; hist.push(i);
            draw(null, i);
            return i;
        }
        function after(i, v) {
            const line = lineAt(b, i, v);
            if (line) { end(v, line); return true; }
            if (hist.length >= W * H) { end(0); return true; }
            return false;
        }
        function taTurn() {
            busy = true; bar(); turnTo(ta); hover(null);
            later(() => {
                if (over) return;
                const t0 = performance.now();
                const c = aiMove(b.slice(), 2, lvl);
                const wait = Math.max(0, 420 - (performance.now() - t0));
                later(() => {
                    if (over) return;
                    const i = drop(c, 2);
                    if (after(i, 2)) return;
                    busy = false; turnTo('me'); bar();
                    // 关键时刻：对方下一手能赢 / 你下一手能赢
                    const threat = who => [0, 1, 2, 3, 4, 5, 6].some(x => { const r = top(b, x); if (r < 0) return false; const j = r * W + x; b[j] = who; const w = lineAt(b, j, who); b[j] = 0; return !!w; });
                    if (!said.ta && threat(2)) { said.ta = 1; talk(`四子棋里你下一手就能连成四子了，挑衅${me}一句，20字内。`, ['看到我这三颗了吗？', '你只能堵一边哦。', '嘿，这下你麻烦了。']); }
                    else if (!said.me && threat(1)) { said.me = 1; talk(`四子棋里${me}下一手就能连成四子，你有点慌，说一句，20字内。`, ['等等，你这里要连上了？', '糟糕，我得堵住……', '你什么时候摆成这样的！']); }
                }, wait);
            }, 260);
        }
        let said = {};
        const colAt = e => {
            const m = bd.getScreenCTM(); if (!m) return null;
            const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
            const c = Math.floor((p.x - 1) / 10);
            return c >= 0 && c < W ? c : null;
        };
        bd.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') hover(colAt(e)); });
        bd.addEventListener('pointerleave', () => hover(null));
        bd.addEventListener('pointerup', e => {
            if (over || busy) return;
            const c = colAt(e); if (c == null || top(b, c) < 0) return;
            const i = drop(c, 1); hover(null);
            if (after(i, 1)) return;
            taTurn();
        });
        el.addEventListener('click', e => {
            const lv = e.target.closest('[data-lv]');
            if (lv) { said = {}; newGame(+lv.dataset.lv); return; }
            const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
            if (a === 'restart') { said = {}; timers.forEach(clearTimeout); timers = []; over = true; busy = false; hist = []; b.fill(0); draw(); bar(); api.turnP(null); api.subP('me', ''); api.subP(ta, ''); api.sayAs(ta, api.rnd(['重新来？好，选个难度。', '这局不算，重来！'])); }
            else if (a === 'undo' && !over && !busy && hist.length >= 2) {
                // 撤回到你上一次落子之前
                let n = 0;
                while (hist.length) { const i = hist.pop(); const v = b[i]; b[i] = 0; n++; if (v === 1) break; }
                draw(); turnTo('me'); bar();
                api.sayAs(ta, api.rnd(['悔棋？好吧，就让你这一次。', '想好了再下哦。', '行行行，你重新下。']));
                if (!hist.length && first === 2) taTurn();
            }
        });

        el._t = () => ({ b, hist, over, busy, lvl, newGame });
        b = new Array(W * H).fill(0); hist = [];
        seats(); draw(); bar();
        api.sayAs(ta, api.rnd(['来下四子棋吧，选个难度。', '四颗连成一线就赢，敢不敢选困难？', '我已经准备好啦。']));
        return () => { timers.forEach(clearTimeout); ro.disconnect(); };
    },
});
})();

/* ===== 41_puzzle.js ===== */
// 游戏厅 · 拼图：内置图（canvas 现画的银白抽象图 + 角色/你的头像）或自己上传；3×3 ~ 6×6。
// 拖一块到另一格就交换，放对的块锁定。模式：单人 / 和角色竞速（角色进度本地模拟）/ 轮流（角色按概率放对一块）。
(function () {
'use strict';
if (!window.GA) return;

const SZ = 600;
function cv() { const c = document.createElement('canvas'); c.width = c.height = SZ; return [c, c.getContext('2d')]; }
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
/* 三张内置图：都是银灰同色系，块与块之间有足够区别 */
function artWaves() {
    const [c, g] = cv();
    g.fillStyle = '#f4f5f7'; g.fillRect(0, 0, SZ, SZ);
    const tones = ['#d9dce2', '#c3c7cf', '#a9aeb8', '#8b919c', '#6d737e', '#e7e9ed'];
    for (let i = 0; i < 9; i++) {
        g.beginPath(); g.moveTo(0, SZ);
        for (let x = 0; x <= SZ; x += 10) g.lineTo(x, 130 + i * 52 + Math.sin(x / 70 + i * .9) * (26 + i * 3) + Math.cos(x / 31 + i) * 8);
        g.lineTo(SZ, SZ); g.closePath(); g.fillStyle = tones[i % tones.length]; g.globalAlpha = .55 + (i % 3) * .15; g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#fbfbfc'; g.beginPath(); g.arc(440, 120, 62, 0, 7); g.fill();
    g.strokeStyle = '#8b919c'; g.lineWidth = 3; g.beginPath(); g.arc(440, 120, 62, 0, 7); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(150, 140, 30 + i * 18, 3.4, 5.6); g.stroke(); }
    return c.toDataURL('image/jpeg', .9);
}
function artFacets() {
    const [c, g] = cv(), r = rng(7), n = 6, s = SZ / n, pts = [];
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) pts.push([x * s + (x % n ? (r() - .5) * s * .7 : 0), y * s + (y % n ? (r() - .5) * s * .7 : 0)]);
    const P = (x, y) => pts[y * (n + 1) + x];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const a = P(x, y), b = P(x + 1, y), d = P(x, y + 1), e = P(x + 1, y + 1);
        for (const tri of [[a, b, e], [a, e, d]]) {
            const v = Math.round(150 + 95 * ((Math.sin(x * 1.3 + y * .7) + 1) / 2) * (.6 + r() * .4));
            g.fillStyle = `rgb(${v - 6},${v - 3},${v + 4})`;
            g.beginPath(); g.moveTo(...tri[0]); g.lineTo(...tri[1]); g.lineTo(...tri[2]); g.closePath(); g.fill();
            g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.stroke();
        }
    }
    g.strokeStyle = '#4d525b'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 470); g.lineTo(300, 160); g.lineTo(540, 470); g.stroke();
    return c.toDataURL('image/jpeg', .9);
}
function artRings() {
    const [c, g] = cv();
    g.fillStyle = '#eceef1'; g.fillRect(0, 0, SZ, SZ);
    const C = [[170, 190, 150, '#c9cdd4'], [410, 230, 120, '#9da3ad'], [300, 430, 140, '#dfe2e7'], [470, 480, 70, '#6d737e'], [110, 470, 60, '#fbfbfc']];
    for (const [x, y, rr, col] of C) {
        g.fillStyle = col; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
        g.strokeStyle = '#ffffff'; g.lineWidth = 2;
        for (let k = rr - 16; k > 8; k -= 16) { g.beginPath(); g.arc(x, y, k, 0, 7); g.stroke(); }
    }
    g.strokeStyle = '#3f434b'; g.lineWidth = 4; g.strokeRect(36, 36, SZ - 72, SZ - 72);
    g.fillStyle = '#3f434b'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 88, 80, 6, 0, 7); g.fill(); }
    return c.toDataURL('image/jpeg', .9);
}
/* 把任意图片裁成正方形 dataURL（头像 / 上传） */
function squareOf(src) {
    return new Promise(res => {
        if (!src) return res(null);
        const im = new Image();
        im.onload = () => {
            try {
                const [c, g] = cv(), m = Math.min(im.naturalWidth, im.naturalHeight);
                if (!m) return res(null);
                g.fillStyle = '#fff'; g.fillRect(0, 0, SZ, SZ);
                g.drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, 0, 0, SZ, SZ);
                res(c.toDataURL('image/jpeg', .9));
            } catch (e) { res(null); }
        };
        im.onerror = () => res(null);
        im.src = src;
    });
}
const fmt = s => (s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s + '″');
const MODES = [['solo', '单人'], ['race', '和角色竞速'], ['turn', '轮流']];
const DIFF = ['轻松', '普通', '高手'];

GA.reg({
    id: 'puzzle',
    name: '拼图游戏',
    desc: '拖动碎片，拼回原图',
    icon: '<path d="M4 4h7v3a1.5 1.5 0 0 0 3 0V4h6v7h-3a1.5 1.5 0 0 0 0 3h3v6h-7v-3a1.5 1.5 0 0 0-3 0v3H4v-7h3a1.5 1.5 0 0 0 0-3H4z"/>',
    order: 41,
    group: 'brain',
    players: { min: 1, max: 4, note: '轮流或竞速时角色一起玩' },
    mount(el, api) {
        const $ = s => el.querySelector(s);
        let N = api.store.get('n', 3), mode = api.store.get('mode', 'solo'), diff = api.store.get('diff', 1), pick = api.store.get('pick', 0);
        let imgs = [], img = null, at = [], moves = 0, t0 = 0, over = true, busy = false, timers = [], tick = null, sel = -1;
        let race = [], order = [], tp = 0, placed = {}, saidHalf = false;
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms * (window.__gaSpeed || 1)); timers.push(t); };
        const clearT = () => { timers.forEach(clearTimeout); timers = []; clearInterval(tick); tick = null; };
        const lead = () => api.chars[0].id;
        const talk = async (pid, task, fb, ctx) => {
            api.thinkAs(pid);
            const t = await api.aiAs(pid, task, { maxTokens: 70, ctx });
            if (!api.alive()) return;
            api.sayAs(pid, t || api.rnd(fb));
        };

        /* ---------- 图片 ---------- */
        imgs = [{ name: '银波', src: artWaves() }, { name: '棱镜', src: artFacets() }, { name: '月环', src: artRings() }];
        const avs = [[api.chars[0], api.chars[0].name], [api.me, '你']];
        Promise.all(avs.map(([p]) => squareOf(p && p.avatar))).then(rs => {
            if (!api.alive()) return;
            rs.forEach((src, i) => { if (src) imgs.push({ name: avs[i][1], src, av: 1 }); });
            if (over && $('[data-imgs]')) menu();
        });

        /* ---------- 菜单 ---------- */
        function menu() {
            clearT(); over = true; busy = false;
            api.closeResult && api.closeResult();
            api.turnP(null); api.subP('me', ''); api.infoP('me', '');
            api.chars.forEach(c => { api.subP(c.id, ''); api.infoP(c.id, ''); });
            if (pick >= imgs.length) pick = 0;
            const best = api.store.get('best', {})[N];
            el.innerHTML = `
<div class="pz-menu">
  <div class="pz-hero"><div class="pz-prev"><img src="${imgs[pick].src}" alt=""><i class="pz-grid g${N}"></i></div>
    <div class="pz-hi"><div class="pz-h1">拼图游戏</div><div class="pz-h2">${N}×${N} · ${N * N} 块${best ? ` · 最佳 ${fmt(best.t)} / ${best.m} 步` : ''}</div></div></div>
  <div class="pz-lab">选图</div>
  <div class="pz-imgs" data-imgs>${imgs.map((m, i) => `<button type="button" class="pz-ti${i === pick ? ' on' : ''}" data-img="${i}"><img src="${m.src}" alt=""><span>${api.esc(m.name)}</span></button>`).join('')}
    <label class="pz-ti pz-up"><input type="file" accept="image/*" data-up hidden><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><span>上传</span></label></div>
  <div class="pz-lab">块数</div>
  <div class="ga-seg pz-seg" data-g="n">${[3, 4, 5, 6].map(n => `<button type="button" data-v="${n}" class="${n === N ? 'on' : ''}">${n}×${n}</button>`).join('')}</div>
  <div class="pz-lab">模式</div>
  <div class="ga-seg pz-seg" data-g="mode">${MODES.map(([k, t]) => `<button type="button" data-v="${k}" class="${k === mode ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div class="ga-seg pz-seg" data-g="diff"${mode === 'solo' ? ' hidden' : ''}>${DIFF.map((t, i) => `<button type="button" data-v="${i}" class="${i === diff ? 'on' : ''}">角色${t}</button>`).join('')}</div>
</div>
<div class="pz-act"><button type="button" class="ga-btn" data-a="go">开始拼图</button></div>`;
            if (!menu.said) { menu.said = 1; api.sayAs(lead(), api.rnd(['选一张图，我们来拼吧。', '要不要拼我的头像？', '块数越多越难哦。'])); }
        }

        /* ---------- 对局 ---------- */
        function start() {
            clearT();
            api.closeResult && api.closeResult();
            img = imgs[pick] || imgs[0];
            const T = N * N;
            do { at = api.shuffle([...Array(T).keys()]); } while (at.some((p, s) => p === s));
            moves = 0; over = false; busy = false; sel = -1; saidHalf = false;
            placed = {}; api.players.forEach(p => { placed[p.id] = 0; });
            el.innerHTML = `
<div class="pz-stage" data-st>
  <div class="pz-race" data-race hidden></div>
  <div class="pz-bwrap" data-bw><div class="pz-board" data-bd style="--n:${N}"><img class="pz-full" src="${img.src}" alt="" data-full></div></div>
</div>
<div class="pz-act">
  <button type="button" class="ga-btn ghost sm" data-a="menu">换图</button>
  <button type="button" class="ga-btn ghost" data-a="peek">原图</button>
  <button type="button" class="ga-btn ghost" data-a="redo">重新打乱</button>
</div>`;
            const bd = $('[data-bd]');
            let h = '';
            for (let id = 0; id < T; id++) h += `<div class="pz-pc" data-id="${id}" style="background-image:url(${img.src});background-position:${(id % N) / (N - 1) * 100}% ${Math.floor(id / N) / (N - 1) * 100}%"></div>`;
            bd.insertAdjacentHTML('beforeend', h);
            layout(); fit();
            t0 = Date.now();
            api.subP('me', `${N}×${N} · 0 步`);
            if (mode === 'race') {
                const spp = [5.2, 3.4, 2.2][diff];
                race = api.chars.map(c => ({ id: c.id, total: T * spp * 1000 * (0.85 + Math.random() * 0.35) * (window.__gaRace || 1), p: 0 }));
                race.forEach(r => api.subP(r.id, '拼图中…'));
                talk(lead(), `你和${api.me.name}比赛拼一张${N}×${N}的拼图，说一句开赛的话，20字内。`, ['开始！看谁先拼完。', '这张图我熟，你可要快点。', '输了的人请喝奶茶哦。']);
            } else if (mode === 'turn') {
                order = ['me', ...api.chars.map(c => c.id)]; tp = 0;
                api.chars.forEach(c => api.subP(c.id, '等待'));
                talk(lead(), `你们轮流拼一张${N}×${N}的拼图，每人一次交换两块，说一句开场的话，20字内。`, ['轮流来，你先换一块。', '我们一起拼，看谁放对的多。', '你先，我在后面接着拼。']);
            } else {
                race = [];
                api.chars.forEach(c => api.subP(c.id, '观战'));
                talk(lead(), `${api.me.name}开始拼一张${N}×${N}的拼图，你在旁边看，说一句鼓励的话，20字内。`, ['先从角落拼起会快一点。', '加油，我看着你拼。', '慢慢来，不着急。']);
            }
            bars(); fit();
            tick = setInterval(upd, 400); upd();
            turnTo('me');
        }
        const nOk = () => at.filter((p, s) => p === s).length;
        function bars() {
            const box = $('[data-race]'); if (!box) return;
            const st = $('[data-st]');
            // 舞台太矮时不画进度条（座位角标里已有百分比）
            if (mode !== 'race' || !st || st.clientHeight < 300 + race.length * 18) { if (!box.hidden) { box.hidden = true; fit(); } return; }
            if (box.hidden) { box.hidden = false; requestAnimationFrame(fit); }
            const rows = [{ id: 'me', p: nOk() / (N * N) }].concat(race.map(r => ({ id: r.id, p: r.p })));
            box.innerHTML = rows.map(r => `<div class="pz-rr">${api.avatarP(r.id, 'pz-rav')}<span class="pz-bar"><b style="width:${Math.round(r.p * 100)}%"></b></span><em>${Math.round(r.p * 100)}%</em></div>`).join('');
        }
        function upd() {
            if (!api.alive() || over) return;
            const s = Math.floor((Date.now() - t0) / 1000);
            api.infoP('me', fmt(s));
            if (mode === 'race') {
                for (const r of race) {
                    // 模拟：进度随时间推进，带一点停顿感
                    const lin = Math.min(1, (Date.now() - t0) / r.total);
                    r.p = Math.max(r.p, Math.floor(lin * N * N * (0.92 + Math.random() * .08)) / (N * N));
                    if (lin >= 1) r.p = 1;
                    api.infoP(r.id, Math.round(r.p * 100) + '%');
                    if (r.p >= 1) { bars(); return finish(r.id); }
                }
                bars();
            }
        }
        function turnTo(pid) {
            api.turnP(pid);
            if (mode === 'turn') {
                api.chars.forEach(c => api.subP(c.id, c.id === pid ? '思考中…' : `放对 ${placed[c.id]} 块`));
                api.subP('me', pid === 'me' ? `轮到你 · 放对 ${placed.me} 块` : `放对 ${placed.me} 块`);
            } else api.subP('me', `${N}×${N} · ${moves} 步`);
        }

        /* ---------- 棋盘 ---------- */
        function layout(won) {
            const bd = $('[data-bd]'); if (!bd) return;
            bd.querySelectorAll('.pz-pc').forEach(e => {
                const id = +e.dataset.id, s = at.indexOf(id);
                e.style.left = (s % N) * 100 / N + '%'; e.style.top = Math.floor(s / N) * 100 / N + '%';
                e.classList.toggle('ok', s === id); e.classList.toggle('sel', s === sel && !won);
            });
        }
        const fit = () => {
            const st = $('[data-st]'), bw = $('[data-bw]'); if (!st || !bw) return;
            const rc = $('[data-race]'), rh = rc && !rc.hidden ? rc.offsetHeight + 8 : 0;
            const s = Math.max(150, Math.min(st.clientWidth - 16, st.clientHeight - 16 - rh));
            bw.style.width = bw.style.height = Math.floor(s) + 'px';
        };
        const ro = new ResizeObserver(() => { fit(); if (!over && mode === 'race') bars(); }); ro.observe(el);
        function swap(a, b, who) {
            if (a === b || a < 0 || b < 0) return false;
            if (at[a] === a || at[b] === b) return false;
            const before = nOk();
            [at[a], at[b]] = [at[b], at[a]];
            const got = nOk() - before;
            placed[who] = (placed[who] || 0) + Math.max(0, got);
            if (who === 'me') moves++;
            sel = -1; layout();
            if (mode === 'race') bars();
            if (nOk() === N * N) { finish(who); return true; }
            if (!saidHalf && nOk() >= N * N / 2) {
                saidHalf = true;
                const pid = mode === 'turn' && who !== 'me' ? who : lead();
                talk(pid, `拼图已经拼好一半了，说一句话，20字内。`, ['一半啦，图案出来了！', '快了快了，再加把劲。', '我已经看出来是什么了。']);
            }
            if (mode === 'turn') nextTurn(); else turnTo('me');
            return true;
        }
        function nextTurn() {
            tp = (tp + 1) % order.length;
            const pid = order[tp];
            turnTo(pid);
            if (pid === 'me') { busy = false; return; }
            busy = true;
            later(() => {
                if (over) return;
                const p = [0.45, 0.65, 0.85][diff];
                const free = [...Array(N * N).keys()].filter(s => at[s] !== s);
                if (Math.random() < p) {
                    const s = api.rnd(free), from = at.indexOf(s); // 把属于 s 的那块换过来
                    swap(s, from, pid);
                } else {
                    const a = api.rnd(free); let b = api.rnd(free.filter(x => x !== a));
                    if (b == null) b = a;
                    if (!swap(a, b, pid)) nextTurn();
                }
            }, 650 + Math.random() * 450);
        }
        function finish(who) {
            if (over) return;
            over = true; busy = false; clearInterval(tick); tick = null;
            const sec = Math.round((Date.now() - t0) / 1000);
            const youWin = who === 'me' || mode === 'turn';
            if (who === 'me' || mode === 'turn') { $('[data-bd]')?.classList.add('won'); at = [...Array(N * N).keys()]; layout(true); }
            api.turnP(null);
            const name = img.name;
            let rec = '';
            if (mode === 'solo') {
                const all = api.store.get('best', {}), b = all[N];
                if (!b || sec < b.t) { all[N] = { t: sec, m: moves }; api.store.set('best', all); rec = '新纪录！'; }
                const bb = api.store.get('best', {})[N]; rec = rec || `最佳 ${fmt(bb.t)} / ${bb.m} 步`;
            }
            const html = `<div class="pz-res"><img src="${img.src}" alt=""><div class="ga-sub">${N}×${N} · 用时 ${fmt(sec)} · ${moves} 步${rec ? ' · ' + rec : ''}</div></div>`;
            const o = { html, again: start };
            if (mode === 'solo') {
                Object.assign(o, { win: true, title: '拼好了', sub: `「${name}」完成` });
                talk(lead(), `${api.me.name}用${sec}秒拼好了${N}×${N}的拼图，夸一句，20字内。`, ['拼得好快，厉害！', '完美，一块不差。', '下次挑战更多块？']);
            } else if (mode === 'race') {
                const ranking = [{ id: 'me', p: who === 'me' ? 2 : nOk() / (N * N) }].concat(race.map(r => ({ id: r.id, p: r.id === who ? 2 : r.p }))).sort((a, b) => b.p - a.p)
                    .map(x => ({ id: x.id, text: x.p >= 2 ? '完成 ' + fmt(sec) : Math.round(x.p * 100) + '%' }));
                Object.assign(o, { winners: [who], ranking, title: youWin ? '你先拼完了' : `${api.player(who).name}先拼完了`, sub: `${N}×${N} 竞速 · 角色${DIFF[diff]}` });
                if (!api.multi) o.win = youWin;
                if (youWin) talk(lead(), `${api.me.name}比你先拼完了拼图，说一句不服的话，20字内。`, ['你也太快了！再来一局。', '我就差一点点……']);
                else talk(who, `你比${api.me.name}先拼完了拼图，得意地说一句，20字内。`, ['我拼完啦！你还差好几块呢。', '嘿嘿，这局是我的。']);
            } else {
                const ranking = api.players.map(p => ({ id: p.id, n: placed[p.id] || 0 })).sort((a, b) => b.n - a.n);
                const top = ranking[0].n, winners = ranking.filter(r => r.n === top).map(r => r.id);
                Object.assign(o, { winners, ranking: ranking.map(r => ({ id: r.id, text: `放对 ${r.n} 块` })), title: winners.includes('me') ? '你放对的最多' : `${api.player(winners[0]).name}放对的最多`, sub: `${N}×${N} 轮流拼图完成` });
                if (!api.multi) o.win = winners.length > 1 ? null : winners[0] === 'me';
                talk(winners.includes('me') ? lead() : winners[0], `你们轮流把拼图拼完了，${api.player(winners[0]).name}放对的块最多，说一句话，20字内。`, ['一起拼完啦，好有成就感。', '合作愉快！再来一张？']);
            }
            later(() => api.result(o), who === 'me' || mode === 'turn' ? 1100 : 500);
        }

        /* ---------- 交互：拖到另一格交换；或点一块再点一块 ---------- */
        let drag = null;
        const slotAt = (x, y) => {
            const r = $('[data-bd]').getBoundingClientRect();
            const c = Math.floor((x - r.left) / r.width * N), rr = Math.floor((y - r.top) / r.height * N);
            return c >= 0 && c < N && rr >= 0 && rr < N ? rr * N + c : -1;
        };
        el.addEventListener('pointerdown', e => {
            const pc = e.target.closest('.pz-pc'); if (!pc || over || busy) return;
            const id = +pc.dataset.id, s = at.indexOf(id);
            if (s === id) return;
            e.preventDefault();
            drag = { pc, s, x: e.clientX, y: e.clientY, moved: false, pid: e.pointerId };
            try { pc.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        });
        el.addEventListener('pointermove', e => {
            if (!drag || e.pointerId !== drag.pid) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.moved && Math.hypot(dx, dy) < 6) return;
            drag.moved = true; drag.pc.classList.add('drag');
            drag.pc.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`;
        });
        const up = e => {
            if (!drag || e.pointerId !== drag.pid) return;
            const d = drag; drag = null;
            d.pc.classList.remove('drag'); d.pc.style.transform = '';
            if (over || busy) return;
            if (d.moved) { const t = slotAt(e.clientX, e.clientY); if (t >= 0 && t !== d.s) swap(d.s, t, 'me'); return; }
            if (sel < 0) { sel = d.s; layout(); }
            else if (sel === d.s) { sel = -1; layout(); }
            else swap(sel, d.s, 'me');
        };
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('change', e => {
            const f = e.target.closest('[data-up]')?.files?.[0]; if (!f) return;
            const rd = new FileReader();
            rd.onload = async () => {
                const src = await squareOf(rd.result);
                if (!api.alive()) return;
                if (!src) { api.toast('这张图片读不了'); return; }
                imgs.push({ name: '我的图', src }); pick = imgs.length - 1; menu();
            };
            rd.readAsDataURL(f);
        });
        el.addEventListener('click', e => {
            const t = e.target.closest('[data-img],[data-a],[data-g] [data-v]'); if (!t) return;
            if (t.dataset.img != null) { pick = +t.dataset.img; if (!imgs[pick].av && pick < 3) api.store.set('pick', pick); menu(); return; }
            if (t.dataset.v != null) {
                const g = t.parentNode.dataset.g, v = t.dataset.v;
                if (g === 'n') { N = +v; api.store.set('n', N); menu(); return; }
                if (g === 'mode') { mode = v; api.store.set('mode', mode); }
                if (g === 'diff') { diff = +v; api.store.set('diff', diff); }
                t.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === t));
                const dg = $('[data-g=diff]'); if (dg) dg.hidden = mode === 'solo';
                return;
            }
            const a = t.dataset.a;
            if (a === 'go') start();
            else if (a === 'menu') menu();
            else if (a === 'redo' && !over && !busy) start();
            else if (a === 'peek') { const b = $('[data-bd]'); b.classList.toggle('peek'); t.classList.toggle('on', b.classList.contains('peek')); t.textContent = b.classList.contains('peek') ? '收起原图' : '原图'; }
        });

        el._t = () => ({ N, at, over, busy, mode, race, placed, moves, swap, start, menu, imgs,
            set: o => { if (o.n) N = o.n; if (o.mode) mode = o.mode; if (o.diff != null) diff = o.diff; },
            solveStep: () => { const s = at.findIndex((p, i) => p !== i); if (s >= 0) swap(s, at.indexOf(s), 'me'); return s; } });
        menu();
        return () => { clearT(); ro.disconnect(); };
    },
});
})();

/* ===== 42_tangram.js ===== */
// 游戏厅 · 七巧板：标准 7 块（4×4 大正方形切分），拖动 / 点按旋转 45° / 平行四边形翻转，吸附整格。
// 关卡剪影 = 7 块的一组解的并集，所以必然可解；判定 = 离屏 canvas 栅格化后覆盖率 ≥97% 且溢出 <3%。
(function () {
'use strict';
if (!window.GA) return;

/* ---------- 几何（单位：格，大正方形边长 4） ---------- */
const CAN = { L: [[0, 0], [4, 0], [2, 2]], M: [[0, 0], [2, 0], [0, 2]], S: [[0, 0], [2, 0], [1, 1]], Q: [[1, 0], [2, 1], [1, 2], [0, 1]], P: [[0, 0], [2, 0], [3, 1], [1, 1]] };
const KINDS = ['L', 'L', 'M', 'S', 'S', 'Q', 'P'];
const COLS = ['#fbfbfc', '#e4e6ea', '#cfd2d8', '#f1f2f4', '#bfc3ca', '#d9dce1', '#eceef1'];
const R2 = Math.SQRT1_2;
const COS = [1, R2, 0, -R2, -1, -R2, 0, R2], SIN = [0, R2, 1, R2, 0, -R2, -1, -R2];
function xf(kind, k, f, tx, ty) {
    k = ((k % 8) + 8) % 8;
    return CAN[kind].map(([x, y]) => { if (f) x = -x; return [x * COS[k] - y * SIN[k] + tx, x * SIN[k] + y * COS[k] + ty]; });
}
const cen = pts => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

/* 关卡：每块 [种类, 旋转(45°步), 翻转, tx, ty]，由 7 块拼出（tests/tg/figs.py 校验过不重叠、面积 16） */
const LV = [
    ['square', '正方形', [['L', 0, 0, 0, 0], ['L', 6, 0, 0, 4], ['M', 4, 0, 4, 4], ['S', 2, 0, 4, 0], ['Q', 0, 0, 2, 1], ['S', 4, 0, 3, 3], ['P', 0, 1, 3, 3]]],
    ['house', '小屋', [['L', 4, 0, 4, 3], ['P', 2, 1, 4, 3], ['L', 4, 0, 4, 5], ['M', 0, 0, 0, 3], ['S', 0, 0, 2, 3], ['S', 2, 0, 4, 3], ['Q', 0, 0, -1, 1]]],
    ['arrow', '箭头', [['L', 6, 0, 4, 4], ['L', 4, 0, 4, 3], ['M', 0, 0, 0, 1], ['S', 0, 0, 2, 1], ['S', 2, 0, 4, 1], ['P', 2, 1, 0, 3], ['Q', 0, 0, -2, 2]]],
    ['fish', '鱼', [['L', 4, 0, 6, 4], ['L', 0, 0, 2, 4], ['M', 4, 0, 8, 4], ['S', 0, 0, 6, 4], ['S', 2, 0, 8, 4], ['P', 0, 0, 4, 2], ['Q', 0, 0, 0, 3]]],
    ['cat', '猫', [['Q', 0, 0, 1, 1], ['S', 6, 0, 1, 2], ['S', 2, 0, 3, 0], ['L', 6, 0, 2, 7], ['L', 4, 0, 6, 7], ['M', 4, 0, 2, 7], ['P', 0, 0, 5, 6]]],
    ['candle', '蜡烛', [['Q', 0, 0, 0, 0], ['L', 6, 0, 0, 6], ['M', 2, 0, 2, 2], ['S', 4, 0, 2, 6], ['S', 2, 0, 2, 4], ['L', 0, 0, -1, 6], ['P', 0, 1, 2, 8]]],
    ['rabbit', '兔子', [['L', 4, 0, 4, 8], ['L', 2, 0, 4, 4], ['Q', 0, 0, 2, 3], ['P', 2, 1, 4, 4], ['S', 6, 0, 2, 4], ['S', 6, 0, 4, 6], ['M', 6, 0, 4, 8]]],
    ['boat', '帆船', [['L', 2, 0, 3, 0], ['M', 6, 0, 3, 4], ['S', 4, 0, 2, 5], ['P', 0, 0, 1, 4], ['S', 0, 0, 3, 4], ['L', 0, 0, 0, 5], ['Q', 0, 0, 2, -2]]],
    ['swan', '天鹅', [['L', 4, 0, 6, 8], ['L', 0, 0, 4, 6], ['M', 4, 0, 8, 6], ['Q', 0, 0, 2, 5], ['P', 2, 0, 3, 3], ['S', 6, 0, 2, 4], ['S', 4, 0, 2, 4]]],
    ['bird', '小鸟', [['L', 4, 0, 6, 6], ['L', 2, 0, 6, 2], ['P', 2, 0, 3, 3], ['Q', 0, 0, 1, 2], ['S', 0, 0, 0, 2], ['S', 6, 0, 6, 4], ['M', 6, 0, 4, 8]]],
    ['triangle', '三角形', [['P', 0, 1, 3, 3], ['S', 4, 0, 3, 3], ['Q', 0, 0, 2, 1], ['M', 4, 0, 4, 4], ['S', 2, 0, 4, 0], ['L', 6, 0, 4, 4], ['L', 4, 0, 8, 4]]],
    ['runner', '奔跑的人', [['Q', 0, 0, 2, 0], ['L', 0, 0, 1, 2], ['L', 4, 0, 3, 4], ['P', 2, 0, 4, 3], ['S', 4, 0, 5, 6], ['M', 4, 0, 7, 2], ['S', 4, 0, 1, 2]]],
];
/* 目标区 12×11，剪影居中（整格平移，保证解仍在格点上） */
const TW = 12, TH = 11;
const LEVELS = LV.map(([id, name, sol]) => {
    const polys = sol.map(s => xf(...s));
    const xs = polys.flat().map(p => p[0]), ys = polys.flat().map(p => p[1]);
    const dx = Math.round(TW / 2 - (Math.min(...xs) + Math.max(...xs)) / 2), dy = Math.round(TH / 2 - (Math.min(...ys) + Math.max(...ys)) / 2);
    const s2 = sol.map(([k, r, f, x, y]) => [k, r, f, x + dx, y + dy]);
    return { id, name, sol: s2, polys: s2.map(s => xf(...s)) };
});
/* 托盘：竖屏在下（12×6），横屏在右（8.5×11）。值 = 该块包围盒左上角 */
const TRAY = {
    port: { W: 12, H: 17.2, at: [[0.4, 11.6], [4.8, 11.6], [9.4, 11.4], [3.4, 14.6], [6.0, 14.6], [0.6, 14.4], [8.6, 14.6]] },
    land: { W: 21, H: 11, at: [[12.6, 0.5], [16.6, 3.2], [12.6, 3.0], [12.8, 9.4], [16.2, 9.6], [18.6, 6.0], [15.0, 6.6]] },
};
const pts2s = ps => ps.map(p => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(' ');
const fmt = s => (s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s + '″');
const star = on => `<svg viewBox="0 0 20 20" class="tg-star${on ? ' on' : ''}"><path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/></svg>`;
const stars = n => [1, 2, 3].map(i => star(i <= n)).join('');
const thumb = (lv, cls = '') => {
    const xs = lv.polys.flat().map(p => p[0]), ys = lv.polys.flat().map(p => p[1]);
    const x0 = Math.min(...xs) - .4, y0 = Math.min(...ys) - .4, w = Math.max(...xs) - x0 + .4, h = Math.max(...ys) - y0 + .4, m = Math.max(w, h);
    return `<svg class="tg-th ${cls}" viewBox="${x0 - (m - w) / 2} ${y0 - (m - h) / 2} ${m} ${m}">${lv.polys.map(p => `<polygon points="${pts2s(p)}"/>`).join('')}</svg>`;
};

GA.reg({
    id: 'tangram',
    name: '七巧板',
    desc: '七块板拼出剪影',
    icon: '<path d="M4 4h16v16H4z"/><path d="M4 4l16 16M20 4L12 12M8 16l4-4 4 4M16 8l2-2"/>',
    order: 42,
    group: 'brain',
    players: { min: 1, max: 3, note: '单人闯关或和角色竞速' },
    _t: { LEVELS, xf, CAN, KINDS },
    mount(el, api) {
        const $ = s => el.querySelector(s);
        let mode = api.store.get('mode', 'solo'), diff = api.store.get('diff', 1);
        let lv = null, li = 0, pcs = [], sel = -1, t0 = 0, hints = 0, done = false, tick = null, timers = [], layout = 'port', race = [], finished = [];
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms * (window.__gaSpeed || 1)); timers.push(t); };
        const clearT = () => { timers.forEach(clearTimeout); timers = []; clearInterval(tick); tick = null; };
        const prog = () => api.store.get('prog', {});
        const unlocked = i => i === 0 || !!prog()[LEVELS[i - 1].id];
        const talk = async (pid, task, fb, ctx) => {
            api.thinkAs(pid);
            const t = await api.aiAs(pid, task, { maxTokens: 70, ctx });
            if (!api.alive()) return;
            api.sayAs(pid, t || api.rnd(fb));
        };
        const lead = () => api.chars[0].id;

        /* ---------- 菜单 ---------- */
        function menu() {
            clearT(); done = true; lv = null;
            api.closeResult && api.closeResult();
            api.turnP(null); api.subP('me', ''); api.infoP('me', '');
            api.chars.forEach(c => { api.subP(c.id, ''); api.infoP(c.id, ''); });
            const P = prog(), nDone = LEVELS.filter(l => P[l.id]).length;
            el.innerHTML = `
<div class="tg-menu">
  <div class="tg-hero"><div><div class="tg-h1">七巧板</div><div class="tg-h2">已完成 ${nDone} / ${LEVELS.length} 关 · ★ ${Object.values(P).reduce((a, b) => a + b, 0)}</div></div>
    <div class="ga-seg tg-seg" data-g="mode"><button type="button" data-v="solo" class="${mode === 'solo' ? 'on' : ''}">单人闯关</button><button type="button" data-v="race" class="${mode === 'race' ? 'on' : ''}">和角色竞速</button></div>
    <div class="ga-seg tg-seg" data-g="diff"${mode === 'race' ? '' : ' hidden'}>${['轻松', '普通', '高手'].map((t, i) => `<button type="button" data-v="${i}" class="${diff === i ? 'on' : ''}">${t}</button>`).join('')}</div>
  </div>
  <div class="tg-grid">${LEVELS.map((l, i) => `<button type="button" class="tg-lv${unlocked(i) ? '' : ' lock'}${P[l.id] ? ' done' : ''}" data-lv="${i}"${unlocked(i) ? '' : ' disabled'}>${thumb(l)}<b>${i + 1}. ${l.name}</b><span class="tg-sts">${unlocked(i) ? stars(P[l.id] || 0) : '未解锁'}</span></button>`).join('')}</div>
</div>`;
            api.sayAs(lead(), api.rnd(['挑一关吧，我陪你拼。', '七块板子能拼出好多东西呢。', mode === 'race' ? '比比谁拼得快？' : '慢慢来，不着急。']));
        }

        /* ---------- 对局 ---------- */
        function start(i) {
            clearT();
            api.closeResult && api.closeResult();
            li = i; lv = LEVELS[i]; hints = 0; done = false; sel = -1; finished = [];
            el.innerHTML = `
<div class="tg-stage" data-st><svg class="tg-svg" data-svg><g data-tgt></g><g data-hint></g><g data-pcs></g></svg></div>
<div class="tg-act">
  <button type="button" class="ga-btn ghost sm" data-a="menu">关卡</button>
  <button type="button" class="ga-btn ghost" data-a="rot">旋转</button>
  <button type="button" class="ga-btn ghost" data-a="flip" disabled>翻转</button>
  <button type="button" class="ga-btn" data-a="hint">提示</button>
</div>`;
            const svg = $('[data-svg]');
            $('[data-tgt]').innerHTML = lv.polys.map(p => `<polygon points="${pts2s(p)}" class="tg-sil"/>`).join('');
            pcs = KINDS.map((kind, j) => ({ kind, k: 0, f: 0, tx: 0, ty: 0, tray: true, el: null, j }));
            $('[data-pcs]').innerHTML = pcs.map((p, j) => `<polygon data-i="${j}" class="tg-pc" style="fill:${COLS[j]}"/>`).join('');
            pcs.forEach((p, j) => { p.el = svg.querySelector(`[data-i="${j}"]`); });
            fit(true);
            t0 = Date.now();
            api.turnP('me'); api.subP('me', `第 ${i + 1} 关 · ${lv.name}`);
            const upd = () => {
                if (!api.alive()) return;
                const s = Math.floor((Date.now() - t0) / 1000);
                api.infoP('me', fmt(s));
                if (mode === 'race') race.forEach(r => {
                    if (r.fin) return;
                    const pr = Math.min(1, (Date.now() - t0) / r.ms);
                    api.infoP(r.id, Math.floor(pr * 100) + '%');
                    if (pr >= 1) charDone(r);
                });
            };
            if (mode === 'race') {
                const base = (40 + i * 9) * 1000 * [1.6, 1.1, 0.72][diff];
                race = api.chars.map(c => ({ id: c.id, ms: base * (0.85 + Math.random() * 0.4) * (window.__gaRace || 1), fin: 0 }));
                race.forEach(r => { api.subP(r.id, '拼图中…'); api.infoP(r.id, '0%'); });
                talk(lead(), `你们开始比赛拼七巧板「${lv.name}」，说一句开赛的话，20字内。`, ['预备——开始！谁慢谁请喝奶茶。', '这关我可熟了，你小心点。', '比就比，我不会让你的。']);
            } else {
                race = [];
                api.chars.forEach(c => { api.subP(c.id, '观战'); api.infoP(c.id, ''); });
                talk(lead(), `${api.me.name}开始拼七巧板第${i + 1}关「${lv.name}」，你在旁边看，说一句鼓励的话，20字内。`, ['先找大三角的位置，加油。', '这个形状好可爱，我看着你拼。', '慢慢来，我在旁边看着呢。']);
            }
            tick = setInterval(upd, 500); upd();
        }
        function charDone(r) {
            r.fin = Date.now() - t0; finished.push(r.id);
            api.infoP(r.id, '完成'); api.subP(r.id, `用时 ${fmt(Math.round(r.fin / 1000))}`);
            if (finished.length === 1) talk(r.id, `你比${api.me.name}先拼好了七巧板「${lv.name}」，得意地说一句，20字内。`, ['我拼好啦！你还差多少？', '嘿嘿，我先完成了。', '搞定！要不要我教你？']);
        }

        /* ---------- 布局 / 绘制 ---------- */
        function fit(force) {
            const st = $('[data-st]'), svg = $('[data-svg]');
            if (!st || !svg || !lv) return;
            const W = st.clientWidth, H = st.clientHeight;
            if (!W || !H) return;
            const nl = W / H > 1.15 ? 'land' : 'port';
            if (nl !== layout || force) {
                layout = nl;
                const T = TRAY[layout];
                svg.setAttribute('viewBox', `-0.3 -0.3 ${T.W + .6} ${T.H + .6}`);
                pcs.forEach((p, j) => { if (p.tray || force) toTray(p, j); else clampIn(p); draw(p); });
            }
            const T = TRAY[layout], s = Math.min(W / (T.W + .6), H / (T.H + .6));
            svg.style.width = Math.floor((T.W + .6) * s) + 'px'; svg.style.height = Math.floor((T.H + .6) * s) + 'px';
        }
        const ro = new ResizeObserver(() => fit(false));
        ro.observe(el);
        function toTray(p, j) {
            const [x, y] = TRAY[layout].at[j];
            p.k = 0; p.f = 0; p.tray = true;
            const ps = xf(p.kind, 0, 0, 0, 0), mx = Math.min(...ps.map(q => q[0])), my = Math.min(...ps.map(q => q[1]));
            p.tx = x - mx; p.ty = y - my;
        }
        function clampIn(p) {
            const T = TRAY[layout], ps = xf(p.kind, p.k, p.f, p.tx, p.ty);
            const xs = ps.map(q => q[0]), ys = ps.map(q => q[1]);
            p.tx += Math.max(0, -Math.min(...xs)) - Math.max(0, Math.max(...xs) - T.W);
            p.ty += Math.max(0, -Math.min(...ys)) - Math.max(0, Math.max(...ys) - T.H);
            p.tx = Math.round(p.tx); p.ty = Math.round(p.ty);
        }
        const draw = p => { p.el.setAttribute('points', pts2s(xf(p.kind, p.k, p.f, p.tx, p.ty))); p.el.classList.toggle('sel', p.j === sel); };
        const select = j => {
            sel = j; pcs.forEach(draw);
            const fb = $('[data-a=flip]'); if (fb) fb.disabled = !(j >= 0 && pcs[j].kind === 'P');
        };
        function rotate(p, d = 1) {
            const c0 = cen(xf(p.kind, p.k, p.f, p.tx, p.ty));
            p.k = (p.k + d + 8) % 8;
            const c1 = cen(xf(p.kind, p.k, p.f, 0, 0));
            p.tx = Math.round(c0[0] - c1[0]); p.ty = Math.round(c0[1] - c1[1]);
            p.tray = false; clampIn(p); draw(p);
        }
        function flip(p) {
            const c0 = cen(xf(p.kind, p.k, p.f, p.tx, p.ty));
            p.f = 1 - p.f;
            const c1 = cen(xf(p.kind, p.k, p.f, 0, 0));
            p.tx = Math.round(c0[0] - c1[0]); p.ty = Math.round(c0[1] - c1[1]);
            p.tray = false; clampIn(p); draw(p);
        }

        /* ---------- 判定：离屏栅格 ---------- */
        const RS = 8;
        let cvA = null, cvB = null;
        function raster(cv, polys) {
            const T = TRAY.land.W > TRAY.port.W ? TRAY.land : TRAY.port; // 足够大的画布覆盖两种布局
            const w = Math.ceil(Math.max(TRAY.land.W, TRAY.port.W) * RS) + 8, h = Math.ceil(Math.max(TRAY.land.H, TRAY.port.H) * RS) + 8;
            void T;
            if (cv.width !== w) { cv.width = w; cv.height = h; }
            const c = cv.getContext('2d', { willReadFrequently: true });
            c.clearRect(0, 0, w, h); c.fillStyle = '#000';
            polys.forEach(ps => { c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo : c.moveTo).call(c, x * RS + 4, y * RS + 4)); c.closePath(); c.fill(); });
            return c.getImageData(0, 0, w, h).data;
        }
        function score() {
            if (!lv) return { cover: 0, spill: 1 };
            cvA = cvA || document.createElement('canvas'); cvB = cvB || document.createElement('canvas');
            const A = raster(cvA, lv.polys), B = raster(cvB, pcs.map(p => xf(p.kind, p.k, p.f, p.tx, p.ty)));
            let ta = 0, both = 0, sp = 0;
            for (let i = 3; i < A.length; i += 4) {
                const a = A[i] > 127, b = B[i] > 127;
                if (a) { ta++; if (b) both++; } else if (b) sp++;
            }
            return { cover: both / ta, spill: sp / ta };
        }
        function check() {
            if (done || !lv) return false;
            const s = score();
            if (s.cover >= 0.97 && s.spill < 0.03) { win(); return true; }
            return false;
        }

        /* ---------- 胜负 ---------- */
        function win() {
            done = true; clearInterval(tick); tick = null;
            const sec = Math.round((Date.now() - t0) / 1000), par = 45 + li * 12;
            const n = hints === 0 && sec <= par ? 3 : hints <= 1 && sec <= par * 2 ? 2 : 1;
            const P = prog(); if ((P[lv.id] || 0) < n) { P[lv.id] = n; api.store.set('prog', P); }
            const best = api.store.get('best', {}); if (!best[lv.id] || sec < best[lv.id]) { best[lv.id] = sec; api.store.set('best', best); }
            $('[data-st]')?.classList.add('won'); select(-1);
            api.turnP(null);
            const beat = race.filter(r => r.fin);
            const youWin = mode !== 'race' || beat.length === 0;
            const lastLv = li >= LEVELS.length - 1;
            if (mode === 'race') race.forEach(r => { if (!r.fin) { api.subP(r.id, '没拼完'); } });
            const pid = beat.length ? beat[0].id : lead();
            if (youWin) talk(pid, mode === 'race' ? `${api.me.name}比你先拼好了七巧板「${lv.name}」，说一句不服或夸奖的话，20字内。` : `${api.me.name}拼好了七巧板「${lv.name}」，用时${sec}秒，夸一句，20字内。`,
                mode === 'race' ? ['你也太快了吧！下一关我要赢回来。', '好吧，这关算你厉害。'] : ['拼得真漂亮！', '一模一样，厉害。', '这个形状被你拼活了。']);
            else talk(pid, `你比${api.me.name}先拼完七巧板，他也终于拼好了，说一句安慰的话，20字内。`, ['拼好啦！只是比我慢一点点。', '下一关你肯定能赢我。']);
            const ranking = [{ id: 'me', ms: sec * 1000 }].concat(race.map(r => ({ id: r.id, ms: r.fin || Infinity }))).sort((a, b) => a.ms - b.ms)
                .map(x => ({ id: x.id, text: x.ms === Infinity ? '未完成' : fmt(Math.round(x.ms / 1000)) }));
            const html = `<div class="tg-res">${thumb(lv, 'big')}<div class="tg-res-st">${stars(n)}</div><div class="ga-sub">用时 ${fmt(sec)} · 提示 ${hints} 次 · 最佳 ${fmt(best[lv.id])}</div></div>`;
            const o = {
                title: youWin ? (mode === 'race' ? '你先拼好了' : `「${lv.name}」完成`) : '慢了一步',
                sub: `第 ${li + 1} 关${lastLv && youWin ? ' · 全部关卡通关' : ''}`,
                html,
                again: youWin && !lastLv ? () => start(li + 1) : () => start(li),
                againText: youWin && !lastLv ? '下一关' : '再玩一次',
            };
            if (api.multi || mode === 'race') { o.winners = [ranking[0].id]; o.ranking = ranking; if (!api.multi) o.win = youWin; }
            else o.win = true;
            later(() => api.result(o), 900);
        }

        /* ---------- 交互 ---------- */
        let drag = null;
        const wpt = (svg, e) => { const m = svg.getScreenCTM(); if (!m) return [0, 0]; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [p.x, p.y]; };
        el.addEventListener('pointerdown', e => {
            const pg = e.target.closest('.tg-pc'); if (!pg || done) return;
            const svg = $('[data-svg]'), j = +pg.dataset.i, p = pcs[j];
            e.preventDefault();
            pg.parentNode.appendChild(pg);
            const w = wpt(svg, e);
            drag = { j, x: w[0], y: w[1], tx: p.tx, ty: p.ty, moved: false, id: e.pointerId };
            try { svg.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
            select(j); pg.classList.add('drag');
        });
        el.addEventListener('pointermove', e => {
            if (!drag || e.pointerId !== drag.id) return;
            const p = pcs[drag.j], w = wpt($('[data-svg]'), e);
            const dx = w[0] - drag.x, dy = w[1] - drag.y;
            if (!drag.moved && Math.hypot(dx, dy) < .25) return;
            drag.moved = true; p.tray = false;
            p.tx = drag.tx + dx; p.ty = drag.ty + dy; draw(p);
        });
        const up = e => {
            if (!drag || e.pointerId !== drag.id) return;
            const p = pcs[drag.j]; p.el.classList.remove('drag');
            if (drag.moved) { p.tx = Math.round(p.tx); p.ty = Math.round(p.ty); clampIn(p); draw(p); }
            else rotate(p, 1);
            drag = null; check();
        };
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('click', e => {
            const b = e.target.closest('[data-a],[data-lv],[data-g] [data-v]'); if (!b) return;
            if (b.dataset.lv != null) { if (!b.disabled) start(+b.dataset.lv); return; }
            if (b.dataset.v != null) {
                const g = b.parentNode.dataset.g;
                if (g === 'mode') { mode = b.dataset.v; api.store.set('mode', mode); }
                else { diff = +b.dataset.v; api.store.set('diff', diff); }
                b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
                const dg = $('[data-g=diff]'); if (dg) dg.hidden = mode !== 'race';
                return;
            }
            const a = b.dataset.a;
            if (a === 'menu') menu();
            if (done) return;
            if (a === 'rot') { if (sel < 0) { api.toast('先点一块板'); return; } rotate(pcs[sel], 1); check(); }
            else if (a === 'flip' && sel >= 0) { flip(pcs[sel]); check(); }
            else if (a === 'hint') hint();
        });
        function hint() {
            // 找一块不在任何同类解位置上的板，短暂显示它的正确位置
            const key = ps => ps.map(p => Math.round(p[0] * 100) + ',' + Math.round(p[1] * 100)).sort().join('|');
            const placed = new Set(pcs.map(p => key(xf(p.kind, p.k, p.f, p.tx, p.ty))));
            const miss = lv.sol.map((s, i) => ({ s, ps: lv.polys[i] })).filter(o => !placed.has(key(o.ps)));
            if (!miss.length) return;
            const o = miss.find(m => m.s[0] === 'L') || miss[0];
            hints++;
            const g = $('[data-hint]');
            g.innerHTML = `<polygon points="${pts2s(o.ps)}" class="tg-hint"/>`;
            later(() => { if (g.isConnected) g.innerHTML = ''; }, 1800);
            if (hints === 1) api.sayAs(lead(), api.rnd(['看，这块放这里。', '偷偷告诉你，在这儿。', '这块应该放在亮起来的地方。']));
        }

        el._t = () => ({ lv, li, pcs, done, layout, score, check, mode, race,
            place: (j, k, f, tx, ty) => { const p = pcs[j]; Object.assign(p, { k, f, tx, ty, tray: false }); draw(p); },
            solve: () => { const used = new Set(); lv.sol.forEach(s => { const j = pcs.findIndex((p, i) => p.kind === s[0] && !used.has(i)); used.add(j); Object.assign(pcs[j], { k: s[1], f: s[2], tx: s[3], ty: s[4], tray: false }); draw(pcs[j]); }); },
            start, menu });
        menu();
        return () => { clearT(); ro.disconnect(); };
    },
});
})();

/* ===== 43_dots.js ===== */
// 游戏厅 · 圈地大战（点格棋）：轮流画一条线，围成一格就占领并再走一步（连锁得分）。2–6 人。
// 角色走棋全在本地（贪心：能吃就吃 → 不送格 → 送得最少），模型只在结局说一句。
(function () {
'use strict';
if (!window.GA) return;

/* 占领色：只用黑白灰。你 = 黑底白字，角色依次是不同深浅的灰 */
const SHADE = [['#111', '#fff'], ['#e0e0e0', '#111'], ['#a8a8a8', '#fff'], ['#f2f2f2', '#555'], ['#6e6e6e', '#fff'], ['#cdcdcd', '#111']];
const L = {
    start: ['开始吧，别让我围住你。', '线可要想好再画。', '这块地，我先占了。'],
    cap: ['这格归我了。', '承让。', '我再走一步。'],
    chain: ['一串都是我的。', '连吃，不好意思啦。', '这一排都归我。'],
    win: ['地盘是我的了。', '承让承让。', '下次再来抢。'],
    lose: ['好吧，这局算你厉害。', '下次我可不会让着你。', '被你围住了……'],
    draw: ['平分秋色。', '打平了，再来一局？'],
};
const SIZES = [3, 4, 5, 6];

/* ---------- 棋盘逻辑 ---------- */
function newBoard(n) {
    return { n, h: Array.from({ length: n + 1 }, () => Array(n).fill(-1)), v: Array.from({ length: n }, () => Array(n + 1).fill(-1)), box: Array.from({ length: n }, () => Array(n).fill(-1)) };
}
const cloneB = B => ({ n: B.n, h: B.h.map(r => r.slice()), v: B.v.map(r => r.slice()), box: B.box.map(r => r.slice()) });
const sides = (B, r, c) => (B.h[r][c] >= 0) + (B.h[r + 1][c] >= 0) + (B.v[r][c] >= 0) + (B.v[r][c + 1] >= 0);
function adj(B, m) {
    const n = B.n, o = [];
    if (m.t === 'h') { if (m.r > 0) o.push([m.r - 1, m.c]); if (m.r < n) o.push([m.r, m.c]); }
    else { if (m.c > 0) o.push([m.r, m.c - 1]); if (m.c < n) o.push([m.r, m.c]); }
    return o;
}
function freeMoves(B) {
    const a = [];
    for (let r = 0; r <= B.n; r++) for (let c = 0; c < B.n; c++) if (B.h[r][c] < 0) a.push({ t: 'h', r, c });
    for (let r = 0; r < B.n; r++) for (let c = 0; c <= B.n; c++) if (B.v[r][c] < 0) a.push({ t: 'v', r, c });
    return a;
}
function play(B, m, p) {
    (m.t === 'h' ? B.h : B.v)[m.r][m.c] = p;
    const got = [];
    for (const [r, c] of adj(B, m)) if (B.box[r][c] < 0 && sides(B, r, c) === 4) { B.box[r][c] = p; got.push([r, c]); }
    return got;
}
const completes = (B, m) => adj(B, m).filter(([r, c]) => B.box[r][c] < 0 && sides(B, r, c) === 3).length;
const gives = (B, m) => adj(B, m).filter(([r, c]) => B.box[r][c] < 0 && sides(B, r, c) === 2).length;
/* 走了 m 之后，对手能连吃多少格 */
function chainAfter(B, m) {
    const X = cloneB(B); play(X, m, 99);
    let n = 0;
    for (;;) {
        const f = freeMoves(X).find(x => completes(X, x) > 0);
        if (!f) return n;
        n += play(X, f, 98).length;
    }
}
const pickR = a => a[Math.floor(Math.random() * a.length)];
function aiMove(B) {
    const F = freeMoves(B);
    const caps = F.filter(m => completes(B, m) > 0);
    if (caps.length) { const best = Math.max(...caps.map(m => completes(B, m))); return pickR(caps.filter(m => completes(B, m) === best)); }
    const safe = F.filter(m => gives(B, m) === 0);
    if (safe.length) return pickR(safe);
    let min = 1e9, list = [];
    for (const m of F) { const k = chainAfter(B, m); if (k < min) { min = k; list = [m]; } else if (k === min) list.push(m); }
    return pickR(list);
}

const ICON = '<circle cx="5" cy="5" r="1.2"/><circle cx="12" cy="5" r="1.2"/><circle cx="19" cy="5" r="1.2"/><circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/><path d="M5 5h7v7H5z"/>';

GA.reg({
    id: 'dots', name: '圈地大战', desc: '连线围格，围满一格再走一步', icon: ICON, order: 43, group: 'board',
    players: { min: 2, max: 6, note: '轮流画线，围成一格就占领，并且再走一步' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        const shade = i => SHADE[i % SHADE.length];
        let rec = api.store.get('rec', null);
        if (!rec || typeof rec !== 'object') rec = { w: 0, n: 0 };
        let size = SIZES.includes(api.store.get('size', 4)) ? api.store.get('size', 4) : 4;
        let starter = 0;
        let S = null;      // 当前一局
        let token = 0;     // 防止旧的 AI 回合在新局里继续
        let ro = null;

        const short = p => p.kind === 'user' ? '你' : p.name;
        const initial = p => (p.kind === 'user' ? '你' : [...String(p.name || '?')][0]);

        /* ---------- 开始页 ---------- */
        function menu() {
            S = null; token++;
            P.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); });
            api.turnP(null);
            el.innerHTML = `<div class="dt-menu">
  <div class="dt-prev">${previewSvg()}</div>
  <div class="dt-mt">圈地大战</div>
  <div class="dt-ms">轮流画一条线。谁画下一格的第四条边，这一格就归谁，并且再走一步。格子全部占完时，地多者胜。</div>
  <div class="dt-lab">棋盘</div>
  <div class="dt-seg">${SIZES.map(n => `<button type="button" data-dt="size" data-n="${n}" class="${n === size ? 'on' : ''}">${n}×${n}</button>`).join('')}</div>
  <button type="button" class="ga-btn dt-go" data-dt="go">开始</button>
  <div class="dt-rec">${P.length} 人 · 战绩 ${rec.w} 胜 / ${rec.n} 局</div>
</div>`;
            api.sayAs(api.chars[0].id, api.rnd(L.start));
        }
        function previewSvg() {
            const d = [0, 1, 2, 3].map(i => 14 + i * 24);
            let s = '<svg viewBox="0 0 100 100" aria-hidden="true">';
            s += '<rect x="14" y="14" width="24" height="24" fill="#111"/><rect x="38" y="38" width="24" height="24" fill="#e0e0e0"/>';
            s += '<path d="M14 14h48M14 38h48M14 14v24M38 14v48M62 38v24M38 62h24M38 38h24M62 14v24M62 62h24" stroke="#111" stroke-width="2.2" fill="none"/>';
            for (const y of d) for (const x of d) s += `<circle cx="${x}" cy="${y}" r="2.6" fill="#111"/>`;
            return s + '</svg>';
        }

        /* ---------- 对局 ---------- */
        function start() {
            token++;
            const n = size;
            S = { B: newBoard(n), turn: starter % P.length, score: P.map(() => 0), last: null, over: false, moves: 0 };
            starter++;
            const cells = [];
            for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push(`<div class="dt-box" data-b="${r}-${c}" style="left:${c / n * 100}%;top:${r / n * 100}%;width:${100 / n}%;height:${100 / n}%"><span></span></div>`);
            const lines = [];
            for (let r = 0; r <= n; r++) for (let c = 0; c < n; c++) lines.push(`<button type="button" class="dt-l h" data-dt="line" data-m="h-${r}-${c}" aria-label="横线" style="left:${c / n * 100}%;top:${r / n * 100}%;width:${100 / n}%;height:${36 / n}%"><i></i></button>`);
            for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) lines.push(`<button type="button" class="dt-l v" data-dt="line" data-m="v-${r}-${c}" aria-label="竖线" style="left:${c / n * 100}%;top:${r / n * 100}%;height:${100 / n}%;width:${36 / n}%"><i></i></button>`);
            const dots = [];
            for (let r = 0; r <= n; r++) for (let c = 0; c <= n; c++) dots.push(`<b class="dt-d" style="left:${c / n * 100}%;top:${r / n * 100}%"></b>`);
            el.innerHTML = `<div class="dt-play">
  <div class="dt-st"><b data-st></b><span data-left></span></div>
  <div class="dt-stage" data-stage><div class="dt-board" data-board><div class="dt-in">${cells.join('')}${lines.join('')}${dots.join('')}</div></div></div>
  <div class="dt-leg" data-leg></div>
</div>`;
            fitBoard();
            if (ro) ro.disconnect();
            ro = new ResizeObserver(fitBoard); ro.observe(el.querySelector('[data-stage]'));
            api.hideSay();
            api.store.set('size', size);
            refresh();
            next();
        }
        function fitBoard() {
            const st = el.querySelector('[data-stage]'), bd = el.querySelector('[data-board]');
            if (!st || !bd) return;
            const w = st.clientWidth, h = st.clientHeight;
            const s = Math.max(160, Math.floor(Math.min(w, h || w, 560)));
            bd.style.width = s + 'px'; bd.style.height = s + 'px';
        }
        const cur = () => P[S.turn];
        function refresh() {
            if (!S) return;
            const p = cur(), left = freeMoves(S.B).length;
            const stx = el.querySelector('[data-st]');
            if (stx) stx.textContent = S.over ? '本局结束' : p.kind === 'user' ? '轮到你' : `轮到 ${p.name}`;
            const lf = el.querySelector('[data-left]');
            if (lf) lf.textContent = `${size}×${size} · 还剩 ${left} 条线`;
            const lg = el.querySelector('[data-leg]');
            if (lg) lg.innerHTML = P.map((q, i) => `<span class="dt-lg${!S.over && i === S.turn ? ' on' : ''}"><i style="background:${shade(i)[0]}"></i><em>${esc(short(q))}</em><b>${S.score[i]}</b></span>`).join('');
            P.forEach((q, i) => { api.infoP(q.id, `${S.score[i]} 格`); api.subP(q.id, ''); });
            api.turnP(S.over ? null : p.id);
            el.querySelector('[data-board]')?.classList.toggle('mine', !S.over && p.kind === 'user');
        }
        function drawMove(m, pi, got) {
            const b = el.querySelector(`[data-m="${m.t}-${m.r}-${m.c}"]`);
            el.querySelectorAll('.dt-l.last').forEach(x => x.classList.remove('last'));
            if (b) { b.classList.add('on', 'last'); b.disabled = true; }
            for (const [r, c] of got) {
                const x = el.querySelector(`[data-b="${r}-${c}"]`); if (!x) continue;
                const [bg, fg] = shade(pi);
                x.classList.add('on');
                x.style.setProperty('--bg', bg); x.style.setProperty('--fg', fg);
                x.querySelector('span').textContent = initial(P[pi]);
            }
        }
        /* 走一步；返回是否占到了格子 */
        function doMove(m) {
            const pi = S.turn;
            const got = play(S.B, m, pi);
            S.moves++; S.last = m;
            S.score[pi] += got.length;
            drawMove(m, pi, got);
            if (!freeMoves(S.B).length) { S.over = true; refresh(); finish(); return got.length; }
            if (!got.length) S.turn = (S.turn + 1) % P.length;
            refresh();
            return got.length;
        }
        async function next() {
            if (!S || S.over) return;
            const p = cur();
            if (p.kind === 'user') return;
            const my = token;
            let streak = 0;
            while (S && !S.over && cur() === p) {
                await api.sleep(420 + Math.random() * 320);
                if (!api.alive() || my !== token || !S || S.over) return;
                const k = doMove(aiMove(S.B));
                streak += k;
            }
            if (!api.alive() || my !== token || !S) return;
            if (streak >= 3) api.sayAs(p.id, api.rnd(L.chain));
            else if (streak > 0 && Math.random() < 0.35) api.sayAs(p.id, api.rnd(L.cap));
            if (!S.over) next();
        }
        async function finish() {
            const top = Math.max(...S.score);
            const win = P.filter((p, i) => S.score[i] === top).map(p => p.id);
            const meWin = win.includes('me');
            rec.n++; if (meWin && win.length === 1) rec.w++;
            api.store.set('rec', rec);
            const order = P.map((p, i) => ({ p, i })).sort((a, b) => S.score[b.i] - S.score[a.i]);
            const tie = win.length > 1;
            const title = tie ? (win.length === P.length ? '平局' : `${win.map(id => short(api.player(id))).join('、')} 并列第一`) : meWin ? '你赢了' : `${api.player(win[0]).name} 赢了`;
            const o = { winners: win, title, sub: `${size}×${size} · 共 ${size * size} 格`, ranking: order.map(x => ({ id: x.p.id, text: `${S.score[x.i]} 格` })), again: start, againText: '再来一局' };
            if (!api.multi) { o.win = tie ? null : meWin; if (tie) o.winners = []; }
            api.result(o);
            // 结局：挑一个角色说一句（只调一次模型）
            const winChar = api.chars.find(c => win.includes(c.id));
            const sp = winChar || api.rnd(api.chars);
            const mine = S.score[P.indexOf(sp)];
            const board = order.map(x => `${x.p.kind === 'user' ? x.p.name + '（真人）' : x.p.name} ${S.score[x.i]} 格`).join('，');
            api.thinkAs(sp.id);
            const t = await api.aiAs(sp.id, `圈地大战刚结束。${winChar ? '你赢了，' : tie ? '打平了，' : '你输了，'}说一句符合你性格的话（得意、不服气或调侃对手都行），20 字以内。`, { ctx: `最终比分：${board}。你占了 ${mine} 格。`, maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.sayAs(sp.id, t || api.rnd(winChar ? L.win : tie ? L.draw : L.lose));
        }

        /* ---------- 事件 ---------- */
        const onClick = e => {
            const b = e.target.closest('[data-dt]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.dt;
            if (a === 'size') { size = +b.dataset.n; el.querySelectorAll('[data-dt=size]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (a === 'go') start();
            else if (a === 'line') {
                if (!S || S.over || cur().kind !== 'user') return;
                const [t, r, c] = b.dataset.m.split('-');
                const m = { t, r: +r, c: +c };
                if ((t === 'h' ? S.B.h : S.B.v)[m.r][m.c] >= 0) return;
                doMove(m);
                next();
            }
        };
        el.addEventListener('click', onClick);
        menu();
        return () => { token++; S = null; if (ro) ro.disconnect(); el.removeEventListener('click', onClick); };
    },
});
GA.dotsAI = { newBoard, play, freeMoves, aiMove, completes, gives, chainAfter };
})();

/* ===== 44_chess.js ===== */
// 游戏厅 · 国际象棋：完整规则（王车易位、吃过路兵、升变、将军/将死/逼和），悔棋，可选计时。
// AI 本地极小化极大（深度 2 + αβ）。多人：擂台赛，赢家守擂、挑战者轮流上；角色之间的对局自动下。模型只在开局/结局说一句。
(function () {
'use strict';
if (!window.GA) return;

const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const GLYPH = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
const FILES = 'abcdefgh';
const L = {
    start: ['来吧，让我看看你的棋力。', '先说好，输了不许耍赖。', '这盘我可认真了。'],
    win: ['将死。承让了。', '这盘是我的。', '下次再接再厉吧。'],
    lose: ['……你赢了，再来一盘。', '大意了。', '好棋，我认输。'],
    draw: ['和棋，旗鼓相当。', '谁也没赢，不过下得挺过瘾。'],
    check: ['将军。', '小心你的王。', '看这里。'],
};

/* ---------------- 引擎 ---------------- */
const colorOf = x => (x ? (x === x.toUpperCase() ? 'w' : 'b') : '');
const typeOf = x => (x ? x.toLowerCase() : '');
function initial() {
    const r = 'rnbqkbnr'.split('');
    const b = [].concat(r, Array(8).fill('p'), Array(32).fill(''), Array(8).fill('P'), r.map(x => x.toUpperCase()));
    return { b, turn: 'w', castle: 'KQkq', ep: -1, hm: 0 };
}
const N_OFF = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const K_OFF = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const B_DIR = [[-1, -1], [-1, 1], [1, -1], [1, 1]], R_DIR = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const on = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
function attacked(b, sq, by) {
    const r = sq >> 3, c = sq & 7;
    const pr = by === 'w' ? r + 1 : r - 1, P = by === 'w' ? 'P' : 'p';
    for (const dc of [-1, 1]) if (on(pr, c + dc) && b[pr * 8 + c + dc] === P) return true;
    const Nn = by === 'w' ? 'N' : 'n', Kk = by === 'w' ? 'K' : 'k';
    for (const [dr, dc] of N_OFF) if (on(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === Nn) return true;
    for (const [dr, dc] of K_OFF) if (on(r + dr, c + dc) && b[(r + dr) * 8 + c + dc] === Kk) return true;
    const slide = (dirs, set) => {
        for (const [dr, dc] of dirs) {
            let rr = r + dr, cc = c + dc;
            while (on(rr, cc)) { const x = b[rr * 8 + cc]; if (x) { if (colorOf(x) === by && set.includes(typeOf(x))) return true; break; } rr += dr; cc += dc; }
        }
        return false;
    };
    return slide(B_DIR, 'bq') || slide(R_DIR, 'rq');
}
function inCheck(S, col) { const k = S.b.indexOf(col === 'w' ? 'K' : 'k'); return k >= 0 && attacked(S.b, k, col === 'w' ? 'b' : 'w'); }
function pseudo(S) {
    const out = [], b = S.b, me = S.turn, op = me === 'w' ? 'b' : 'w';
    for (let f = 0; f < 64; f++) {
        const x = b[f]; if (!x || colorOf(x) !== me) continue;
        const r = f >> 3, c = f & 7, t = typeOf(x);
        if (t === 'p') {
            const d = me === 'w' ? -1 : 1, last = me === 'w' ? 0 : 7, st = me === 'w' ? 6 : 1;
            const add = (to, o = {}) => { if ((to >> 3) === last) for (const p of 'qrbn') out.push({ f, t: to, p, ...o }); else out.push({ f, t: to, ...o }); };
            if (on(r + d, c) && !b[(r + d) * 8 + c]) { add((r + d) * 8 + c); if (r === st && !b[(r + 2 * d) * 8 + c]) out.push({ f, t: (r + 2 * d) * 8 + c, dbl: true }); }
            for (const dc of [-1, 1]) {
                if (!on(r + d, c + dc)) continue;
                const to = (r + d) * 8 + c + dc;
                if (b[to] && colorOf(b[to]) === op) add(to);
                else if (to === S.ep) out.push({ f, t: to, ep: true });
            }
        } else if (t === 'n' || t === 'k') {
            for (const [dr, dc] of (t === 'n' ? N_OFF : K_OFF)) { if (!on(r + dr, c + dc)) continue; const to = (r + dr) * 8 + c + dc; if (!b[to] || colorOf(b[to]) === op) out.push({ f, t: to }); }
            if (t === 'k') {
                const home = me === 'w' ? 60 : 4, R = me === 'w' ? 'R' : 'r', KS = me === 'w' ? 'K' : 'k', QS = me === 'w' ? 'Q' : 'q';
                if (f === home && !attacked(b, home, op)) {
                    if (S.castle.includes(KS) && !b[home + 1] && !b[home + 2] && b[home + 3] === R && !attacked(b, home + 1, op) && !attacked(b, home + 2, op)) out.push({ f, t: home + 2, cs: 'k' });
                    if (S.castle.includes(QS) && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === R && !attacked(b, home - 1, op) && !attacked(b, home - 2, op)) out.push({ f, t: home - 2, cs: 'q' });
                }
            }
        } else {
            const dirs = t === 'b' ? B_DIR : t === 'r' ? R_DIR : B_DIR.concat(R_DIR);
            for (const [dr, dc] of dirs) {
                let rr = r + dr, cc = c + dc;
                while (on(rr, cc)) { const to = rr * 8 + cc; if (b[to]) { if (colorOf(b[to]) === op) out.push({ f, t: to }); break; } out.push({ f, t: to }); rr += dr; cc += dc; }
            }
        }
    }
    return out;
}
function make(S, m) {
    const b = S.b.slice(), x = b[m.f], me = S.turn;
    const cap = b[m.t] || (m.ep ? b[(m.f >> 3) * 8 + (m.t & 7)] : '');
    b[m.t] = m.p ? (me === 'w' ? m.p.toUpperCase() : m.p) : x; b[m.f] = '';
    if (m.ep) b[(m.f >> 3) * 8 + (m.t & 7)] = '';
    if (m.cs) { const row = m.f & ~7; if (m.cs === 'k') { b[row + 5] = b[row + 7]; b[row + 7] = ''; } else { b[row + 3] = b[row]; b[row] = ''; } }
    let cr = S.castle;
    const strip = s => { for (const ch of s) cr = cr.replace(ch, ''); };
    if (x === 'K') strip('KQ'); if (x === 'k') strip('kq');
    for (const sq of [m.f, m.t]) { if (sq === 63) strip('K'); if (sq === 56) strip('Q'); if (sq === 7) strip('k'); if (sq === 0) strip('q'); }
    return { b, turn: me === 'w' ? 'b' : 'w', castle: cr, ep: m.dbl ? (m.f + m.t) >> 1 : -1, hm: (typeOf(x) === 'p' || cap) ? 0 : S.hm + 1, cap };
}
function legal(S) { const me = S.turn; return pseudo(S).filter(m => !inCheck(make(S, m), me)); }
function insufficient(b) {
    const ps = b.filter(Boolean).map(typeOf).filter(t => t !== 'k');
    return !ps.length || (ps.length === 1 && (ps[0] === 'b' || ps[0] === 'n'));
}
function status(S) {
    const ms = legal(S);
    if (!ms.length) return inCheck(S, S.turn) ? { end: 'mate', winner: S.turn === 'w' ? 'b' : 'w' } : { end: 'stale' };
    if (S.hm >= 100) return { end: 'fifty' };
    if (insufficient(S.b)) return { end: 'material' };
    return { end: null, moves: ms };
}
function evalS(S) { // 以行棋方视角
    let s = 0;
    for (let i = 0; i < 64; i++) {
        const x = S.b[i]; if (!x) continue;
        const t = typeOf(x), r = i >> 3, c = i & 7;
        let v = VAL[t];
        const cd = Math.abs(3.5 - r) + Math.abs(3.5 - c);
        if (t === 'n' || t === 'b') v += (7 - cd) * 4;
        if (t === 'p') v += (colorOf(x) === 'w' ? 6 - r : r - 1) * 6 + (cd < 3 ? 8 : 0);
        if (t === 'q') v += (7 - cd) * 1;
        s += colorOf(x) === S.turn ? v : -v;
    }
    return s;
}
function negamax(S, d, a, bta, ply) {
    const ms = legal(S);
    if (!ms.length) return inCheck(S, S.turn) ? -100000 + ply : 0;
    if (d === 0) return evalS(S);
    ms.sort((x, y) => (S.b[y.t] ? VAL[typeOf(S.b[y.t])] : 0) - (S.b[x.t] ? VAL[typeOf(S.b[x.t])] : 0));
    let best = -Infinity;
    for (const m of ms) {
        const v = -negamax(make(S, m), d - 1, -bta, -a, ply + 1);
        if (v > best) best = v;
        if (v > a) a = v;
        if (a >= bta) break;
    }
    return best;
}
function aiMove(S, depth = 2) {
    const ms = legal(S); if (!ms.length) return null;
    let best = null, bv = -Infinity;
    for (const m of ms) {
        const v = -negamax(make(S, m), depth - 1, -Infinity, Infinity, 1) + Math.random() * 12;
        if (v > bv) { bv = v; best = m; }
    }
    return best;
}
const sqName = i => FILES[i & 7] + (8 - (i >> 3));
GA.chessEngine = { initial, legal, make, status, aiMove, inCheck, sqName };

/* ---------------- 界面 ---------------- */
GA.reg({
    id: 'chess', name: '国际象棋', desc: '完整规则，可悔棋、计时', order: 44, group: 'board',
    icon: '<path d="M9 20h6M8 17h8l-1-6h-6zM10 11V8l-1-2h6l-1 2v3M12 3v3"/>',
    players: { min: 2, max: 8, note: '多人为擂台赛：赢家守擂，挑战者轮流上' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        let clockMin = api.store.get('clock', 0), myColor = api.store.get('color', 'w');
        let S = null, hist = [], sel = -1, moves = [], lastMv = null, token = 0, over = true, tick = null, fast = false;
        let W = null, B = null; // 白方 / 黑方 玩家
        let tm = { w: 0, b: 0 }, tLast = 0;
        let queue = [], champ = null, wins = {}, matchNo = 0, matches = 0, log = [];
        const who = p => p.kind === 'user' ? '你' : p.name;
        const sideP = c => c === 'w' ? W : B;
        const human = () => (S && sideP(S.turn) && sideP(S.turn).kind === 'user');
        const flipped = () => B && B.kind === 'user' && !(W && W.kind === 'user');

        function menu() {
            token++; stopClock(); over = true;
            const rec = api.store.get('rec', { w: 0, l: 0, d: 0 });
            el.innerHTML = `<div class="cs-menu">
  <div class="cs-prev">${['r', 'n', 'b', 'q', 'k'].map(t => `<span>${GLYPH[t]}&#xFE0E;</span>`).join('')}</div>
  <div class="cs-mt">国际象棋</div>
  <div class="cs-ms">${api.multi ? `擂台赛 · ${P.length} 人<br>赢家守擂，挑战者轮流上，和棋擂主留下` : '完整规则 · 支持悔棋'}</div>
  ${api.multi ? '' : `<div class="cs-lab">你执</div><div class="cs-seg" data-k="color">${[['w', '白棋（先手）'], ['b', '黑棋'], ['r', '随机']].map(([v, t]) => `<button type="button" data-cs="color" data-v="${v}" class="${myColor === v ? 'on' : ''}">${t}</button>`).join('')}</div>`}
  <div class="cs-lab">计时</div><div class="cs-seg">${[[0, '不计时'], [5, '5 分钟'], [10, '10 分钟']].map(([v, t]) => `<button type="button" data-cs="clock" data-v="${v}" class="${clockMin === v ? 'on' : ''}">${t}</button>`).join('')}</div>
  <button type="button" class="ga-btn cs-go" data-cs="go">开始对局</button>
  <div class="cs-rec">${rec.w + rec.l + rec.d ? `战绩 ${rec.w} 胜 ${rec.l} 负 ${rec.d} 和` : ''}</div>
</div>`;
            api.turnP(null);
        }
        function frame() {
            el.innerHTML = `<div class="cs-wrap">
  <div class="cs-bar cs-bar-top"><span class="cs-pn" data-pn="top"></span><span class="cs-cap" data-cap="top"></span><b class="cs-clk" data-clk="top"></b></div>
  <div class="cs-boardbox"><div class="cs-board" data-board></div></div>
  <div class="cs-bar cs-bar-bot"><span class="cs-pn" data-pn="bot"></span><span class="cs-cap" data-cap="bot"></span><b class="cs-clk" data-clk="bot"></b></div>
  <div class="cs-status" data-st></div>
  <div class="cs-tools">
    <button type="button" class="cs-tb" data-cs="undo">悔棋</button>
    <button type="button" class="cs-tb" data-cs="fast" hidden>快进</button>
    <button type="button" class="cs-tb" data-cs="resign">认输</button>
    <button type="button" class="cs-tb" data-cs="menu">菜单</button>
  </div>
  <div class="cs-moves" data-mv></div>
</div>`;
        }
        function capsOf(col) { // col 方吃掉的子
            const init = { p: 8, n: 2, b: 2, r: 2, q: 1 }, cnt = { p: 0, n: 0, b: 0, r: 0, q: 0 };
            S.b.forEach(x => { if (x && colorOf(x) !== col && typeOf(x) !== 'k') cnt[typeOf(x)]++; });
            return ['q', 'r', 'b', 'n', 'p'].map(t => GLYPH[t].repeat(Math.max(0, init[t] - cnt[t]))).join('');
        }
        const fmt = s => { s = Math.max(0, Math.ceil(s)); return `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`; };
        function render() {
            const bd = el.querySelector('[data-board]'); if (!bd) return;
            const fl = flipped(), chk = inCheck(S, S.turn) ? S.b.indexOf(S.turn === 'w' ? 'K' : 'k') : -1;
            const tgt = sel >= 0 ? moves.filter(m => m.f === sel).map(m => m.t) : [];
            let h = '';
            for (let k = 0; k < 64; k++) {
                const i = fl ? 63 - k : k, r = i >> 3, c = i & 7, x = S.b[i];
                const cls = ['cs-sq', (r + c) % 2 ? 'dk' : 'lt'];
                if (i === sel) cls.push('sel');
                if (lastMv && (i === lastMv.f || i === lastMv.t)) cls.push('last');
                if (i === chk) cls.push('chk');
                if (tgt.includes(i)) cls.push(x ? 'cap' : 'dot');
                const lab = (fl ? r === 0 : r === 7) ? `<em class="cs-f">${FILES[c]}</em>` : '';
                const lr = (fl ? c === 7 : c === 0) ? `<em class="cs-r">${8 - r}</em>` : '';
                h += `<div class="${cls.join(' ')}" data-sq="${i}">${lab}${lr}${x ? `<i class="cs-pc ${colorOf(x)}">${GLYPH[typeOf(x)]}&#xFE0E;</i>` : ''}</div>`;
            }
            bd.innerHTML = h;
            const top = fl ? W : B, bot = fl ? B : W, tc = fl ? 'w' : 'b', bc = fl ? 'b' : 'w';
            const set = (q, v, html) => { const n = el.querySelector(q); if (n) { if (html) n.innerHTML = v; else n.textContent = v; } };
            set('[data-pn=top]', `${api.avatarP(top.id)}<b>${esc(who(top))}</b><small>${tc === 'w' ? '白' : '黑'}</small>`, true);
            set('[data-pn=bot]', `${api.avatarP(bot.id)}<b>${esc(who(bot))}</b><small>${bc === 'w' ? '白' : '黑'}</small>`, true);
            set('[data-cap=top]', capsOf(tc)); set('[data-cap=bot]', capsOf(bc));
            const ct = el.querySelector('[data-clk=top]'), cb = el.querySelector('[data-clk=bot]');
            if (ct && cb) {
                ct.hidden = cb.hidden = !clockMin;
                ct.textContent = fmt(tm[tc]); cb.textContent = fmt(tm[bc]);
                ct.classList.toggle('on', S.turn === tc && !over); cb.classList.toggle('on', S.turn === bc && !over);
            }
            const mv = el.querySelector('[data-mv]'); if (mv) mv.textContent = log.slice(-12).map((m, i, a) => m).join('  ');
            const u = el.querySelector('[data-cs=undo]'); if (u) u.disabled = over || !(W.kind === 'user' || B.kind === 'user') || hist.length < 1;
            const f = el.querySelector('[data-cs=fast]'); if (f) f.hidden = W.kind === 'user' || B.kind === 'user';
            const rs = el.querySelector('[data-cs=resign]'); if (rs) rs.disabled = over || !(W.kind === 'user' || B.kind === 'user');
        }
        function setSt(t) { const s = el.querySelector('[data-st]'); if (s) s.textContent = t; }
        function stopClock() { if (tick) { clearInterval(tick); tick = null; } }
        function startClock() {
            stopClock(); if (!clockMin) return;
            tLast = Date.now();
            tick = setInterval(() => {
                if (over || !api.alive()) return;
                const now = Date.now(); tm[S.turn] -= (now - tLast) / 1000; tLast = now;
                const c = el.querySelector(`.cs-clk.on`); if (c) c.textContent = fmt(tm[S.turn]);
                if (tm[S.turn] <= 0) { tm[S.turn] = 0; finish({ end: 'time', winner: S.turn === 'w' ? 'b' : 'w' }); }
            }, 250);
        }
        function seatTurn() {
            const p = sideP(S.turn);
            if (!api.multi) api.turn(p.kind === 'user' ? 'me' : 'ta'); else api.turnP(p.id);
        }
        function newMatch(white, black) {
            W = white; B = black; S = initial(); hist = []; sel = -1; lastMv = null; over = false; log = []; fast = false;
            tm = { w: clockMin * 60, b: clockMin * 60 };
            P.forEach(p => { api.subP(p.id, p === W ? '白方' : p === B ? '黑方' : (api.multi ? (p === champ ? '擂主' : '观战') : '')); });
            frame(); moves = legal(S); render(); seatTurn(); startClock();
            setSt(api.multi ? `第 ${matchNo}/${matches} 场 · ${who(W)}（白）对 ${who(B)}（黑）` : (W.kind === 'user' ? '你执白先走' : '你执黑，对方先走'));
            const ch = [W, B].find(p => p.kind === 'char');
            if (ch && (!api.multi || matchNo === 1)) api.sayAs(ch.id, api.rnd(L.start));
            step();
        }
        function step() {
            if (over) return;
            moves = legal(S);
            render(); seatTurn();
            if (!human()) {
                const my = ++token, p = sideP(S.turn);
                setTimeout(() => {
                    if (!api.alive() || my !== token || over) return;
                    const m = aiMove(S, 2);
                    if (m) play(m, p);
                }, fast || window.__chessFast ? 10 : 420 + Math.random() * 300);
            }
        }
        function play(m, p) {
            hist.push({ S, lastMv, log: log.slice(), tm: { ...tm } });
            const san = (S.b[m.f] && typeOf(S.b[m.f]) !== 'p' ? typeOf(S.b[m.f]).toUpperCase() : '') + sqName(m.f) + (S.b[m.t] || m.ep ? 'x' : '-') + sqName(m.t) + (m.p ? '=' + m.p.toUpperCase() : '') + (m.cs ? (m.cs === 'k' ? ' O-O' : ' O-O-O') : '');
            S = make(S, m); lastMv = m; sel = -1; log.push(san);
            tLast = Date.now();
            const st = status(S);
            if (st.end) { render(); finish(st); return; }
            if (inCheck(S, S.turn)) {
                setSt(`${who(sideP(S.turn))} 被将军`);
                if (p.kind === 'char' && Math.random() < 0.4 && !fast) api.sayAs(p.id, api.rnd(L.check));
            } else setSt(`轮到 ${who(sideP(S.turn))}（${S.turn === 'w' ? '白' : '黑'}）`);
            step();
        }
        function undo() {
            if (over || !hist.length) return;
            // 退回到上一次轮到你走的局面
            token++;
            let h = hist.pop();
            while (hist.length && sideP(h.S.turn).kind !== 'user') h = hist.pop();
            if (sideP(h.S.turn).kind !== 'user') { hist.push(h); return step(); }
            S = h.S; lastMv = h.lastMv; log = h.log; if (clockMin) tm = h.tm;
            sel = -1; setSt('已悔棋'); step();
        }
        async function finish(st) {
            over = true; stopClock(); token++;
            const my = token;
            const wP = st.winner ? sideP(st.winner) : null, lP = st.winner ? sideP(st.winner === 'w' ? 'b' : 'w') : null;
            const why = { mate: '将死', stale: '逼和', fifty: '五十步和棋', material: '子力不足，和棋', time: '超时', resign: '认输' }[st.end];
            render();
            setSt(wP ? `${who(wP)} 胜 · ${lP && st.end === 'time' ? who(lP) + ' ' : ''}${why}` : why);
            const ch = [W, B].filter(p => p.kind === 'char');
            const hasUser = W.kind === 'user' || B.kind === 'user';
            if (hasUser) {
                const rec = api.store.get('rec', { w: 0, l: 0, d: 0 });
                if (!wP) rec.d++; else if (wP.kind === 'user') rec.w++; else rec.l++;
                api.store.set('rec', rec);
            }
            if (ch.length && (hasUser || !api.multi || matchNo === matches)) {
                const sp = wP && wP.kind === 'char' ? wP : ch[0];
                api.thinkAs(sp.id);
                const t = await api.aiAs(sp.id, `国际象棋对局结束：${wP ? (wP === sp ? '你赢了' : `${wP.kind === 'user' ? api.me.name : wP.name} 赢了`) : '和棋'}（${why}）。用你的口吻说一句，20 字内。`, { maxTokens: 80, quiet: true });
                if (!api.alive() || my !== token) return;
                api.sayAs(sp.id, t || api.rnd(!wP ? L.draw : wP === sp ? L.win : L.lose));
            }
            await api.sleep(fast || window.__chessFast ? 200 : 1200);
            if (!api.alive() || my !== token) return;
            if (!api.multi) {
                api.result({ win: wP ? wP.kind === 'user' : null, title: !wP ? '和棋' : wP.kind === 'user' ? '你赢了' : `${wP.name} 赢了`, sub: `${why} · 共 ${log.length} 步`, again: start, againText: '再来一盘' });
                return;
            }
            // 擂台：赢家守擂，和棋擂主留下
            if (wP) wins[wP.id] = (wins[wP.id] || 0) + 1;
            const challenger = W === champ ? B : W;
            if (wP === challenger) champ = challenger;
            api.subP(champ.id, '擂主');
            if (queue.length) { matchNo++; const nx = queue.shift(); newMatch(nx, champ); return; }
            const rank = P.slice().sort((a, b) => (b === champ) - (a === champ) || (wins[b.id] || 0) - (wins[a.id] || 0));
            api.result({ winners: [champ.id], title: champ.kind === 'user' ? '你守住了擂台' : `${champ.name} 是最终擂主`, sub: `${matches} 场擂台赛`,
                ranking: rank.map(p => ({ id: p.id, text: `${wins[p.id] || 0} 胜${p === champ ? ' · 擂主' : ''}` })), again: start, againText: '再来一轮' });
        }
        function start() {
            token++; wins = {};
            if (!api.multi) {
                const c = api.chars[0], col = myColor === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : myColor;
                matchNo = matches = 1;
                return col === 'w' ? newMatch(api.me, c) : newMatch(c, api.me);
            }
            const q = api.shuffle(P); champ = q.shift(); queue = q; matches = queue.length; matchNo = 1;
            newMatch(queue.shift(), champ);
        }
        function promoPick(cands) {
            const bd = el.querySelector('.cs-boardbox'); if (!bd) return;
            const col = S.turn;
            const box = api.el(`<div class="cs-promo"><span>升变为</span>${'qrbn'.split('').map(t => `<button type="button" data-cs="promo" data-v="${t}"><i class="cs-pc ${col}">${GLYPH[t]}&#xFE0E;</i></button>`).join('')}</div>`);
            box._c = cands; bd.appendChild(box);
        }
        const onClick = e => {
            const b = e.target.closest('[data-cs],[data-sq]');
            if (!b || !el.contains(b) || b.disabled) return;
            if (b.dataset.sq != null) {
                if (over || !human() || el.querySelector('.cs-promo')) return;
                const i = +b.dataset.sq;
                if (sel >= 0) {
                    const c = moves.filter(m => m.f === sel && m.t === i);
                    if (c.length > 1) { promoPick(c); return; }
                    if (c.length === 1) { play(c[0], sideP(S.turn)); return; }
                }
                sel = S.b[i] && colorOf(S.b[i]) === S.turn && moves.some(m => m.f === i) ? (sel === i ? -1 : i) : -1;
                render(); return;
            }
            const a = b.dataset.cs;
            if (a === 'color') { myColor = b.dataset.v; api.store.set('color', myColor); menu(); }
            else if (a === 'clock') { clockMin = +b.dataset.v; api.store.set('clock', clockMin); menu(); }
            else if (a === 'go') start();
            else if (a === 'undo') undo();
            else if (a === 'fast') { fast = true; step(); }
            else if (a === 'menu') menu();
            else if (a === 'resign') { if (!over) { const u = W.kind === 'user' ? 'w' : 'b'; finish({ end: 'resign', winner: u === 'w' ? 'b' : 'w' }); } }
            else if (a === 'promo') { const box = b.closest('.cs-promo'); const m = box._c.find(x => x.p === b.dataset.v); box.remove(); if (m) play(m, sideP(S.turn)); }
        };
        el.addEventListener('click', onClick);
        menu();
        GA._chessPeek = () => ({ over, turn: S && S.turn, human: human(), moves: moves.length, matchNo, log: log.length });
        return () => { token++; over = true; stopClock(); el.removeEventListener('click', onClick); };
    },
});
})();

/* ===== 50_spy.js ===== */
// 游戏厅 · 谁是卧底：2 人对决（同词 / 异词判断，三局两胜）；3–8 人经典（描述 → 投票 → 找出卧底）
(function () {
'use strict';
if (!window.GA) return;

/* 词库：A,B,难度(1 简单 2 普通 3 困难)|A 的提示/…|B 的提示/… */
const RAW = {
    '食物': `饺子,馄饨,2|过年必吃/捏出褶子|汤里漂着/皮很薄
汉堡,三明治,1|快餐店招牌/圆圆的面包夹着|切成三角形/早餐常见
火锅,麻辣烫,2|一大锅涮着吃/适合聚会|一个人也能吃/按重量算钱
面条,米粉,2|长长的一根根/小麦做的|米做的/南方常见
蛋糕,面包,1|过生日要有/上面有奶油|每天早上吃/烤箱里出来
薯条,薯片,1|蘸番茄酱/炸得金黄一根根|袋装零食/咔嚓咔嚓脆
粽子,月饼,1|端午节/用叶子包着|中秋节/圆圆的有馅
寿司,饭团,2|日料店/上面放生鱼片|三角形的/便利店常有`,
    '饮品': `可乐,雪碧,1|黑色带气/冰的最好喝|透明带气/柠檬味
奶茶,咖啡,1|里面有珍珠/甜甜的|提神/有点苦
豆浆,牛奶,2|早餐摊/黄豆磨的|补钙/奶牛产的
啤酒,香槟,2|撸串配它/有泡沫|庆祝时开瓶/会喷出来
绿茶,红茶,2|颜色清亮/春天的新叶|颜色深/可以加奶
果汁,汽水,1|新鲜榨的/维生素多|一开就呲的一声/冒气泡
酸奶,牛奶,2|酸酸的/要放冰箱|白白的/早餐配面包`,
    '水果': `苹果,梨,1|红红的/一天一个|水分很多/不能分着吃
西瓜,哈密瓜,2|夏天必备/黑籽绿皮|新疆特产/皮上有网纹
草莓,樱桃,2|表面有小籽/做蛋糕装饰|有长长的梗/一颗一颗的
橙子,橘子,2|适合榨汁/皮比较难剥|一剥就开/冬天边烤火边吃
香蕉,芒果,1|弯弯的/猴子爱吃|黄色果肉/很香很甜
葡萄,提子,3|一串一串/可以酿酒|个头更大/皮比较脆
榴莲,菠萝蜜,2|味道冲/外壳有刺|一瓣一瓣的/一个特别大
柠檬,青柠,3|很酸/切片泡水喝|绿色小小的/常用来调酒`,
    '日用品': `牙刷,牙膏,1|每天早晚用/有刷毛|挤出来用/薄荷味
枕头,抱枕,2|睡觉垫在头下/在床上|在沙发上/抱在怀里
雨伞,雨衣,1|要撑开/下雨天|穿在身上/骑车时用
镜子,玻璃,2|照自己/洗手间里有|窗户上/透明的
毛巾,浴巾,2|擦脸/挂在架子上|洗完澡/裹在身上
台灯,手电筒,2|放在书桌上/晚上看书|拿在手里/停电时
口红,唇膏,2|涂在嘴上/颜色很多|防干裂/冬天必备
拖鞋,凉鞋,1|在家穿/踢踏踢踏|夏天出门穿/露脚趾`,
    '动物': `猫,狗,1|喵喵叫/爱抓沙发|汪汪叫/会看家
老虎,狮子,2|额头上有花纹/森林之王|有一圈鬃毛/草原上
蝴蝶,蜜蜂,1|翅膀很漂亮/毛毛虫变的|嗡嗡嗡/会采蜜
企鹅,北极熊,2|在南极/走路摇摇摆摆|白色毛/在北极
兔子,仓鼠,2|长耳朵/爱吃胡萝卜|腮帮子塞满/爱跑轮子
鹦鹉,八哥,3|学人说话/羽毛五颜六色|也会说话/黑色的鸟
海豚,鲸鱼,2|很聪明/会表演|最大的动物/会喷水
熊猫,考拉,2|黑白配色/吃竹子|抱着树睡/澳大利亚`,
    '地点': `图书馆,书店,2|很安静/可以借|可以买/有的带咖啡角
医院,诊所,2|要挂号/穿白大褂的人很多|规模小一点/社区里
电影院,剧院,2|爆米花/大银幕|看话剧/现场演出
超市,便利店,1|推着购物车/东西特别多|二十四小时/就在楼下
公园,广场,2|有树有湖/散步|跳广场舞/很空旷
机场,火车站,1|起飞/要过安检|铁轨/检票进站
学校,幼儿园,1|上课/考试|小朋友/有滑梯
海边,湖边,2|沙滩/咸咸的风|很平静/淡水`,
    '职业': `医生,护士,2|看病/开药|打针/照顾病人
老师,教授,2|讲课/批作业|在大学/做研究
警察,保安,2|抓坏人/打一一零|守大门/小区里
厨师,面包师,2|炒菜/在后厨|守着烤箱/凌晨就起床
演员,歌手,1|拍戏/讲究演技|唱歌/开演唱会
司机,飞行员,1|开车/握方向盘|开飞机/叫机长
画家,摄影师,2|画笔/颜料|相机/按快门
律师,法官,2|辩护/打官司|宣判/敲法槌`,
    '交通': `地铁,公交,1|在地下跑/刷卡进站|在站台等/在路上开
自行车,电动车,1|用脚蹬/顺便锻炼|要充电/不用费力
飞机,火箭,1|坐着去旅行/有空乘|发射/去太空
出租车,网约车,3|路边招手/车顶有灯|手机下单/走平台
轮船,游艇,2|海上航行/很大一艘|有钱人的/海上派对
高铁,动车,3|特别快/复兴号|车次字母不一样/也挺快`,
    '娱乐': `麻将,扑克,1|四个人一桌/胡了|五十四张/斗地主
钢琴,吉他,1|黑白键/很大一台|六根弦/抱着弹
篮球,排球,2|运球/投篮|网前扣球/垫球
足球,橄榄球,2|世界杯/用脚踢|椭圆的/抱着跑
跳舞,唱歌,1|跟着节奏动/舞台上|拿话筒/去KTV
围棋,象棋,2|黑白子/围地盘|楚河汉界/将军
电影,电视剧,1|两个小时左右/去影院|好多集/追着看
魔术,杂技,2|凭空变出东西/手很快|高难度动作/马戏团`,
    '学习办公': `铅笔,钢笔,2|可以擦掉/要削|要灌墨水/写字好看
橡皮,修正带,2|擦掉/会掉屑|白色的带子/盖住错字
书包,行李箱,1|背在背上/上学用|有轮子/出远门
笔记本,日记本,2|上课用/记重点|每天写/有的带锁
键盘,鼠标,1|敲字/很多按键|点来点去/有滚轮
手机,平板,1|随身带/打电话|屏幕更大/看视频
微信,QQ,2|绿色的/朋友圈|企鹅头像/空间`,
    '自然天气': `太阳,月亮,1|白天/很热|晚上/形状会变
雨,雪,1|要打伞/滴答滴答|白色的/可以堆人
彩虹,极光,2|雨后出现/七种颜色|在很北的地方/会飘的光
星星,流星,2|一闪一闪/晚上很多|对着它许愿/一下就没了
大海,湖泊,2|一望无际/咸的|比较平静/看得到岸
春天,秋天,1|花开了/暖和|落叶/凉爽
台风,龙卷风,2|从海上来/每个都有名字|像一根柱子/能卷走东西
沙漠,戈壁,3|骆驼/全是沙子|石头比较多/西北常见`,
    '生活': `婚礼,生日,1|新娘/交换戒指|蛋糕/许愿
情人节,七夕,2|玫瑰/二月里|牛郎织女/鹊桥
男朋友,前男友,3|现在的/正在恋爱|过去的/已经分手
姐姐,妹妹,2|比你大/会照顾你|比你小/总跟着你
早餐,夜宵,2|早上吃/豆浆油条|深夜吃/撸串
红包,压岁钱,2|过年发/群里抢|长辈给的/小孩最开心
自拍,合照,2|自己拍自己/开美颜|好几个人/一起拍
闹钟,手表,2|早上叫醒你/很响|戴在手腕上/看时间`,
};
const CAT_HINT = {
    '食物': ['是吃的', '饿的时候会想'], '饮品': ['是喝的', '渴了会想到'], '水果': ['是水果', '洗干净就能吃'], '日用品': ['家里一般都有', '每天都可能用到'],
    '动物': ['是活的', '动物园可能见到'], '地点': ['是个地方', '我最近还去过'], '职业': ['是一种工作', '身边就有人干这个'], '交通': ['能载人', '出门可能用得上'],
    '娱乐': ['玩的时候很开心', '周末会想起它'], '学习办公': ['上学上班都可能用', '桌上常见'], '自然天气': ['跟大自然有关', '抬头可能看到'], '生活': ['生活里常见', '跟人有关'],
};
const ANY_HINT = ['生活里挺常见的', '我还挺喜欢的', '这个你肯定见过', '说多了就暴露了', '跟心情有点关系', '大部分人都接触过'];
const PAIRS = [];
Object.keys(RAW).forEach(c => RAW[c].split('\n').forEach(l => {
    const [h, ha, hb] = l.split('|'); const [a, b, d] = h.split(',');
    PAIRS.push({ a, b, d: +d || 2, c, ha: (ha || '').split('/'), hb: (hb || '').split('/') });
}));
const CATS = Object.keys(RAW);

/* 文字工具 */
const norm = s => String(s || '').toLowerCase().replace(/[\s，。！？、,.!?~…“”"'‘’（）()：:；;「」\-—]/g, '');
const bg = s => { s = norm(s); const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); if (s.length === 1) o.add(s); return o; };
function overlap(a, b) { const A = bg(a), B = bg(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return n / Math.min(A.size, B.size); }

GA.reg({
    id: 'spy', name: '谁是卧底', desc: '一句话描述，找出不同词的人', order: 50, group: 'party',
    players: { min: 2, max: 8, note: '2 人是对决模式；3 人以上经典模式' },
    icon: '<rect x="3.5" y="5" width="7.5" height="11" rx="1.6"/><rect x="13" y="8" width="7.5" height="11" rx="1.6"/><path d="M6 9.5h2.5M15.5 12.5h2.5"/>',
    mount(el, api) {
        const P = api.players, ME = 'me', duel = P.length === 2;
        const name = id => (id === ME ? '你' : (api.player(id) || {}).name || '?');
        const cfg = Object.assign({ cat: '全部', diff: 0 }, api.store.get('cfg', {}));
        let custom = api.store.get('custom', []);
        let pend = null;
        const wait = () => new Promise(r => { pend = r; });
        const fire = v => { const f = pend; pend = null; if (f) f(v); };
        const Q = s => el.querySelector(s);
        const alive = () => api.alive();
        const sleep = ms => api.sleep(ms);
        const hintsFor = (pair, w) => {
            const own = pair.a === w ? pair.ha : pair.b === w ? pair.hb : [];
            return { own: own.filter(Boolean), gen: [...(CAT_HINT[pair.c] || []), ...ANY_HINT, `${w.length} 个字`] };
        };
        let G = null; // 当前局

        /* ---------------- 菜单 ---------------- */
        function menu() {
            api.turnP(null); api.hideSay();
            P.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); api.outP(p.id, false); });
            const st = api.store.get('stats', { n: 0, w: 0 });
            const cats = ['全部', ...CATS, ...(custom.length ? ['自定义'] : [])];
            el.innerHTML = `<div class="sp-menu">
  <div class="sp-hero"><div class="sp-cards"><span class="sp-cd">?</span><span class="sp-cd b">?</span></div>
   <div class="ga-big">谁是卧底</div><div class="ga-sub">${duel ? '对决：你们的词一样还是不一样？三局两胜' : `${P.length} 人经典：${P.length >= 6 ? '两' : '一'}个卧底拿着相近的词，描述、投票、把卧底找出来`}</div></div>
  <div class="sp-sec-t">词库</div>
  <div class="sp-pills">${cats.map(c => `<button type="button" class="sp-pl${cfg.cat === c ? ' on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
  <div class="sp-sec-t">难度</div>
  <div class="sp-seg">${['混合', '简单', '普通', '困难'].map((t, i) => `<button type="button" data-diff="${i}" class="${cfg.diff === i ? 'on' : ''}">${t}</button>`).join('')}</div>
  <button type="button" class="sp-cus-t" data-a="cus">自定义词对 · ${custom.length}<span>${G && G.cusOpen ? '收起' : '添加'}</span></button>
  <div class="sp-cus"${G && G.cusOpen ? '' : ' hidden'}>
   <div class="ga-in"><input class="sp-ci" maxlength="20" placeholder="两个相近的词，空格隔开，如：牛奶 豆浆"><button type="button" class="ga-btn sm" data-a="add">添加</button></div>
   <div class="sp-cl">${custom.map((x, i) => `<span class="sp-cw">${api.esc(x.a)} / ${api.esc(x.b)}<button type="button" data-del="${i}" aria-label="删除">×</button></span>`).join('') || '<span class="ga-sub">还没有自定义词对</span>'}</div>
  </div>
  <div class="sp-go"><span class="ga-sub">战绩 ${st.w} 胜 / ${st.n} 局</span><button type="button" class="ga-btn" data-a="start">开始游戏</button></div>
</div>`;
        }
        function pickPair() {
            let pool = cfg.cat === '自定义' ? custom.map(x => ({ a: x.a, b: x.b, d: 2, c: '自定义', ha: [], hb: [] })) : PAIRS.filter(p => cfg.cat === '全部' || p.c === cfg.cat);
            if (cfg.diff && cfg.cat !== '自定义') { const f = pool.filter(p => p.d === cfg.diff); if (f.length) pool = f; }
            if (!pool.length) pool = PAIRS;
            const used = G && G.used || [];
            const fresh = pool.filter(p => !used.includes(p.a + p.b));
            const p = api.rnd(fresh.length ? fresh : pool);
            if (G) G.used.push(p.a + p.b);
            return Math.random() < 0.5 ? { ...p } : { ...p, a: p.b, b: p.a, ha: p.hb, hb: p.ha };
        }

        /* ---------------- 游戏界面 ---------------- */
        function frame(top) {
            el.innerHTML = `<div class="sp-top">${top}</div><div class="sp-secw"></div><div class="ga-card sp-board"></div><div class="sp-ctl"></div>`;
        }
        function setTop(h) { const t = Q('.sp-top'); if (t) t.innerHTML = h; }
        function board() {
            const b = Q('.sp-board'); if (!b || !G) return;
            const ids = G.order;
            b.innerHTML = ids.map(id => {
                const ds = G.desc[id] || [], out = G.out && G.out[id];
                const vt = G.votes ? Object.values(G.votes).filter(v => v === id).length : 0;
                const sel = G.pick === id;
                return `<button type="button" class="sp-row${out ? ' out' : ''}${sel ? ' sel' : ''}${G.voting && !out && id !== ME ? ' can' : ''}" data-pid="${id}">
  ${api.avatarP(id)}<span class="sp-rb"><b>${api.esc(name(id))}${out ? `<em>出局 · ${api.esc(out)}</em>` : ''}</b>
  <span class="sp-ds">${ds.length ? ds.map((d, i) => `<span class="sp-d${i === ds.length - 1 ? ' last' : ''}">${api.esc(d)}</span>`).join('') : '<span class="sp-d none">还没发言</span>'}</span></span>
  ${vt ? `<span class="sp-vt">${vt} 票</span>` : ''}${sel ? '<span class="sp-vt me">投 TA</span>' : ''}</button>`;
            }).join('') + (G.qa && G.qa.length ? `<div class="sp-qa">${G.qa.map(m => `<div class="ga-msg ${m.me ? 'me' : 'ta'}">${api.esc(m.t)}</div>`).join('')}</div>` : '');
            b.scrollTop = b.scrollHeight;
        }
        function ctl(h) { const c = Q('.sp-ctl'); if (c) c.innerHTML = h; const i = c && c.querySelector('input'); if (i) setTimeout(() => { try { i.focus({ preventScroll: true }); } catch (e) { /* */ } }, 50); }
        function wordOf(id) { return G.word[id]; }

        /* 角色描述：AI 优先，兜底用词语提示 */
        async function charDesc(id, extra) {
            const w = wordOf(id), h = hintsFor(G.pair, w);
            api.turnP(id); api.thinkAs(id); api.subP(id, '描述中…');
            const said = Object.keys(G.desc).map(k => (G.desc[k] || []).map(d => `${name(k)}：${d}`).join('；')).filter(Boolean).join('；');
            let t = await api.aiAs(id, '轮到你描述自己的词：一句话暗示，不能说出词本身，也别太直白，15 字内。只输出这句话。', {
                ctx: `你的词是「${w}」。${extra || '其中有人拿到的是一个相近但不同的词，你不知道自己是不是那个人。'}${said ? `已有描述：${said.slice(-240)}` : ''}`, maxTokens: 60,
            });
            if (!alive()) throw 'x';
            t = String(t || '').replace(/^["“「]|["”」]$/g, '').split('\n')[0].slice(0, 30);
            if (!t || t.includes(w)) {
                const usedAll = Object.values(G.desc).flat();
                const c = h.own.filter(x => !usedAll.includes(x));
                t = c.length ? c[0] : api.rnd(h.gen.filter(x => !usedAll.includes(x)).concat(h.gen[0]));
            }
            (G.desc[id] = G.desc[id] || []).push(t);
            api.sayAs(id, t); api.subP(id, '已描述'); board();
            await sleep(G.ff ? 200 : 900);
        }
        async function userDesc(label) {
            api.turnP(ME); api.subP(ME, '轮到你描述');
            ctl(`<div class="sp-tip">${label || '轮到你了：一句话描述你的词，别说出词本身'}</div><div class="ga-in"><input class="sp-in" maxlength="30" placeholder="比如：早上经常见到它"><button type="button" class="ga-btn" data-a="desc">描述</button></div>`);
            for (;;) {
                const t = String(await wait() || '').trim();
                if (!t) { api.toast('先写一句描述'); continue; }
                if (t.includes(wordOf(ME))) { api.toast('不能直接说出你的词'); continue; }
                (G.desc[ME] = G.desc[ME] || []).push(t.slice(0, 30));
                api.subP(ME, '已描述'); board(); ctl(''); return;
            }
        }
        /* 一个人的描述和某个词的吻合度（角色只知道自己的词） */
        function fit(id, w) {
            const h = hintsFor(G.pair, w);
            return (G.desc[id] || []).reduce((s, d) => {
                let v = 0;
                h.own.forEach(x => { v += overlap(d, x) >= 0.5 ? 2 : overlap(d, x) * 1.5; });
                [...w].forEach(ch => { if (d.includes(ch)) v += 0.8; });
                if (h.gen.includes(d)) v += 0.2;
                return s + v;
            }, 0);
        }

        /* ======================= 2 人对决 ======================= */
        async function playDuel() {
            const C = api.chars[0].id;
            G.score = { me: 0, [C]: 0 }; G.rounds = [];
            for (let r = 1; r <= 3; r++) {
                const pair = pickPair(), same = Math.random() < 0.5;
                const flip = Math.random() < 0.5;
                G.pair = pair; G.same = same; G.desc = {}; G.qa = []; G.order = [ME, C];
                G.word = { me: flip ? pair.a : pair.b, [C]: same ? (flip ? pair.a : pair.b) : (flip ? pair.b : pair.a) };
                frame('');
                const top = ph => setTop(`<span class="ga-pill">第 ${r} / 3 局</span><span class="ga-pill">${ph}</span><span class="sp-sc">你 <b>${G.score.me}</b> : <b>${G.score[C]}</b> ${api.esc(name(C))}</span>`);
                top('看词');
                Q('.sp-secw').appendChild(api.secretFor(ME, `你的词：<b class="sp-w">${api.esc(G.word.me)}</b>`, { title: '你的词', hint: '点一下查看；对方的词可能一样，也可能不一样' }));
                api.secretFor(C, G.word[C]);
                api.infoP(ME, String(G.score.me)); api.infoP(C, String(G.score[C]));
                board();
                ctl(`<div class="sp-tip">记住你的词。轮流描述两轮，然后判断：你们的词一样吗？</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="go">开始描述</button></div>`);
                await wait();
                top('描述');
                const first = r % 2 ? ME : C, second = first === ME ? C : ME;
                for (let k = 0; k < 2; k++) for (const id of [first, second]) {
                    if (id === ME) await userDesc(k ? '第二轮：再描述一句' : null);
                    else await charDesc(id, '对方的词可能和你一样，也可能是一个相近但不同的词。');
                }
                api.turnP(null);
                top('提问');
                let asks = 0;
                const qctl = () => ctl(`<div class="sp-tip">可以问 ${api.esc(name(C))} 问题（还能问 ${2 - asks} 个），或者直接判断</div>
<div class="ga-in"><input class="sp-in" maxlength="30" placeholder="比如：它一般在哪儿？"${asks >= 2 ? ' disabled' : ''}><button type="button" class="ga-btn ghost" data-a="ask"${asks >= 2 ? ' disabled' : ''}>问</button></div>
<div class="ga-actions"><button type="button" class="ga-btn" data-a="judge">去判断</button></div>`);
                qctl();
                for (;;) {
                    const v = await wait();
                    if (v === 'judge') break;
                    const q = String(v || '').trim(); if (!q || asks >= 2) continue;
                    asks++; G.qa.push({ me: 1, t: q }); board(); ctl('<div class="sp-tip">…</div>');
                    api.thinkAs(C);
                    let a = await api.aiAs(C, `对方问你：「${q}」。按你的词诚实但含糊地回答，不能说出词本身，20 字内。`, { ctx: `你的词是「${G.word[C]}」。对方的词可能一样也可能不同。`, maxTokens: 60 });
                    if (!alive()) throw 'x';
                    a = String(a || '').split('\n')[0].slice(0, 40);
                    if (!a || a.includes(G.word[C])) { const h = hintsFor(pair, G.word[C]); a = '嗯……我只能说，' + api.rnd(h.own.length ? h.own : h.gen); }
                    G.qa.push({ t: a }); api.sayAs(C, a); board(); qctl();
                }
                /* 角色先锁定判断（本地逻辑；有 AI 时让 TA 自己判断） */
                const f = fit(ME, G.word[C]);
                const local = Math.random() < 0.72 ? f >= 1 : f < 1;
                ctl('<div class="sp-tip">你们同时提交判断</div><div class="ga-actions sp-judge"><button type="button" class="ga-btn ghost" data-a="same">一样</button><button type="button" class="ga-btn ghost" data-a="diff">不一样</button></div>');
                top('判断'); api.subP(C, '判断中…'); api.thinkAs(C);
                const aiP = api.aiJSONAs(C, '根据对方的描述和回答，判断对方的词和你的是否相同。只输出JSON：{"same":true或false}', { same: local }, {
                    ctx: `你的词是「${G.word[C]}」。对方的描述：${(G.desc.me || []).join('；')}。`, maxTokens: 40,
                });
                const mine = await wait();
                api.subP(ME, '已提交');
                const rj = await aiP; if (!alive()) throw 'x';
                const cSame = typeof rj?.same === 'boolean' ? rj.same : local;
                const meOK = (mine === 'same') === same, cOK = cSame === same;
                if (meOK) G.score.me++;
                if (cOK) G.score[C]++;
                G.rounds.push({ r, same, a: G.word.me, b: G.word[C], meOK, cOK });
                api.infoP(ME, String(G.score.me)); api.infoP(C, String(G.score[C]));
                api.subP(C, cSame ? '判断：一样' : '判断：不一样'); api.subP(ME, mine === 'same' ? '判断：一样' : '判断：不一样');
                top('揭晓');
                const s = Q('.sp-secw'); s.innerHTML = `<div class="sp-rev ${same ? 'same' : 'diff'}">
  <div class="sp-rc"><em>你的词</em><b>${api.esc(G.word.me)}</b><span class="${meOK ? 'ok' : 'no'}">${meOK ? '判断对了 +1' : '判断错了'}</span></div>
  <div class="sp-rm">${same ? '一样' : '不一样'}</div>
  <div class="sp-rc"><em>${api.esc(name(C))}的词</em><b>${api.esc(G.word[C])}</b><span class="${cOK ? 'ok' : 'no'}">${cOK ? '判断对了 +1' : '判断错了'}</span></div></div>`;
                const line = meOK && cOK ? '我们都猜对了，这局算平手。' : cOK ? '嘿嘿，这局我看穿你了。' : meOK ? '可恶，被你看穿了……' : '我们俩都猜错了，哈哈。';
                api.sayAs(C, line);
                const left = 3 - r, diff = Math.abs(G.score.me - G.score[C]);
                const done = r === 3 || diff > left;
                ctl(`<div class="ga-actions"><button type="button" class="ga-btn" data-a="next">${done ? '看结果' : '下一局'}</button></div>`);
                await wait();
                if (done) break;
            }
            const a = G.score.me, b = G.score[C];
            const winners = a > b ? [ME] : b > a ? [C] : [];
            finish(winners, {
                title: a > b ? '你赢了' : b > a ? `${name(C)} 赢了` : '平局',
                sub: `比分 ${a} : ${b}`,
                ranking: [ME, C].sort((x, y) => G.score[y] - G.score[x]).map(id => ({ id, text: G.score[id] + ' 分' })),
                html: `<div class="sp-sum">${G.rounds.map(x => `<div><span>第 ${x.r} 局 · ${x.same ? '同词' : '异词'}</span><b>${api.esc(x.a)} / ${api.esc(x.b)}</b><em>${x.meOK ? '你对' : '你错'} · ${x.cOK ? 'TA对' : 'TA错'}</em></div>`).join('')}</div>`,
            });
        }

        /* ======================= 3+ 人经典 ======================= */
        async function playClassic() {
            const pair = pickPair(); G.pair = pair;
            const nSpy = P.length >= 6 ? 2 : 1;
            const ids = P.map(p => p.id);
            const spies = api.shuffle(ids.slice()).slice(0, nSpy);
            G.spies = spies; G.word = {}; G.desc = {}; G.out = {}; G.order = ids; G.hist = [];
            ids.forEach(id => { G.word[id] = spies.includes(id) ? pair.b : pair.a; });
            frame('');
            const top = (r, ph) => setTop(`<span class="ga-pill">第 ${r} 轮</span><span class="ga-pill">${ph}</span><span class="sp-sc">卧底 ${nSpy} · 存活 ${ids.filter(i => !G.out[i]).length}</span><button type="button" class="ga-btn ghost sm" data-a="ff">${G.ff ? '快进中' : '快进'}</button>`);
            top(1, '看词');
            Q('.sp-secw').appendChild(api.secretFor(ME, `你的词：<b class="sp-w">${api.esc(G.word.me)}</b>`, { title: '你的词', hint: '点一下查看；你可能就是卧底' }));
            api.chars.forEach(c => api.secretFor(c.id, G.word[c.id]));
            board();
            ctl(`<div class="sp-tip">每轮每人描述一句，然后投票。卧底全部出局平民胜；卧底人数追平平民则卧底胜。</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="go">开始描述</button></div>`);
            await wait();
            let start = Math.floor(Math.random() * ids.length);
            for (let r = 1; r <= ids.length + 1; r++) {
                top(r, '描述');
                const live = ids.filter(i => !G.out[i]);
                const order = live.map((_, k) => live[(k + start) % live.length]);
                start++;
                ids.forEach(i => { if (!G.out[i]) api.subP(i, ''); });
                for (const id of order) {
                    if (id === ME) await userDesc(); else await charDesc(id);
                }
                /* 投票 */
                top(r, '投票'); api.turnP(null); G.votes = {}; G.voting = true; G.pick = null; board();
                const voters = order.slice();
                const cvP = voters.filter(v => v !== ME).map(async v => {
                    const fb = { vote: localVote(v) };
                    const cand = live.filter(x => x !== v);
                    const j = await api.aiJSONAs(v, `投票选出你认为拿着不同词的卧底（不能投自己）。候选：${cand.map(name).join('、')}。只输出JSON：{"vote":"名字"}`, fb, {
                        ctx: `你的词是「${G.word[v]}」（你不知道自己是不是卧底）。本局描述：${live.map(k => `${name(k)}：${(G.desc[k] || []).join('／')}`).join('；')}`.slice(0, 600), maxTokens: 40,
                    });
                    const hit = cand.find(x => j && typeof j.vote === 'string' && (name(x) === j.vote.trim() || j.vote.includes(name(x))));
                    return [v, hit || fb.vote];
                });
                if (!G.out.me) {
                    ctl('<div class="sp-tip">点上面的一位玩家，投给你怀疑的卧底</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="vote" disabled>投票</button></div>');
                    for (;;) { const v = await wait(); if (v === 'vote' && G.pick) break; }
                    G.votes.me = G.pick; api.subP(ME, '已投票');
                } else ctl('<div class="sp-tip">你已出局，看看大家怎么投……</div>');
                const cv = await Promise.all(cvP); if (!alive()) throw 'x';
                for (const [v, t] of cv) { G.votes[v] = t; api.subP(v, '投 ' + name(t)); board(); await sleep(G.ff ? 80 : 350); }
                G.voting = false; G.pick = null;
                const tally = {}; Object.values(G.votes).forEach(t => { tally[t] = (tally[t] || 0) + 1; });
                const mx = Math.max(...Object.values(tally));
                const top1 = Object.keys(tally).filter(k => tally[k] === mx);
                board();
                if (top1.length > 1) {
                    G.hist.push({ r, t: '平票，无人出局' });
                    ctl(`<div class="sp-tip">${top1.map(name).join('、')} 平票，本轮无人出局</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="next">下一轮</button></div>`);
                    api.sayAs(api.chars[0].id, '平票了……下一轮说清楚点。');
                    await waitNext();
                } else {
                    const o = top1[0], isSpy = spies.includes(o);
                    G.hist.push({ r, t: `${name(o)} 出局（${isSpy ? '卧底' : '平民'}）` });
                    G.out[o] = `第 ${r} 轮 · ${isSpy ? '卧底' : '平民'}`; api.outP(o, true); api.subP(o, isSpy ? '卧底' : '平民');
                    board();
                    if (o !== ME) api.sayAs(o, isSpy ? api.rnd(['被你们发现了……', '唉，还是没藏住。', '我的词是「' + G.word[o] + '」，你们好厉害。']) : api.rnd(['我是平民啊！投错了！', '冤枉……我真的不是卧底。', '你们会后悔的。']));
                    ctl(`<div class="sp-tip"><b>${api.esc(name(o))}</b> 出局，身份是 <b>${isSpy ? '卧底' : '平民'}</b></div><div class="ga-actions"><button type="button" class="ga-btn" data-a="next">继续</button></div>`);
                    await waitNext();
                }
                G.votes = null;
                const sa = spies.filter(s => !G.out[s]).length, ca = ids.filter(i => !G.out[i] && !spies.includes(i)).length;
                if (!sa || sa >= ca) return endClassic(!sa);
            }
            endClassic(false);
        }
        function waitNext() { return G.out.me || G.ff ? Promise.race([wait(), sleep(G.ff ? 300 : 1600)]).then(() => { pend = null; }) : wait(); }
        function localVote(v) {
            const live = G.order.filter(i => !G.out[i] && i !== v);
            const w = G.word[v];
            let best = live[0], bs = -1e9;
            live.forEach(j => { const s = -fit(j, w) + Math.random() * 1.4 + ((G.desc[j] || []).length ? 0 : 0.5); if (s > bs) { bs = s; best = j; } });
            return best;
        }
        function endClassic(civWin) {
            const ids = G.order, sp = G.spies;
            const winners = ids.filter(i => civWin ? !sp.includes(i) : sp.includes(i));
            finish(winners, {
                title: civWin ? '平民胜利' : '卧底胜利',
                sub: `平民词「${G.pair.a}」 · 卧底词「${G.pair.b}」`,
                ranking: [...winners, ...ids.filter(i => !winners.includes(i))].map(id => ({ id, text: `${sp.includes(id) ? '卧底' : '平民'}${G.out[id] ? ' · 出局' : ' · 存活'}` })),
                html: `<div class="sp-sum">${G.hist.map(h => `<div><span>第 ${h.r} 轮</span><b>${api.esc(h.t)}</b></div>`).join('')}</div>`,
            });
        }
        function finish(winners, o) {
            api.turnP(null);
            const st = api.store.get('stats', { n: 0, w: 0 }); st.n++; if (winners.includes(ME)) st.w++; api.store.set('stats', st);
            const C = api.chars[0].id;
            if (winners.includes(C) && !winners.includes(ME)) api.sayAs(C, '这局是我赢啦。'); else if (winners.includes(ME)) api.sayAs(C, '你也太会猜了吧。');
            api.result({ winners, ...o, again: () => { G = null; menu(); }, againText: '再来一局' });
        }

        async function run() {
            G = { used: (G && G.used) || [], ff: false };
            try { if (duel) await playDuel(); else await playClassic(); } catch (e) { if (e !== 'x') console.error('[谁是卧底]', e); }
        }

        el.addEventListener('click', e => {
            const t = e.target;
            const cat = t.closest('[data-cat]'); if (cat) { cfg.cat = cat.dataset.cat; api.store.set('cfg', cfg); menu(); return; }
            const df = t.closest('[data-diff]'); if (df) { cfg.diff = +df.dataset.diff; api.store.set('cfg', cfg); menu(); return; }
            const del = t.closest('[data-del]'); if (del) { custom.splice(+del.dataset.del, 1); api.store.set('custom', custom); if (!custom.length && cfg.cat === '自定义') cfg.cat = '全部'; menu(); return; }
            const row = t.closest('.sp-row');
            if (row && G && G.voting && !G.out.me) { const id = row.dataset.pid; if (id === ME || G.out[id]) return; G.pick = id; board(); const b = Q('[data-a=vote]'); if (b) b.disabled = false; return; }
            const a = t.closest('[data-a]'); if (!a || a.disabled) return;
            const k = a.dataset.a;
            if (k === 'cus') { G = G || { used: [] }; G.cusOpen = !G.cusOpen; menu(); return; }
            if (k === 'add') {
                const v = String(Q('.sp-ci').value || '').trim().split(/[\s/,，、]+/).filter(Boolean);
                if (v.length !== 2 || v[0] === v[1]) { api.toast('写两个不同的词，用空格隔开'); return; }
                custom.push({ a: v[0].slice(0, 8), b: v[1].slice(0, 8) }); api.store.set('custom', custom); G = G || { used: [] }; G.cusOpen = true; menu(); return;
            }
            if (k === 'start') { run(); return; }
            if (k === 'ff') { if (G) { G.ff = !G.ff; a.textContent = G.ff ? '快进中' : '快进'; a.classList.toggle('on', G.ff); if (G.ff && G.out && G.out.me) fire('next'); } return; }
            if (k === 'desc' || k === 'ask') { const i = Q('.sp-in'); const v = i ? i.value : ''; fire(v); return; }
            fire(k);
        });
        el.addEventListener('keydown', e => {
            if (e.key !== 'Enter' || e.isComposing) return;
            if (e.target.matches('.sp-in')) { e.preventDefault(); fire(e.target.value); }
            if (e.target.matches('.sp-ci')) { e.preventDefault(); Q('[data-a=add]').click(); }
        });
        menu();
        return () => { pend = null; };
    },
});
})();

/* ===== 51_tacit.js ===== */
// 游戏厅 · 默契大考验：同一道题大家各自作答，同时揭晓，看看谁和你最合拍
(function () {
'use strict';
if (!window.GA) return;

/* 题库：「题目|A/B/C」单选；「*题目|A/B/C」多选；「题目|=候选/候选」填空（候选是没有 AI 时角色的答案池） */
const BANK = {
    '日常生活': `周末早上你通常几点起床？|8 点前/8–10 点/10–12 点/睡到中午以后
洗澡你更喜欢？|早上洗/晚上洗/想起来就洗
你的手机电量低于多少会开始焦虑？|50%/30%/10%/关机了都不慌
你出门最不能忘带的是？|手机/钥匙/耳机/充电宝
你更常用的社交方式？|打字/语音/视频/当面聊
你的房间一般是？|整整齐齐/乱中有序/乱但我找得到东西/一言难尽
下雨天你最想做什么？|睡觉/看剧/听雨发呆/出门踩水
*你睡前常做的事（可多选）|刷手机/看书/听音乐/想东想西/护肤
你的闹钟习惯？|一个就起/定好几个/从来不定闹钟/闹钟响了继续睡
你更喜欢哪种天气？|晴天/阴天/雨天/下雪天
早餐你通常？|认真吃一顿/随便买点/经常不吃/早午饭一起解决
你会给自己的东西起名字吗？|会/不会/偶尔会
最能让你放松的声音是？|雨声/海浪声/猫咪呼噜/喜欢的歌
用一个词形容你理想的周末|=睡觉/宅家/出去玩/约朋友/看电影
你最常用的手机 App 是哪一类？|聊天/视频/音乐/购物/游戏
你更喜欢哪个季节？|春/夏/秋/冬
你洗碗的态度是？|吃完马上洗/放一会儿再洗/能不洗就不洗/有洗碗机
你的消费习惯？|精打细算/想买就买/攒钱买大件/看心情`,
    '食物偏好': `火锅你选哪个锅底？|麻辣/番茄/菌汤/鸳鸯都要
甜豆花还是咸豆花？|甜/咸/都可以/都不吃
吃粽子你喜欢？|甜粽/咸粽/都爱/不爱吃
香菜你怎么看？|超爱/还行/讨厌/看菜
奶茶甜度选？|全糖/七分糖/三分糖/无糖
*你会被哪些零食吸引（可多选）|薯片/巧克力/辣条/坚果/果冻
夜宵首选？|烧烤/泡面/炸鸡/不吃夜宵
吃饭时你会？|先吃喜欢的/最后吃喜欢的/一起混着吃
你最想天天吃的一道菜是？|=红烧肉/火锅/糖醋排骨/番茄炒蛋/麻辣烫
你能吃多辣？|不吃辣/微辣/中辣/越辣越好
你更爱哪种水果？|草莓/西瓜/芒果/葡萄
咖啡你喝什么？|美式/拿铁/不喝咖啡/只喝速溶
吃饺子蘸什么？|醋/酱油/辣椒油/什么都不蘸
你最常点的外卖是？|快餐/面食/轻食沙拉/奶茶甜品
螺蛳粉你怎么看？|超爱/想试试/闻到就跑/吃过不爱
一个人吃饭你会？|认真做饭/点外卖/去店里吃/随便对付
你更偏爱的口味？|甜/咸/酸/辣
你最喜欢的甜点是？|=蛋糕/冰淇淋/布丁/提拉米苏/蛋挞`,
    '旅行': `旅行你更喜欢？|做好详细攻略/大致规划/说走就走
理想的旅行目的地？|海边/雪山/古城/大城市
*旅行必带（可多选）|相机/充电宝/零食/小说/防晒霜
你更喜欢的交通方式？|飞机/高铁/自驾/慢慢的绿皮火车
住宿你会选？|酒店/民宿/青旅/朋友家
旅行中最重要的是？|美食/风景/拍照/放松
你最想去的国家或城市是？|=日本/冰岛/巴黎/成都/云南
跟团还是自由行？|跟团/自由行/都行
旅行时你负责？|做攻略/拍照/找好吃的/跟着走就好
飞机上你选？|靠窗/过道/中间也无所谓
你更想看哪种景色？|日出/日落/星空/极光
旅行打卡你会？|每个景点都打卡/挑重点/拍风景不拍人/不怎么拍照
行李你一般？|收拾得很满/轻装上阵/出门前一晚才收拾
下雨打乱行程你会？|改室内行程/冒雨也要去/干脆在酒店休息
你会买纪念品吗？|一定会/只买冰箱贴/不买/给别人买
旅行最想和谁一起？|朋友/恋人/家人/一个人
最想体验哪种旅行？|房车旅行/邮轮/徒步/穷游
旅行回来第一件事？|睡觉/整理照片/发朋友圈/吃家里的饭`,
    '趣味联想': `听到「夏天」，你第一个想到？|=西瓜/冰淇淋/空调/蝉/海边
「猫」让你想到什么颜色？|=橘色/黑色/白色/灰色
如果你是一种动物？|猫/狗/鸟/鱼
说一个代表「幸福」的东西|=热饭/阳光/拥抱/被窝/家
如果有超能力你想要？|瞬间移动/读心术/隐身/时间暂停
看到「星星」想到？|=夜晚/许愿/月亮/宇宙
如果你是一种天气？|晴天/阵雨/大雾/彩虹
用一种颜色形容你自己？|=蓝色/白色/黑色/黄色/绿色
听到「下雪」第一反应？|=堆雪人/冷/好美/打雪仗
如果把心情比作饮料？|热可可/冰美式/汽水/白开水
提到「童年」你想到？|=动画片/零食/外婆家/玩具/暑假
你觉得自己像哪种花？|向日葵/玫瑰/雏菊/仙人掌
说一个让你想到「家」的味道|=饭菜香/米饭/妈妈做的菜/洗衣粉味
如果你是一首歌，你是？|欢快的流行歌/安静的轻音乐/热血的摇滚/老情歌
想到「深夜」你会想到什么？|=失眠/泡面/星空/安静
如果可以变成一样东西一天？|一只猫/一朵云/一本书/一棵树
「月亮」让你联想到？|=中秋/月饼/思念/嫦娥/晚上
用一个字形容今天|=累/好/困/甜/忙`,
    '性格偏好': `在聚会上你通常是？|气氛担当/安静听着/和熟人聊/想早点回家
你做决定靠？|理性分析/直觉/问朋友/抛硬币
生气的时候你会？|直接说出来/冷战/自己消化/吃东西
你觉得自己是？|内向/外向/看场合
*你最看重朋友的哪些品质（可多选）|真诚/有趣/靠谱/懂我/大方
被夸的时候你会？|开心地说谢谢/不好意思/怀疑是不是客套/夸回去
你是计划型还是随性型？|计划型/随性型/一半一半
遇到困难你会？|自己扛/找人倾诉/先睡一觉/转移注意力
你更在意？|过程/结果/都在意
对于迟到你？|总是提前到/准时/偶尔迟到/经常迟到
你更喜欢什么样的相处？|天天黏在一起/各有空间/偶尔见面但很聊得来
你哭点高还是低？|很低，看广告都会哭/一般/很高，很少哭
吵架后谁先道歉？|我先/对方先/谁错谁道歉/假装没发生
你更像哪种人？|说到做到/想到再说/边想边做
一个人的时候你更喜欢？|安静待着/找事情做/找人聊天
你觉得自己最大的优点是？|=善良/靠谱/有趣/耐心/温柔
你会记仇吗？|会/不会/记性不好，记不住
你更享受？|热闹/安静/都行`,
    '情景选择': `中了 100 万你先做什么？|存起来/去旅行/买房/请大家吃饭
在路上捡到钱包你会？|交给警察/原地等失主/按证件联系/发朋友圈找人
朋友深夜打电话哭诉，你会？|陪着聊到天亮/马上去找 TA/安慰几句让 TA 先睡
被困在荒岛上只能带一样东西？|刀/打火机/一本书/手机
世界末日前最后一天你会？|和家人在一起/吃顿最好的/去看海/照常生活
如果能回到过去，你想回到？|童年/学生时代/昨天/不想回去
排队时有人插队，你会？|直接提醒/小声嘀咕/算了不说/让工作人员处理
收到不喜欢的礼物你会？|开心收下/委婉说出来/转送别人/默默收好
餐厅上错菜你会？|直接吃/让服务员换/看情况
朋友让你评价 TA 不好看的新发型？|说实话/说好看/委婉建议
如果明天放一周假，你会？|宅家/出去旅行/见朋友/学点新东西
同时收到两个邀约你会？|先答应谁就去谁/选更想去的/都推掉在家
电梯里只有你和陌生人，你会？|看手机/盯着楼层数字/打个招呼
如果可以和一个动物说话，你选？|猫/狗/海豚/鹦鹉
停电一整晚你会？|早早睡觉/点蜡烛聊天/出门逛逛/抱着充电宝刷手机
在网上和人吵架你会？|据理力争/直接拉黑/懒得回/截图发给朋友
你被大雨困在店里会？|等雨停/冒雨跑回去/买把伞/叫车
如果能实现一个愿望？|=永远开心/家人健康/有很多钱/世界和平/环游世界`,
    '二选一': `猫还是狗？|猫/狗
早起还是熬夜？|早起/熬夜
海边还是山里？|海边/山里
电影院还是在家看？|电影院/在家看
夏天还是冬天？|夏天/冬天
甜还是咸？|甜/咸
打电话还是发消息？|打电话/发消息
日出还是日落？|日出/日落
书还是电影？|书/电影
城市还是乡村？|城市/乡村
米饭还是面条？|米饭/面条
可乐还是雪碧？|可乐/雪碧
白天还是夜晚？|白天/夜晚
冰淇淋还是热可可？|冰淇淋/热可可
计划还是惊喜？|计划/惊喜
被窝还是户外？|被窝/户外
听歌还是看剧？|听歌/看剧
长发还是短发？|长发/短发`,
};
const CATS = Object.keys(BANK);
const QS = [];
CATS.forEach(c => BANK[c].split('\n').forEach((l, i) => {
    let [q, o] = l.split('|'); const multi = q[0] === '*'; if (multi) q = q.slice(1);
    const free = o[0] === '=';
    QS.push({ id: c + i, c, q, multi, free, o: (free ? o.slice(1) : o).split('/') });
}));

const norm = s => String(s || '').toLowerCase().replace(/[\s，。！？、,.!?~…“”"'‘’（）()：:；;「」\-—的了吧啊呀呢嘛]/g, '');
function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(s) { let a = hash(s); return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const TRAITS = [
    [/安静|内向|害羞|冷淡|高冷|沉默|孤僻|社恐|宅/, /宅|在家|安静|一个人|书|睡|被窝|轻音乐|自己|内向|发呆|听着|靠窗|雨/],
    [/活泼|开朗|热情|外向|阳光|元气|吵|话多|社牛/, /聚会|朋友|出去|热闹|外向|气氛|旅行|派对|户外|夏天|晴天|狗|汽水|摇滚/],
    [/温柔|体贴|善良|治愈|母性|照顾/, /温柔|陪着|善良|家人|拥抱|热可可|安慰|开心收下|真诚|守护/],
    [/理性|冷静|聪明|严谨|学霸|精英|理智/, /理性|计划|攻略|存起来|准时|提前|美式|结果|分析|整整齐齐/],
    [/懒|慵懒|随性|佛系|散漫/, /睡|随便|随性|说走就走|外卖|不定闹钟|中午|懒|算了/],
    [/甜|可爱|撒娇|少女/, /甜|草莓|奶茶|蛋糕|全糖|可爱|猫|冰淇淋|粉/],
    [/魔法|森林|自然|精灵|守护/, /森林|自然|树|花|星空|山里|月亮|雨声|晴天/],
];

GA.reg({
    id: 'tacit', name: '默契大考验', desc: '同题作答，看看谁最懂你', order: 51, group: 'party',
    players: { min: 2, max: 6, note: '每题大家各自作答，同时揭晓' },
    icon: '<circle cx="8.5" cy="12" r="5"/><circle cx="15.5" cy="12" r="5"/>',
    mount(el, api) {
        const ME = 'me', CH = api.chars.map(c => c.id);
        const nm = id => (id === ME ? '你' : (api.player(id) || {}).name || '?');
        const cfg = Object.assign({ n: 10, cat: '全部' }, api.store.get('cfg', {}));
        let custom = api.store.get('custom', []);
        let pend = null, G = null, cusOpen = false;
        const wait = () => new Promise(r => { pend = r; });
        const fire = v => { const f = pend; pend = null; if (f) f(v); };
        const Q = s => el.querySelector(s);
        const allQs = () => [...QS, ...custom.map((x, i) => ({ id: 'u' + i + x.q, c: '自定义', q: x.q, multi: !!x.multi, free: !x.o.length, o: x.o.length ? x.o : [] }))];

        function menu() {
            api.turnP(null); api.hideSay();
            api.players.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); });
            const hist = api.store.get('hist', []);
            const best = hist.reduce((m, h) => Math.max(m, h.pct), 0);
            const cats = ['全部', ...CATS, ...(custom.length ? ['自定义'] : [])];
            el.innerHTML = `<div class="tc-menu">
  <div class="tc-hero"><div class="tc-rings"><span></span><span></span></div><div class="ga-big">默契大考验</div><div class="ga-sub">${CH.length > 1 ? `你和 ${CH.length} 位角色同题作答，看谁最懂你` : `你和 ${api.esc(nm(CH[0]))} 同题作答，看看你们有多合拍`}</div></div>
  <div class="tc-t">题数</div>
  <div class="tc-seg">${[10, 20, 30].map(n => `<button type="button" data-n="${n}" class="${cfg.n === n ? 'on' : ''}">${n} 题</button>`).join('')}</div>
  <div class="tc-t">题目范围</div>
  <div class="tc-pills">${cats.map(c => `<button type="button" class="tc-pl${cfg.cat === c ? ' on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
  <button type="button" class="tc-cus-t" data-a="cus">自定义题目 · ${custom.length}<span>${cusOpen ? '收起' : '添加'}</span></button>
  <div class="tc-cus"${cusOpen ? '' : ' hidden'}>
    <input class="tc-cq" maxlength="40" placeholder="题目，例如：最想养什么宠物？">
    <div class="ga-in"><input class="tc-co" maxlength="60" placeholder="选项用 / 隔开；不填就是自由作答"><button type="button" class="ga-btn sm" data-a="add">添加</button></div>
    <label class="tc-mul"><input type="checkbox" class="tc-cm"> 多选题</label>
    <div class="tc-cl">${custom.map((x, i) => `<div class="tc-cw"><span>${api.esc(x.q)}<em>${x.o.length ? (x.multi ? '多选 · ' : '') + api.esc(x.o.join(' / ')) : '自由作答'}</em></span><button type="button" data-del="${i}" aria-label="删除">×</button></div>`).join('')}</div>
  </div>
  ${hist.length ? `<div class="tc-t">最近</div><div class="tc-hist">${hist.slice(-3).reverse().map(h => `<div><b>${h.pct}%</b><span>${api.esc(h.names)}</span><em>${h.d}</em></div>`).join('')}</div>` : ''}
  <div class="tc-go"><span class="ga-sub">${hist.length ? `最高默契 ${best}% · 共 ${hist.length} 次` : '每题同时揭晓，连续默契有加分'}</span><button type="button" class="ga-btn" data-a="start">开始答题</button></div>
</div>`;
        }

        /* 角色兜底作答：同一角色同一题固定（种子），并受人设关键词影响 */
        function localAns(cid, q) {
            const p = api.player(cid) || {}, persona = (p.persona || '') + (p.name || '');
            const r = seeded(cid + p.name + q.q);
            if (q.free) return { t: q.o.length ? q.o[Math.floor(r() * q.o.length)] : api.rnd(['不知道', '随便', '都行']) };
            const sc = q.o.map(o => {
                let s = r();
                TRAITS.forEach(([a, b]) => { if (a.test(persona) && b.test(o)) s += 0.9; });
                for (let i = 0; i < o.length - 1; i++) if (persona.includes(o.slice(i, i + 2))) { s += 0.6; break; }
                return s;
            });
            const idx = sc.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]);
            if (q.multi) { const k = 1 + Math.floor(r() * 2.2); return { i: idx.slice(0, Math.min(k, q.o.length)).map(x => x[1]).sort() }; }
            return { i: idx[0][1] };
        }
        async function charAns(cid, q) {
            const fb = localAns(cid, q);
            const opts = q.o.map((o, i) => `${i}.${o}`).join('  ');
            const task = q.free ? `默契题：「${q.q}」。以你自己的真实喜好回答，答案 8 字以内。只输出JSON：{"a":"答案","why":"一句话理由，15字内"}`
                : q.multi ? `默契题（多选）：「${q.q}」 选项：${opts}。按你的性格选一个或几个。只输出JSON：{"i":[序号],"why":"一句话理由，15字内"}`
                    : `默契题：「${q.q}」 选项：${opts}。按你的性格真实地选一个。只输出JSON：{"i":序号,"why":"一句话理由，15字内"}`;
            const j = await api.aiJSONAs(cid, task, fb, { maxTokens: 80 });
            const why = j && typeof j.why === 'string' ? j.why.slice(0, 30) : '';
            if (q.free) { const t = j && typeof j.a === 'string' && j.a.trim() ? j.a.trim().slice(0, 12) : fb.t; return { t, why }; }
            const ok = v => Number.isInteger(+v) && +v >= 0 && +v < q.o.length;
            if (q.multi) { let a = Array.isArray(j?.i) ? j.i.filter(ok).map(Number) : ok(j?.i) ? [+j.i] : null; if (!a || !a.length) a = fb.i; return { i: [...new Set(a)].sort(), why }; }
            return { i: ok(j?.i) ? +j.i : (Array.isArray(j?.i) && ok(j.i[0]) ? +j.i[0] : fb.i), why };
        }
        const txt = (q, a) => !a ? '—' : q.free ? a.t : q.multi ? a.i.map(i => q.o[i]).join('、') : q.o[a.i];
        function localSame(x, y) { x = norm(x); y = norm(y); return !!x && !!y && (x === y || (Math.min(x.length, y.length) >= 2 && (x.includes(y) || y.includes(x)))); }
        function match(q, a, b) {
            if (q.free) return localSame(a.t, b.t) ? 1 : 0;
            if (q.multi) { const A = new Set(a.i), B = new Set(b.i); let n = 0; A.forEach(v => { if (B.has(v)) n++; }); const u = new Set([...A, ...B]).size; return u ? (n / u >= 0.5 ? 1 : 0) : 0; }
            return a.i === b.i ? 1 : 0;
        }

        /* ---------------- 答题 ---------------- */
        function frame() {
            el.innerHTML = `<div class="tc-top"></div><div class="tc-stage"><div class="tc-q"></div><div class="tc-ans"></div></div><div class="tc-ctl"></div>`;
        }
        function top() {
            const t = Q('.tc-top'); if (!t) return;
            t.innerHTML = `<span class="ga-pill">第 ${G.k + 1} / ${G.qs.length} 题</span><span class="ga-pill">${api.esc(G.qs[G.k].c)}</span><span class="tc-sc">默契分 <b>${G.score}</b></span>
<div class="tc-prog"><i style="width:${(G.k / G.qs.length) * 100}%"></i></div>`;
        }
        function drawQ(q, sel) {
            const b = Q('.tc-q');
            b.innerHTML = `<div class="tc-qt">${q.multi ? '<em>多选</em>' : q.free ? '<em>自由作答</em>' : ''}${api.esc(q.q)}</div>` +
                (q.free ? `<div class="ga-in tc-free"><input class="tc-in" maxlength="16" placeholder="写下你的答案"></div>` :
                    `<div class="tc-opts${q.o.length === 2 ? ' two' : ''}">${q.o.map((o, i) => `<button type="button" class="tc-o${sel.includes(i) ? ' on' : ''}" data-o="${i}"><span>${'ABCDEFG'[i]}</span>${api.esc(o)}</button>`).join('')}</div>`);
        }
        async function play() {
            const pool = allQs().filter(q => cfg.cat === '全部' || q.c === cfg.cat);
            const seen = api.store.get('seen', []);
            let fresh = api.shuffle(pool.filter(q => !seen.includes(q.id)));
            if (fresh.length < cfg.n) fresh = fresh.concat(api.shuffle(pool.filter(q => seen.includes(q.id))));
            const qs = fresh.slice(0, Math.min(cfg.n, pool.length));
            api.store.set('seen', [...seen, ...qs.map(q => q.id)].slice(-160));
            G = { qs, k: 0, score: 0, rec: [], streak: {}, per: {} };
            CH.forEach(c => { G.streak[c] = 0; G.per[c] = { m: 0, n: 0, pts: 0 }; });
            frame();
            const greet = api.rnd(CH);
            api.sayAs(greet, '来吧，看看我们有多默契。');
            for (G.k = 0; G.k < qs.length; G.k++) {
                const q = qs[G.k]; top();
                let sel = [];
                drawQ(q, sel);
                Q('.tc-ans').innerHTML = `<div class="tc-wait">${CH.map(c => `<span class="tc-w" data-w="${c}">${api.avatarP(c)}<em>思考中</em></span>`).join('')}</div>`;
                CH.forEach(c => api.subP(c, '思考中…')); api.subP(ME, '作答中'); api.turnP(ME);
                const ans = {};
                const ps = CH.map(c => charAns(c, q).then(a => { ans[c] = a; if (!api.alive()) return; api.subP(c, '已锁定'); const w = el.querySelector(`[data-w="${c}"]`); if (w) { w.classList.add('lock'); w.querySelector('em').textContent = '已锁定'; } }));
                const lockBtn = () => `<div class="ga-actions"><button type="button" class="ga-btn" data-a="lock"${q.free ? '' : ' disabled'}>锁定答案</button></div>`;
                Q('.tc-ctl').innerHTML = lockBtn();
                let mine;
                for (;;) {
                    const v = await wait();
                    if (typeof v === 'number') {
                        if (q.multi) sel = sel.includes(v) ? sel.filter(x => x !== v) : [...sel, v].sort(); else sel = [v];
                        drawQ(q, sel); const lb = Q('[data-a=lock]'); if (lb) lb.disabled = !sel.length; continue;
                    }
                    if (v === 'lock') {
                        if (q.free) { const t = String(Q('.tc-in')?.value || '').trim(); if (!t) { api.toast('先写下答案'); continue; } mine = { t: t.slice(0, 16) }; }
                        else { if (!sel.length) continue; mine = q.multi ? { i: sel.slice() } : { i: sel[0] }; }
                        break;
                    }
                }
                api.subP(ME, '已锁定'); api.turnP(null);
                Q('.tc-ctl').innerHTML = '<div class="tc-tip">等大家锁定……</div>';
                Q('.tc-q').querySelectorAll('button,input').forEach(x => { x.disabled = true; });
                await Promise.all(ps); if (!api.alive()) return;
                /* 判断是否一致 */
                const res = {};
                CH.forEach(c => { res[c] = match(q, mine, ans[c]); });
                if (q.free) {
                    const miss = CH.filter(c => !res[c]);
                    if (miss.length) {
                        const fb = {}; miss.forEach(c => { fb[c] = false; });
                        const j = await api.aiJSON(`判断下面几组答案是不是同一个意思（同义、同一事物算一样）。题目：「${q.q}」。基准答案：「${mine.t}」。${miss.map(c => `${c}：「${ans[c].t}」`).join('；')}。只输出JSON，键是编号，值是true或false，例如 {"${miss[0]}":true}`, fb, { maxTokens: 80 });
                        if (!api.alive()) return;
                        miss.forEach(c => { if (j && j[c] === true) res[c] = 1; });
                    }
                }
                /* 揭晓 */
                let gain = 0;
                CH.forEach(c => {
                    const P = G.per[c]; P.n++;
                    if (res[c]) { G.streak[c]++; const pts = 10 + Math.min(20, 5 * (G.streak[c] - 1)); P.m++; P.pts += pts; gain += pts; res[c] = pts; }
                    else G.streak[c] = 0;
                    api.infoP(c, `${Math.round(P.m / P.n * 100)}%`);
                    api.subP(c, res[c] ? (G.streak[c] > 1 ? `连中 ${G.streak[c]}` : '默契') : '不一样');
                });
                G.score += gain;
                G.rec.push({ q, mine, ans: { ...ans }, res: { ...res } });
                Q('.tc-ans').innerHTML = `<div class="tc-rev">${[ME, ...CH].map((id, i) => {
                    const a = id === ME ? mine : ans[id]; const ok = id !== ME && res[id];
                    return `<div class="tc-card${id === ME ? ' me' : ok ? ' ok' : ' no'}" style="--d:${i * 0.12}s">
  <div class="tc-ch">${api.avatarP(id)}<b>${api.esc(nm(id))}</b>${id === ME ? '' : ok ? `<span class="tc-pt">+${res[id]}</span>` : '<span class="tc-x">不同</span>'}</div>
  <div class="tc-a">${api.esc(txt(q, a))}</div></div>`;
                }).join('')}</div>`;
                top();
                const talk = CH.filter(c => ans[c].why);
                const sp = talk.length ? api.rnd(talk) : api.rnd(CH);
                const allOK = CH.every(c => res[c]);
                api.sayAs(sp, ans[sp].why || (res[sp] ? api.rnd(['果然！', '我就知道你会选这个。', '心有灵犀～']) : api.rnd(['诶？你居然选这个。', '下一题一定对上。', '原来你是这样想的。'])));
                const last = G.k === qs.length - 1;
                Q('.tc-ctl').innerHTML = `<div class="tc-tip">${allOK ? (CH.length > 1 ? '全员一致！' : '完全一致！') : CH.some(c => res[c]) ? '有人和你对上了' : '这题没对上'}${gain ? ` · +${gain}` : ''}</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="next">${last ? '看默契报告' : '下一题'}</button></div>`;
                await wait();
            }
            report();
        }

        function report() {
            const tot = CH.reduce((s, c) => s + G.per[c].n, 0), m = CH.reduce((s, c) => s + G.per[c].m, 0);
            const pct = tot ? Math.round(m / tot * 100) : 0;
            const cat = {};
            G.rec.forEach(r => { const x = cat[r.q.c] = cat[r.q.c] || { m: 0, n: 0 }; CH.forEach(c => { x.n++; if (r.res[c]) x.m++; }); });
            const cs = Object.keys(cat).map(k => ({ k, p: Math.round(cat[k].m / cat[k].n * 100), n: cat[k].n })).sort((a, b) => b.p - a.p);
            const hi = cs[0], lo = cs[cs.length - 1];
            const matches = G.rec.filter(r => CH.some(c => r.res[c])), misses = G.rec.filter(r => CH.every(c => !r.res[c]));
            const lvl = pct >= 85 ? '灵魂伴侣' : pct >= 70 ? '心有灵犀' : pct >= 50 ? '默契不错' : pct >= 30 ? '还在磨合' : '各有想法';
            const names = CH.map(nm).join('、');
            const hist = api.store.get('hist', []);
            const dt = new Date(); hist.push({ pct, names, n: G.qs.length, d: `${dt.getMonth() + 1}/${dt.getDate()}` }); api.store.set('hist', hist.slice(-30));
            const per = CH.map(c => ({ c, p: Math.round(G.per[c].m / G.per[c].n * 100), pts: G.per[c].pts })).sort((a, b) => b.p - a.p || b.pts - a.pts);
            const html = `<div class="tc-rep">
  <div class="tc-rh"><span>COMPATIBILITY REPORT</span><b>${pct}<i>%</i></b><em>${lvl} · 对上 ${m} / ${tot} · 默契分 ${G.score}</em><div class="tc-bar"><i style="width:${pct}%"></i></div></div>
  ${CH.length > 1 ? `<div class="tc-rs"><div class="tc-rt">每位角色</div>${per.map(x => `<div class="tc-rr">${api.avatarP(x.c)}<b>${api.esc(nm(x.c))}</b><div class="tc-bar sm"><i style="width:${x.p}%"></i></div><em>${x.p}%</em></div>`).join('')}</div>` : ''}
  <div class="tc-rs"><div class="tc-rt">分类默契</div>${cs.map(x => `<div class="tc-rr cat"><b>${api.esc(x.k)}</b><div class="tc-bar sm"><i style="width:${x.p}%"></i></div><em>${x.p}%</em></div>`).join('')}
   <div class="tc-hl"><span>最默契 <b>${api.esc(hi.k)}</b></span>${cs.length > 1 ? `<span>最不默契 <b>${api.esc(lo.k)}</b></span>` : ''}</div></div>
  ${matches.length ? `<div class="tc-rs"><div class="tc-rt">对上的</div>${matches.slice(0, 3).map(r => `<div class="tc-li ok"><span>${api.esc(r.q.q)}</span><b>${api.esc(txt(r.q, r.mine))}</b></div>`).join('')}</div>` : ''}
  ${misses.length ? `<div class="tc-rs"><div class="tc-rt">没对上的</div>${misses.slice(0, 3).map(r => `<div class="tc-li"><span>${api.esc(r.q.q)}</span><b>你：${api.esc(txt(r.q, r.mine))}</b><em>${CH.map(c => `${api.esc(nm(c))}：${api.esc(txt(r.q, r.ans[c]))}`).join('　')}</em></div>`).join('')}</div>` : ''}
</div>`;
            const best = per[0];
            api.sayAs(best.c, pct >= 70 ? '我们果然很合拍。' : pct >= 40 ? '还不错嘛，再多了解一点就更好了。' : '看来我还得多了解你一点。');
            api.result({
                winners: pct >= 50 ? [ME, ...CH] : [], win: pct >= 50 ? true : null,
                title: `默契度 ${pct}%`, sub: CH.length > 1 ? `最懂你的是 ${nm(best.c)}（${best.p}%）` : lvl,
                ranking: CH.length > 1 ? per.map(x => ({ id: x.c, text: `${x.p}% · ${x.pts} 分` })) : null,
                html, again: () => menu(), againText: '再来一轮',
            });
        }

        el.addEventListener('click', e => {
            const t = e.target;
            const o = t.closest('[data-o]'); if (o && !o.disabled) { fire(+o.dataset.o); return; }
            const n = t.closest('[data-n]'); if (n) { cfg.n = +n.dataset.n; api.store.set('cfg', cfg); menu(); return; }
            const c = t.closest('[data-cat]'); if (c) { cfg.cat = c.dataset.cat; api.store.set('cfg', cfg); menu(); return; }
            const d = t.closest('[data-del]'); if (d) { custom.splice(+d.dataset.del, 1); api.store.set('custom', custom); if (!custom.length && cfg.cat === '自定义') cfg.cat = '全部'; menu(); return; }
            const a = t.closest('[data-a]'); if (!a || a.disabled) return;
            const k = a.dataset.a;
            if (k === 'cus') { cusOpen = !cusOpen; menu(); return; }
            if (k === 'add') {
                const q = String(Q('.tc-cq').value || '').trim(); const os = String(Q('.tc-co').value || '').split(/[/／|]/).map(s => s.trim()).filter(Boolean).slice(0, 6);
                if (!q) { api.toast('先写题目'); return; }
                if (os.length === 1) { api.toast('选项至少两个，或者留空'); return; }
                custom.push({ q: q.slice(0, 40), o: os.map(s => s.slice(0, 12)), multi: !!Q('.tc-cm').checked && os.length > 1 }); api.store.set('custom', custom); cusOpen = true; menu(); return;
            }
            if (k === 'start') { play().catch(err => console.error('[默契]', err)); return; }
            fire(k);
        });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('.tc-in')) { e.preventDefault(); fire('lock'); } });
        menu();
        return () => { pend = null; };
    },
});
})();

/* ===== 52_werewolf.js ===== */
// 游戏厅 · 狼人杀：你和角色们（不足 5 人用路人补位）。夜里狼人刀人、预言家查验、女巫用药；白天发言、投票。
(function () {
'use strict';
if (!window.GA) return;

const ROLES = {
    5: ['狼人', '预言家', '女巫', '村民', '村民'],
    6: ['狼人', '狼人', '预言家', '女巫', '猎人', '村民'],
    7: ['狼人', '狼人', '预言家', '女巫', '猎人', '村民', '村民'],
    8: ['狼人', '狼人', '预言家', '女巫', '猎人', '村民', '村民', '村民'],
    9: ['狼人', '狼人', '狼人', '预言家', '女巫', '猎人', '村民', '村民', '村民'],
};
const RDESC = {
    '狼人': '每晚和队友一起刀一个人。白天藏好身份，把好人投出去。',
    '预言家': '每晚查验一个人是好人还是狼人。',
    '女巫': '一瓶解药、一瓶毒药，各用一次；同一晚只能用一瓶。',
    '猎人': '出局时（被毒除外）可以开枪带走一个人。',
    '村民': '没有技能，靠发言和投票找出狼人。',
};
const NPC_NAMES = ['路人甲', '路人乙', '路人丙', '路人丁'];
const IC = {
    moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
};

GA.reg({
    id: 'werewolf', name: '狼人杀', desc: '天黑请闭眼，找出狼人', order: 52, group: 'party',
    players: { min: 2, max: 9, note: '5–9 人局；不足 5 人时用路人补位' }, badge: '5–9人',
    icon: '<path d="M5 19l2-9 3 3 2-6 2 6 3-3 2 9z"/><circle cx="10" cy="15" r=".8"/><circle cx="14" cy="15" r=".8"/>',
    mount(el, api) {
        const ME = 'me';
        let G = null, pend = null;
        const wait = () => new Promise(r => { pend = r; });
        const fire = v => { const f = pend; pend = null; if (f) f(v); };
        const Q = s => el.querySelector(s);
        const chk = () => { if (!api.alive()) throw 'x'; };
        const sleep = async ms => { await api.sleep(G && G.ff ? Math.min(ms, 120) : ms); chk(); };
        const rnd = api.rnd, esc = api.esc;

        /* ---------------- 菜单 ---------------- */
        function menu() {
            G = null;
            api.turnP(null); api.hideSay(); el.classList.remove('night', 'day');
            api.players.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); api.outP(p.id, false); });
            const n = Math.max(5, api.players.length), npc = n - api.players.length;
            const st = api.store.get('stats', { n: 0, w: 0 });
            const roles = ROLES[n];
            const cnt = {}; roles.forEach(r => { cnt[r] = (cnt[r] || 0) + 1; });
            el.innerHTML = `<div class="ww-menu">
  <div class="ww-hero"><div class="ww-moon">${api.svg(IC.moon)}</div><div class="ga-big">狼人杀</div>
   <div class="ga-sub">${n} 人局 · ${api.players.length - 1} 位角色${npc ? ` + ${npc} 位路人` : ''}</div></div>
  <div class="ww-roles">${Object.keys(cnt).map(r => `<div class="ww-rc"><b>${r}</b><em>×${cnt[r]}</em><span>${RDESC[r]}</span></div>`).join('')}</div>
  <div class="ww-note">狼人全部出局 → 好人胜；存活狼人数 ≥ 好人数 → 狼人胜。出局不公开身份。</div>
  <div class="ww-go"><span class="ga-sub">战绩 ${st.w} 胜 / ${st.n} 局</span><button type="button" class="ga-btn" data-a="start">发身份</button></div>
</div>`;
        }

        /* ---------------- 工具 ---------------- */
        const S = i => G.seats[i];
        const tag = i => `${i + 1}号`;
        const label = i => `${i + 1}号${S(i).kind === 'user' ? '（你）' : S(i).name}`;
        const isWolf = i => S(i).role === '狼人';
        const aliveIdx = () => G.seats.map((s, i) => (s.alive ? i : -1)).filter(i => i >= 0);
        const meIdx = () => G.seats.findIndex(s => s.kind === 'user');
        const goodAlive = () => aliveIdx().filter(i => !isWolf(i));
        const wolvesAlive = () => aliveIdx().filter(isWolf);
        const pidOf = i => S(i).pid;
        function avatar(i) { const s = S(i); return s.kind === 'npc' ? `<i class="ga-av ww-npc"><span>${esc(s.name.slice(-1))}</span></i>` : api.avatarP(s.pid); }
        function log(t, cls) { G.log.push({ t, cls: cls || '', d: G.day }); drawLog(); }
        function mod(t) { const m = Q('.ww-mod-t'); if (m) m.textContent = t; }
        function phase(night) {
            el.classList.toggle('night', night); el.classList.toggle('day', !night);
            const p = Q('.ww-ph'); if (p) p.innerHTML = `${api.svg(night ? IC.moon : IC.sun)}<b>${night ? '第 ' + G.day + ' 夜' : '第 ' + G.day + ' 天'}</b>`;
        }
        function frame() {
            el.innerHTML = `<div class="ww-bar"><span class="ww-ph"></span><span class="ww-mod-t"></span><button type="button" class="ga-btn ghost sm" data-a="ff">快进</button></div>
<div class="ww-stage"><div class="ww-seats"></div><div class="ww-say" hidden></div></div>
<div class="ww-ctl"></div>
<div class="ww-me"><div class="ww-card"></div><div class="ww-mine"></div></div>
<div class="ww-logw"><button type="button" class="ww-logt" data-a="log">记录<span></span></button><div class="ww-log"></div></div>`;
        }
        function drawSeats() {
            const box = Q('.ww-seats'); if (!box || !G) return;
            const me = meIdx(), myRole = S(me).role;
            box.classList.toggle('n9', G.seats.length >= 8);
            box.innerHTML = G.seats.map((s, i) => {
                let mark = '';
                if (i === me) mark = s.role;
                else if (myRole === '狼人' && isWolf(i)) mark = '狼队友';
                else if (G.seerKnow[i] != null && myRole === '预言家') mark = G.seerKnow[i] ? '查验：狼' : '查验：好人';
                if (G.over) mark = s.role;
                const can = G.pick && G.pick.ok(i);
                const v = G.tally && G.tally[i] ? `<span class="ww-vt">${G.tally[i]} 票</span>` : '';
                return `<button type="button" class="ww-seat${s.alive ? '' : ' dead'}${can ? ' can' : ''}${G.pick && G.pick.sel === i ? ' sel' : ''}${G.speaking === i ? ' talk' : ''}${i === me ? ' me' : ''}" data-seat="${i}">
  <span class="ww-no">${i + 1}</span>${avatar(i)}<b>${esc(i === me ? '你' : s.name)}</b><em>${s.alive ? esc(mark) || '&nbsp;' : '出局' + (G.over || mark ? ' · ' + esc(mark) : '')}</em>${v}</button>`;
            }).join('');
        }
        function drawLog() {
            const b = Q('.ww-log'); if (!b) return;
            b.innerHTML = G.log.slice(-60).map(l => `<div class="ww-l ${l.cls}">${esc(l.t)}</div>`).join('');
            b.scrollTop = b.scrollHeight;
            const c = Q('.ww-logt span'); if (c) c.textContent = G.log.length;
        }
        function drawMine() {
            const m = Q('.ww-mine'); if (!m) return;
            const me = meIdx(), r = S(me).role, notes = G.notes;
            let h = '';
            if (r === '狼人') h = `狼队友：${wolfTeam().filter(i => i !== me).map(label).join('、') || '无'}`;
            if (notes.length) h += (h ? ' · ' : '') + notes.join(' · ');
            if (r === '女巫') h += (h ? ' · ' : '') + `解药${G.witch.save ? '可用' : '已用'}，毒药${G.witch.poison ? '可用' : '已用'}`;
            m.innerHTML = h ? `<span>我的信息</span>${esc(h)}` : '';
        }
        const wolfTeam = () => G.seats.map((s, i) => (s.role === '狼人' ? i : -1)).filter(i => i >= 0);
        function ctl(h) { const c = Q('.ww-ctl'); if (c) c.innerHTML = h || ''; const inp = c && c.querySelector('input'); if (inp) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) { /* */ } }, 50); }
        function showSay(i, t) {
            const b = Q('.ww-say'); if (!b) return;
            b.hidden = false; b.innerHTML = `${avatar(i)}<div><b>${esc(label(i))}</b><p>${t == null ? '<span class="ww-dots"><i></i><i></i><i></i></span>' : esc(t)}</p></div>`;
            if (S(i).kind === 'char') { if (t == null) api.thinkAs(pidOf(i)); else api.sayAs(pidOf(i), t); }
        }
        /* 让你点一个座位 */
        async function pickSeat(ok, tip, okText, skipText) {
            G.pick = { ok, sel: null }; drawSeats();
            ctl(`<div class="ww-tip">${esc(tip)}</div><div class="ga-actions">${skipText ? `<button type="button" class="ga-btn ghost" data-a="skip">${esc(skipText)}</button>` : ''}<button type="button" class="ga-btn" data-a="ok" disabled>${esc(okText || '确定')}</button></div>`);
            for (;;) {
                const v = await wait(); chk();
                if (v === 'skip') { G.pick = null; drawSeats(); ctl(''); return null; }
                if (v === 'ok' && G.pick.sel != null) { const s = G.pick.sel; G.pick = null; drawSeats(); ctl(''); return s; }
            }
        }
        async function choose(tip, btns) {
            ctl(`<div class="ww-tip">${esc(tip)}</div><div class="ga-actions">${btns.map(([k, t, g]) => `<button type="button" class="ga-btn${g ? ' ghost' : ''}" data-a="${k}">${esc(t)}</button>`).join('')}</div>`);
            for (;;) { const v = await wait(); chk(); if (btns.some(b => b[0] === v)) { ctl(''); return v; } }
        }
        async function userText(tip, ph) {
            ctl(`<div class="ww-tip">${esc(tip)}</div><div class="ga-in"><input class="ww-in" maxlength="80" placeholder="${esc(ph || '说点什么……')}"><button type="button" class="ga-btn" data-a="say">发言</button></div><div class="ga-actions"><button type="button" class="ga-btn ghost" data-a="pass">过</button></div>`);
            for (;;) {
                const v = await wait(); chk();
                if (v === 'pass') { ctl(''); return ''; }
                if (v === 'say') { const t = String(Q('.ww-in')?.value || '').trim(); if (t) { ctl(''); return t.slice(0, 80); } api.toast('写点什么，或者点「过」'); }
            }
        }
        async function cont(text) {
            if (!S(meIdx()).alive || G.ff) { await sleep(900); return; }
            ctl(`<div class="ga-actions"><button type="button" class="ga-btn" data-a="go">${esc(text || '继续')}</button></div>`);
            for (;;) { const v = await wait(); chk(); if (v === 'go') { ctl(''); return; } }
        }

        /* ---------------- 怀疑度 ---------------- */
        function bump(L, j, v) { if (L === j) return; const s = G.susp[L]; s[j] = (s[j] || 0) + v; }
        function known(L, j) { // L 确定知道 j 的阵营？ 返回 true=狼 false=好 null=不知
            if (isWolf(L)) return isWolf(j);
            if (S(L).role === '预言家' && G.checks[L] && j in G.checks[L]) return G.checks[L][j];
            return null;
        }
        function suspicion(L, j) { const k = known(L, j); if (k === true) return 50; if (k === false) return -50; return G.susp[L][j] || 0; }
        function topSuspect(L, pool) {
            let best = null, bs = -1e9;
            pool.forEach(j => { if (j === L) return; const s = suspicion(L, j) + Math.random() * 0.3; if (s > bs) { bs = s; best = j; } });
            return best;
        }
        /* 一段发言（结构化）会如何影响每个听众 */
        function hear(sp, plan) {
            const claims = G.seerClaims;
            if (plan.claim === '预言家' && !claims.includes(sp)) claims.push(sp);
            G.seats.forEach((s, L) => {
                if (L === sp || s.kind === 'user') return;
                if (plan.claim === '预言家') {
                    if (S(L).role === '预言家') bump(L, sp, 20);
                    else if (claims.length === 1) bump(L, sp, -1.5);
                    else claims.forEach(c => bump(L, c, 0.6));
                    if (plan.check != null) {
                        const w = claims.length === 1 ? 1 : 0.5;
                        if (plan.check === L && plan.wolf && !isWolf(L)) bump(L, sp, 20);
                        else bump(L, plan.check, (plan.wolf ? 3 : -2) * w);
                    }
                }
                if (plan.claim === '猎人' || plan.claim === '女巫') bump(L, sp, -1);
                if (plan.accuse != null) {
                    bump(L, plan.accuse, 0.7);
                    if (plan.accuse === L && !isWolf(L)) bump(L, sp, 1.6);
                    if (known(L, plan.accuse) === false) bump(L, sp, 1);
                }
                if (plan.trust != null) { bump(L, plan.trust, -0.5); if (known(L, plan.trust) === true) bump(L, sp, 1.5); }
            });
        }
        /* 你说的话 → 结构化 */
        function parseUser(t, me) {
            const nums = [...t.matchAll(/(\d)\s*号/g)].map(m => +m[1] - 1).filter(i => i >= 0 && i < G.seats.length && i !== me);
            G.seats.forEach((s, i) => { if (i !== me && s.name && t.includes(s.name) && !nums.includes(i)) nums.push(i); });
            const p = {};
            if (/我(是|就是)?预言家|我是真预言家/.test(t)) { p.claim = '预言家'; if (nums.length) { p.check = nums[0]; p.wolf = /查杀|是狼|狼人|狼/.test(t) && !/金水|好人/.test(t); } }
            else if (/我是猎人/.test(t)) p.claim = '猎人';
            else if (/我是女巫/.test(t)) p.claim = '女巫';
            if (nums.length && p.check == null) { if (/好人|金水|信|不是狼/.test(t) && !/狼人|查杀|怀疑|投/.test(t)) p.trust = nums[0]; else p.accuse = nums[0]; }
            return p;
        }

        /* ---------------- 角色发言计划 ---------------- */
        function planFor(i) {
            const role = S(i).role, live = aliveIdx(), p = {};
            const others = live.filter(j => j !== i);
            if (role === '预言家') {
                const ck = G.checks[i] || {}, keys = Object.keys(ck).map(Number);
                const wolfFound = keys.find(j => ck[j] && S(j).alive);
                if (G.claimed[i] || wolfFound != null || G.day >= 2 || G.seerClaims.length) {
                    G.claimed[i] = true; p.claim = '预言家';
                    const last = G.lastCheck[i];
                    if (last != null) { p.check = last; p.wolf = ck[last]; }
                    if (wolfFound != null) p.accuse = wolfFound;
                    else if (last != null && !ck[last]) p.trust = last;
                } else p.accuse = topSuspect(i, others);
            } else if (role === '狼人') {
                const realSeer = G.seerClaims.find(c => S(c).role === '预言家' && S(c).alive);
                const exposed = realSeer != null && G.checks[realSeer] && Object.keys(G.checks[realSeer]).some(k => G.checks[realSeer][k] && isWolf(+k) && S(+k).alive);
                if (exposed && !G.fakeClaim && Math.random() < 0.6) {
                    G.fakeClaim = i; p.claim = '预言家'; p.check = realSeer; p.wolf = true; p.accuse = realSeer;
                } else if (G.fakeClaim === i) { p.claim = '预言家'; const t = rnd(others.filter(j => !isWolf(j))); p.check = t; p.wolf = true; p.accuse = t; }
                else {
                    const goods = others.filter(j => !isWolf(j));
                    // 跟着大家怀疑好人，但别踩队友
                    let best = goods[0], bs = -1e9;
                    goods.forEach(j => { const s = pubSusp(j) + (realSeer === j ? 2 : 0) + Math.random() * 0.8; if (s > bs) { bs = s; best = j; } });
                    p.accuse = best;
                }
            } else {
                const t = topSuspect(i, others);
                if (role === '猎人' && G.heat && G.heat[i] >= 2) p.claim = '猎人';
                if (role === '女巫' && G.poisoned != null && Math.random() < 0.5) { p.claim = '女巫'; p.accuse = G.poisoned; }
                else if (t != null && suspicion(i, t) > 0.4) p.accuse = t;
                else if (Math.random() < 0.5 && t != null) p.accuse = t;
            }
            return p;
        }
        function pubSusp(j) { let s = 0, n = 0; aliveIdx().forEach(L => { if (L !== j && S(L).kind !== 'user' && !isWolf(L)) { s += G.susp[L][j] || 0; n++; } }); return n ? s / n : 0; }
        function planText(i, p) {
            const parts = [];
            if (p.claim === '预言家') {
                parts.push(rnd(['我是预言家。', '我跳预言家。', '预言家在这，听我说。']));
                if (p.check != null) parts.push(`昨晚查了${tag(p.check)}，${p.wolf ? '是狼人，查杀！' : '是好人，金水。'}`);
            }
            if (p.claim === '猎人') parts.push('我是猎人，投我的话我会开枪带走一个。');
            if (p.claim === '女巫') parts.push(p.accuse != null ? `我是女巫，毒药已经交了，${tag(p.accuse)}。` : '我是女巫。');
            if (p.accuse != null && !(p.claim === '预言家' && p.check === p.accuse) && p.claim !== '女巫')
                parts.push(rnd([`我觉得${tag(p.accuse)}有问题，`, `${tag(p.accuse)}的发言不太对劲，`, `我比较怀疑${tag(p.accuse)}，`]) + rnd(['今天先出 TA。', '大家看着点。', '我这票给 TA。']));
            if (p.trust != null && p.claim !== '预言家') parts.push(`${tag(p.trust)}我觉得是好人。`);
            if (!parts.length) parts.push(rnd(['我没什么信息，先听后面的。', '目前看不出来，我再观察一下。', '过，等投票再说。']));
            return parts.join('');
        }
        function planBrief(p) {
            const a = [];
            if (p.claim === '预言家') a.push(`公开宣称自己是预言家${p.check != null ? `，说昨晚查验了${tag(p.check)}，结果是${p.wolf ? '狼人' : '好人'}` : ''}`);
            if (p.claim === '猎人') a.push('公开自己是猎人，警告别投你');
            if (p.claim === '女巫') a.push('公开自己是女巫' + (p.accuse != null ? `，说毒了${tag(p.accuse)}` : ''));
            if (p.accuse != null && p.claim !== '女巫') a.push(`表示怀疑${tag(p.accuse)}，建议投 TA`);
            if (p.trust != null) a.push(`表示${tag(p.trust)}像好人`);
            if (!a.length) a.push('说自己暂时没信息，先观察');
            return a.join('；');
        }
        function knowledge(i) {
            const r = S(i).role, k = [];
            if (r === '狼人') k.push(`你的狼队友：${wolfTeam().filter(j => j !== i).map(tag).join('、') || '无'}。你要伪装成好人`);
            if (r === '预言家') { const ck = G.checks[i] || {}; const ks = Object.keys(ck); if (ks.length) k.push('你的查验：' + ks.map(j => `${tag(+j)}是${ck[j] ? '狼人' : '好人'}`).join('，')); }
            if (r === '女巫' && G.witchSaw != null) k.push(`你知道第 1 夜被刀的是${tag(G.witchSaw)}`);
            return k.join('；');
        }

        async function aiSpeak(i, p, kind) {
            let t = '';
            const s = S(i);
            if (s.kind === 'char' && !G.ff && G.aiDay[i] !== G.day) {
                G.aiDay[i] = G.day;
                showSay(i, null);
                const today = G.log.filter(l => l.d === G.day && l.cls === 'sp').slice(-5).map(l => l.t.slice(0, 50)).join('\n');
                t = await api.aiAs(s.pid, `${kind === 'last' ? '你出局了，说一句遗言' : '轮到你发言'}。按「发言要点」用你的口吻说 1–2 句，40 字内，提到玩家用「N号」。只输出你说的话。`, {
                    ctx: `你是 ${tag(i)}，身份「${s.role}」（${s.role === '狼人' ? '绝不能暴露' : '除非要点里公开，否则保密'}）。${knowledge(i)}。\n存活：${aliveIdx().map(label).join('、')}。\n今天已有发言：\n${today || '（你第一个说）'}\n发言要点：${planBrief(p)}。`, maxTokens: 90,
                });
                chk();
                t = String(t || '').replace(/\n+/g, ' ').trim().slice(0, 90);
            }
            return t || planText(i, p);
        }

        /* ================= 主流程 ================= */
        async function start() {
            const n = Math.max(5, api.players.length);
            const roles = api.shuffle(ROLES[n].slice());
            const seats = api.players.map(p => ({ pid: p.id, name: p.name, kind: p.kind }));
            for (let k = 0; seats.length < n; k++) seats.push({ pid: 'npc' + k, name: NPC_NAMES[k], kind: 'npc' });
            const order = api.shuffle(seats.slice());
            G = { seats: order.map((s, i) => ({ ...s, role: roles[i], alive: true })), day: 1, log: [], notes: [], susp: {}, checks: {}, lastCheck: {}, claimed: {}, seerClaims: [], seerKnow: {},
                witch: { save: true, poison: true }, aiDay: {}, ff: false, over: false, pick: null, tally: null, heat: {}, poisoned: null, witchSaw: null, fakeClaim: null };
            G.seats.forEach((_, i) => { G.susp[i] = {}; G.seats.forEach((__, j) => { if (j !== i) G.susp[i][j] = Math.random() * 0.4; }); });
            frame(); phase(true); drawSeats(); drawLog();
            G.seats.forEach((s, i) => { if (s.kind !== 'npc') { api.infoP(s.pid, String(i + 1)); api.subP(s.pid, ''); } });
            const me = meIdx(), r = S(me).role;
            const card = api.secretFor(ME, `<div class="ww-rolec"><b>${r}</b><span>${RDESC[r]}</span>${r === '狼人' ? `<em>队友：${wolfTeam().filter(i => i !== me).map(label).join('、')}</em>` : ''}</div>`, { title: `你是 ${tag(me)} · 身份牌`, hint: '点一下查看身份，别让别人看到' });
            G.seats.forEach((s, i) => { if (s.kind === 'char') api.secretFor(s.pid, s.role); });
            Q('.ww-card').appendChild(card);
            mod('看看你的身份');
            log(`本局 ${n} 人：${Object.entries(ROLES[n].reduce((o, x) => { o[x] = (o[x] || 0) + 1; return o; }, {})).map(([k, v]) => k + v).join('、')}`, 'sys');
            ctl(`<div class="ga-actions"><button type="button" class="ga-btn" data-a="go">天黑请闭眼</button></div>`);
            for (;;) { const v = await wait(); chk(); if (v === 'go') break; }
            ctl(''); drawMine();
            for (;;) {
                await night(); if (await over()) return;
                await day(); if (await over()) return;
                G.day++;
                if (G.day > 14) { finish('狼人'); return; }
            }
        }

        async function night() {
            phase(true); G.speaking = null; G.tally = null; drawSeats(); Q('.ww-say').hidden = true; api.hideSay(); api.turnP(null);
            mod('天黑请闭眼'); log(`—— 第 ${G.day} 夜 ——`, 'ph');
            await sleep(700);
            const me = meIdx(), myRole = S(me).role, meAlive = S(me).alive;
            /* 狼人 */
            mod('狼人请睁眼');
            const wolves = wolvesAlive();
            const aiTarget = wolfChoice();
            let target = aiTarget;
            if (myRole === '狼人' && meAlive) {
                const mates = wolves.filter(i => i !== me);
                const sug = mates.length ? `队友 ${mates.map(tag).join('、')} 建议刀 ${tag(aiTarget)}` : `建议刀 ${tag(aiTarget)}`;
                const t = await pickSeat(i => S(i).alive && !isWolf(i), `${sug}。点一个人，今晚刀 TA`, '刀 TA', '听队友的');
                target = t == null ? aiTarget : t;
                if (mates.length) mates.forEach(w => { if (S(w).kind === 'char') api.subP(S(w).pid, ''); });
            } else await sleep(900);
            G.notes = G.notes.filter(x => !x.startsWith('今晚'));
            if (myRole === '狼人' && meAlive) G.notes.push(`今晚刀了${tag(target)}`);
            /* 预言家 */
            const seer = G.seats.findIndex(s => s.role === '预言家' && s.alive);
            if (seer >= 0) {
                mod('预言家请睁眼');
                let t;
                if (seer === me) {
                    t = await pickSeat(i => S(i).alive && i !== me && G.seerKnow[i] == null, '点一个人，查验 TA 的身份', '查验');
                    if (t != null) { G.seerKnow[t] = isWolf(t); G.notes.push(`${tag(t)}是${isWolf(t) ? '狼人' : '好人'}`); drawSeats(); drawMine(); await cont(`${tag(t)} 是${isWolf(t) ? '狼人' : '好人'}，知道了`); }
                } else {
                    const ck = G.checks[seer] = G.checks[seer] || {};
                    const pool = aliveIdx().filter(i => i !== seer && !(i in ck));
                    t = pool.length ? topSuspect(seer, pool) : null;
                    if (t != null) { ck[t] = isWolf(t); G.lastCheck[seer] = t; }
                    await sleep(800);
                }
            }
            /* 女巫 */
            let saved = false, poison = null;
            const witch = G.seats.findIndex(s => s.role === '女巫' && s.alive);
            if (witch >= 0) {
                mod('女巫请睁眼');
                if (G.day === 1) G.witchSaw = target;
                if (witch === me) {
                    if (G.witch.save) {
                        const v = await choose(`今晚 ${label(target)} 被刀了，用解药吗？`, [['no', '不救', 1], ['save', '用解药']]);
                        if (v === 'save') { saved = true; G.witch.save = false; G.notes.push(`第${G.day}夜救了${tag(target)}`); }
                    } else await cont('今晚有人被刀，你的解药已经用过了');
                    if (!saved && G.witch.poison) {
                        const p = await pickSeat(i => S(i).alive && i !== me, '要用毒药吗？点一个人毒 TA', '毒 TA', '不用');
                        if (p != null) { poison = p; G.witch.poison = false; G.notes.push(`第${G.day}夜毒了${tag(p)}`); }
                    }
                    drawMine();
                } else {
                    if (G.witch.save && (G.day === 1 || G.seerClaims.includes(target) && !isWolf(target)) && target !== witch) { saved = true; G.witch.save = false; }
                    else if (G.witch.save && target === witch && G.day === 1) { saved = true; G.witch.save = false; }
                    if (!saved && G.witch.poison) {
                        const pool = aliveIdx().filter(i => i !== witch);
                        const t = topSuspect(witch, pool);
                        if (t != null && suspicion(witch, t) >= 3.5) { poison = t; G.witch.poison = false; G.poisoned = t; }
                    }
                    await sleep(700);
                }
            }
            G.dead = [];
            if (target != null && !saved) G.dead.push({ i: target, how: 'wolf' });
            if (poison != null && !G.dead.some(d => d.i === poison)) G.dead.push({ i: poison, how: 'poison' });
            drawMine(); mod('天快亮了');
            await sleep(600);
        }
        function wolfChoice() {
            const goods = goodAlive();
            const realSeer = G.seerClaims.find(c => S(c).alive && !isWolf(c));
            if (realSeer != null) return realSeer;
            const claimed = goods.filter(i => G.claimedRole && G.claimedRole[i]);
            if (claimed.length) return rnd(claimed);
            // 刀大家都信任的好人（怀疑度低），带点随机
            let best = goods[0], bs = -1e9;
            goods.forEach(j => { const s = -pubSusp(j) + Math.random() * 1.2; if (s > bs) { bs = s; best = j; } });
            return best;
        }
        function kill(i) { S(i).alive = false; if (S(i).kind !== 'npc') { api.outP(S(i).pid, true); api.subP(S(i).pid, '出局'); } drawSeats(); }

        async function hunterShot(i, how) {
            if (S(i).role !== '猎人' || how === 'poison') return;
            const me = meIdx();
            let t;
            if (i === me) t = await pickSeat(j => S(j).alive && j !== me, '你是猎人，开枪带走一个人吗？', '开枪', '不开枪');
            else { t = topSuspect(i, aliveIdx().filter(j => j !== i)); if (t != null && suspicion(i, t) < 0.2 && Math.random() < 0.3) t = null; }
            if (t == null) { log(`${label(i)} 是猎人，没有开枪`, 'sys'); return; }
            showSay(i, `我是猎人，我带走${tag(t)}！`);
            log(`${label(i)} 亮出猎人身份，开枪带走了 ${label(t)}`, 'death');
            mod(`猎人开枪：${label(t)} 出局`);
            kill(t);
            await sleep(1000);
            await lastWords(t);
        }
        async function lastWords(i) {
            const me = meIdx();
            G.speaking = i; drawSeats();
            if (i === me) {
                const t = await userText('你出局了，留下遗言吧', '比如：我是好人，3号很可疑');
                if (t) { log(`${label(i)}（遗言）：${t}`, 'sp'); hear(i, parseUser(t, i)); }
            } else {
                const p = planFor(i);
                const t = await aiSpeak(i, p, 'last');
                showSay(i, t); log(`${label(i)}（遗言）：${t}`, 'sp'); hear(i, p);
                await sleep(1400);
            }
            G.speaking = null; drawSeats();
        }

        async function day() {
            phase(false);
            const ds = G.dead;
            if (!ds.length) { mod('天亮了，昨晚是平安夜'); log('天亮了，昨晚是平安夜', 'ph'); }
            else {
                mod(`天亮了，昨晚 ${ds.map(d => tag(d.i)).join('、')} 倒下了`);
                log(`天亮了，昨晚 ${ds.map(d => label(d.i)).join('、')} 倒下了`, 'death');
                ds.forEach(d => kill(d.i));
            }
            await sleep(900);
            for (const d of ds) { await hunterShot(d.i, d.how); if (checkWin()) return; }
            if (checkWin()) return;
            if (G.day === 1) for (const d of ds) await lastWords(d.i);
            /* 发言 */
            const live = aliveIdx();
            const startAt = ds.length ? (ds[0].i + 1) : Math.floor(Math.random() * G.seats.length);
            const order = live.slice().sort((a, b) => ((a - startAt + 99) % G.seats.length) - ((b - startAt + 99) % G.seats.length));
            mod(`从 ${tag(order[0])} 开始发言`);
            const me = meIdx();
            for (const i of order) {
                if (!S(i).alive) continue;
                G.speaking = i; drawSeats();
                if (S(i).kind !== 'npc') api.turnP(S(i).pid);
                if (i === me) {
                    mod('轮到你发言');
                    const t = await userText('轮到你发言（可以说「我是预言家，3号查杀」「我怀疑2号」）', '你的发言');
                    log(`${label(i)}：${t || '（过）'}`, 'sp');
                    if (t) { const p = parseUser(t, i); hear(i, p); if (p.accuse != null) G.heat[p.accuse] = (G.heat[p.accuse] || 0) + 1; }
                } else {
                    mod(`${label(i)} 发言`);
                    const p = planFor(i);
                    if (p.claim && p.claim !== '预言家') (G.claimedRole = G.claimedRole || {})[i] = p.claim;
                    const t = await aiSpeak(i, p, 'speak');
                    showSay(i, t); log(`${label(i)}：${t}`, 'sp'); hear(i, p);
                    if (p.accuse != null) G.heat[p.accuse] = (G.heat[p.accuse] || 0) + 1;
                    await sleep(G.ff ? 200 : 1500);
                }
            }
            G.speaking = null; api.turnP(null); drawSeats();
            /* 投票 */
            mod('请投票');
            const votes = {};
            G.seats.forEach((s, L) => {
                if (!s.alive || L === me) return;
                const pool = aliveIdx().filter(j => j !== L);
                if (isWolf(L)) {
                    const rs = G.seerClaims.find(c => S(c).alive && !isWolf(c));
                    const goods = pool.filter(j => !isWolf(j));
                    let best = goods[0], bs = -1e9;
                    goods.forEach(j => { const v = pubSusp(j) + (j === rs ? 3 : 0) + (G.heat[j] || 0) * 0.4 + Math.random() * 0.5; if (v > bs) { bs = v; best = j; } });
                    votes[L] = best;
                } else votes[L] = topSuspect(L, pool);
            });
            if (S(me).alive) {
                const t = await pickSeat(i => S(i).alive && i !== me, '点一个人投出去', '投 TA', '弃票');
                if (t != null) votes[me] = t;
            } else await sleep(600);
            G.tally = {};
            Object.values(votes).forEach(t => { if (t != null) G.tally[t] = (G.tally[t] || 0) + 1; });
            drawSeats();
            const detail = {};
            Object.entries(votes).forEach(([v, t]) => { if (t != null) (detail[t] = detail[t] || []).push(tag(+v)); });
            log('投票：' + Object.keys(detail).map(t => `${tag(+t)} ← ${detail[t].join(' ')}`).join('；'), 'vote');
            const mx = Math.max(0, ...Object.values(G.tally));
            const tops = Object.keys(G.tally).filter(k => G.tally[k] === mx).map(Number);
            G.heat = {};
            if (!mx || tops.length > 1) {
                mod('平票，今天没有人出局'); log('平票，没有人出局', 'sys');
                await cont('进入黑夜');
                return;
            }
            const out = tops[0];
            mod(`${label(out)} 被投出局`); log(`${label(out)} 被投票出局`, 'death');
            // 投错人的会被怀疑（之后才知道，这里不公开身份，只让看过发言的人稍微更信任投出者的对手）
            kill(out);
            await sleep(800);
            await lastWords(out);
            await hunterShot(out, 'vote');
            if (!checkWin()) await cont('进入黑夜');
        }

        function checkWin() { const w = wolvesAlive().length, g = goodAlive().length; return !w ? '好人' : w >= g ? '狼人' : null; }
        async function over() { const w = checkWin(); if (!w) return false; finish(w); return true; }
        function finish(side) {
            G.over = true; G.pick = null; G.tally = null; drawSeats(); api.turnP(null);
            const me = meIdx(), myWin = (side === '狼人') === isWolf(me);
            const winners = G.seats.filter(s => s.kind !== 'npc' && ((side === '狼人') === (s.role === '狼人'))).map(s => s.pid);
            const st = api.store.get('stats', { n: 0, w: 0 }); st.n++; if (myWin) st.w++; api.store.set('stats', st);
            log(`游戏结束：${side}阵营胜利`, 'ph');
            mod(`${side}阵营胜利`);
            const sp = G.seats.find(s => s.kind === 'char' && s.alive) || G.seats.find(s => s.kind === 'char');
            if (sp) api.sayAs(sp.pid, (side === '狼人') === (sp.role === '狼人') ? rnd(['赢了，配合得不错。', '这局是我们的。']) : rnd(['下一局我一定认出来。', '藏得真好……']));
            const order = [...G.seats.keys()].sort((a, b) => ((side === '狼人') !== isWolf(a)) - ((side === '狼人') !== isWolf(b)) || a - b);
            api.result({
                winners, win: myWin,
                title: `${side}阵营胜利`, sub: `你是 ${tag(me)} ${S(me).role} · ${myWin ? '你赢了' : '你输了'} · 共 ${G.day} 天`,
                ranking: order.filter(i => S(i).kind !== 'npc').map(i => ({ id: S(i).pid, text: `${tag(i)} ${S(i).role}${S(i).alive ? '' : ' · 出局'}` })),
                html: `<div class="ww-sum">${G.seats.map((s, i) => `<span class="${s.alive ? '' : 'd'}${s.role === '狼人' ? ' w' : ''}"><i>${i + 1}</i>${esc(s.kind === 'user' ? '你' : s.name)}<b>${s.role}</b></span>`).join('')}</div>
<details class="ww-full"><summary>本局记录</summary>${G.log.map(l => `<div class="ww-l ${l.cls}">${esc(l.t)}</div>`).join('')}</details>`,
                again: () => menu(), againText: '再来一局',
            });
        }

        el.addEventListener('click', e => {
            const t = e.target;
            const seat = t.closest('[data-seat]');
            if (seat && G && G.pick) { const i = +seat.dataset.seat; if (G.pick.ok(i)) { G.pick.sel = i; drawSeats(); const b = Q('[data-a=ok]'); if (b) b.disabled = false; } return; }
            const a = t.closest('[data-a]'); if (!a || a.disabled) return;
            const k = a.dataset.a;
            if (k === 'start') { start().catch(err => { if (err !== 'x') console.error('[狼人杀]', err); }); return; }
            if (k === 'ff') { if (G) { G.ff = !G.ff; a.classList.toggle('on', G.ff); a.textContent = G.ff ? '快进中' : '快进'; } return; }
            if (k === 'log') { el.classList.toggle('ww-logopen'); return; }
            fire(k);
        });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('.ww-in')) { e.preventDefault(); fire('say'); } });
        menu();
        return () => { pend = null; };
    },
});
})();

/* ===== 53_truth.js ===== */
// 游戏厅 · 真心话大冒险：转盘转到谁，谁就选真心话或大冒险。2–8 人。
// 你：自己选、自己作答（打字）；角色：你可以替 TA 选，也可以让 TA 自己选，TA 用自己的口吻回答 / 表演（每轮最多调一次模型）。
(function () {
'use strict';
if (!window.GA) return;

const TRUTH = [
    '你最近一次哭是因为什么？', '说一件你从没告诉过别人的小事。', '在场的人里，你第一印象最差的是谁？为什么？',
    '你做过最丢脸的一件事是什么？', '你现在最想见的人是谁？', '你有没有偷偷喜欢过身边的人？',
    '你最害怕失去的东西是什么？', '如果可以重来一天，你想重来哪一天？', '你说过最大的一个谎是什么？',
    '你觉得自己最大的缺点是什么？', '在场谁最可能成为你的知己？', '你最近一次心动是什么时候？',
    '你有什么奇怪的小习惯？', '你最后悔没说出口的一句话是什么？', '你理想中的另一半是什么样子？',
    '你偷偷羡慕过在场的谁？羡慕什么？', '你最近一次撒谎是对谁？', '你最想删掉的一段记忆是什么？',
    '如果只能带一个人去荒岛，你带在场的谁？', '你觉得自己哪一点最迷人？', '你做过最冲动的一件事是什么？',
    '你最近在烦恼什么？', '对你影响最大的一个人是谁？', '说出在场每个人给你的一个印象词。',
    '你小时候最想成为什么样的人？', '你最不想被别人知道的爱好是什么？', '你吃过最难吃的东西是什么？',
    '你有没有对在场的人说过违心的话？', '你最近一次失眠在想什么？', '你觉得自己是个容易被看穿的人吗？',
    '你收到过最难忘的礼物是什么？', '你最想对十年前的自己说什么？', '你曾经为谁做过最傻的事？',
    '你觉得在场谁最会装？', '你认为爱情里最重要的是什么？', '你上一次真正生气是因为什么？',
];
const DARE = [
    '用最肉麻的语气对 {X} 说一句话。', '学一种动物叫三声。', '用三个词夸一夸 {X}。',
    '模仿 {X} 平时说话的样子说一句话。', '即兴编一句情诗送给 {X}。', '用撒娇的语气说「我错了」。',
    '用播音腔念一句你今天说过的话。', '给自己起一个霸气的外号并解释。', '对 {X} 说一句你平时不好意思说的话。',
    '用一句话向大家推销你自己。', '假装你是天气预报员，播报一下此刻的心情。', '用三句话讲一个恐怖故事。',
    '模仿一个你认识的人的口头禅。', '说一句土味情话给 {X}。', '假装接到了中大奖的电话，说出你的反应。',
    '用古风的方式向 {X} 告白一句。', '唱一句你最近单曲循环的歌词。', '夸自己三句，不许谦虚。',
    '用「喵」结尾说完接下来的三句话。', '向 {X} 认真道个歉，理由随便编。', '用一句话吐槽一下自己。',
    '假装你是导游，介绍一下这个房间。', '用 {X} 的口吻夸你自己一句。', '说一个你会的冷笑话。',
];
const L = {
    spin: ['转起来！', '看看转到谁。', '心跳加速了。'],
    react: ['哈哈，这个回答我记住了。', '真的假的？', '好坦诚，给你点个赞。', '可以可以，过关。', '这也太敢说了吧。'],
    skip: ['怂了怂了。', '这就不敢了？', '记一次，下次可跑不掉。'],
    tAns: ['这个嘛……好吧，我说实话，确实有过。', '你们非要问的话……我承认。', '这个问题有点难，但我会认真回答：是的。'],
    dAns: ['好吧好吧，我做——（清清嗓子）完成了！', '看好了，我只做一次。', '这点小事难不倒我。'],
};

const ICON = '<rect x="3.5" y="4" width="8" height="12" rx="1.5"/><rect x="12.5" y="8" width="8" height="12" rx="1.5"/><path d="M7.5 8.5v3M7.5 13.5h.01M15 12l3 4M18 12l-3 4"/>';
const IC = {
    spin: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4.5h-4.5"/>',
    end: '<path d="M6 6l12 12M18 6L6 18"/>',
};

GA.reg({
    id: 'truth', name: '真心话大冒险', desc: '转到谁，谁就选真心话或大冒险', icon: ICON, order: 53, group: 'party',
    players: { min: 2, max: 8, note: '转盘随机转到谁，谁就选真心话或大冒险' },
    mount(el, api) {
        const { esc, svg } = api;
        const P = api.players;
        let tally = {};     // id -> { t, d, s }
        let R = null;       // 当前一轮
        let round = 0, hist = [], angle = 0, busy = false, token = 0;
        let usedT = [], usedD = [];
        const tl = id => (tally[id] = tally[id] || { t: 0, d: 0, s: 0 });
        const who = p => p.kind === 'user' ? '你' : p.name;
        const others = p => P.filter(x => x.id !== p.id);

        const draw = (bank, used) => {
            let pool = bank.filter(q => !used.includes(q));
            if (!pool.length) { used.length = 0; pool = bank.slice(); }
            const q = api.rnd(pool); used.push(q); return q;
        };
        const fill = (q, p) => q.replace(/\{X\}/g, () => api.rnd(others(p)).name);

        function layout() {
            const n = P.length;
            const seats = P.map((p, i) => {
                const a = (i / n) * Math.PI * 2 - Math.PI / 2;
                const x = 50 + Math.cos(a) * 39, y = 50 + Math.sin(a) * 39;
                return `<div class="td-seat" data-p="${esc(p.id)}" style="left:${x}%;top:${y}%">${api.avatarP(p.id)}<b>${esc(who(p))}</b></div>`;
            }).join('');
            el.innerHTML = `<div class="td-wrap">
  <div class="td-top"><b data-rd>真心话大冒险</b><button type="button" class="td-end" data-td="end">结束</button></div>
  <div class="td-ringbox"><div class="td-ring" data-ring><div class="td-circle"></div>${seats}<div class="td-needle" data-needle><i></i></div><div class="td-hub"></div></div></div>
  <div class="td-card" data-card></div>
</div>`;
        }
        function setCard(html) { const c = el.querySelector('[data-card]'); if (c) { c.innerHTML = html; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } }
        function idle() {
            R = null; busy = false;
            api.turnP(null);
            setCard(`<div class="td-idle"><div class="td-big">${round ? `第 ${round} 轮结束` : '准备好了吗'}</div><div class="td-sub">${P.length} 人 · 转到谁，谁就选真心话或大冒险</div><button type="button" class="ga-btn td-spin" data-td="spin">${svg(IC.spin)}<span>${round ? '下一轮' : '转一下'}</span></button></div>`);
        }
        function setRound() { const x = el.querySelector('[data-rd]'); if (x) x.textContent = `第 ${round} 轮`; }
        function pickTarget() {
            // 随机，但同一个人不会连续被转到三次
            let pool = P.slice();
            if (hist.length >= 2 && hist[hist.length - 1] === hist[hist.length - 2]) pool = pool.filter(p => p.id !== hist[hist.length - 1]);
            return api.rnd(pool);
        }
        async function spin() {
            if (busy) return;
            busy = true; round++; setRound();
            const my = ++token;
            const t = pickTarget(); hist.push(t.id); if (hist.length > 6) hist.shift();
            const i = P.indexOf(t), n = P.length;
            const target = (i / n) * 360;
            const curMod = ((angle % 360) + 360) % 360;
            angle += 720 + ((target - curMod + 360) % 360);
            el.querySelectorAll('.td-seat').forEach(x => x.classList.remove('hit'));
            const nd = el.querySelector('[data-needle]');
            if (nd) nd.style.transform = `rotate(${angle}deg)`;
            setCard(`<div class="td-idle"><div class="td-big">转呀转……</div><div class="td-sub">${esc(api.rnd(L.spin))}</div></div>`);
            api.turnP(null);
            await api.sleep(1700);
            if (!api.alive() || my !== token) return;
            el.querySelector(`.td-seat[data-p="${CSS.escape(t.id)}"]`)?.classList.add('hit');
            api.turnP(t.id);
            R = { p: t, kind: null, q: '' };
            busy = false;
            if (t.kind === 'user') {
                setCard(`<div class="td-ask"><div class="td-big">转到你了</div><div class="td-sub">选一个</div><div class="td-two"><button type="button" class="ga-btn ghost" data-td="pick" data-k="t">真心话</button><button type="button" class="ga-btn" data-td="pick" data-k="d">大冒险</button></div></div>`);
            } else {
                setCard(`<div class="td-ask"><div class="td-big">转到 ${esc(t.name)}</div><div class="td-sub">替 TA 选，或者让 TA 自己选</div><div class="td-two"><button type="button" class="ga-btn ghost" data-td="pick" data-k="t">真心话</button><button type="button" class="ga-btn ghost" data-td="pick" data-k="d">大冒险</button></div><button type="button" class="ga-btn td-self" data-td="pick" data-k="self">让 ${esc(t.name)} 自己选</button></div>`);
            }
        }
        const tag = k => `<span class="td-tag">${k === 't' ? '真心话' : '大冒险'}</span>`;
        async function pick(k) {
            if (!R || R.kind || busy) return;
            const p = R.p;
            if (k === 'self') k = Math.random() < 0.55 ? 't' : 'd';
            R.kind = k;
            R.q = fill(k === 't' ? draw(TRUTH, usedT) : draw(DARE, usedD), p);
            if (p.kind === 'user') {
                setCard(`<div class="td-q">${tag(k)}<div class="td-qt">${esc(R.q)}</div>
  <textarea class="td-in" data-ans rows="2" maxlength="200" placeholder="${k === 't' ? '写下你的真心话' : '写下你怎么做的（可不写）'}"></textarea>
  <div class="td-two"><button type="button" class="ga-btn ghost" data-td="skip">做不到</button><button type="button" class="ga-btn" data-td="done">${k === 't' ? '说完了' : '完成了'}</button></div>
  <button type="button" class="td-link" data-td="swap">换一题</button></div>`);
                return;
            }
            // 角色作答
            busy = true;
            const my = token;
            setCard(`<div class="td-q">${tag(k)}<div class="td-qt">${esc(R.q)}</div><div class="td-ans wait"><span class="ga-dots"><i></i><i></i><i></i></span></div></div>`);
            api.thinkAs(p.id);
            const names = others(p).map(o => o.kind === 'user' ? `${o.name}（真人）` : o.name).join('、');
            const task = k === 't'
                ? `你们在玩真心话大冒险，你选了真心话。问题：「${R.q}」\n用你本人的口吻、按你的人设真实回答，可以害羞、嘴硬或坦白，60 字以内。只说回答本身。`
                : `你们在玩真心话大冒险，你选了大冒险。任务：「${R.q}」\n用你本人的口吻、按你的人设把这个任务做出来（直接说出你要说的话 / 你的表演台词），60 字以内。不要旁白。`;
            const t = await api.aiAs(p.id, task, { ctx: `在场的人：${names}。现在是第 ${round} 轮。`, maxTokens: 160, quiet: true });
            if (!api.alive() || my !== token || !R) return;
            const ans = (t || api.rnd(k === 't' ? L.tAns : L.dAns)).replace(/\s+/g, ' ').trim().slice(0, 160);
            R.ans = ans; busy = false;
            tl(p.id)[k]++;
            api.sayAs(p.id, ans);
            api.subP(p.id, k === 't' ? '真心话' : '大冒险');
            setCard(`<div class="td-q">${tag(k)}<div class="td-qt">${esc(R.q)}</div><div class="td-ans"><div class="td-who">${api.avatarP(p.id)}<b>${esc(p.name)}</b></div><p>${esc(ans)}</p></div>
  <button type="button" class="ga-btn" data-td="spin">${svg(IC.spin)}<span>下一轮</span></button></div>`);
        }
        async function userDone(skip) {
            if (!R || !R.kind || busy) return;
            const p = R.p, k = R.kind;
            const ans = (el.querySelector('[data-ans]')?.value || '').trim().slice(0, 200);
            if (!skip && k === 't' && !ans) { api.toast('写一句真心话再提交'); el.querySelector('[data-ans]')?.focus(); return; }
            busy = true;
            const my = token;
            if (skip) tl(p.id).s++; else tl(p.id)[k]++;
            api.subP(p.id, skip ? '跳过' : k === 't' ? '真心话' : '大冒险');
            setCard(`<div class="td-q">${tag(k)}<div class="td-qt">${esc(R.q)}</div>${ans && !skip ? `<div class="td-ans me"><div class="td-who">${api.avatarP('me')}<b>你</b></div><p>${esc(ans)}</p></div>` : `<div class="td-sub td-skip">${skip ? '你选择了跳过' : '你完成了大冒险'}</div>`}
  <div class="td-react" data-react></div>
  <button type="button" class="ga-btn" data-td="spin" disabled>${svg(IC.spin)}<span>下一轮</span></button></div>`);
            // 一个角色来评价（一次模型）
            const c = api.rnd(api.chars);
            api.thinkAs(c.id);
            const task = skip
                ? `你们在玩真心话大冒险，${p.name} 抽到${k === 't' ? '真心话' : '大冒险'}「${R.q}」，但选择了跳过。用你的口吻起哄或调侃一句，20 字以内。`
                : k === 't'
                    ? `你们在玩真心话大冒险，${p.name} 回答了真心话「${R.q}」，回答是：「${ans}」。用你的口吻回应一句（追问、起哄、感动都行），30 字以内。`
                    : `你们在玩真心话大冒险，${p.name} 完成了大冒险「${R.q}」${ans ? `，TA 说：「${ans}」` : ''}。用你的口吻回应一句，30 字以内。`;
            const t = await api.aiAs(c.id, task, { maxTokens: 100, quiet: true });
            if (!api.alive() || my !== token) return;
            const line = t || api.rnd(skip ? L.skip : L.react);
            api.sayAs(c.id, line);
            const rc = el.querySelector('[data-react]');
            if (rc) rc.innerHTML = `<div class="td-who">${api.avatarP(c.id)}<b>${esc(c.name)}</b></div><p>${esc(line)}</p>`;
            busy = false;
            const nb = el.querySelector('[data-td=spin]'); if (nb) nb.disabled = false;
        }
        function end() {
            token++; busy = false;
            const rank = P.map(p => ({ p, x: tl(p.id) })).sort((a, b) => (b.x.t + b.x.d) - (a.x.t + a.x.d) || a.x.s - b.x.s);
            const o = {
                winners: [], title: round ? '今晚就玩到这儿' : '还没开始呢', sub: `一共玩了 ${round} 轮`,
                ranking: rank.map(r => ({ id: r.p.id, text: `真心话 ${r.x.t} · 大冒险 ${r.x.d}${r.x.s ? ` · 跳过 ${r.x.s}` : ''}` })),
                again: restart, againText: '再玩一场',
            };
            if (!api.multi) o.win = null;
            api.result(o);
        }
        function restart() {
            tally = {}; round = 0; hist = []; R = null; busy = false; token++;
            P.forEach(p => api.subP(p.id, ''));
            layout(); idle();
            api.sayAs(api.chars[0].id, api.rnd(['来吧，谁先被转到谁倒霉。', '今晚谁都别想逃。', '我准备好说真心话了……才怪。']));
        }

        const onClick = e => {
            const b = e.target.closest('[data-td]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.td;
            if (a === 'spin') spin();
            else if (a === 'pick') pick(b.dataset.k);
            else if (a === 'done') userDone(false);
            else if (a === 'skip') userDone(true);
            else if (a === 'swap') { if (R && R.kind && !busy) { const k = R.kind; R.kind = null; pick(k); } }
            else if (a === 'end') end();
        };
        el.addEventListener('click', onClick);
        restart();
        return () => { token++; el.removeEventListener('click', onClick); };
    },
});
})();

/* ===== 54_minute.js ===== */
// 游戏厅 · 一分钟挑战：每轮一道 60 秒限时任务（列举类 / 速算），人人轮流上场，按答对数计分。2–8 人。
// 你：倒计时内飞快打字；列举题本地词表先判，别的类别词表里的直接不算，词表外的回合结束时让模型按类别严格判一次（失败则一律不算）。
// 角色：每个角色每轮一次模型调用（JSON：答案列表 + 一句话），本地词表校验，词表外的交模型严格判（失败不算）；速算题角色完全本地模拟。
(function () {
'use strict';
if (!window.GA) return;

const LISTS = [
    { q: '说出十种动物', k: '动物', w: '猫 狗 老虎 狮子 大象 长颈鹿 熊猫 猴子 兔子 老鼠 牛 马 羊 猪 鸡 鸭 鹅 狼 狐狸 熊 鹿 斑马 河马 犀牛 袋鼠 考拉 企鹅 海豚 鲸鱼 鲨鱼 乌龟 青蛙 蛇 鳄鱼 蜥蜴 松鼠 刺猬 骆驼 驴 孔雀 老鹰 鹦鹉 燕子 麻雀 鸽子 天鹅 猫头鹰 蝙蝠 蜜蜂 蝴蝶 蚂蚁 蜘蛛 螃蟹 龙虾 章鱼 金鱼 豹子 猎豹 水獭 浣熊 仓鼠 羊驼 树懒 海豹 海狮 北极熊 黑猩猩 大猩猩 狒狒 鸵鸟 火烈鸟 啄木鸟 蜗牛 蚯蚓 蚊子 苍蝇 蜻蜓 水母 海星 牦牛 豪猪 鳄 鸡仔' },
    { q: '说出十种水果', k: '水果', w: '苹果 香蕉 橘子 橙子 梨 葡萄 西瓜 草莓 桃子 樱桃 芒果 菠萝 荔枝 龙眼 桂圆 柚子 柠檬 猕猴桃 火龙果 榴莲 山竹 哈密瓜 蓝莓 石榴 李子 杏 枇杷 椰子 甘蔗 杨梅 柿子 枣 木瓜 百香果 牛油果 无花果 杨桃 黄桃 车厘子 青提 提子 金桔 蛇果 菠萝蜜 番石榴 莲雾 释迦 桑葚 覆盆子 红毛丹 柑 芭乐 葡萄柚 西梅 蔓越莓' },
    { q: '说出十种蔬菜', k: '蔬菜', w: '白菜 青菜 菠菜 芹菜 生菜 韭菜 萝卜 胡萝卜 土豆 番茄 西红柿 黄瓜 茄子 辣椒 青椒 洋葱 大蒜 生姜 葱 南瓜 冬瓜 丝瓜 苦瓜 西葫芦 豆角 四季豆 豌豆 毛豆 玉米 蘑菇 香菇 金针菇 木耳 莲藕 山药 芋头 红薯 西兰花 花菜 卷心菜 包菜 莴笋 竹笋 芦笋 秋葵 空心菜 油麦菜 香菜 茼蒿 豆芽 荷兰豆 紫甘蓝 芥蓝 菜心 娃娃菜 黄豆芽 甜菜' },
    { q: '说出十个国家', k: '国家', w: '中国 美国 英国 法国 德国 日本 韩国 朝鲜 俄罗斯 意大利 西班牙 葡萄牙 荷兰 比利时 瑞士 瑞典 挪威 芬兰 丹麦 冰岛 波兰 希腊 土耳其 埃及 印度 泰国 越南 老挝 缅甸 柬埔寨 新加坡 马来西亚 印度尼西亚 菲律宾 澳大利亚 新西兰 加拿大 墨西哥 巴西 阿根廷 智利 秘鲁 哥伦比亚 古巴 南非 尼日利亚 肯尼亚 埃塞俄比亚 摩洛哥 伊朗 伊拉克 以色列 沙特阿拉伯 阿联酋 巴基斯坦 孟加拉国 尼泊尔 蒙古 哈萨克斯坦 乌克兰 奥地利 匈牙利 捷克 爱尔兰 卡塔尔' },
    { q: '说出十座中国城市', k: '中国城市', w: '北京 上海 广州 深圳 天津 重庆 成都 杭州 南京 武汉 西安 长沙 郑州 青岛 大连 厦门 苏州 无锡 宁波 合肥 福州 济南 沈阳 长春 哈尔滨 昆明 贵阳 南宁 海口 三亚 拉萨 乌鲁木齐 兰州 西宁 银川 呼和浩特 太原 石家庄 南昌 珠海 东莞 佛山 温州 桂林 洛阳 开封 扬州 绍兴 丽江 大理 香港 澳门 台北 烟台 威海 泉州 汕头 秦皇岛 承德 敦煌' },
    { q: '说出十种颜色', k: '颜色', w: '红色 橙色 黄色 绿色 青色 蓝色 紫色 黑色 白色 灰色 粉色 棕色 咖啡色 金色 银色 米色 卡其色 天蓝色 深蓝色 藏青色 墨绿色 草绿色 橄榄绿 玫红色 酒红色 枣红色 桃红色 橘黄色 柠檬黄 土黄色 浅灰色 象牙白 乳白色 宝蓝色 湖蓝色 薄荷绿 薰衣草紫 珊瑚色 青柠色 驼色 杏色 赭石色 靛蓝 洋红 朱红 品红 绛紫 姜黄 雾霾蓝' },
    { q: '说出十种运动', k: '运动', w: '跑步 游泳 篮球 足球 排球 乒乓球 羽毛球 网球 棒球 高尔夫 橄榄球 冰球 滑雪 滑冰 滑板 冲浪 拳击 跆拳道 柔道 空手道 摔跤 击剑 射箭 射击 举重 体操 跳水 跳高 跳远 马拉松 骑行 自行车 赛车 攀岩 登山 徒步 瑜伽 普拉提 太极拳 武术 蹦极 跳绳 踢毽子 保龄球 台球 桌球 壁球 手球 曲棍球 帆船 皮划艇 赛艇 铁人三项 健身 舞蹈 花样滑冰 马术 飞盘 跑酷' },
    { q: '说出十种乐器', k: '乐器', w: '钢琴 吉他 小提琴 大提琴 中提琴 低音提琴 贝斯 架子鼓 鼓 长笛 短笛 单簧管 双簧管 萨克斯 小号 长号 圆号 大号 口琴 手风琴 竖琴 尤克里里 电子琴 管风琴 二胡 古筝 琵琶 笛子 箫 唢呐 扬琴 古琴 葫芦丝 马头琴 编钟 锣 镲 木鱼 三角铁 沙锤 手鼓 非洲鼓 木琴 马林巴 钢片琴 班卓琴 曼陀林 风笛 埙 笙 阮 柳琴 中阮 巴松管 铃鼓' },
    { q: '说出十种交通工具', k: '交通工具', w: '汽车 公交车 出租车 地铁 火车 高铁 动车 飞机 轮船 自行车 电动车 摩托车 三轮车 卡车 货车 救护车 消防车 警车 拖拉机 直升机 热气球 飞艇 游艇 帆船 快艇 潜水艇 皮划艇 独木舟 滑板车 平衡车 缆车 轻轨 有轨电车 马车 牛车 雪橇 火箭 宇宙飞船 磁悬浮 渡轮 邮轮 房车 吉普车 跑车 大巴 校车 黄包车 人力车 滑翔机 筏子 轿子 共享单车 网约车 电瓶车' },
    { q: '说出十样厨房里的东西', k: '厨房用品', w: '锅 炒锅 平底锅 高压锅 电饭煲 蒸锅 菜刀 砧板 菜板 勺子 汤勺 锅铲 筷子 碗 盘子 碟子 杯子 冰箱 微波炉 烤箱 燃气灶 抽油烟机 洗碗机 水槽 洗洁精 抹布 保鲜膜 保鲜盒 调料瓶 盐 糖 酱油 醋 料酒 蚝油 胡椒 擀面杖 打蛋器 削皮刀 漏勺 刨丝器 榨汁机 豆浆机 电水壶 水壶 茶壶 围裙 隔热手套 开瓶器 剪刀 锅盖 蒸笼 铲子 刀架 碗柜 垃圾桶 咖啡机 面包机 空气炸锅 叉子' },
    { q: '说出十种花', k: '花', w: '玫瑰 月季 牡丹 芍药 菊花 荷花 莲花 兰花 梅花 桃花 樱花 杏花 梨花 茉莉 栀子花 桂花 百合 郁金香 向日葵 康乃馨 满天星 薰衣草 紫罗兰 风信子 水仙 蒲公英 牵牛花 喇叭花 杜鹃 映山红 茶花 山茶花 海棠 丁香 迎春花 绣球 鸢尾 君子兰 仙人掌 昙花 睡莲 腊梅 紫薇 木棉 凤仙花 鸡冠花 虞美人 罂粟 勿忘我 格桑花 曼陀罗 彼岸花 蝴蝶兰 三角梅 夜来香 含羞草 金银花 石榴花 油菜花' },
    { q: '说出十种零食', k: '零食', w: '薯片 饼干 巧克力 糖果 果冻 瓜子 花生 开心果 杏仁 核桃 腰果 夏威夷果 碧根果 牛肉干 猪肉脯 鱿鱼丝 海苔 辣条 虾条 爆米花 棉花糖 口香糖 棒棒糖 话梅 果脯 蜜饯 山楂片 冰淇淋 雪糕 冰棍 蛋糕 面包 蛋挞 薯条 锅巴 虾片 威化 曲奇 奥利奥 麻花 沙琪玛 雪饼 仙贝 旺仔小馒头 QQ糖 跳跳糖 葡萄干 红枣 鸭脖 凤爪 鸡爪 豆干 卤蛋 年糕 方便面 干脆面 酸奶 奶片 牛轧糖 麦丽素' },
];
const MATH = { q: '60 秒速算', k: '速算', math: true };
const L = {
    start: ['一分钟，够我发挥了。', '倒计时一开始，脑子就会空白吧……', '来比比谁手速快。'],
    done: ['时间到！我尽力了。', '差一点点就更多了。', '这一轮我状态还行吧？'],
    math: ['算数？小意思。', '让我想想……好了。', '数字我还是挺拿手的。'],
};
const norm = s => String(s || '').replace(/[\s，,。.、！!？?；;：:"'“”‘’（）()【】\[\]<>《》]/g, '').toLowerCase();

GA.reg({
    id: 'minute', name: '一分钟挑战', desc: '60 秒限时，看谁说得多', order: 54, group: 'party',
    icon: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 3h4M18 6l1.5-1.5"/>',
    players: { min: 2, max: 8, note: '每轮一道 60 秒任务，所有人轮流上场' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        const SEC = () => window.__gaMinuteSec || 60;
        let rounds = api.store.get('rounds', 2), total = {}, round = 0, task = null, order = [], ti = 0, token = 0, timer = null, used = [];
        let U = null; // 你回合中的状态
        const who = p => p.kind === 'user' ? '你' : p.name;
        const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };

        function menu() {
            token++; stopTimer();
            const rec = api.store.get('rec', { n: 0, best: 0 });
            el.innerHTML = `<div class="mg-menu">
  <div class="mg-prev">60<small style="font-size:13px;font-weight:600;margin-left:2px">s</small></div>
  <div class="mg-mt">一分钟挑战</div>
  <div class="mg-ms">每轮一道限时任务：列举、速算……<br>${P.length} 人轮流上场，60 秒内答对越多分越高</div>
  <div class="mg-lab">轮数</div>
  <div class="mg-seg">${[1, 2, 3].map(n => `<button type="button" data-mn="rounds" data-n="${n}" class="${n === rounds ? 'on' : ''}">${n} 轮</button>`).join('')}</div>
  <button type="button" class="ga-btn mg-go" data-mn="go">开始挑战</button>
  <div class="mg-rec">${rec.n ? `已玩 ${rec.n} 场 · 你的单轮最佳 ${rec.best} 个` : '先打字的手速很重要'}</div>
</div>`;
            api.turnP(null);
        }
        function scoreHTML(cur) {
            return `<div class="mg-score">${P.map(p => `<div class="mg-sc${p.id === cur ? ' cur' : ''}">${api.avatarP(p.id)}<span>${esc(who(p))}</span><b>${total[p.id] || 0}</b></div>`).join('')}</div>`;
        }
        function frame(cur) {
            el.innerHTML = `<div class="mg-wrap"><div class="mg-top"><div class="mg-tl"><b>第 ${round}/${rounds} 轮 · ${esc(task.q)}</b></div><button type="button" class="mg-end" data-mn="end">结束</button></div>${scoreHTML(cur)}<div class="mg-card in" data-card></div></div>`;
            P.forEach(p => api.infoP(p.id, String(total[p.id] || 0)));
        }
        const card = () => el.querySelector('[data-card]');
        function pickTask() {
            const pool = LISTS.filter(t => !used.includes(t.q));
            let t = (Math.random() < 0.22 && !used.includes(MATH.q)) ? MATH : api.rnd(pool.length ? pool : LISTS);
            used.push(t.q); return t;
        }
        function newRound() {
            round++;
            if (round > rounds) return finish();
            task = pickTask();
            order = P.slice(); ti = 0;
            // 每轮换一个人先上
            for (let i = 0; i < (round - 1) % P.length; i++) order.push(order.shift());
            nextTurn();
        }
        function nextTurn() {
            stopTimer();
            if (ti >= order.length) return roundEnd();
            const p = order[ti];
            frame(p.id); api.turnP(p.id);
            const c = card();
            c.innerHTML = `<div class="mg-who">${api.avatarP(p.id)}<b>${esc(who(p))} 上场</b></div><span class="mg-tag">${esc(task.k)}</span><div class="mg-big" style="margin-top:12px">${esc(task.q)}</div><div class="mg-sub">${task.math ? '60 秒内答对越多越好' : '60 秒内说得越多越好，重复不算'}</div>
  <button type="button" class="ga-btn" data-mn="turn">${p.kind === 'user' ? '准备好了，开始' : `看 ${esc(p.name)} 的表现`}</button>`;
        }
        function clock(left) { return `<div class="mn-clock${left <= 10 ? ' low' : ''}"><b data-left>${left}</b><span>秒</span></div><div class="mn-bar"><i data-bar style="width:${left / SEC() * 100}%"></i></div>`; }
        function tick(onEnd) {
            const end = Date.now() + SEC() * 1000, my = token;
            timer = setInterval(() => {
                if (!api.alive() || my !== token) { stopTimer(); return; }
                const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
                const b = el.querySelector('[data-left]'), bar = el.querySelector('[data-bar]');
                if (b) { b.textContent = left; b.parentNode.classList.toggle('low', left <= 10); }
                if (bar) bar.style.width = Math.max(0, (end - Date.now()) / (SEC() * 1000) * 100) + '%';
                if (left <= 0) { stopTimer(); onEnd(); }
            }, 200);
        }
        /* ---------- 你的回合 ---------- */
        function newMath() {
            const t = Math.random();
            let a, b, s, v;
            if (t < .4) { a = 10 + (Math.random() * 80 | 0); b = 10 + (Math.random() * 80 | 0); s = `${a} + ${b}`; v = a + b; }
            else if (t < .7) { a = 30 + (Math.random() * 70 | 0); b = 5 + (Math.random() * (a - 5) | 0); s = `${a} − ${b}`; v = a - b; }
            else { a = 2 + (Math.random() * 11 | 0); b = 2 + (Math.random() * 11 | 0); s = `${a} × ${b}`; v = a * b; }
            return { s, v };
        }
        function userTurn() {
            const my = ++token;
            U = { got: [], wait: [], bad: [], q: task.math ? newMath() : null, right: 0, wrong: 0 };
            const c = card();
            c.innerHTML = `${clock(SEC())}<div class="mg-big" style="margin-top:10px" data-q>${esc(task.math ? U.q.s + ' = ?' : task.q)}</div>
  <div class="mg-row"><input class="mg-in" data-in type="text" ${task.math ? 'inputmode="numeric"' : ''} maxlength="12" placeholder="${task.math ? '输入答案，回车' : '输入一个，回车'}" autocomplete="off"><button type="button" class="ga-btn" data-mn="add">${task.math ? '提交' : '加入'}</button></div>
  <div class="mn-cnt" data-cnt>${task.math ? '答对 0 题' : '已说 0 个'}</div><div class="mg-chips" data-chips></div>
  <button type="button" class="mg-link" data-mn="stop">我说完了，提前结束</button>`;
            const inp = c.querySelector('[data-in]'); try { inp.focus(); } catch (e) { /* */ }
            tick(() => { if (my === token) userEnd(); });
        }
        function chip(t, cls) { const ch = el.querySelector('[data-chips]'); if (!ch) return; const x = api.el(`<span class="mg-chip ${cls} pop">${esc(t)}</span>`); ch.appendChild(x); }
        function userAdd() {
            if (!U || U.done) return;
            const inp = el.querySelector('[data-in]'); if (!inp) return;
            const raw = inp.value.trim(); inp.value = ''; try { inp.focus(); } catch (e) { /* */ }
            if (!raw) return;
            if (task.math) {
                const ok = parseInt(raw, 10) === U.q.v;
                chip(`${U.q.s} = ${raw}`, ok ? 'ok' : 'no');
                ok ? U.right++ : U.wrong++;
                U.q = newMath();
                const q = el.querySelector('[data-q]'); if (q) q.textContent = U.q.s + ' = ?';
                const n = el.querySelector('[data-cnt]'); if (n) n.textContent = `答对 ${U.right} 题`;
                return;
            }
            const n = norm(raw);
            if ([...U.got, ...U.wait, ...U.bad].some(x => norm(x) === n)) { api.toast('说过了'); return; }
            if (inList(n)) { U.got.push(raw); chip(raw, 'ok'); }
            else if (!inOther(n) && n.length >= 1 && n.length <= 8) { U.wait.push(raw); chip(raw, 'wait'); }
            else { U.bad.push(raw); chip(raw, 'no'); }
            const c = el.querySelector('[data-cnt]'); if (c) c.textContent = `已说 ${U.got.length + U.wait.length} 个`;
        }
        function inOther(n) { return LISTS.some(t => t !== task && t.k !== task.k && t.w.split(' ').some(w => norm(w) === n)); }
        function inList(n) {
            const ws = task.w.split(' ');
            return ws.some(w => { const m = norm(w); return m === n || (n.length >= 2 && (m.replace(/色$/, '') === n.replace(/色$/, ''))); });
        }
        async function userEnd() {
            if (!U || U.done) return;
            U.done = true; stopTimer(); token++;
            const my = token;
            const c = card();
            let score, html;
            if (task.math) {
                score = U.right;
                html = `<div class="mg-big">答对 ${U.right} 题</div><div class="mg-sub">答错 ${U.wrong} 题</div>`;
            } else {
                let extra = [];
                if (U.wait.length) {
                    c.innerHTML = `<div class="mg-big">时间到</div><div class="mg-sub">有 ${U.wait.length} 个词表里没有，正在判断……</div><div><span class="ga-dots"><i></i><i></i><i></i></span></div>`;
                    const r = await api.aiJSON(`你是一分钟挑战的裁判，严格判断（只有确实属于该类别的具体事物才算，别的类别的东西一律不算，例如「苹果」不是动物）。任务类别：「${task.k}」。下面这些回答里，哪些确实属于「${task.k}」？${JSON.stringify(U.wait)}\n只输出 JSON：{"ok":[属于的回答原文]}`, null, { maxTokens: 200, quiet: true });
                    if (!api.alive() || my !== token) return;
                    if (r && Array.isArray(r.ok)) { const okN = r.ok.map(norm); extra = U.wait.filter(x => okN.includes(norm(x))); }
                    else extra = []; // 模型不可用：词表外的一律不算（严格）
                }
                const got = U.got.concat(extra), lost = U.wait.filter(x => !extra.includes(x)).concat(U.bad);
                score = got.length;
                html = `<div class="mg-big">说对 ${got.length} 个</div><div class="mg-chips">${got.map(x => `<span class="mg-chip ok">${esc(x)}</span>`).join('')}${lost.map(x => `<span class="mg-chip no">${esc(x)}</span>`).join('')}</div>`;
            }
            total.me = (total.me || 0) + score;
            const rec = api.store.get('rec', { n: 0, best: 0 }); if (score > rec.best) { rec.best = score; api.store.set('rec', rec); }
            api.subP('me', `本轮 ${score}`);
            c.innerHTML = `<div class="mg-who">${api.avatarP('me')}<b>你的成绩</b></div>${html}<button type="button" class="ga-btn" data-mn="next">下一位</button>`;
            api.infoP('me', String(total.me));
            const s = el.querySelector('.mg-sc.cur b'); if (s) s.textContent = total.me;
            // 随机一个角色点评一句
            const cc = api.rnd(api.chars); api.thinkAs(cc.id);
            const t = await api.aiAs(cc.id, `一分钟挑战「${task.q}」，${api.me.name} 刚拿了 ${score} 分。用你的口吻点评一句，20 字内。`, { maxTokens: 80, quiet: true });
            if (!api.alive() || my !== token) return;
            api.sayAs(cc.id, t || (score >= 10 ? '这手速，服了。' : score >= 6 ? '还不错嘛。' : '就这？我要上了。'));
        }
        /* ---------- 角色回合 ---------- */
        async function charTurn(p) {
            const my = ++token;
            const c = card();
            c.innerHTML = `<div class="mg-who">${api.avatarP(p.id)}<b>${esc(p.name)} 作答中</b></div>${clock(SEC())}<div class="mg-chips" data-chips></div><div data-wait><span class="ga-dots"><i></i><i></i><i></i></span></div>`;
            api.thinkAs(p.id);
            let ans = [], line = '', score = 0, chips = [];
            if (task.math) {
                await api.sleep(1200);
                if (!api.alive() || my !== token) return;
                score = 7 + (Math.random() * 9 | 0);
                const wrong = Math.random() * 3 | 0;
                for (let i = 0; i < Math.min(score + wrong, 8); i++) { const q = newMath(); const ok = i < score; chips.push([`${q.s} = ${ok ? q.v : q.v + 1 + (Math.random() * 5 | 0)}`, ok ? 'ok' : 'no']); }
                line = api.rnd(L.math);
            } else {
                const fb = { answers: api.shuffle(task.w.split(' ')).slice(0, 5 + (Math.random() * 7 | 0)), line: api.rnd(L.done) };
                const r = await api.aiJSONAs(p.id, `你在玩一分钟挑战，轮到你上场。任务：「${task.q}」（类别：${task.k}）。像真人在 60 秒内脱口而出那样，按你的性格说出你能想到的，可以 6~12 个，偶尔犯点小错也行。只输出 JSON：{"answers":["…"],"line":"答完后你说的一句话，20字内"}`, fb, { maxTokens: 260, quiet: true });
                if (!api.alive() || my !== token) return;
                ans = (r && Array.isArray(r.answers) ? r.answers : fb.answers).map(x => String(x).trim()).filter(Boolean).slice(0, 14);
                line = (r && typeof r.line === 'string' && r.line.trim()) || fb.line;
                const seen = [], unk = [];
                for (const a of ans) {
                    const n = norm(a);
                    if (!n || seen.includes(n)) continue;
                    seen.push(n);
                    if (!inList(n) && !inOther(n) && n.length <= 12) unk.push(a);
                }
                // 严格：词表外的词交给模型按类别判一次；模型不可用就一律不算
                let okU = [];
                if (unk.length) {
                    const jr = await api.aiJSON(`你是一分钟挑战的裁判，严格判断（只有确实属于该类别的具体事物才算，别的类别一律不算，例如「苹果」不是动物）。任务类别：「${task.k}」。下面哪些确实属于「${task.k}」？${JSON.stringify(unk)}\n只输出 JSON：{"ok":[属于的回答原文]}`, null, { maxTokens: 200, quiet: true });
                    if (!api.alive() || my !== token) return;
                    if (jr && Array.isArray(jr.ok)) okU = jr.ok.map(norm).filter(x => unk.some(u => norm(u) === x));
                }
                const seen2 = [];
                for (const a of ans) {
                    const n = norm(a);
                    if (!n || seen2.includes(n)) { chips.push([a, 'no']); continue; }
                    seen2.push(n);
                    const ok = inList(n) || okU.includes(n);
                    if (ok) score++;
                    chips.push([a, ok ? 'ok' : 'no']);
                }
            }
            // 加速展示：倒计时快进
            const box = el.querySelector('[data-chips]'); const w = el.querySelector('[data-wait]'); if (w) w.remove();
            for (let i = 0; i < chips.length; i++) {
                if (!api.alive() || my !== token) return;
                const left = Math.max(0, Math.round(SEC() * (1 - (i + 1) / chips.length)));
                const b = el.querySelector('[data-left]'), bar = el.querySelector('[data-bar]');
                if (b) { b.textContent = left; b.parentNode.classList.toggle('low', left <= 10); }
                if (bar) bar.style.width = (left / SEC() * 100) + '%';
                if (box) box.appendChild(api.el(`<span class="mg-chip ${chips[i][1]} pop">${esc(chips[i][0])}</span>`));
                await api.sleep(170);
            }
            if (!api.alive() || my !== token) return;
            total[p.id] = (total[p.id] || 0) + score;
            api.sayAs(p.id, line);
            api.subP(p.id, `本轮 ${score}`); api.infoP(p.id, String(total[p.id]));
            const s = el.querySelector('.mg-sc.cur b'); if (s) s.textContent = total[p.id];
            const cc = card();
            cc.appendChild(api.el(`<div class="mn-res"><div class="mg-big">${task.math ? `答对 ${score} 题` : `说对 ${score} 个`}</div><button type="button" class="ga-btn" data-mn="next">下一位</button></div>`));
        }
        function roundEnd() {
            api.turnP(null);
            frame(null);
            const best = P.slice().sort((a, b) => (total[b.id] || 0) - (total[a.id] || 0))[0];
            card().innerHTML = `<div class="mg-big">第 ${round} 轮结束</div><div class="mg-sub">目前领先：${esc(who(best))}（${total[best.id] || 0} 分）</div><button type="button" class="ga-btn" data-mn="round">${round >= rounds ? '看结果' : '下一轮'}</button>`;
        }
        function finish() {
            token++; stopTimer(); api.turnP(null);
            const rk = P.slice().sort((a, b) => (total[b.id] || 0) - (total[a.id] || 0));
            const top = total[rk[0].id] || 0;
            const winners = rk.filter(p => (total[p.id] || 0) === top).map(p => p.id);
            const rec = api.store.get('rec', { n: 0, best: 0 }); rec.n++; api.store.set('rec', rec);
            const o = { winners, title: winners.length > 1 ? '并列第一' : winners[0] === 'me' ? '你最快！' : `${who(rk[0])} 赢了`, sub: `${rounds} 轮一分钟挑战`,
                ranking: rk.map(p => ({ id: p.id, text: `${total[p.id] || 0} 分` })), again: start, againText: '再来一场' };
            if (!api.multi) o.win = winners.length > 1 ? null : winners[0] === 'me';
            api.result(o);
            const w = rk.find(p => p.kind === 'char');
            if (w) api.sayAs(w.id, winners.includes(w.id) ? '一分钟就够我赢了。' : '下次我一定更快。');
        }
        function start() {
            total = {}; round = 0; used = []; token++;
            P.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, '0'); });
            api.sayAs(api.chars[0].id, api.rnd(L.start));
            newRound();
        }
        const onClick = e => {
            const b = e.target.closest('[data-mn]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.mn;
            if (a === 'rounds') { rounds = +b.dataset.n; api.store.set('rounds', rounds); el.querySelectorAll('[data-mn=rounds]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (a === 'go') start();
            else if (a === 'turn') { b.disabled = true; const p = order[ti]; p.kind === 'user' ? userTurn() : charTurn(p); }
            else if (a === 'add') userAdd();
            else if (a === 'stop') userEnd();
            else if (a === 'next') { ti++; nextTurn(); }
            else if (a === 'round') newRound();
            else if (a === 'end') { if (U && !U.done) { U.done = true; } finish(); }
        };
        const onKey = e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-in]')) { e.preventDefault(); userAdd(); } };
        el.addEventListener('click', onClick); el.addEventListener('keydown', onKey);
        menu();
        return () => { token++; stopTimer(); el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); };
    },
});
})();

/* ===== 55_emoji.js ===== */
// 游戏厅 · 表情猜词：系统出一组表情（成语 / 电影 / 词语，带类别和字数），大家轮流猜。2–8 人。
// 猜对得 2 分（用过提示得 1 分）；一圈没人猜中自动给首字提示再来一圈；两圈都没中就公布答案。
// 角色猜：每次一个模型调用（只回答猜测）；模型不可用时本地模拟（有一定概率猜中，否则报一个同类错答案）。
(function () {
'use strict';
if (!window.GA) return;

// [表情, 答案, 类别, 别名…]
const BANK = [
    ['1️⃣🏹2️⃣🦅', '一箭双雕', '成语'], ['🐮🎸', '对牛弹琴', '成语'], ['🎨🐍➕🦶', '画蛇添足', '成语'], ['🌳⏳🐰', '守株待兔', '成语'],
    ['🕳️🐸', '井底之蛙', '成语'], ['3️⃣❤️2️⃣💭', '三心二意', '成语'], ['7️⃣⬆️8️⃣⬇️', '七上八下', '成语'], ['1️⃣🪨2️⃣🐦', '一石二鸟', '成语'],
    ['9️⃣🐂1️⃣🪶', '九牛一毛', '成语'], ['🦊🐯', '狐假虎威', '成语'], ['🐑❌🔨', '亡羊补牢', '成语'], ['🐟💧', '如鱼得水', '成语'],
    ['🐎➡️🏆', '马到成功', '成语'], ['❄️🎁🔥', '雪中送炭', '成语'], ['🔥⬆️🛢️', '火上浇油', '成语'], ['🙉🔔', '掩耳盗铃', '成语'],
    ['1️⃣👀🔔❤️', '一见钟情', '成语'], ['💯🏹🎯', '百发百中', '成语'], ['🐯🐍', '虎头蛇尾', '成语'], ['🎨🐉👁️', '画龙点睛', '成语'],
    ['🚶🐎👀🌸', '走马观花', '成语'], ['💧⬇️🪨⬆️', '水落石出', '成语'], ['🚗💧🐎🐉', '车水马龙', '成语'], ['👤⛰️👤🌊', '人山人海', '成语'],
    ['😄🔪', '笑里藏刀', '成语'], ['👄✅❤️❌', '口是心非', '成语'],
    ['🚢🧊💔', '泰坦尼克号', '电影', '泰坦尼克'], ['🦁👑', '狮子王', '电影'], ['❄️👸⛄', '冰雪奇缘', '电影'], ['⚡👓🧙', '哈利波特', '电影', '哈利·波特'],
    ['🦖🏞️', '侏罗纪公园', '电影', '侏罗纪世界'], ['🐠🔍🌊', '海底总动员', '电影', '寻找尼莫'], ['🕷️🦸', '蜘蛛侠', '电影'], ['🥋🐼', '功夫熊猫', '电影'],
    ['🌍🚀', '流浪地球', '电影'], ['⭐🪐⚔️', '星球大战', '电影', '星战'], ['🐰🦊🏙️', '疯狂动物城', '电影', '动物城'], ['🧸🤠🚀', '玩具总动员', '电影'],
    ['💀🎸🌼', '寻梦环游记', '电影'], ['🦈🌊😱', '大白鲨', '电影'], ['💤🌀🏙️', '盗梦空间', '电影'], ['🐵🐷🐴🧘', '西游记', '电影'],
    ['👸🍎🪞', '白雪公主', '电影'], ['👸🌹🐃', '美女与野兽', '电影'], ['👧🐉🛁', '千与千寻', '电影'], ['🚗💨🔥', '速度与激情', '电影'],
    ['💛👓🍌', '小黄人', '电影', '神偷奶爸'],
    ['🔥🐶', '热狗', '词语'], ['❄️🧍', '雪人', '词语'], ['🐱👤🦅', '猫头鹰', '词语'], ['🌊🐴', '海马', '词语'],
    ['🌕🍪', '月饼', '词语'], ['🧊📦', '冰箱', '词语'], ['🌬️🚗', '风车', '词语'], ['🔥⛰️', '火山', '词语'],
    ['🪙🐟', '金鱼', '词语'], ['👁️🪞', '眼镜', '词语'], ['📚👜', '书包', '词语'], ['🦷🖌️', '牙刷', '词语'],
    ['🌸👶', '花生', '词语'], ['🐻🐱', '熊猫', '词语'], ['🏞️🐴', '河马', '词语'], ['🐉🦐', '龙虾', '词语'],
    ['💧👩', '水母', '词语'], ['🔥🍲', '火锅', '词语'], ['🌊⭐', '海星', '词语'], ['❄️🌸', '雪花', '词语'],
];
const norm = s => String(s || '').replace(/[\s·・，,。.、！!？?；;：:"'“”‘’（）()【】《》「」<>-]/g, '').toLowerCase();
const L = {
    ok: ['猜中啦！', '这还不简单。', '我就知道是这个。', '哼，小菜一碟。'],
    no: ['嗯……不对吗？', '我再想想。', '差一点吧？', '这表情太抽象了。'],
    start: ['看图说话我最在行。', '表情包我可熟了。', '来吧，看谁眼神好。'],
};

GA.reg({
    id: 'emoji', name: '表情猜词', desc: '看表情组合，猜成语电影', order: 55, group: 'words',
    icon: '<circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/><path d="M6.5 11h.01M9.5 11h.01M14.5 11h.01M17.5 11h.01M6.5 13.8c.9.8 2.1.8 3 0M14.5 14h3"/>',
    players: { min: 2, max: 8, note: '轮流猜，猜对 2 分，用提示 1 分' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        let nQ = api.store.get('nq', 8), qs = [], qi = 0, Q = null, score = {}, token = 0, busy = false, starter = 0;
        const who = p => p.kind === 'user' ? '你' : p.name;
        const sc = id => score[id] || 0;

        function menu() {
            token++;
            const rec = api.store.get('rec', { n: 0, w: 0 });
            el.innerHTML = `<div class="mg-menu">
  <div class="mg-prev em-prev">🐮🎸</div>
  <div class="mg-mt">表情猜词</div>
  <div class="mg-ms">看一组表情，猜成语、电影或词语<br>轮流作答，猜对 2 分，用提示 1 分</div>
  <div class="mg-lab">题数</div>
  <div class="mg-seg">${[5, 8, 12].map(n => `<button type="button" data-em="nq" data-n="${n}" class="${n === nQ ? 'on' : ''}">${n} 题</button>`).join('')}</div>
  <button type="button" class="ga-btn mg-go" data-em="go">开始</button>
  <div class="mg-rec">${rec.n ? `已玩 ${rec.n} 场 · 你拿第一 ${rec.w} 次` : `题库 ${BANK.length} 题，随机抽`}</div>
</div>`;
            api.turnP(null);
        }
        function frame() {
            el.innerHTML = `<div class="mg-wrap"><div class="mg-top"><div class="mg-tl"><b>第 ${qi + 1}/${qs.length} 题</b><span data-pass></span></div><button type="button" class="mg-end" data-em="end">结束</button></div>
  <div class="mg-score">${P.map(p => `<div class="mg-sc" data-sc="${esc(p.id)}">${api.avatarP(p.id)}<span>${esc(who(p))}</span><b>${sc(p.id)}</b></div>`).join('')}</div>
  <div class="em-stage"><div class="em-face" data-face>${Q.e}</div><div class="em-meta"><span class="mg-tag">${Q.c}</span><span class="em-len">${Q.a.length} 个字</span><span class="em-hint" data-hint></span></div></div>
  <div class="mg-card" data-card></div>
  <div class="em-log" data-log></div></div>`;
            P.forEach(p => api.infoP(p.id, String(sc(p.id))));
        }
        const card = () => el.querySelector('[data-card]');
        function setCard(h) { const c = card(); if (c) { c.innerHTML = h; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } }
        function log(p, txt, ok) {
            const l = el.querySelector('[data-log]'); if (!l) return;
            l.insertBefore(api.el(`<div class="em-li${ok ? ' ok' : ''}">${api.avatarP(p.id)}<b>${esc(who(p))}</b><span>${esc(txt)}</span><i>${ok ? '猜中' : '不对'}</i></div>`), l.firstChild);
        }
        function mark() {
            el.querySelectorAll('.mg-sc').forEach(x => x.classList.toggle('cur', !!Q && Q.turn != null && x.dataset.sc === Q.order[Q.turn].id));
            const ps = el.querySelector('[data-pass]'); if (ps && Q) ps.textContent = Q.pass ? '第二圈 · 有提示' : '';
        }
        const match = (g, q) => { const n = norm(g); return !!n && [q.a, ...(q.alt || [])].some(x => norm(x) === n); };

        function nextQ() {
            if (qi >= qs.length) return finish();
            const r = qs[qi];
            const order = P.slice(); for (let i = 0; i < starter % P.length; i++) order.push(order.shift()); starter++;
            Q = { e: r[0], a: r[1], c: r[2], alt: r.slice(3), order, turn: -1, pass: 0, hinted: {}, wrong: [], done: false };
            frame(); nextTurn();
        }
        function nextTurn() {
            if (!Q || Q.done) return;
            Q.turn++;
            if (Q.turn >= Q.order.length) {
                if (!Q.pass) { Q.pass = 1; Q.turn = 0; showHint(); api.toast('一圈都没猜中，给个提示'); }
                else return reveal(null);
            }
            mark();
            const p = Q.order[Q.turn];
            api.turnP(p.id);
            if (p.kind === 'user') {
                setCard(`<div class="mg-who">${api.avatarP('me')}<b>轮到你猜</b></div>
  <div class="mg-row"><input class="mg-in" data-in type="text" maxlength="12" placeholder="${Q.c} · ${Q.a.length} 个字" autocomplete="off"><button type="button" class="ga-btn" data-em="guess">猜</button></div>
  <div class="em-acts"><button type="button" class="ga-btn ghost sm" data-em="hint" ${Q.hinted.me || Q.pass ? 'disabled' : ''}>提示（得 1 分）</button><button type="button" class="ga-btn ghost sm" data-em="skip">跳过</button></div>`);
                const i = el.querySelector('[data-in]'); try { i.focus(); } catch (e) { /* */ }
            } else charGuess(p);
        }
        function showHint() { const h = el.querySelector('[data-hint]'); if (h) h.textContent = `首字「${Q.a[0]}」`; }
        function award(p) {
            const pts = (Q.pass || Q.hinted[p.id]) ? 1 : 2;
            score[p.id] = sc(p.id) + pts;
            api.infoP(p.id, String(score[p.id]));
            const b = el.querySelector(`[data-sc="${CSS.escape(p.id)}"] b`); if (b) b.textContent = score[p.id];
            return pts;
        }
        function userGuess() {
            if (!Q || Q.done || busy) return;
            const p = Q.order[Q.turn]; if (!p || p.kind !== 'user') return;
            const inp = el.querySelector('[data-in]'); const g = (inp && inp.value || '').trim();
            if (!g) { api.toast('先输入你的答案'); return; }
            if (match(g, Q)) { log(p, g, true); reveal(p); return; }
            Q.wrong.push(g); log(p, g, false);
            const f = el.querySelector('[data-face]'); if (f) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
            const c = api.rnd(api.chars); api.sayAs(c.id, api.rnd(['不是这个哦。', '哈哈，猜歪了。', '再想想？', '差得有点远。']));
            nextTurn();
        }
        async function charGuess(p) {
            busy = true;
            const my = ++token;
            setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(p.name)} 在想……</b></div><div><span class="ga-dots"><i></i><i></i><i></i></span></div>`);
            api.thinkAs(p.id);
            const t = await api.aiAs(p.id, `你在玩表情猜词。表情：${Q.e}　类别：${Q.c}　答案 ${Q.a.length} 个字${Q.pass ? `，首字是「${Q.a[0]}」` : ''}。${Q.wrong.length ? `已经有人猜错：${Q.wrong.slice(-5).join('、')}。` : ''}只回答你的猜测（就是那 ${Q.a.length} 个字），不要解释。`, { maxTokens: 40, quiet: true });
            if (!api.alive() || my !== token || !Q || Q.done) return;
            let g = (t || '').replace(/[「」"“”。！!？?\s]/g, '').replace(/^(我猜|是|答案是|应该是)/, '').slice(0, 12);
            if (!g) { // 本地模拟
                const pr = Q.pass ? 0.55 : 0.3;
                if (Math.random() < pr) g = Q.a;
                else { const pool = BANK.filter(r => r[2] === Q.c && r[1] !== Q.a && !Q.wrong.includes(r[1]) && (!Q.pass || r[1][0] === Q.a[0] || true)); g = pool.length ? api.rnd(pool)[1] : '不知道'; }
            }
            await api.sleep(250);
            if (!api.alive() || my !== token) return;
            busy = false;
            if (match(g, Q)) { log(p, g, true); api.sayAs(p.id, `「${g}」！` + api.rnd(L.ok)); reveal(p); return; }
            Q.wrong.push(g); log(p, g, false);
            api.sayAs(p.id, `是「${g}」吗？` + api.rnd(L.no));
            await api.sleep(700);
            if (!api.alive() || my !== token) return;
            nextTurn();
        }
        function reveal(p) {
            Q.done = true; busy = false; token++;
            api.turnP(null);
            let pts = 0; if (p) { pts = award(p); api.subP(p.id, `+${pts}`); }
            mark();
            const f = el.querySelector('[data-face]'); if (f) f.classList.add('done');
            setCard(`<div class="em-ans">${esc(Q.a)}</div><div class="mg-sub">${p ? `${esc(who(p))} 猜中，+${pts} 分` : '没人猜中，答案公布'}</div><button type="button" class="ga-btn" data-em="next">${qi + 1 >= qs.length ? '看结果' : '下一题'}</button>`);
        }
        function finish() {
            token++; busy = false; api.turnP(null);
            const rk = P.slice().sort((a, b) => sc(b.id) - sc(a.id));
            const top = sc(rk[0].id);
            const winners = top > 0 ? rk.filter(p => sc(p.id) === top).map(p => p.id) : [];
            const rec = api.store.get('rec', { n: 0, w: 0 }); rec.n++; if (winners.includes('me')) rec.w++; api.store.set('rec', rec);
            const o = { winners, title: !winners.length ? '一题都没猜中' : winners.length > 1 ? '并列第一' : winners[0] === 'me' ? '你眼神最好！' : `${who(rk[0])} 赢了`,
                sub: `${qi} 题表情猜词`, ranking: rk.map(p => ({ id: p.id, text: `${sc(p.id)} 分` })), again: start, againText: '再来一场' };
            if (!api.multi) o.win = winners.length !== 1 ? null : winners[0] === 'me';
            api.result(o);
        }
        function start() {
            score = {}; qi = 0; starter = 0; busy = false; token++;
            qs = api.shuffle(BANK.slice()).slice(0, nQ);
            P.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, '0'); });
            api.sayAs(api.chars[0].id, api.rnd(L.start));
            nextQ();
        }
        const onClick = e => {
            const b = e.target.closest('[data-em]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.em;
            if (a === 'nq') { nQ = +b.dataset.n; api.store.set('nq', nQ); el.querySelectorAll('[data-em=nq]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (a === 'go') start();
            else if (a === 'guess') userGuess();
            else if (a === 'hint') { if (Q && !Q.done) { Q.hinted.me = 1; showHint(); b.disabled = true; } }
            else if (a === 'skip') { if (Q && !Q.done && !busy) { log(api.me, '跳过', false); nextTurn(); } }
            else if (a === 'next') { qi++; nextQ(); }
            else if (a === 'end') finish();
        };
        const onKey = e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-in]')) { e.preventDefault(); userGuess(); } };
        el.addEventListener('click', onClick); el.addEventListener('keydown', onKey);
        menu();
        return () => { token++; el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); };
    },
});
GA.emojiBank = BANK;
})();

/* ===== 56_bomb.js ===== */
// 游戏厅 · 数字炸弹：系统在 1–100 里藏一个炸弹数，大家轮流猜，范围越缩越小，猜中炸弹的人出局，换一个新炸弹数，剩下的人继续，最后剩下的人赢。2–8 人。
// 角色出数完全本地（范围内随机），不调模型；只有爆炸时让一个角色用模型说一句（失败用内置台词）。
(function () {
'use strict';
if (!window.GA) return;
const MAX = 100;
const L = {
    safe: ['呼，安全。', '还好还好。', '稳住。', '下一个，轮到你了。', '这范围越来越吓人了。'],
    boomMe: ['哈哈哈，炸了吧！', '我就说这个数危险。', '轰——你输了哦。'],
    boomSelf: ['啊啊啊怎么是我！', '这不公平……再来！', '我就知道会这样。'],
    start: ['小心点，别踩雷。', '我才不会是那个倒霉蛋。', '来，看谁先炸。'],
};

GA.reg({
    id: 'bomb', name: '数字炸弹', desc: '轮流猜数，踩中炸弹出局', order: 56, group: 'party',
    icon: '<circle cx="11" cy="14" r="6.5"/><path d="M15.5 9.5l2-2M17 5l1-1.5M19.5 7.5L21 7M18.5 4.5l.5-1"/>',
    players: { min: 2, max: 8, note: '猜中炸弹的人出局，最后剩下的人赢' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        let lo = 1, hi = MAX, bomb = 0, ti = 0, order = [], hist = [], token = 0, busy = false, entry = '', over = false, outs = [], nGuess = 0, pausing = false;
        const who = p => p.kind === 'user' ? '你' : p.name;

        function menu() {
            token++;
            const rec = api.store.get('rec', { n: 0, boom: 0 });
            el.innerHTML = `<div class="mg-menu">
  <div class="mg-prev bm-prev"><span>1</span><i></i><span>100</span></div>
  <div class="mg-mt">数字炸弹</div>
  <div class="mg-ms">1–100 里藏着一个炸弹数<br>轮流猜一个数，范围不断缩小，猜中的人出局<br>换新炸弹继续，最后剩下的人获胜</div>
  <button type="button" class="ga-btn mg-go" data-bm="go" style="margin-top:28px">开始</button>
  <div class="mg-rec">${rec.n ? `已玩 ${rec.n} 局 · 你被炸 ${rec.boom} 次` : `${P.length} 人参加`}</div>
</div>`;
            api.turnP(null);
        }
        function frame() {
            el.innerHTML = `<div class="mg-wrap"><div class="mg-top"><div class="mg-tl"><b>数字炸弹</b><span data-cnt></span></div><button type="button" class="mg-end" data-bm="end">结束</button></div>
  <div class="bm-stage" data-stage>
    <div class="bm-range"><b data-lo>${lo}</b><span>—</span><b data-hi>${hi}</b></div>
    <div class="bm-sub" data-left></div>
    <div class="bm-bar"><i data-seg></i><u data-marks></u></div>
  </div>
  <div class="mg-card" data-card></div>
  <div class="mg-chips bm-hist" data-hist></div></div>`;
            draw();
        }
        function draw() {
            const s = (x, v) => { const n = el.querySelector(x); if (n) n.textContent = v; };
            s('[data-lo]', lo); s('[data-hi]', hi);
            s('[data-left]', over ? '' : `还剩 ${hi - lo + 1} 个数`);
            s('[data-cnt]', `剩 ${order.length} 人 · 第 ${outs.length + 1} 颗炸弹`);
            const seg = el.querySelector('[data-seg]');
            if (seg) { seg.style.left = ((lo - 1) / MAX * 100) + '%'; seg.style.width = ((hi - lo + 1) / MAX * 100) + '%'; }
            const mk = el.querySelector('[data-marks]');
            if (mk) mk.innerHTML = hist.map(h => `<em class="${h.v === bomb ? 'boom' : ''}" style="left:${(h.v - .5) / MAX * 100}%"></em>`).join('');
            const hs = el.querySelector('[data-hist]');
            if (hs) hs.innerHTML = hist.map(h => `<span class="mg-chip${h.v === bomb ? ' ok' : ''}">${esc(h.n)} ${h.v}</span>`).join('');
        }
        const card = () => el.querySelector('[data-card]');
        function setCard(h) { const c = card(); if (c) { c.innerHTML = h; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } }
        function keypad() {
            return `<div class="bm-disp${entry ? '' : ' empty'}" data-disp>${entry || `${lo}–${hi}`}</div>
  <div class="bm-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-bm="k" data-k="${n}">${n}</button>`).join('')}<button type="button" data-bm="k" data-k="c">清除</button><button type="button" data-bm="k" data-k="0">0</button><button type="button" data-bm="k" data-k="b">⌫</button></div>
  <button type="button" class="ga-btn" data-bm="ok">就猜这个</button>`;
        }
        function nextTurn() {
            if (over) return;
            const p = order[ti % order.length];
            api.turnP(p.id);
            if (lo === hi) { // 只剩炸弹本身，逃不掉
                setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(who(p))}</b></div><div class="mg-big">只剩 ${lo} 了……</div><div class="mg-sub">无路可退</div>`);
                setTimeout(() => { if (api.alive() && !over) guess(p, lo); }, 900);
                return;
            }
            if (p.kind === 'user') { entry = ''; setCard(`<div class="mg-who">${api.avatarP('me')}<b>轮到你</b></div>${keypad()}`); }
            else charTurn(p);
        }
        async function charTurn(p) {
            busy = true;
            const my = ++token;
            setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(p.name)} 在选数……</b></div><div><span class="ga-dots"><i></i><i></i><i></i></span></div>`);
            await api.sleep(700 + Math.random() * 500);
            if (!api.alive() || my !== token || over) return;
            const v = lo + Math.floor(Math.random() * (hi - lo + 1));
            busy = false;
            guess(p, v);
        }
        function guess(p, v) {
            if (over || pausing) return;
            hist.push({ id: p.id, n: who(p), v }); nGuess++;
            api.subP(p.id, `猜 ${v}`);
            if (v === bomb) return explode(p);
            if (v < bomb) lo = v + 1; else hi = v - 1;
            draw();
            const st = el.querySelector('[data-stage]'); if (st) { st.classList.remove('tick'); void st.offsetWidth; st.classList.add('tick'); }
            setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(who(p))} 猜了 ${v}</b></div><div class="mg-big">安全</div><div class="mg-sub">炸弹${v < bomb ? '比它大' : '比它小'} · 新范围 ${lo}–${hi}</div>`);
            if (p.kind === 'char' && Math.random() < 0.3) api.sayAs(p.id, api.rnd(L.safe));
            ti++;
            const my = token;
            setTimeout(() => { if (api.alive() && my === token && !over) nextTurn(); }, p.kind === 'user' ? 800 : 1000);
        }
        async function explode(p) {
            busy = false; pausing = true; token++;
            const my = token;
            api.turnP(null); api.outP(p.id, true); api.subP(p.id, '出局');
            draw();
            const st = el.querySelector('[data-stage]'); if (st) { st.classList.remove('boom'); void st.offsetWidth; st.classList.add('boom'); }
            const r = el.querySelector('.bm-range'); if (r) r.innerHTML = `<b class="bm-bomb">${bomb}</b>`;
            outs.push(p);
            const idx = order.indexOf(p); order.splice(idx, 1); if (ti > idx) ti--; ti = order.length ? ti % order.length : 0;
            const last = order.length <= 1;
            setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(who(p))} 猜了 ${bomb}</b></div><div class="bm-boom">BOOM</div><div class="mg-sub">${esc(who(p))} 出局${last ? '' : ` · 还剩 ${order.length} 人，换一颗新炸弹`}</div>`);
            if (p.kind === 'user') { const rec = api.store.get('rec', { n: 0, boom: 0 }); rec.boom++; api.store.set('rec', rec); }
            // 爆炸时的一句话：炸的是角色就让 TA 自己说，炸的是你就让一个还在场的角色说
            const live = order.filter(x => x.kind === 'char');
            const sp = p.kind === 'char' ? p : (live.length ? api.rnd(live) : api.rnd(api.chars));
            api.thinkAs(sp.id);
            const t = await api.aiAs(sp.id, p.kind === 'char'
                ? `你们在玩数字炸弹，你刚猜了 ${bomb}，正好踩中炸弹，出局了。用你的口吻说一句反应，20 字内。`
                : `你们在玩数字炸弹，${api.me.name} 刚猜了 ${bomb}，踩中炸弹出局了。用你的口吻说一句反应（幸灾乐祸或安慰都行），20 字内。`, { maxTokens: 80, quiet: true });
            if (!api.alive() || my !== token) return;
            api.sayAs(sp.id, t || api.rnd(p.kind === 'char' ? L.boomSelf : L.boomMe));
            await api.sleep(1400);
            if (!api.alive() || my !== token) return;
            if (last) { over = true; pausing = false; const rec = api.store.get('rec', { n: 0, boom: 0 }); rec.n++; api.store.set('rec', rec); result(order[0] || null); return; }
            lo = 1; hi = MAX; bomb = 1 + Math.floor(Math.random() * MAX); hist = []; pausing = false;
            frame(); nextTurn();
        }
        function result(winner) {
            const rank = (winner ? [winner] : order.slice()).concat(outs.slice().reverse());
            P.forEach(x => { if (!rank.includes(x)) rank.push(x); });
            const o = { winners: winner ? [winner.id] : [], title: !winner ? '游戏结束' : winner.kind === 'user' ? '你活到了最后' : `${winner.name} 活到了最后`,
                sub: `${outs.length} 颗炸弹 · 一共猜了 ${nGuess} 次`,
                ranking: rank.map((x, i) => ({ id: x.id, text: x === winner ? '最后幸存' : outs.includes(x) ? `第 ${i + 1} 名 · 出局` : '在场'})),
                again: start, againText: '再来一局' };
            if (!api.multi) o.win = winner ? winner.kind === 'user' : null;
            api.result(o);
        }
        function start() {
            lo = 1; hi = MAX; bomb = 1 + Math.floor(Math.random() * MAX); hist = []; busy = false; over = false; pausing = false; outs = []; nGuess = 0; token++;
            order = P.slice(); const s = Math.floor(Math.random() * P.length); for (let i = 0; i < s; i++) order.push(order.shift()); ti = 0;
            P.forEach(p => { api.subP(p.id, ''); api.outP(p.id, false); api.infoP(p.id, ''); });
            frame();
            api.sayAs(api.chars[0].id, api.rnd(L.start));
            nextTurn();
        }
        function key(k) {
            const p = order[ti % order.length]; if (!p || p.kind !== 'user' || over || busy || pausing) return;
            if (k === 'c') entry = ''; else if (k === 'b') entry = entry.slice(0, -1); else if (entry.length < 3) entry = (entry + k).replace(/^0+/, '');
            const d = el.querySelector('[data-disp]'); if (d) { d.textContent = entry || `${lo}–${hi}`; d.classList.toggle('empty', !entry); }
        }
        function ok() {
            const p = order[ti % order.length]; if (!p || p.kind !== 'user' || over || busy || pausing) return;
            const v = parseInt(entry, 10);
            if (!(v >= lo && v <= hi)) { api.toast(`请输入 ${lo}–${hi} 之间的数`); return; }
            entry = ''; guess(p, v);
        }
        const onClick = e => {
            const b = e.target.closest('[data-bm]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.bm;
            if (a === 'go') start();
            else if (a === 'k') key(b.dataset.k);
            else if (a === 'ok') ok();
            else if (a === 'end') { if (!over) { over = true; token++; result(null); } }
        };
        const onKey = e => {
            if (!el.querySelector('[data-disp]') || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
            if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('b'); else if (e.key === 'Enter') ok();
        };
        el.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
        menu();
        GA._bombPeek = () => ({ lo, hi, bomb, over, left: order.length, outs: outs.length });
        return () => { token++; over = true; el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
    },
});
})();

/* ===== 57_bowling.js ===== */
// 游戏厅 · 保龄球：轮流投球，拖动瞄准、点两下定力度，简单物理（球撞瓶、瓶撞瓶），10 局（可选 5 局），全中/补中计分。2–8 人。
// 角色投球完全本地（每人一个随机水平），模型只在开局/全中/结局偶尔说一句。
(function () {
'use strict';
if (!window.GA) return;
const L = {
    start: ['看我来个全中。', '保龄球我还挺拿手的。', '别紧张，放松打。'],
    strike: ['全中！', '漂亮吧？', '就是这个手感。'],
    gutter: ['……洗沟了。', '手滑了手滑了。'],
    end: ['打得真开心。', '下次我要破两百分。'],
};
// 计分：返回每局累计分（还不能算的为 null）
function scoreFrames(frames, nF) {
    const rolls = [].concat(...frames);
    const out = []; let i = 0, tot = 0;
    for (let f = 0; f < nF; f++) {
        const fr = frames[f]; if (!fr || !fr.length) { out.push(null); continue; }
        const a = rolls[i], b = rolls[i + 1], c = rolls[i + 2];
        if (f === nF - 1) {
            const done = fr.length === 3 || (fr.length === 2 && fr[0] + fr[1] < 10);
            if (!done) { out.push(null); continue; }
            tot += fr.reduce((x, y) => x + y, 0); out.push(tot); continue;
        }
        if (a === 10) { if (b == null || c == null) { out.push(null); i += 1; continue; } tot += 10 + b + c; i += 1; }
        else if (fr.length < 2) { out.push(null); i += 2; continue; }
        else if (a + b === 10) { if (c == null) { out.push(null); i += 2; continue; } tot += 10 + c; i += 2; }
        else { tot += a + b; i += 2; }
        out.push(tot);
    }
    return out;
}
function frameDone(fr, last) {
    if (!last) return fr[0] === 10 || fr.length === 2;
    if (fr.length === 3) return true;
    return fr.length === 2 && fr[0] + fr[1] < 10;
}
function marks(fr, last) {
    const m = []; let fresh = true, prev = 0;
    fr.forEach(v => {
        if (fresh) { m.push(v === 10 ? 'X' : v ? String(v) : '-'); if (!(v === 10 && last)) { fresh = false; prev = v; } }
        else { m.push(prev + v === 10 ? '/' : v ? String(v) : '-'); fresh = last && prev + v === 10; }
    });
    return m;
}
GA.bowlingScore = { scoreFrames, frameDone, marks };

/* 物理：单位以车道宽为 1，长 4.2；y 从犯规线 0 往瓶区增大 */
const LANE_W = 1, LANE_L = 4.2, PIN_R = 0.032, BALL_R = 0.055;
GA._bowlSim = (a, p) => { const st = { ballX: 0.5, pins: pinSpots().map((s, id) => ({ ...s, id, up: true })) }; return simulate(st, a, p); };
function pinSpots() {
    const s = [], gap = 0.17, y0 = 3.55;
    for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) s.push({ x: 0.5 + (k - row / 2) * gap, y: y0 + row * gap * 0.87 });
    return s;
}
function simulate(st, angleDeg, power, onFrame) {
    // st.pins: [{x,y,up}]；返回 Promise<倒了几个>
    const a = angleDeg * Math.PI / 180;
    const ball = { x: st.ballX, y: 0.15, vx: Math.sin(a) * power * 3.2, vy: Math.cos(a) * power * 3.2, gutter: false };
    const pins = st.pins.filter(p => p.up).map(p => ({ ...p, ox: p.x, oy: p.y, vx: 0, vy: 0, hit: false }));
    const dt = 1 / 120;
    return new Promise(res => {
        let t = 0;
        const stepOnce = () => {
            if (!ball.gutter) {
                ball.x += ball.vx * dt; ball.y += ball.vy * dt;
                if (ball.x < BALL_R || ball.x > LANE_W - BALL_R) { ball.gutter = true; ball.early = ball.y < 3.4; ball.vx = 0; ball.x = ball.x < 0.5 ? -0.04 : 1.04; }
            } else ball.y += ball.vy * dt;
            for (const p of pins) {
                if (!ball.gutter) {
                    const dx = p.x - ball.x, dy = p.y - ball.y, d = Math.hypot(dx, dy);
                    if (d < PIN_R + BALL_R && d > 0) {
                        const nx = dx / d, ny = dy / d, rel = (ball.vx - p.vx) * nx + (ball.vy - p.vy) * ny;
                        if (rel > 0) { const j = rel * 1.7; p.vx += j * nx; p.vy += j * ny; ball.vx -= j * nx * 0.12; ball.vy -= j * ny * 0.12; p.hit = true; }
                    }
                }
                p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; p.vy *= 0.985;
            }
            for (let i = 0; i < pins.length; i++) for (let k = i + 1; k < pins.length; k++) {
                const A = pins[i], B = pins[k], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
                if (d < PIN_R * 2 && d > 0) {
                    const nx = dx / d, ny = dy / d, rel = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny;
                    if (rel > 0) { A.vx -= rel * nx * 0.9; A.vy -= rel * ny * 0.9; B.vx += rel * nx * 0.9; B.vy += rel * ny * 0.9; A.hit = B.hit = true; }
                }
            }
            t += dt;
        };
        const fast = window.__bowlFast;
        const loop = () => {
            for (let n = 0; n < (fast ? 2000 : 2); n++) {
                stepOnce();
                const moving = pins.some(p => Math.hypot(p.vx, p.vy) > 0.02);
                if ((ball.y > LANE_L + 0.3 && !moving) || t > 6) {
                    const down = pins.filter(p => p.hit && (Math.hypot(p.x - p.ox, p.y - p.oy) > PIN_R * 0.8 || p.x < 0 || p.x > 1)).length;
                    const ids = new Set(pins.filter(p => p.hit && (Math.hypot(p.x - p.ox, p.y - p.oy) > PIN_R * 0.8 || p.x < 0 || p.x > 1)).map(p => p.id));
                    st.pins.forEach(p => { if (ids.has(p.id)) p.up = false; });
                    onFrame && onFrame(ball, pins);
                    return res({ down, gutter: !!ball.early && down === 0 });
                }
            }
            onFrame && onFrame(ball, pins);
            requestAnimationFrame(loop);
        };
        if (fast) setTimeout(loop, 0); else requestAnimationFrame(loop);
    });
}

GA.reg({
    id: 'bowling', name: '保龄球', desc: '拖动瞄准，全中补中', order: 57, group: 'party',
    icon: '<circle cx="10" cy="14" r="6"/><path d="M8.5 12.5h.01M11 11.5h.01M10 14.5h.01M17 4c1.5 0 1.5 2 1 3.5-.4 1.3.8 2.5.8 4.5 0 2-1 3-1.8 3s-1.8-1-1.8-3c0-2 1.2-3.2.8-4.5C15.5 6 15.5 4 17 4z"/>',
    players: { min: 2, max: 8, note: '每人投完一局换下一位' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        let nF = api.store.get('frames', 10), F = {}, fi = 0, pi = 0, st = null, token = 0, over = true, busy = false;
        let aim = 0, ballX = 0.5, meter = null, power = 0, phase = 'aim', skill = {};
        let cv = null, ctx2 = null, anim = null;
        const who = p => p.kind === 'user' ? '你' : p.name;

        function menu() {
            token++; over = true;
            const rec = api.store.get('rec', { best: 0, n: 0 });
            el.innerHTML = `<div class="bw-menu"><div class="bw-prev">${pinSpots().map(s => `<i style="left:${(s.x - 0.5) * 180 + 50}%;top:${(4.1 - s.y) * 90}%"></i>`).join('')}</div>
  <div class="bw-mt">保龄球</div><div class="bw-ms">左右拖动瞄准，点「出球」开始蓄力，再点一下出手<br>${P.length} 人轮流，每人投完一局换下一位</div>
  <div class="bw-lab">局数</div><div class="bw-seg">${[5, 10].map(n => `<button type="button" data-bw="nf" data-n="${n}" class="${nF === n ? 'on' : ''}">${n} 局</button>`).join('')}</div>
  <button type="button" class="ga-btn bw-go" data-bw="go">开始</button>
  <div class="bw-rec">${rec.n ? `最高 ${rec.best} 分 · 已玩 ${rec.n} 场` : ''}</div></div>`;
            api.turnP(null);
        }
        function frame() {
            el.innerHTML = `<div class="bw-wrap"><div class="bw-sheet" data-sheet></div>
  <div class="bw-lanebox" data-box><canvas class="bw-cv" data-cv></canvas><div class="bw-msg" data-msg></div></div>
  <div class="bw-ctl"><div class="bw-pow"><i data-pow></i></div><button type="button" class="ga-btn" data-bw="throw">出球</button></div></div>`;
            cv = el.querySelector('[data-cv]'); ctx2 = cv.getContext('2d');
            sizeCv(); bindAim();
        }
        function sizeCv() {
            const box = el.querySelector('[data-box]'); if (!box || !cv) return;
            const w = Math.min(box.clientWidth, 340), h = Math.round(Math.min(w * 1.35, Math.max(320, (el.closest('.ga-body') || box).clientHeight - 200)));
            const dpr = window.devicePixelRatio || 1;
            cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
            ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
            draw();
        }
        // 车道坐标 → 画布：画布显示 y∈[0, LANE_L+0.2]，透视简化成梯形
        function proj(x, y) {
            const w = parseFloat(cv.style.width), h = parseFloat(cv.style.height);
            const t = y / (LANE_L + 0.25), sc = 1 - t * 0.38, lw = w * 0.78 * sc;
            return { x: w / 2 + (x - 0.5) * lw, y: h - 18 - t * (h - 34), s: sc, lw };
        }
        function draw(ball, pins) {
            if (!ctx2) return;
            const w = parseFloat(cv.style.width), h = parseFloat(cv.style.height);
            const g = ctx2; g.clearRect(0, 0, w, h);
            const a = proj(0, 0), b = proj(1, 0), c = proj(1, LANE_L + 0.25), d = proj(0, LANE_L + 0.25);
            const gw = 0.09;
            const ga = proj(-gw, 0), gb = proj(1 + gw, 0), gc = proj(1 + gw, LANE_L + 0.25), gd = proj(-gw, LANE_L + 0.25);
            g.fillStyle = '#ededed'; g.beginPath(); g.moveTo(ga.x, ga.y); g.lineTo(gb.x, gb.y); g.lineTo(gc.x, gc.y); g.lineTo(gd.x, gd.y); g.fill();
            g.fillStyle = '#fbfaf7'; g.strokeStyle = '#d8d8d8'; g.lineWidth = 1;
            g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); g.stroke();
            // 木板线、箭头标记
            g.strokeStyle = '#efece6';
            for (let k = 1; k < 10; k++) { const p1 = proj(k / 10, 0), p2 = proj(k / 10, LANE_L + 0.25); g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke(); }
            g.fillStyle = '#bdbdbd';
            for (let k = 1; k < 7; k++) { const p = proj(k / 7, 1.4 + Math.abs(k - 3.5) * 0.12); g.beginPath(); g.moveTo(p.x, p.y - 6 * p.s); g.lineTo(p.x - 3 * p.s, p.y + 3 * p.s); g.lineTo(p.x + 3 * p.s, p.y + 3 * p.s); g.fill(); }
            const fl = proj(0, 0.05), fr = proj(1, 0.05); g.strokeStyle = '#111'; g.beginPath(); g.moveTo(fl.x, fl.y); g.lineTo(fr.x, fr.y); g.stroke();
            // 瓶
            const ps = pins || (st ? st.pins.filter(p => p.up) : []);
            ps.slice().sort((x, y) => y.y - x.y).forEach(p => {
                const q = proj(p.x, p.y), r = Math.max(3, PIN_R * q.lw * 1.25);
                const down = pins && p.hit && Math.hypot(p.x - p.ox, p.y - p.oy) > PIN_R * 0.8;
                g.fillStyle = down ? '#e4e4e4' : '#fff'; g.strokeStyle = down ? '#c8c8c8' : '#222'; g.lineWidth = 1.2;
                g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI * 2); g.fill(); g.stroke();
                if (!down) { g.strokeStyle = '#b44'; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, r * 0.55, 0, Math.PI * 2); g.stroke(); }
            });
            // 瞄准线 + 球
            const bx = ball ? ball.x : ballX, by = ball ? ball.y : 0.15;
            if (!ball && phase !== 'roll' && P[pi] && P[pi].kind === 'user' && !over) {
                const ar = aim * Math.PI / 180, e = proj(ballX + Math.sin(ar) * 1.6, 0.15 + Math.cos(ar) * 1.6), s0 = proj(ballX, 0.15);
                g.strokeStyle = '#111'; g.setLineDash([4, 4]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(s0.x, s0.y); g.lineTo(e.x, e.y); g.stroke(); g.setLineDash([]);
            }
            if (by < LANE_L + 0.3) { const q = proj(bx, by); g.fillStyle = '#111'; g.beginPath(); g.arc(q.x, q.y, Math.max(4, BALL_R * q.lw), 0, Math.PI * 2); g.fill(); }
        }
        function bindAim() {
            let sx = null, sa = 0;
            cv.addEventListener('pointerdown', e => { if (!canAct()) return; sx = e.clientX; sa = aim; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
            cv.addEventListener('pointermove', e => { if (sx == null || !canAct()) return; aim = api.clamp(sa + (e.clientX - sx) * 0.12, -9, 9); draw(); });
            const up = () => { sx = null; };
            cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        }
        const canAct = () => !over && !busy && P[pi] && P[pi].kind === 'user' && phase === 'aim';
        function sheet() {
            const sc = {};
            P.forEach(p => { sc[p.id] = scoreFrames(F[p.id], nF); });
            const box = el.querySelector('[data-sheet]'); if (!box) return;
            box.innerHTML = `<table class="bw-tb"><tr><th></th>${[...Array(nF)].map((_, k) => `<th class="${k === fi ? 'cur' : ''}">${k + 1}</th>`).join('')}<th>总</th></tr>${P.map((p, i) => {
                const fr = F[p.id], tot = sc[p.id].filter(x => x != null).pop() || 0;
                return `<tr class="${i === pi && !over ? 'on' : ''}"><td class="bw-pn">${esc(who(p))}</td>${[...Array(nF)].map((_, k) => { const m = fr[k] ? marks(fr[k], k === nF - 1) : []; return `<td><div class="bw-mk">${m.map(x => `<span>${x}</span>`).join('')}</div><div class="bw-cs">${sc[p.id][k] ?? ''}</div></td>`; }).join('')}<td class="bw-tot">${tot}</td></tr>`;
            }).join('')}</table>`;
            P.forEach(p => api.infoP(p.id, String(sc[p.id].filter(x => x != null).pop() || 0)));
        }
        function msg(t) { const m = el.querySelector('[data-msg]'); if (m) { m.textContent = t || ''; m.classList.toggle('show', !!t); } }
        function rack() { st = { ballX: 0.5, pins: pinSpots().map((s, id) => ({ ...s, id, up: true })) }; }
        function start() {
            token++; over = false; fi = 0; pi = 0; busy = false; phase = 'aim'; aim = 0;
            P.forEach(p => { F[p.id] = []; skill[p.id] = 0.55 + Math.random() * 0.35; api.subP(p.id, ''); });
            frame(); rack(); sheet();
            api.sayAs(api.chars[0].id, api.rnd(L.start));
            turn();
        }
        function turn() {
            if (over) return;
            const p = P[pi];
            if (!api.multi) api.turn(p.kind === 'user' ? 'me' : 'ta'); else api.turnP(p.id);
            const fr = F[p.id][fi] || (F[p.id][fi] = []);
            if (!fr.length) rack();
            phase = 'aim'; aim = 0; power = 0; sheet(); draw();
            const pw = el.querySelector('[data-pow]'); if (pw) pw.style.width = '0%';
            const tb = el.querySelector('[data-bw=throw]');
            if (p.kind === 'user') { if (tb) { tb.disabled = false; tb.textContent = '出球'; } msg(`第 ${fi + 1} 局 · 第 ${fr.length + 1} 球 · 左右拖动瞄准`); }
            else {
                if (tb) { tb.disabled = true; tb.textContent = `${p.name} 投球中`; }
                msg(`${p.name} · 第 ${fi + 1} 局`);
                const my = ++token;
                setTimeout(() => {
                    if (!api.alive() || my !== token || over) return;
                    const sk = skill[p.id], left = st.pins.filter(x => x.up);
                    const tx = left.length < 10 ? left.reduce((s, x) => s + x.x, 0) / left.length : 0.5 + (Math.random() - 0.5) * 0.06;
                    const ang = Math.atan2(tx - 0.5, 3.4) * 180 / Math.PI + (Math.random() - 0.5) * 9 * (1 - sk);
                    roll(ang, 0.72 + Math.random() * 0.25);
                }, window.__bowlFast ? 10 : 700);
            }
        }
        function startMeter() {
            phase = 'power'; const t0 = performance.now();
            const tb = el.querySelector('[data-bw=throw]'); if (tb) tb.textContent = '出手';
            const pw = el.querySelector('[data-pow]');
            const loop = () => {
                if (phase !== 'power' || !api.alive()) return;
                const t = (performance.now() - t0) / 900; power = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI / 2));
                if (pw) pw.style.width = (power * 100) + '%';
                meter = requestAnimationFrame(loop);
            };
            loop();
            if (window.__bowlFast) power = 0.9;
        }
        async function roll(ang, pw) {
            busy = true; phase = 'roll'; const my = token;
            if (meter) cancelAnimationFrame(meter);
            const tb = el.querySelector('[data-bw=throw]'); if (tb) tb.disabled = true;
            const p = P[pi];
            const r = await simulate(st, ang, pw, (b, ps) => { if (api.alive()) draw(b, ps); });
            if (!api.alive() || my !== token || over) return;
            const fr = F[p.id][fi]; const last = fi === nF - 1;
            fr.push(r.down);
            const strike = r.down === 10 && (fr.length === 1 || last);
            const spare = !strike && fr.length >= 2 && fr[fr.length - 2] + r.down === 10 && fr[fr.length - 2] !== 10;
            msg(strike ? '全中 STRIKE' : spare ? '补中 SPARE' : r.gutter ? '洗沟' : `击倒 ${r.down} 个`);
            api.subP(p.id, strike ? '全中' : spare ? '补中' : `${r.down} 瓶`);
            if (p.kind === 'char' && (strike || (r.gutter && Math.random() < 0.5)) && Math.random() < 0.6) api.sayAs(p.id, api.rnd(strike ? L.strike : L.gutter));
            sheet();
            await api.sleep(window.__bowlFast ? 20 : 900);
            if (!api.alive() || my !== token || over) return;
            busy = false;
            if (last && !frameDone(fr, true) && st.pins.every(x => !x.up)) rack();
            if (frameDone(fr, last)) {
                pi++;
                if (pi >= P.length) { pi = 0; fi++; }
                if (fi >= nF) return finish();
            }
            turn();
        }
        async function finish() {
            over = true; token++; const my = token; phase = 'aim';
            api.turnP(null); sheet(); msg('');
            const tot = {}; P.forEach(p => { tot[p.id] = scoreFrames(F[p.id], nF).filter(x => x != null).pop() || 0; });
            const rank = P.slice().sort((a, b) => tot[b.id] - tot[a.id]);
            const top = tot[rank[0].id], winners = rank.filter(p => tot[p.id] === top);
            const rec = api.store.get('rec', { best: 0, n: 0 }); rec.n++; if (tot.me > rec.best) rec.best = tot.me; api.store.set('rec', rec);
            const sp = winners.find(p => p.kind === 'char') || api.chars[0];
            api.thinkAs(sp.id);
            const t = await api.aiAs(sp.id, `保龄球打完了，${rank.map(p => `${who(p) === '你' ? api.me.name : p.name} ${tot[p.id]} 分`).join('，')}。用你的口吻说一句，20 字内。`, { maxTokens: 80, quiet: true });
            if (!api.alive() || my !== token) return;
            api.sayAs(sp.id, t || api.rnd(L.end));
            await api.sleep(window.__bowlFast ? 100 : 900);
            if (!api.alive() || my !== token) return;
            const o = { winners: winners.map(p => p.id), title: winners.length > 1 ? '平分' : winners[0].kind === 'user' ? '你赢了' : `${winners[0].name} 赢了`, sub: `${nF} 局 · 最高 ${top} 分`,
                ranking: rank.map(p => ({ id: p.id, text: `${tot[p.id]} 分` })), again: start, againText: '再来一场' };
            if (!api.multi) o.win = winners.length > 1 ? null : winners[0].kind === 'user';
            api.result(o);
        }
        const onClick = e => {
            const b = e.target.closest('[data-bw]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.bw;
            if (a === 'nf') { nF = +b.dataset.n; api.store.set('frames', nF); menu(); }
            else if (a === 'go') start();
            else if (a === 'throw') {
                if (over || busy || P[pi].kind !== 'user') return;
                if (phase === 'aim') startMeter(); else if (phase === 'power') roll(aim, power);
            }
        };
        const onRs = () => { if (cv && api.alive()) sizeCv(); };
        el.addEventListener('click', onClick); window.addEventListener('resize', onRs);
        let ro = null; try { ro = new ResizeObserver(onRs); ro.observe(el); } catch (e) { /* 旧 WebView */ }
        menu();
        GA._bowlPeek = () => ({ over, pi, fi, phase, mine: !!(P[pi] && P[pi].kind === 'user'), busy });
        return () => { token++; over = true; phase = 'x'; if (meter) cancelAnimationFrame(meter); el.removeEventListener('click', onClick); window.removeEventListener('resize', onRs); if (ro) ro.disconnect(); };
    },
});
})();
