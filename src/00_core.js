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
