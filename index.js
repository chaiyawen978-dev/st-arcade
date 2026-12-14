// 游戏厅 · SillyTavern 扩展（由 build.py 生成，改 src/ 里的文件）

/* ===== 00_core.js ===== */
// 游戏厅：和当前角色一对一玩小游戏。小窗 / 全屏 / 收起成小圆点；连酒馆主 API 或自填 API。
(function () {
'use strict';
if (window.GA && window.GA.__core) return;
const MODULE = 'stArcade';
const VERSION = '1.2.0-dev';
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
const ICON_IMG = { werewolf: 'werewolf.webp', gomoku: 'gomoku.webp', ludo: 'ludo.webp', ddz: 'ddz.webp', uno: 'uno.webp', soup: 'soup.webp', idiom: 'idiom.webp', puzzle: 'puzzle.webp', tangram: 'tangram.webp', spy: 'spy.webp', tacit: 'tacit.webp', connect4: 'connect4.webp' };
const GROUPS = [['party', '多人派对'], ['board', '棋盘对弈'], ['cards', '牌桌'], ['words', '推理 · 文字'], ['brain', '益智拼搭'], ['fun', '小玩意']];
const META = {
    werewolf: ['party'], spy: ['party'], tacit: ['party'],
    gomoku: ['board'], connect4: ['board'], ludo: ['board'],
    ddz: ['cards'], uno: ['cards'],
    soup: ['words'], room: ['words'], idiom: ['words'], draw: ['words'],
    puzzle: ['brain'], tangram: ['brain'],
    tarot: ['fun'], fortune: ['fun'], claw: ['fun'], mini: ['fun'],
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
function groupOf(g) { return g.group || (META[g.id] && META[g.id][0]) || 'fun'; }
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
    <div class="ga-pseats" hidden><div class="ga-prow"></div><div class="ga-pbub empty"><div class="ga-pbin"><b class="ga-pbn"></b><span class="ga-pbt"></span></div></div></div>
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
    else if (a === 'restore') { if (Date.now() - (dragEnd || 0) > 250) setMode(S().win.prev === 'full' ? 'full' : 'float'); }
    else if (a === 'full') setMode(S().win.mode === 'full' ? 'float' : 'full');
    else if (a === 'back') { if (view === 'home') return; renderHome(); }
    else if (a === 'set') renderSettings();
    else if (a === 'game') openGame(b.dataset.id);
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
    const groups = GROUPS.map(([gid, gname]) => [gname, GAMES.filter(g => groupOf(g) === gid)]).filter(x => x[1].length);
    const known = new Set(GROUPS.map(x => x[0]));
    const rest = GAMES.filter(g => !known.has(groupOf(g)));
    if (rest.length) groups.push(['更多', rest]);
    b.innerHTML = `<div class="ga-home">
  <div class="ga-who">
    <div class="ga-pair">${avatarHtml(u)}${avatarHtml(ch || { name: '?' })}</div>
    <div class="ga-whot"><b>${ch ? `${esc(u.name)} 和 ${esc(ch.name)}` : esc(u.name)}</b><span>${ch ? '今天玩点什么？' : '多人游戏可以直接邀请角色'}</span></div>
  </div>
  ${groups.map(([gname, list]) => `<section class="ga-gp"><h3 class="ga-gph"><span>${esc(gname)}</span><i>${list.length}</i></h3><div class="ga-grid">${list.map(tile).join('')}</div></section>`).join('')}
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
    const B = b.firstElementChild;
    B.addEventListener('input', e => {
        const k = e.target.dataset.k; if (!k) return;
        const api = S().api;
        if (k === 'temp') { api.temp = parseFloat(e.target.value); b.querySelector('[data-tv]').textContent = api.temp.toFixed(2); }
        else api[k] = e.target.value.trim();
        save();
    });
    B.addEventListener('click', async e => {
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
<div class="wq-table" data-tb>
  <div class="wq-bw ta" data-bw>${bowl(0)}</div>
  <svg class="wq-bd" viewBox="0 0 16 16" data-bd></svg>
  <div class="wq-bw me" data-bw>${bowl(1)}</div>
</div>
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
  <div class="uu-top"><div class="uu-oback" data-ob></div></div>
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

/* ===== 20_soup.js ===== */
// 游戏厅 · 海龟汤：角色出题，你只能问「是不是」，TA 只答 是 / 不是 / 无关 / 接近了。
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

const ANS = ['是', '不是', '无关', '接近了'];
const L = {
    open: ['我这有一碗汤，你来尝尝？', '准备好了吗？只能问是不是哦。', '这碗汤我熬了好久，猜猜看。'],
    是: ['嗯，方向对了。', '是的，继续。', '有点意思。', '对。'],
    不是: ['想歪了。', '不对哦。', '不是这样。', '换个方向。'],
    无关: ['这个不重要。', '跟这个没关系。', '别在这上面纠结。'],
    接近了: ['哎，很接近了！', '快摸到边了。', '再大胆一点。'],
    win: ['……被你猜到了。', '对，就是这样！你好厉害。', '答对了，这碗汤你喝明白了。'],
    miss: ['还差一点，再问问看？', '不太对，关键的地方没说到。', '不是这样哦。'],
    close: ['沾边了，但还差关键的一块。', '方向对了，再具体一点。'],
    peek: ['这就放弃啦？汤底给你。', '好吧好吧，揭晓答案。', '下次再坚持一下嘛。'],
};

/* 判定的规范化 */
function normA(a) {
    a = String(a || '').trim();
    if (/接近|差不多|快了|是也不是|部分/.test(a)) return '接近了';
    if (/^(不是|否|不对|错)/.test(a)) return '不是';
    if (/无关|不重要|没关系|不相关/.test(a)) return '无关';
    if (/^(是|对|yes)/i.test(a)) return '是';
    return '';
}
const hasAny = (t, arr) => (arr || []).some(w => w && t.includes(w));
function localAsk(s, q) {
    const keyHits = (s.k || []).filter(g => hasAny(q, g)).length;
    const hy = hasAny(q, s.y), hn = hasAny(q, s.n);
    if (keyHits >= 2) return '接近了';
    if (hy && !hn) return '是';
    if (hn && !hy) return '不是';
    if (hy && hn) return '接近了';
    if (keyHits) return '是';
    return '无关';
}
function localGuess(s, t) {
    const k = s.k || [];
    const hit = k.filter(g => hasAny(t, g)).length;
    if (!k.length) return { ok: false, close: false };
    const need = Math.max(1, Math.ceil(k.length * 0.6));
    return { ok: hit >= need, close: hit > 0 && hit < need };
}
function keyList(k) {
    if (!Array.isArray(k)) return [];
    return k.map(x => Array.isArray(x) ? x.map(String).filter(Boolean) : [String(x)]).filter(x => x.length).slice(0, 5);
}

const ICON = '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 20.5h8"/><path d="M9 7.5c0-1.2 1.2-1.6 1.2-2.8M13.2 7.5c0-1.2 1.2-1.6 1.2-2.8"/>';
const IC = {
    spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15.5H5.5A1.5 1.5 0 0 1 4 18z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15.5h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
};
/* 开始页舞台：一碗冒热气的汤 */
const STAGE = `<svg viewBox="0 0 240 150" class="sp-art" aria-hidden="true">
  <ellipse cx="120" cy="132" rx="78" ry="8" fill="#d3dbd9"/>
  <path d="M174 70l34-30" stroke="#b9a27a" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="210" cy="38" rx="9" ry="6" fill="#c9b48c" transform="rotate(-40 210 38)"/>
  <path d="M52 78h136a68 52 0 0 1-136 0z" fill="#fff" stroke="#c6d0cd" stroke-width="2"/>
  <path d="M70 112h100" stroke="#e3e8e6" stroke-width="2"/>
  <ellipse cx="120" cy="78" rx="68" ry="12" fill="#9fb5b0"/>
  <ellipse cx="120" cy="80" rx="58" ry="8" fill="#8fa8a2"/>
  <g class="sp-turtle"><ellipse cx="146" cy="78" rx="10" ry="4.5" fill="#6f8f86"/><circle cx="158" cy="76.5" r="3" fill="#6f8f86"/></g>
  <circle cx="98" cy="79" r="2" fill="#c8d6d2"/><circle cx="110" cy="83" r="1.4" fill="#c8d6d2"/>
  <g class="sp-steam" stroke="#a9b6b3" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M96 58c-7-8 7-12 0-22s6-12 0-20"/><path d="M120 54c-7-8 7-12 0-22s6-12 0-20"/><path d="M144 58c-7-8 7-12 0-22s6-12 0-20"/>
  </g>
  <g class="sp-qm"><circle cx="186" cy="20" r="13" fill="#2b2b2e"/><text x="186" y="25.5" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">?</text></g>
</svg>`;

GA.reg({
    id: 'soup', name: '海龟汤', desc: 'TA 出题，你问是不是', icon: ICON, order: 20,
    mount(el, api) {
        const { esc, svg } = api;
        const ch = api.char.name;
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { play: 0, win: 0, peek: 0, done: [] };
        if (!Array.isArray(st.done)) st.done = [];
        const saveSt = () => api.store.set('st', st);
        let quiet = false; // AI 失败过一次后，后面的兜底不再反复弹提示
        let g = null;      // 当前这碗汤 { s, log, asked, over, guessMode, busy }
        let last = 'bank'; // 上一碗是怎么来的，「再来一碗」沿用
        let peekArm = 0, peekTimer = 0, making = false;
        const solved = () => SOUPS.filter(s => st.done.includes(s.id)).length;

        const aiJ = async (task, max) => {
            const r = await api.aiJSON(task, null, { maxTokens: max, quiet });
            if (r == null) quiet = true;
            return r;
        };
        const seats = () => {
            api.sub('ta', g ? '出题人' : '');
            api.sub('me', g ? '' : `猜中 ${st.win} 碗`);
            api.info('me', g ? `已问 ${g.asked}` : '');
        };

        /* ---------- 开始页 ---------- */
        function home() {
            g = null; making = false;
            el.classList.add('sp-fit');
            api.turn(null); seats();
            el.innerHTML = `<div class="sp-menu">
  <div class="sp-stage">${STAGE}<span class="sp-chip">已解开 ${solved()} / ${SOUPS.length}</span></div>
  <div class="sp-mcs">
    <button type="button" class="sp-mc dark" data-sp="ai"><i>${svg(IC.spark)}</i><b>现熬一碗</b><span>现编一道新题</span></button>
    <button type="button" class="sp-mc" data-sp="bank"><i>${svg(IC.book)}</i><b>题库来一碗</b><span>${SOUPS.length} 道经典题</span></button>
  </div>
  <div class="sp-rule"><span>只能问「是 / 不是」的问题</span><button type="button" data-sp="rules">规则</button></div>
  <div class="sp-rules" data-rules hidden><p>${esc(ch)} 出一碗汤（一个离奇的小故事），你来提问，TA 只会回答 <em>是</em><em>不是</em><em>无关</em><em>接近了</em>。想通了就点「猜汤底」说出真相，实在不行可以「看汤底」。</p></div>
  <div class="sp-rec">喝过 ${st.play} 碗 · 猜中 ${st.win} · 看汤底 ${st.peek}</div>
</div>`;
            api.say(api.rnd(L.open));
        }

        function bankSoup() {
            const left = SOUPS.filter(s => !st.done.includes(s.id));
            return api.rnd(left.length ? left : SOUPS);
        }

        async function makeAI() {
            if (making) return;
            making = true; last = 'ai';
            const btn = el.querySelector('[data-sp=ai]');
            if (btn) { el.querySelectorAll('.sp-mc').forEach(b => { b.disabled = true; }); btn.classList.add('busy'); btn.querySelector('b').textContent = '熬汤中'; btn.querySelector('span').innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>'; }
            api.think(); api.turn('ta');
            const o = await aiJ(`你要给对方出一道原创的「海龟汤」推理题：汤面是一个离奇但温和的小故事，汤底是合理又出人意料的真相。不要血腥、不要死亡和暴力，可以温馨、好笑或有点小悬疑。再列出猜中真相必须说到的 2~4 个关键点，每个关键点给几个同义词。
输出 JSON：{"t":"题目名，2~6字","q":"汤面，70字以内，以问句结尾","a":"汤底，100字以内","k":[["关键点","同义词","同义词"]]}`, 700);
            if (!api.alive()) return;
            making = false;
            let s = null;
            if (o && typeof o.q === 'string' && typeof o.a === 'string' && o.q.trim().length > 6 && o.a.trim().length > 4) {
                const k = keyList(o.k);
                s = { id: 'ai', t: String(o.t || '新汤').slice(0, 10), q: o.q.trim().slice(0, 160), a: o.a.trim().slice(0, 240), k, y: k.flat(), n: [], ai: 1 };
            } else {
                api.toast('TA 没编出来，先从题库来一碗');
                s = bankSoup();
            }
            play(s);
        }

        /* ---------- 对局 ---------- */
        function play(s) {
            g = { s, log: [], asked: 0, over: '', guessMode: false, busy: false };
            st.play++; saveSt();
            el.classList.remove('sp-fit');
            el.innerHTML = `<div class="sp-play">
  <div class="sp-tkw"><div class="sp-tk" data-tk>
    <div class="sp-tk-h"><span class="sp-tag">汤面</span><b>${esc(s.t)}</b>${s.ai ? '<em>现编</em>' : ''}<span class="sp-gap"></span><span class="sp-fold" data-foldtxt></span></div>
    <p>${esc(s.q)}</p>
  </div></div>
  <div class="sp-log" data-log><div class="sp-tipline">${esc(ch)} 只答：<b>是</b> · <b>不是</b> · <b>无关</b> · <b>接近了</b></div></div>
  <div class="sp-bar" data-bar>
    <div class="sp-mode" data-modetip hidden><span>${svg(IC.bulb)}猜汤底：把你想到的真相写出来</span><button type="button" data-sp="cancel">取消</button></div>
    <div class="sp-in"><input type="text" maxlength="80" enterkeyhint="send" autocomplete="off" data-q placeholder="问一个是不是的问题"><button type="button" class="ga-btn sp-send" data-sp="send" aria-label="发送">问</button></div>
    <div class="sp-acts"><button type="button" class="sp-act" data-sp="guess">${svg(IC.bulb)}猜汤底</button><button type="button" class="sp-act ghost" data-sp="peek">${svg(IC.eye)}<span>看汤底</span></button></div>
  </div>
</div>`;
            fold(false);
            seats(); api.turn('me');
            api.say(s.ai ? api.rnd(['这碗是我刚熬的，猜猜看？', '新鲜出锅，问吧。']) : api.rnd(L.open));
            const inp = el.querySelector('[data-q]');
            inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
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
        const qRow = q => addRow(`<div class="sp-q"><div class="sp-qb">${esc(q)}</div></div>`);
        const aRow = () => addRow(`<div class="sp-a"><span class="sp-stamp wait"><span class="ga-dots"><i></i><i></i><i></i></span></span><span class="sp-say"></span></div>`);
        function fillA(row, label, cls, say) {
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
            api.turn(b ? 'ta' : 'me');
            el.querySelectorAll('[data-bar] button, [data-bar] input').forEach(x => { x.disabled = b; });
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

        function submit() {
            if (!g || g.over || g.busy) return;
            const inp = el.querySelector('[data-q]');
            const t = inp.value.trim();
            if (!t) { inp.focus(); return; }
            inp.value = '';
            if (g.guessMode) guess(t); else ask(t);
            fold(true);
        }

        async function ask(q) {
            const s = g.s;
            g.asked++;
            seats();
            qRow(q);
            setBusy(true); api.think();
            const row = aRow();
            const recent = g.log.slice(-6).map(x => `问：${x.q} 答：${x.a}`).join('\n');
            const o = await aiJ(`你在主持「海龟汤」。\n汤面：${s.q}\n汤底（绝对不能透露）：${s.a}\n${recent ? '之前的问答：\n' + recent + '\n' : ''}对方现在问：「${q}」\n请根据汤底如实判断，a 只能是「是」「不是」「无关」「接近了」之一（问到了关键点附近但不完全对时用「接近了」；问题不是是非题也答「无关」）。再用你的口吻补一句很短的话（15字以内，可以逗对方，但不能泄露汤底）。\n输出 JSON：{"a":"是","say":"..."}`, 160);
            if (!api.alive() || !g) return;
            let a = o && normA(o.a), say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 40) : '';
            if (!a) { a = localAsk(s, q); say = api.rnd(L[a]); }
            g.log.push({ q, a });
            fillA(row, a, 'a' + ANS.indexOf(a), say);
            api.say(a + (say ? '。' + say.replace(/^[，。,\s]+/, '') : ''));
            setBusy(false); fold(true); scrollEnd();
            el.querySelector('[data-q]')?.focus();
        }

        async function guess(t) {
            const s = g.s;
            qRow('我猜：' + t).classList.add('guess');
            setBusy(true); api.think();
            const row = aRow();
            const o = await aiJ(`「海龟汤」\n汤面：${s.q}\n汤底：${s.a}\n对方猜的真相：「${t}」\n判断对方是否说中了汤底的核心（关键点基本说到就算对，不要求字字相同）。没说中但有一部分对时 close 为 true。say 用你的口吻评价一句（25字以内）；没说中时可以暗示还差哪一块，但绝不能直接说出答案。\n输出 JSON：{"ok":false,"close":false,"say":"..."}`, 200);
            if (!api.alive() || !g) return;
            let ok, close, say;
            if (o && typeof o.ok === 'boolean') { ok = o.ok; close = !!o.close; say = String(o.say || '').trim().slice(0, 60); }
            else { const r = localGuess(s, t); ok = r.ok; close = r.close; say = ''; }
            if (!say) say = api.rnd(ok ? L.win : close ? L.close : L.miss);
            g.log.push({ q: '猜：' + t, a: ok ? '猜中' : close ? '接近' : '不对' });
            fillA(row, ok ? '猜中' : close ? '接近' : '不对', ok ? 'a0 big' : close ? 'a3 big' : 'a1 big', say);
            api.say(say);
            setBusy(false);
            if (ok) { finish('win'); return; }
            setGuessMode(false);
            scrollEnd();
        }

        async function peek() {
            if (!g || g.over || g.busy) return;
            const b = el.querySelector('[data-sp=peek]');
            if (!peekArm) {
                peekArm = 1; b.querySelector('span').textContent = '确定看？'; b.classList.add('arm');
                clearTimeout(peekTimer);
                peekTimer = setTimeout(() => { peekArm = 0; if (b.isConnected) { b.querySelector('span').textContent = '看汤底'; b.classList.remove('arm'); } }, 3000);
                return;
            }
            peekArm = 0; clearTimeout(peekTimer);
            finish('peek');
            api.think();
            const t = await api.ai(`对方放弃了，你揭晓了海龟汤的汤底（${g.s.a}）。用你的口吻说一句，可以小小得意或安慰，20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.peek));
        }

        function finish(kind) {
            const s = g.s;
            g.over = kind;
            if (kind === 'win') { st.win++; if (!s.ai && !st.done.includes(s.id)) st.done.push(s.id); }
            else st.peek++;
            saveSt();
            api.turn(null);
            el.querySelector('[data-bar]').hidden = true;
            fold(false);
            addRow(`<div class="sp-bottom"><span class="sp-tag dark">汤底</span><p>${esc(s.a)}</p></div>`);
            api.result({
                win: kind === 'win' ? true : false,
                title: kind === 'win' ? '猜中了！' : '汤底揭晓',
                sub: `${kind === 'win' ? '' : '这碗没喝明白 · '}一共问了 ${g.asked} 个问题`,
                html: `<div class="ga-g-soup sp-rs"><span class="sp-tag dark">汤底 · ${esc(s.t)}</span><p>${esc(s.a)}</p></div>`,
                again: () => { if (last === 'ai') { home(); makeAI(); } else { last = 'bank'; play(bankSoup()); } },
                againText: '再来一碗',
            });
        }

        /* ---------- 事件 ---------- */
        const onClick = e => {
            const tk = e.target.closest('[data-tk]');
            if (tk && g && g.log.length && el.contains(tk)) { fold(!tk.classList.contains('fold')); return; }
            const b = e.target.closest('[data-sp]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.sp;
            if (a === 'ai') makeAI();
            else if (a === 'bank') { last = 'bank'; play(bankSoup()); }
            else if (a === 'rules') { const r = el.querySelector('[data-rules]'); r.hidden = !r.hidden; b.classList.toggle('on', !r.hidden); }
            else if (a === 'send') submit();
            else if (a === 'guess') { if (g && !g.over && !g.busy) setGuessMode(true); }
            else if (a === 'cancel') { if (g && !g.busy) setGuessMode(false); }
            else if (a === 'peek') peek();
        };
        el.addEventListener('click', onClick);
        home();
        return () => { clearTimeout(peekTimer); el.removeEventListener('click', onClick); g = null; };
    },
});
})();

/* ===== 21_room.js ===== */
// 游戏厅 · 密室逃脱：AI 现编一个小密室（或用内置的），你点物件 / 输入行动，和角色一起找线索、开锁、逃出去。
(function () {
'use strict';
if (!window.GA) return;

/* 密室格式：
   { n 名字, intro 开场, door 门的描述, code 门的密码 或 needDoor 开门要的道具, win 逃出时的描述,
     o: [{ id, n 名字, t 调查结果, give 得到的道具, f 得到的线索标记, need 需要的道具, nt 缺道具时的描述,
           lock 物件自己的密码, lt 上锁时的描述, ta 角色看到后说的话 }],
     hints: [[条件, 提示]]   条件 '!x'：还没有 x（线索标记 / 道具 / 看过的物件 id）时给这条；'' 为最后一条 } */
const ROOMS = [
    { id: 'study', n: '旧书房', intro: '你和 TA 醒来时，被锁在一间满是灰尘的旧书房里。', code: '749', door: '门上有一把三位数的密码锁。', win: '咔哒——门开了！走廊的风吹进来。',
      o: [{ id: 'clock', n: '挂钟', t: '挂钟早就停了，指针停在 7 点整。钟的背面用小刀刻着一个「一」字。', f: 'clock', ta: '7 点……这个钟背后怎么刻了个「一」？' },
          { id: 'photo', n: '相框', t: '一张泛黄的全家福，照片里有 4 个人。相框背面写着一个「二」字。', f: 'photo', ta: '四个人……背面又是一个数字，「二」。' },
          { id: 'rug', n: '地毯', t: '你掀开地毯，地板上用粉笔写着一个 9，旁边写着「三」。', f: 'rug', ta: '一、二、三……我好像懂了点什么。' },
          { id: 'lamp', n: '台灯', t: '台灯的底座松了，你拧开它，里面掉出一把小钥匙。', give: '小钥匙', ta: '钥匙！肯定能开什么东西。' },
          { id: 'desk', n: '书桌抽屉', need: '小钥匙', nt: '抽屉锁着，需要一把小钥匙。', t: '用小钥匙打开抽屉，里面有张纸条：「密码按 一、二、三 的顺序，数字藏在它们身上。」', f: 'note', ta: '一二三……钟、相框、地毯！' },
          { id: 'shelf', n: '书架', t: '书架上的书都很旧，有一本《时间简史》被翻得很烂，但里面什么也没有。', ta: '这个好像只是摆设。' }],
      hints: [['!lamp', '先看看台灯，底座好像松了。'], ['!note', '钥匙能开书桌的抽屉。'], ['!clock', '挂钟背面好像刻着字。'], ['!photo', '相框背面也有字，数数照片里有几个人。'], ['!rug', '地毯下面是不是藏了东西？'], ['', '按纸条说的：一是钟的 7，二是照片的 4，三是地毯的 9。']] },
    { id: 'store', n: '雨夜便利店仓库', intro: '雨夜，你和 TA 在便利店躲雨，回过神来发现被锁在了后面的仓库。', door: '卷帘门紧闭，旁边写着：遥控器在储物柜里。', needDoor: '遥控器', win: '嘀——卷帘门缓缓升起，外面的雨停了。',
      o: [{ id: 'box', n: '纸箱', t: '一堆纸箱里翻出一个手电筒，还有电。', give: '手电筒', ta: '有手电了，那边那个角落好黑。' },
          { id: 'dark', n: '黑暗的角落', need: '手电筒', nt: '太黑了，什么都看不见。', t: '手电照过去，墙上贴着一张便利贴：「储物柜密码 = 最后一笔交易的时间」。', f: 'memo', ta: '最后一笔交易……收银台会有记录吧？' },
          { id: 'till', n: '收银台', t: '收银机吐出一张小票，最后一笔交易时间：23:05。', f: 'receipt', ta: '23:05，这么晚还有人来买东西。' },
          { id: 'locker', n: '储物柜', lock: '2305', lt: '储物柜上有一把四位数的密码锁。', t: '储物柜打开了，里面放着卷帘门的遥控器。', give: '遥控器', ta: '遥控器！我们可以出去了。' },
          { id: 'fridge', n: '冰柜', t: '冰柜里全是冰淇淋，冷气扑面而来。', ta: '出去之后我请你吃一根。' }],
      hints: [['!手电筒', '纸箱里说不定有能用的东西。'], ['!memo', '有手电了，去照照那个黑角落。'], ['!receipt', '收银台会记录最后一笔交易的时间。'], ['!遥控器', '储物柜的密码就是小票上的时间，四位数。'], ['', '用遥控器开卷帘门。']] },
    { id: 'green', n: '天台花房', intro: '你们在天台的玻璃花房里看星星，门却自己锁上了。', code: '251', door: '玻璃门上有一把三位数的密码锁。', win: '门开了，夜风很凉，星星还在。',
      o: [{ id: 'bench', n: '长椅', t: '长椅下面有个工具箱，里面有一副园艺手套。', give: '手套', ta: '手套，拨花的时候用得上吧。' },
          { id: 'rose', n: '红玫瑰', need: '手套', nt: '玫瑰的刺太多了，不戴手套没法拨开数。', t: '戴上手套拨开叶子，红玫瑰一共开了 2 朵。', f: 'red', ta: '红的 2 朵。' },
          { id: 'daisy', n: '黄雏菊', t: '黄雏菊开了 5 朵。', f: 'yellow', ta: '黄的 5 朵。' },
          { id: 'hya', n: '蓝风信子', t: '蓝风信子只开了 1 朵。', f: 'blue', ta: '蓝的只有 1 朵，好可怜。' },
          { id: 'can', n: '喷壶', t: '喷壶是空的，壶底贴着一张字条：「按彩虹的颜色顺序」。', f: 'rainbow', ta: '彩虹的顺序……红、橙、黄、绿、蓝？' },
          { id: 'tele', n: '望远镜', t: '望远镜对着一颗很亮的星星。', ta: '那颗星星，好像一直在看着我们。' }],
      hints: [['!rainbow', '喷壶底下好像贴着东西。'], ['!手套', '长椅下面的工具箱看过了吗？'], ['!red', '有手套就能去数玫瑰了。'], ['!yellow', '数数雏菊开了几朵。'], ['!blue', '风信子也要数。'], ['', '彩虹顺序是红、黄、蓝：2、5、1。']] },
    { id: 'cabin', n: '雪夜小木屋', intro: '大雪封山，你们躲进一间小木屋取暖，醒来时门被人从里面挂上了锁。', door: '木门上挂着一把铜锁，需要钥匙。', needDoor: '铜钥匙', win: '铜锁「咔」地弹开，门外的雪地亮得晃眼。',
      o: [{ id: 'cal', n: '日历', t: '墙上的日历停在 12 月，24 日被红笔圈了起来，旁边写着「她的生日」。', f: 'date', ta: '平安夜生日，好浪漫。' },
          { id: 'album', n: '相册', t: '相册最后一页写着：「铁盒的密码是她的生日，月在前，日在后。」', f: 'rule', ta: '她的生日……刚才好像在哪儿看到过。' },
          { id: 'tin', n: '铁盒', lock: '1224', lt: '壁炉边有个铁盒，挂着一把四位数的密码锁。', t: '铁盒打开了，里面有一把铜钥匙，还有一张写着「生日快乐」的卡片。', give: '铜钥匙', ta: '铜钥匙！门上的锁也是铜的。' },
          { id: 'window', n: '窗户', t: '窗外大雪纷飞，窗框被冻住了，怎么也推不开。', ta: '从窗户出去是没戏了。' },
          { id: 'pot', n: '茶壶', t: '茶壶里的茶还温着，好像主人刚离开不久。', ta: '……有点怪，但茶挺香的。' }],
      hints: [['!date', '墙上的日历好像圈了什么日子。'], ['!rule', '翻翻相册，也许写着密码的规则。'], ['!铜钥匙', '铁盒密码：月在前日在后，12 月 24 日。'], ['', '用铜钥匙开门。']] },
];

const L = {
    open: ['别慌，我们一起找找。', '先四处看看吧，线索肯定就在这屋里。', '好吧，看来得动动脑子了。'],
    need: ['好像缺点什么东西。', '这个得先找到别的东西才行。', '打不开……先去别处看看？'],
    bad: ['不对，锁没动。', '嗯……不是这个数。', '错了，再想想。'],
    nothing: ['好像没什么发现。', '这个……没什么用吧？', '我觉得线索不在这儿。'],
    seen: ['这个刚才看过了。', '还是老样子。'],
    hint: ['我觉得……', '给你个提示：', '要不试试这个：'],
    win: ['出来了！跟你一起，好像也没那么可怕。', '我们逃出来啦！', '搞定！下次换我带路。'],
    quit: ['我们……还是先放弃吧。', '算了，下次一定能出去。'],
};

/* 校验 AI 编的密室能不能玩通 */
function sanitize(o) {
    if (!o || typeof o !== 'object') return null;
    const s = v => typeof v === 'string' ? v.trim() : (typeof v === 'number' ? String(v) : '');
    const objs = Array.isArray(o.o) ? o.o : Array.isArray(o.objects) ? o.objects : null;
    if (!objs || objs.length < 3) return null;
    const out = { id: 'ai', ai: 1, n: s(o.n || o.name).slice(0, 14) || '神秘房间', intro: s(o.intro).slice(0, 160), door: s(o.door).slice(0, 80) || '门锁着。', win: s(o.win).slice(0, 80) || '门开了，我们出来了！', say: s(o.say).slice(0, 40), o: [], hints: [] };
    const ids = new Set();
    objs.slice(0, 6).forEach((x, i) => {
        if (!x || typeof x !== 'object') return;
        let id = s(x.id).replace(/[^\w\u4e00-\u9fff]/g, '') || 'o' + i;
        if (ids.has(id)) id += i;
        ids.add(id);
        const it = { id, n: s(x.n || x.name).slice(0, 8), t: s(x.t || x.text).slice(0, 140) };
        if (!it.n || !it.t) return;
        for (const k of ['give', 'f', 'need', 'nt', 'lock', 'lt', 'ta']) { const v = s(x[k]); if (v) it[k] = v.slice(0, k === 'nt' || k === 'lt' || k === 'ta' ? 60 : 16); }
        if (it.lock) it.lock = it.lock.replace(/\s/g, '');
        out.o.push(it);
    });
    if (out.o.length < 3) return null;
    const code = s(o.code).replace(/\s/g, ''), need = s(o.needDoor);
    if (code && /^[0-9A-Za-z]{2,8}$/.test(code)) out.code = code;
    else if (need) out.needDoor = need.slice(0, 16);
    else return null;
    // 模拟一遍：能拿到的道具 / 能打开的物件
    const have = new Set();
    let grow = true, n = 0;
    while (grow && n++ < 10) {
        grow = false;
        for (const x of out.o) {
            if (x.need && !have.has(x.need)) continue;
            if (x.give && !have.has(x.give)) { have.add(x.give); grow = true; }
        }
    }
    if (out.needDoor && !have.has(out.needDoor)) return null;
    if (out.o.some(x => x.need && !have.has(x.need))) return null;
    // 密码要在线索里出现（整串或每一位数字）
    const allText = out.o.map(x => x.t).join(' ');
    const numTexts = out.o.filter(x => /[0-9零一二三四五六七八九十两]/.test(x.t)).length;
    const codeOk = c => allText.includes(c) || [...c].every(d => allText.includes(d)) || numTexts >= 2;
    if (out.code && !codeOk(out.code)) return null;
    if (out.o.some(x => x.lock && !codeOk(x.lock))) return null;
    if (Array.isArray(o.hints)) {
        o.hints.slice(0, 8).forEach(h => {
            if (Array.isArray(h) && h.length >= 2) out.hints.push([s(h[0]), s(h[1]).slice(0, 80)]);
            else if (typeof h === 'string') out.hints.push(['', h.slice(0, 80)]);
        });
    }
    out.hints = out.hints.filter(h => h[1]);
    if (!out.hints.length) {
        out.o.filter(x => x.f || x.give).forEach(x => out.hints.push(['!' + x.id, `仔细看看「${x.n}」。`]));
        out.hints.push(['', out.code ? `把找到的线索拼起来，门的密码是 ${out.code.length} 位。` : `用「${out.needDoor}」开门。`]);
    }
    return out;
}

const ICON = '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21"/><path d="M3.5 21h17"/><circle cx="14.5" cy="12.5" r=".9"/>';

/* 物件 / 道具的小图标（按名字里的关键字挑，挑不到就用放大镜） */
const OBJ = [
    [/钟|表/, '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'],
    [/相册|日记|本子|笔记|信封|书信/, '<path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6z"/><path d="M6 3.5v17M9.5 8h5.5M9.5 11h4"/>'],
    [/相框|照片|画像|海报|挂画|油画/, '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.5 16l5-5 4 4 2.5-2.5 5.5 5"/><circle cx="15.5" cy="9.5" r="1.3"/>'],
    [/毯|垫/, '<rect x="5" y="4" width="14" height="16" rx="1"/><path d="M5 2.5v1.5M9 2.5v1.5M13 2.5v1.5M17 2.5v1.5M5 20v1.5M9 20v1.5M13 20v1.5M17 20v1.5M8.5 12l3.5-4 3.5 4-3.5 4z"/>'],
    [/灯|蜡烛/, '<path d="M8 3.5h8l3 7H5z"/><path d="M12 10.5V19M8 20.5h8"/>'],
    [/抽屉|桌/, '<rect x="3.5" y="6" width="17" height="5" rx="1"/><path d="M5 11v8.5M19 11v8.5M8 11v4h8v-4M11 13h2"/>'],
    [/书架|书/, '<path d="M4 20.5h16M5 4h3v16.5H5zM9.5 6h3v14.5h-3zM14 5.5l2.8-.8 3.4 15-2.8.8z"/>'],
    [/保险|铁盒|密码箱|宝箱/, '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="12" cy="12" r="3.2"/><path d="M12 8.8v1M12 14.2v1M8.8 12h1M14.2 12h1M6.5 19v1.5M17.5 19v1.5"/>'],
    [/箱|盒|袋|包裹/, '<path d="M3.5 8l8.5-4 8.5 4v9l-8.5 4-8.5-4z"/><path d="M3.5 8l8.5 4 8.5-4M12 12v9"/>'],
    [/角落|黑暗|阴影|暗处|床底/, '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'],
    [/收银|机器|电脑|终端/, '<rect x="4" y="11" width="16" height="9" rx="1.5"/><path d="M6.5 11V6.5h7V11M9 3.5h5M8 14.5h1M11.5 14.5h1M15 14.5h1M8 17h8"/>'],
    [/冰柜|冰箱/, '<rect x="5.5" y="3" width="13" height="18" rx="2"/><path d="M5.5 10h13M8.5 6v2M8.5 13v3"/>'],
    [/柜|橱/, '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M12 3.5v17M9.5 11v2M14.5 11v2"/>'],
    [/椅|凳|沙发/, '<path d="M4 11h16M5 11V7.5h14V11M5.5 11l-1 7M18.5 11l1 7M4.5 15h15"/>'],
    [/床/, '<path d="M3.5 18.5V7M3.5 14h17v4.5M20.5 14v-2.5a2.5 2.5 0 0 0-2.5-2.5h-7v5M6.5 11.5h2.5"/>'],
    [/花|玫瑰|菊|风信子|草|植|树|盆栽/, '<circle cx="12" cy="7.6" r="2"/><circle cx="12" cy="4.2" r="1.7"/><circle cx="15.2" cy="7" r="1.7"/><circle cx="8.8" cy="7" r="1.7"/><circle cx="13.9" cy="10.6" r="1.7"/><circle cx="10.1" cy="10.6" r="1.7"/><path d="M12 12.5v8M12 17c-1.6-.2-3-1.2-3.5-2.8M12 16c1.6-.2 3-1.2 3.5-2.8"/>'],
    [/喷壶|水壶/, '<path d="M6 9.5h9v9a1.5 1.5 0 0 1-1.5 1.5h-6A1.5 1.5 0 0 1 6 18.5z"/><path d="M15 12l5-4M6 11.5H4.5a1.5 1.5 0 0 0 0 3H6M8 9.5V7.5h5v2"/>'],
    [/茶|杯|咖啡|碗/, '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H15.5M9 3.5c0 1.5 1.5 1.5 1.5 3M12.5 3.5c0 1.5 1.5 1.5 1.5 3"/>'],
    [/瓶|罐/, '<path d="M9 3.5h6M10 3.5v3c-2.5 1.5-4 3.8-4 6.8A6 6 0 0 0 12 20.5a6 6 0 0 0 6-7.2c0-3-1.5-5.3-4-6.8v-3"/>'],
    [/望远镜/, '<path d="M4 13.5l12-6 1.8 3.6-12 6z"/><path d="M16 7.5l2.6-1.3 1.8 3.6-2.6 1.3M11 14.5l-3 6M11 14.5l3 6"/>'],
    [/镜/, '<ellipse cx="12" cy="10" rx="6" ry="7.5"/><path d="M12 17.5v3M9 20.5h6M9.5 7.5l2-2"/>'],
    [/日历|月历/, '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4M9 14h2v2H9z"/>'],
    [/窗/, '<rect x="5" y="3.5" width="14" height="17" rx="1"/><path d="M12 3.5v17M5 12h14"/>'],
    [/画架/, '<path d="M12 3v2M5 5h14v10H5zM8 15l-2.5 6M16 15l2.5 6M12 15v4"/>'],
    [/黑板|白板|板/, '<rect x="3.5" y="4.5" width="17" height="12" rx="1"/><path d="M8 20.5l2-4M16 20.5l-2-4M7 9h6M7 12h9"/>'],
    [/琴|钢琴/, '<rect x="3.5" y="7" width="17" height="10" rx="1"/><path d="M7.5 7v6M11 7v6M14.5 7v6M18 7v6"/>'],
    [/电话|手机/, '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>'],
];
const ITEM = [
    [/钥匙|钥/, '<circle cx="7.5" cy="12" r="3.5"/><path d="M11 12h9.5M17.5 12v3M20 12v2.5"/>'],
    [/手电|电筒/, '<path d="M7 3.5h10l-2 5v11.5h-6V8.5z"/><path d="M12 12.5v2"/>'],
    [/遥控/, '<rect x="8" y="3" width="8" height="18" rx="2.5"/><circle cx="12" cy="8" r="1.6"/><path d="M10.5 13h3M10.5 16h3"/>'],
    [/手套/, '<path d="M8 21v-4l-2.6-4.4a1.4 1.4 0 0 1 2.5-1.4L9 13V5.3a1.3 1.3 0 0 1 2.6 0V10V4.3a1.3 1.3 0 0 1 2.6 0V10V5.3a1.3 1.3 0 0 1 2.6 0V14c0 2.6-.9 4.5-2 5.5V21z"/>'],
    [/纸|条|信|卡|地图|照片/, '<path d="M6 3.5h8.5L18 7v13.5H6z"/><path d="M14 3.5V7.5h4M9 12h6M9 15.5h6"/>'],
    [/刀|剪/, '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M8.3 15.7L18 4M15.7 15.7L6 4"/>'],
    [/电池/, '<rect x="4" y="8" width="15" height="8" rx="1.5"/><path d="M19 10.5h1.5v3H19M8 12h4M10 10v4"/>'],
];
const ICO = {
    look: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    box: '<path d="M3.5 8l8.5-4 8.5 4v9l-8.5 4-8.5-4z"/><path d="M3.5 8l8.5 4 8.5-4M12 12v9"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/>',
    back: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    list: '<path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    del: '<path d="M9 5.5h10.5a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9L3 12z"/><path d="M11.5 9.5l5 5M16.5 9.5l-5 5"/>',
    kbd: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7.5 14h9"/>',
    gift: '<rect x="4" y="9" width="16" height="11.5" rx="1.5"/><path d="M3 9h18M12 9v11.5M12 9c-1.5-4-6-4-5-1.5.5 1.2 3 1.5 5 1.5zM12 9c1.5-4 6-4 5-1.5-.5 1.2-3 1.5-5 1.5z"/>',
};
const pickIco = (list, name, def) => (list.find(([re]) => re.test(name || '')) || [0, def])[1];
const ROOM_ICO = { study: OBJ[6][1], store: OBJ[10][1], green: OBJ[15][1], cabin: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>' };

/* 开始页舞台：一面墙、一扇锁着的门、一把钥匙 */
const STAGE = `<svg viewBox="0 0 240 150" class="rm-art" aria-hidden="true">
  <rect x="0" y="120" width="240" height="30" fill="#ddd6ca"/>
  <path d="M0 120h240" stroke="#cfc6b6" stroke-width="2"/>
  <rect x="86" y="22" width="68" height="100" rx="4" fill="#fff" stroke="#d6cec0" stroke-width="2"/>
  <rect x="94" y="30" width="52" height="92" rx="2" fill="#bfae94"/>
  <rect x="100" y="38" width="40" height="34" rx="2" fill="none" stroke="#ad9a7e" stroke-width="2"/>
  <rect x="100" y="80" width="40" height="34" rx="2" fill="none" stroke="#ad9a7e" stroke-width="2"/>
  <circle cx="136" cy="78" r="3.6" fill="#2b2b2e"/>
  <rect x="152" y="66" width="16" height="22" rx="3" fill="#2b2b2e"/>
  <g fill="#fff"><circle cx="157" cy="72" r="1.3"/><circle cx="163" cy="72" r="1.3"/><circle cx="157" cy="77" r="1.3"/><circle cx="163" cy="77" r="1.3"/><circle cx="157" cy="82" r="1.3"/><circle cx="163" cy="82" r="1.3"/></g>
  <g class="rm-clock"><circle cx="44" cy="44" r="15" fill="#fff" stroke="#cfc6b6" stroke-width="2"/><path d="M44 35v9l6 4" stroke="#2b2b2e" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  <rect x="24" y="76" width="34" height="26" rx="2" fill="#fff" stroke="#cfc6b6" stroke-width="2"/><path d="M27 99l9-9 7 6 5-4 8 7" stroke="#b8ad9a" stroke-width="2" fill="none"/>
  <rect x="182" y="40" width="38" height="80" rx="2" fill="#fff" stroke="#d6cec0" stroke-width="2"/><path d="M182 66h38M182 92h38" stroke="#d6cec0" stroke-width="2"/>
  <rect x="188" y="48" width="6" height="18" fill="#a8b9b2"/><rect x="196" y="52" width="5" height="14" fill="#c9a27e"/><rect x="203" y="46" width="7" height="20" fill="#9aa7c4"/>
  <rect x="190" y="76" width="16" height="16" rx="2" fill="#e6dccb"/>
  <g class="rm-key"><circle cx="70" cy="132" r="6" fill="none" stroke="#b08a4e" stroke-width="3.4"/><path d="M76 132h18M89 132v5M93 132v4" stroke="#b08a4e" stroke-width="3.4" stroke-linecap="round"/></g>
</svg>`;
function doorSvg(code, open) {
    return `<svg viewBox="0 0 60 92" class="rm-dsvg${open ? ' open' : ''}" aria-hidden="true">
  <rect x="3" y="3" width="54" height="86" rx="3" fill="#fff" stroke="#d6cec0" stroke-width="2"/>
  <rect x="9" y="9" width="42" height="80" fill="#fff4d6"/>
  <g class="rm-leaf"><rect x="9" y="9" width="42" height="80" rx="1.5" fill="#bfae94"/>
  <rect x="14" y="15" width="32" height="28" rx="1.5" fill="none" stroke="#ad9a7e" stroke-width="1.6"/><rect x="14" y="49" width="32" height="34" rx="1.5" fill="none" stroke="#ad9a7e" stroke-width="1.6"/>
  <circle cx="44" cy="47" r="2.6" fill="#2b2b2e"/>
  ${code ? '<rect x="36" y="53" width="11" height="15" rx="2" fill="#2b2b2e"/><g fill="#fff"><circle cx="39.5" cy="57" r=".9"/><circle cx="43.5" cy="57" r=".9"/><circle cx="39.5" cy="60.5" r=".9"/><circle cx="43.5" cy="60.5" r=".9"/><circle cx="39.5" cy="64" r=".9"/><circle cx="43.5" cy="64" r=".9"/></g>'
        : '<circle cx="44" cy="56" r="3.4" fill="#2b2b2e"/><path d="M44 57v5" stroke="#2b2b2e" stroke-width="2.4" stroke-linecap="round"/>'}</g>
</svg>`;
}

GA.reg({
    id: 'room', name: '密室逃脱', desc: '一起找线索逃出去', icon: ICON, order: 21,
    mount(el, api) {
        const { esc, svg } = api;
        const ch = api.char.name;
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { play: 0, win: 0, hints: 0, done: [] };
        if (!Array.isArray(st.done)) st.done = [];
        const saveSt = () => api.store.set('st', st);
        let quiet = false, making = false;
        let R = null; // 当前对局
        let quitArm = 0, quitTimer = 0, winTimer = 0;

        /* ---------- 开始页 ---------- */
        function home() {
            R = null; making = false;
            el.classList.add('rm-fit');
            api.turn(null); api.sub('ta', ''); api.info('me', ''); api.sub('me', `逃出 ${st.win} 次`);
            el.innerHTML = `<div class="rm-menu">
  <div class="rm-stage">${STAGE}<span class="rm-chip">逃出 ${st.win} / 进过 ${st.play}</span></div>
  <button type="button" class="ga-btn rm-go" data-rm="ai">${svg(ICO.spark)}<span>让 ${esc(ch)} 设计一间密室</span></button>
  <div class="rm-rooms">${ROOMS.map(r => `<button type="button" class="rm-rc${st.done.includes(r.id) ? ' done' : ''}" data-rm="pick" data-id="${r.id}"><i>${svg(ROOM_ICO[r.id] || ICO.box)}</i><b>${esc(r.n)}</b>${st.done.includes(r.id) ? `<em>${svg(ICO.check)}</em>` : ''}</button>`).join('')}</div>
  <div class="rm-rule"><span>点房间里的东西调查，拿道具、找密码</span><button type="button" data-rm="rules">规则</button></div>
  <div class="rm-rules" data-rules hidden><p>你和 ${esc(ch)} 被关在一个房间里。点物件调查，有的会给你道具（进背包），有的要用道具或密码才能打开。凑齐线索后点门开锁。也可以打字行动，比如「翻翻抽屉」「输入密码 123」。卡住了就点「提示」。</p></div>
</div>`;
            api.say(api.rnd(['今天想被关在哪儿？', '我设计了几个房间，敢不敢进？', '密室嘛，我可不怕。']));
        }

        async function makeAI() {
            if (making) return;
            making = true;
            const btn = el.querySelector('[data-rm=ai]');
            if (btn) { el.querySelectorAll('.rm-go,.rm-rc').forEach(b => { b.disabled = true; }); btn.classList.add('busy'); btn.innerHTML = `<span class="ga-dots"><i></i><i></i><i></i></span><span>${esc(ch)} 正在布置房间</span>`; }
            api.think(); api.turn('ta');
            const o = await api.aiJSON(`请设计一个能在几分钟内解开的小密室，你和对方一起被关在里面。场景温和有趣，不要血腥恐怖。要求：
1. 4~5 个可调查的物件，每个物件 t 是调查后看到的内容（要写出具体的数字或文字线索）。
2. 线索链：至少一个物件给出道具（give），另一个物件需要这个道具才能调查（need，nt 是缺道具时的描述）；可以有一个物件带自己的密码锁（lock 为密码，lt 为上锁时的描述），开了以后给出道具或线索。
3. 出口：要么门是密码锁（code，3~4 位数字，必须能从物件的线索里推出来），要么需要某个道具开门（needDoor，必须是某个物件 give 的道具）。
4. ta 是你看到这个物件时说的一句话（15字内，用你的口吻，可以吐槽）。hints 是由浅到深的提示，条件写 "!物件id" 表示还没看过这个物件时给这条，最后一条条件为空、直接点破答案。
输出 JSON：{"n":"房间名","intro":"开场描述，60字内","say":"你的开场白，20字内","door":"门的样子","code":"749","needDoor":"","win":"开门那一刻的描述","o":[{"id":"英文短id","n":"物件名","t":"调查结果","give":"","f":"","need":"","nt":"","lock":"","lt":"","ta":""}],"hints":[["!clock","提示"],["","最后的提示"]]}`, null, { maxTokens: 1400, quiet });
            if (!api.alive()) return;
            making = false;
            const r = sanitize(o);
            if (!r) { if (o == null) quiet = true; api.toast('这个密室没设计好，先进一个内置的'); }
            play(r || bankRoom());
        }
        function bankRoom() {
            const left = ROOMS.filter(r => !st.done.includes(r.id));
            return api.rnd(left.length ? left : ROOMS);
        }

        /* ---------- 对局 ---------- */
        function play(room) {
            clearTimeout(winTimer);
            R = { r: room, items: [], flags: new Set(), seen: new Set(), open: new Set(), tried: new Set(), steps: 0, hints: 0, wrong: 0, over: false, busy: false, mode: null, code: '', t0: Date.now(), log: [], fresh: '' };
            st.play++; saveSt();
            el.classList.add('rm-fit');
            el.innerHTML = `<div class="rm-play">
  <div class="rm-note" data-note></div>
  <div class="rm-scene" data-scene></div>
  <div class="rm-dock" data-dock>
    <div class="rm-bagrow"><span class="rm-baglab">背包</span><div class="rm-bag" data-bag></div>
      <button type="button" class="rm-ib" data-rm="type" aria-label="打字行动">${svg(ICO.kbd)}<span>打字</span></button>
      <button type="button" class="rm-ib" data-rm="hint" aria-label="提示">${svg(ICO.bulb)}<span>提示</span></button>
      <button type="button" class="rm-ib ghost" data-rm="quit" aria-label="放弃">${svg(ICO.flag)}<span>放弃</span></button></div>
    <div class="rm-in" data-inrow hidden><input type="text" maxlength="60" enterkeyhint="send" autocomplete="off" data-q placeholder="想做什么？比如：翻翻抽屉"><button type="button" class="ga-btn rm-send" data-rm="send">行动</button></div>
  </div>
</div>`;
            api.sub('ta', room.n + (room.ai ? ' · 现编' : ''));
            api.sub('me', '');
            api.turn('me');
            note('scene', room.intro || '你们被锁在了这个房间里。');
            drawScene(); drawBag(); stepInfo();
            api.say(room.say || api.rnd(L.open));
            const body = el.closest('.ga-body');
            if (body && body.clientHeight > 600) showType(true);
            el.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
        }
        const has = x => !!x && (R.flags.has(x) || R.items.includes(x) || R.seen.has(x));
        const stepInfo = () => api.info('me', `第 ${R.steps} 步`);

        /* 场景：门 + 物件卡片 */
        function drawScene() {
            const sc = el.querySelector('[data-scene]');
            if (!sc || !R) return;
            if (R.mode) { drawLock(sc); return; }
            sc.classList.remove('locking');
            el.querySelector('.rm-play')?.classList.remove('locking');
            sc.innerHTML = `<div class="rm-grid">
  <button type="button" class="rm-door${R.over ? ' opened' : ''}" data-rm="door"><span class="rm-dimg">${doorSvg(!!R.r.code, R.over)}</span><b>门</b><small>${R.over ? '打开了' : R.r.code ? `${R.r.code.length} 位密码` : '要钥匙'}</small></button>
  ${R.r.o.map(x => {
                const locked = x.lock && !R.open.has(x.id);
                const needs = x.need && !R.items.includes(x.need) && R.tried.has(x.id);
                const seen = R.seen.has(x.id);
                return `<button type="button" class="rm-obj${seen ? ' seen' : ''}${R.fresh === x.id ? ' fresh' : ''}" data-rm="obj" data-id="${esc(x.id)}">
    <i>${svg(pickIco(OBJ, x.n, ICO.look))}</i><b>${esc(x.n)}</b>
    ${locked ? `<em class="rm-badge lk">${svg(ICO.lock)}</em>` : needs ? `<em class="rm-badge nd">${svg(ICO.lock)}</em>` : seen ? `<em class="rm-badge ok">${svg(ICO.check)}</em>` : '<em class="rm-badge q">?</em>'}
  </button>`;
            }).join('')}
</div>`;
            R.fresh = '';
        }
        /* 密码锁面板 */
        function drawLock(sc) {
            const isDoor = R.mode === 'door';
            const x = isDoor ? null : R.r.o.find(o => o.id === R.mode);
            const code = String(isDoor ? R.r.code : (x && x.lock) || '');
            const digits = /^\d+$/.test(code);
            const n = code.length || 4;
            sc.classList.add('locking');
            el.querySelector('.rm-play')?.classList.add('locking');
            sc.innerHTML = `<div class="rm-lock">
  <div class="rm-lk-h">${svg(ICO.lock)}<b>${esc(isDoor ? '门' : (x ? x.n : ''))} · ${n} 位密码</b><button type="button" class="rm-lk-x" data-rm="cancel" aria-label="取消">${svg(ICO.close)}</button></div>
  <div class="rm-slots" data-slots>${Array.from({ length: n }, (_, i) => `<span class="${R.code[i] ? 'on' : ''}">${esc(R.code[i] || '')}</span>`).join('')}</div>
  ${digits ? `<div class="rm-pad">${[1, 2, 3, 4, 5].map(d => `<button type="button" data-rm="key" data-k="${d}">${d}</button>`).join('')}<button type="button" class="fn" data-rm="del" aria-label="删除">${svg(ICO.del)}</button>${[6, 7, 8, 9, 0].map(d => `<button type="button" data-rm="key" data-k="${d}">${d}</button>`).join('')}<button type="button" class="go" data-rm="unlock">开</button></div>`
                : '<div class="rm-sub">在下面输入密码，点「开锁」</div>'}
</div>`;
            const row = el.querySelector('[data-inrow]');
            if (row) row.hidden = digits ? true : false;
        }
        function drawBag() {
            const b = el.querySelector('[data-bag]');
            if (!b) return;
            const slots = Math.max(3, R.items.length);
            b.innerHTML = Array.from({ length: slots }, (_, i) => {
                const it = R.items[i];
                return it ? `<span class="rm-it${R.newItem === it ? ' new' : ''}" title="${esc(it)}">${svg(pickIco(ITEM, it, ICO.box))}<small>${esc(it)}</small></span>` : '<span class="rm-it empty"></span>';
            }).join('');
            R.newItem = '';
        }
        /* 旁白卡：显示最新发现；点「记录」可以看全部 */
        const NOTE_IC = { scene: ICO.look, find: ICO.look, item: ICO.gift, lock: ICO.lock, hint: ICO.bulb, sys: ICO.look, bad: ICO.lock, win: ICO.check };
        function note(kind, text, act) {
            R.log.push({ kind, text, act: act || '' });
            const n = el.querySelector('[data-note]');
            if (!n) return;
            n.className = 'rm-note k-' + kind;
            void n.offsetWidth;
            n.classList.add('pop');
            n.innerHTML = `<i>${svg(NOTE_IC[kind] || ICO.look)}</i><div class="rm-nt">${act ? `<small>${esc(act)}</small>` : ''}<p>${esc(text)}</p></div>${R.log.length > 1 ? `<button type="button" class="rm-logb" data-rm="log" aria-label="记录">${svg(ICO.list)}</button>` : ''}`;
        }
        function showLog() {
            const n = el.querySelector('[data-note]');
            if (!n || !R) return;
            if (n.classList.contains('all')) { const l = R.log[R.log.length - 1]; R.log.pop(); note(l.kind, l.text, l.act); return; }
            n.className = 'rm-note all';
            n.innerHTML = `<div class="rm-hist">${R.log.map(l => `<div class="k-${l.kind}">${l.act ? `<small>${esc(l.act)}</small>` : ''}${esc(l.text)}</div>`).join('')}</div><button type="button" class="rm-logb on" data-rm="log" aria-label="收起记录">${svg(ICO.close)}</button>`;
            const h = n.querySelector('.rm-hist'); h.scrollTop = h.scrollHeight;
        }
        function step() { R.steps++; stepInfo(); }
        function showType(on) {
            R.typing = on;
            const row = el.querySelector('[data-inrow]'), b = el.querySelector('[data-rm=type]');
            if (row) row.hidden = !on;
            if (b) b.classList.toggle('on', on);
        }
        function setMode(m) {
            R.mode = m; R.code = '';
            const inp = el.querySelector('[data-q]'), row = el.querySelector('[data-inrow]');
            if (row) row.hidden = !R.typing;
            if (m) { inp.placeholder = '输入密码'; el.querySelector('[data-rm=send]').textContent = '开锁'; }
            else { inp.placeholder = '想做什么？比如：翻翻抽屉'; el.querySelector('[data-rm=send]').textContent = '行动'; }
            drawScene();
        }
        function setBusy(b) { R.busy = b; api.turn(b ? 'ta' : 'me'); el.querySelectorAll('[data-dock] button,[data-dock] input,[data-scene] button').forEach(x => { x.disabled = b; }); }
        function flash(id) { const b = el.querySelector(`[data-rm=obj][data-id="${id}"]`) || (id === 'door' && el.querySelector('[data-rm=door]')); if (b) { b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); } }
        function shake() { const s = el.querySelector('[data-slots]'); if (s) { s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); } }

        function examine(id) {
            const x = R.r.o.find(o => o.id === id);
            if (!x || R.over) return;
            step(); flash(id);
            const act = '调查「' + x.n + '」';
            if (x.need && !R.items.includes(x.need)) { R.tried.add(x.id); note('bad', x.nt || `需要「${x.need}」。`, act); api.say(api.rnd(L.need)); drawScene(); return; }
            if (x.lock && !R.open.has(x.id)) { note('lock', x.lt || `「${x.n}」上了锁。`, act); api.say(`这个要密码，${R.flags.size ? '线索里找找？' : '先找找线索吧。'}`); setMode(x.id); return; }
            if (R.seen.has(x.id) && !x.give) { note('find', x.t, act); api.say(api.rnd(L.seen)); return; }
            reveal(x, act);
        }
        function reveal(x, act) {
            const first = !R.seen.has(x.id);
            R.seen.add(x.id);
            if (x.f) R.flags.add(x.f);
            let t = x.t;
            if (x.give && !R.items.includes(x.give)) { R.items.push(x.give); R.newItem = x.give; t += `\n得到道具「${x.give}」`; drawBag(); note('item', t, act); }
            else note('find', t, act);
            api.say(first && x.ta ? x.ta : api.rnd(L.seen));
            R.fresh = x.id;
            if (R.mode) { R.mode = null; setMode(null); } else drawScene();
        }
        function door() {
            if (R.over) return;
            step(); flash('door');
            if (R.r.code) { note('lock', R.r.door, '去开门'); setMode('door'); api.say('密码是多少来着？'); return; }
            if (R.items.includes(R.r.needDoor)) { note('win', `用「${R.r.needDoor}」开门……`, '去开门'); win(); return; }
            note('bad', R.r.door || `需要「${R.r.needDoor}」。`, '去开门');
            api.say(api.rnd(L.need));
        }
        function tryCode(code) {
            code = String(code).replace(/\s/g, '');
            const target = R.mode;
            step();
            const act = '输入密码 ' + code;
            if (target === 'door') {
                if (code.toLowerCase() === String(R.r.code).toLowerCase()) { R.mode = null; setMode(null); note('win', '咔哒——密码对了！', act); win(); return; }
            } else {
                const x = R.r.o.find(o => o.id === target);
                if (x && code.toLowerCase() === String(x.lock).toLowerCase()) { R.open.add(x.id); R.mode = null; setMode(null); reveal(x, act + ' · 锁开了'); return; }
            }
            R.wrong++;
            note('bad', '密码不对，锁纹丝不动。', act);
            api.say(R.wrong >= 3 ? '要不……点一下提示？' : api.rnd(L.bad));
            R.code = '';
            if (R.mode) { drawScene(); shake(); }
        }
        function key(k) {
            if (!R || !R.mode) return;
            const code = String(R.mode === 'door' ? R.r.code : R.r.o.find(o => o.id === R.mode)?.lock || '');
            if (R.code.length >= code.length) return;
            R.code += k;
            const sl = el.querySelectorAll('[data-slots] span');
            sl.forEach((s, i) => { s.textContent = R.code[i] || ''; s.classList.toggle('on', !!R.code[i]); });
            if (R.code.length === code.length) setTimeout(() => { if (R && R.mode && R.code.length === code.length) tryCode(R.code); }, 220);
        }

        async function action(t) {
            // 直接说密码
            const m = t.match(/([0-9]{2,8})/);
            if (m) {
                const code = m[1];
                if (R.r.code && code === R.r.code) { R.mode = 'door'; tryCode(code); return; }
                const lockObj = R.r.o.find(x => x.lock && !R.open.has(x.id) && code === x.lock);
                if (lockObj) { R.mode = lockObj.id; tryCode(code); return; }
                const locked = R.r.o.find(x => x.lock && !R.open.has(x.id) && R.seen.has(x.id)) || R.r.o.find(x => x.lock && !R.open.has(x.id));
                if (!R.r.code && !locked) { step(); note('sys', '这里好像没有要输密码的地方。', t); return; }
                R.mode = R.r.code ? 'door' : locked.id;
                tryCode(code); return;
            }
            // 提到了物件或门
            const hit = R.r.o.find(x => t.includes(x.n) || (x.n.length >= 2 && t.includes(x.n.slice(-2))) || (x.n.length >= 2 && t.includes(x.n.slice(0, 2))));
            if (hit) { examine(hit.id); return; }
            if (/门|出口|出去/.test(t)) { door(); return; }
            // 交给 TA 说一句
            step();
            setBusy(true); api.think();
            const state = `房间：${R.r.n}。物件：${R.r.o.map(x => x.n + (R.seen.has(x.id) ? '(已看：' + x.t + ')' : '')).join('；')}。门：${R.r.door}。已有道具：${R.items.join('、') || '无'}。`;
            const o = await api.aiJSON(`你们在玩密室逃脱。${state}\n对方想：「${t}」。如果这个行动其实是在调查某个物件，obj 填那个物件名，否则留空。say 用你的口吻回应一句（25字内，可以吐槽或给点方向，但不要直接说出密码）。\n输出 JSON：{"obj":"","say":"..."}`, null, { maxTokens: 160, quiet });
            if (!api.alive() || !R) return;
            setBusy(false);
            if (o == null) quiet = true;
            const obj = o && typeof o.obj === 'string' && o.obj.trim() ? R.r.o.find(x => x.n === o.obj.trim() || o.obj.includes(x.n)) : null;
            const say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 60) : '';
            if (obj) { R.steps--; examine(obj.id); return; }
            note('sys', '没有什么特别的发现。', t);
            api.say(say || api.rnd(L.nothing));
        }

        function hint() {
            if (!R || R.over) return;
            const h = R.r.hints.find(([c]) => !c || (c[0] === '!' ? !has(c.slice(1)) : false));
            const text = h ? h[1] : R.r.hints[R.r.hints.length - 1]?.[1] || '再四处看看吧。';
            R.hints++; st.hints++; saveSt();
            note('hint', text, `提示 · 第 ${R.hints} 次`);
            api.say(api.rnd(L.hint) + text);
        }

        function submit() {
            if (!R || R.over || R.busy) return;
            const inp = el.querySelector('[data-q]');
            const t = inp.value.trim();
            if (!t) { inp.focus(); return; }
            inp.value = '';
            if (R.mode) tryCode(t); else action(t);
        }

        const timeStr = () => { const sec = Math.round((Date.now() - R.t0) / 1000); return (sec >= 60 ? Math.floor(sec / 60) + ' 分 ' : '') + (sec % 60) + ' 秒'; };
        async function win() {
            R.over = true;
            st.win++; if (!R.r.ai && !st.done.includes(R.r.id)) st.done.push(R.r.id);
            saveSt();
            api.turn(null);
            lockAll();
            drawScene();
            const r = R.r, steps = R.steps, hints = R.hints, ts = timeStr();
            winTimer = setTimeout(() => {
                if (!api.alive()) return;
                api.result({ win: true, title: '逃出来了！', sub: `${steps} 步 · ${hints} 次提示 · ${ts}`, html: `<div class="ga-g-room rm-rs"><i>${svg(ICO.check)}</i><p>${esc(r.win)}</p></div>`, again: home, againText: '再来一间' });
            }, 900);
            api.think();
            const t = await api.ai(`你们刚刚一起逃出了密室「${r.n}」，一共 ${steps} 步，用了 ${hints} 次提示。用你的口吻说一句庆祝或调侃对方的话，25字以内。`, { maxTokens: 90, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.win));
        }
        function lockAll() { const row = el.querySelector('[data-dock]'); if (row) row.hidden = true; }
        function quit() {
            const b = el.querySelector('[data-rm=quit]');
            if (!quitArm) {
                quitArm = 1; b.classList.add('arm'); b.querySelector('span').textContent = '确定？';
                clearTimeout(quitTimer);
                quitTimer = setTimeout(() => { quitArm = 0; if (b.isConnected) { b.classList.remove('arm'); b.querySelector('span').textContent = '放弃'; } }, 3000);
                return;
            }
            quitArm = 0; clearTimeout(quitTimer);
            R.over = true; R.mode = null;
            const ans = R.r.hints.slice(-2).map(h => h[1]).join(' ');
            note('sys', '答案：' + ans, '放弃');
            api.turn(null); lockAll(); drawScene();
            el.querySelectorAll('[data-scene] button').forEach(x => { x.disabled = true; });
            api.result({ win: false, title: '没逃出去', sub: `${R.steps} 步 · ${R.hints} 次提示 · ${timeStr()}`, html: `<div class="ga-g-room rm-rs"><i>${svg(ICO.bulb)}</i><p>${esc(ans)}</p></div>`, again: home, againText: '再来一间' });
            api.say(api.rnd(L.quit));
        }

        const onClick = e => {
            const b = e.target.closest('[data-rm]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.rm;
            if (a === 'ai') makeAI();
            else if (a === 'pick') play(ROOMS.find(r => r.id === b.dataset.id) || bankRoom());
            else if (a === 'rules') { const r = el.querySelector('[data-rules]'); r.hidden = !r.hidden; b.classList.toggle('on', !r.hidden); }
            else if (!R) return;
            else if (a === 'log') showLog();
            else if (R.over || R.busy) return;
            else if (a === 'obj') { if (R.mode) setMode(null); examine(b.dataset.id); }
            else if (a === 'door') { if (R.mode) setMode(null); door(); }
            else if (a === 'key') key(b.dataset.k);
            else if (a === 'del') { R.code = R.code.slice(0, -1); key(''); }
            else if (a === 'unlock') { if (R.code) tryCode(R.code); else shake(); }
            else if (a === 'send') submit();
            else if (a === 'type') { showType(!R.typing); if (R.typing) el.querySelector('[data-q]').focus(); }
            else if (a === 'cancel') setMode(null);
            else if (a === 'hint') hint();
            else if (a === 'quit') quit();
        };
        el.addEventListener('click', onClick);
        home();
        return () => { clearTimeout(quitTimer); clearTimeout(winTimer); el.removeEventListener('click', onClick); R = null; };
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
const COLORS = ['#1d1d1f', '#c0574a', '#4f7cac', '#5f9a6e', '#d2a54a'];
/* 开始页舞台：一个画板、一支笔 */
const STAGE = `<svg viewBox="0 0 240 150" class="dw-art" aria-hidden="true">
  <path d="M84 132l-12 16M156 132l12 16M120 132v14" stroke="#c4b391" stroke-width="5" stroke-linecap="round"/>
  <rect x="50" y="14" width="140" height="118" rx="8" fill="#fff" stroke="#ddd6c9" stroke-width="2"/>
  <rect x="112" y="6" width="16" height="10" rx="3" fill="#c4b391"/>
  <g class="dw-doodle" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="160" cy="40" r="11" stroke="#d2a54a" stroke-width="3"/>
    <path d="M160 22v-5M160 63v-5M178 40h5M137 40h5M173 27l3-3M144 56l3-3M173 53l3 3M144 24l3 3" stroke="#d2a54a" stroke-width="2.4"/>
    <path d="M74 112V78l26-22 26 22v34z" stroke="#1d1d1f" stroke-width="3"/>
    <path d="M93 112V92h14v20" stroke="#1d1d1f" stroke-width="3"/>
    <path d="M136 112c0-14 8-22 8-34" stroke="#5f9a6e" stroke-width="3"/><circle cx="144" cy="72" r="9" stroke="#5f9a6e" stroke-width="3"/>
    <path d="M62 120h118" stroke="#4f7cac" stroke-width="3"/>
  </g>
  <g class="dw-pen" transform="translate(196 62) rotate(35)"><rect x="-5" y="-30" width="10" height="44" rx="2.5" fill="#d2b06b"/><rect x="-5" y="-30" width="10" height="7" rx="2" fill="#c0574a"/><path d="M-5 14l5 10 5-10z" fill="#f1dfb6"/><path d="M-1.6 21l1.6 3 1.6-3z" fill="#1d1d1f"/></g>
  <g><circle cx="22" cy="54" r="7" fill="#c0574a"/><circle cx="22" cy="76" r="7" fill="#4f7cac"/><circle cx="22" cy="98" r="7" fill="#5f9a6e"/></g>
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
// 游戏厅 · 成语接龙：你和角色轮流接，同音（首字与上一条尾字同音或同字）/ 同字两种规则。角色出招全用本地词库，不调 AI。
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
    good: ['哟，接得不错。', '可以啊。', '这个我也想到了。', '嗯哼，轮到我了。'],
    fail: ['……一时想不起来，算我输。', '卡住了，这个我真接不上。', '等等……不行，想不出来，你赢了。'],
    gloat: ['嘿嘿，接不上了吧？', '这局是我赢啦。', '下次再接再厉哦。'],
    timeout: ['时间到！', '太慢啦，时间到了。'],
};
const MODES = { homo: '同音', same: '同字' };
const TIMES = { 0: '不限时', 20: '20 秒', 40: '40 秒' };
const LEVELS = { easy: ['简单', 2500], normal: ['普通', 6000], hard: ['困难', 1e9] };

const ICON = '<rect x="3" y="3.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13" width="7.5" height="7.5" rx="1.8"/><path d="M10.5 7.25h3.5a3 3 0 0 1 3 3V13"/>';
const IC = {
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    same: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8M12 8v8"/>',
};
/* 开始页舞台：两排字块，首尾相接 */
function stageSvg() {
    const tile = (x, y, c, k) => `<g class="cy-st${k ? ' ' + k : ''}"><rect x="${x}" y="${y}" width="30" height="30" rx="7" fill="${k === 'dk' ? '#2b2b2e' : k === 'hot' ? '#f5ecd6' : '#fff'}" stroke="${k === 'hot' ? '#d9b765' : k === 'dk' ? '#2b2b2e' : '#d8d4c8'}" stroke-width="1.6"/><text x="${x + 15}" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="700" fill="${k === 'dk' ? '#fff' : '#2b2b2e'}">${c}</text></g>`;
    const r1 = ['一', '心', '一', '意'], r2 = ['意', '气', '风', '发'];
    return `<svg viewBox="0 0 240 150" class="cy-art" aria-hidden="true">
  ${r1.map((c, i) => tile(48 + i * 37, 22, c, i === 3 ? 'hot' : '')).join('')}
  <path d="M174 55v10H63v10" stroke="#c4bba8" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
  ${r2.map((c, i) => tile(48 + i * 37, 78, c, i === 0 ? 'hot' : 'dk')).join('')}
  <g class="cy-st3"><rect x="48" y="124" width="30" height="22" rx="7" fill="none" stroke="#c4bba8" stroke-width="1.6" stroke-dasharray="4 3"/><text x="63" y="139.5" text-anchor="middle" font-size="13" font-weight="700" fill="#b0a690">发</text></g>
</svg>`;
}

GA.reg({
    id: 'idiom', name: '成语接龙', desc: '轮流接成语，接不上就输', icon: ICON, order: 23,
    mount(el, api) {
        const { esc, svg } = api;
        const ch = api.char.name;
        const D = db();
        if (!D) { el.innerHTML = '<div class="ga-empty">成语词库没有加载，重新安装一下扩展试试。</div>'; return; }
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { win: 0, lose: 0, best: 0 };
        const saveSt = () => api.store.set('st', st);
        const cfg = Object.assign({ mode: 'homo', time: 0, level: 'normal' }, api.store.get('cfg', {}));
        let G = null, timer = 0, taTimer = 0;
        const stopTimers = () => { clearInterval(timer); clearTimeout(taTimer); timer = 0; taTimer = 0; };
        const py = i => D.sy[D.L[i]] || '';
        const pyF = i => D.sy[D.F[i]] || '';
        const chainBox = () => el.querySelector('[data-chain]');
        const scrollEnd = () => { const b = chainBox(); if (b) requestAnimationFrame(() => { b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }); }); };
        const lvDots = k => [1, 2, 3].map(n => `<i class="${n <= ({ easy: 1, normal: 2, hard: 3 })[k] ? 'on' : ''}"></i>`).join('');

        /* ---------- 开始页 ---------- */
        function home(noSay) {
            stopTimers(); G = null;
            el.classList.add('cy-fit');
            api.turn(null); api.sub('ta', ''); api.info('ta', ''); api.info('me', ''); api.sub('me', `${st.win} 胜 ${st.lose} 负`);
            el.innerHTML = `<div class="cy-menu">
  <div class="cy-stage">${stageSvg()}<span class="cy-chip">最长 ${st.best} 轮</span></div>
  <div class="cy-mcs">
    <button type="button" class="cy-mc${cfg.mode === 'homo' ? ' on' : ''}" data-cy="mode" data-v="homo"><i>${svg(IC.sound)}</i><b>同音接</b><span>首尾同音就算</span></button>
    <button type="button" class="cy-mc${cfg.mode === 'same' ? ' on' : ''}" data-cy="mode" data-v="same"><i>${svg(IC.same)}</i><b>同字接</b><span>必须是同一个字</span></button>
  </div>
  <div class="cy-opts">
    <button type="button" class="cy-opt" data-cy="level"><b>${esc(LEVELS[cfg.level][0])}</b><em class="cy-lv">${lvDots(cfg.level)}</em></button>
    <button type="button" class="cy-opt" data-cy="time">${svg(IC.clock)}<b>${esc(TIMES[cfg.time])}</b></button>
    <button type="button" class="cy-opt cy-rb" data-cy="rules">规则</button>
  </div>
  <button type="button" class="ga-btn cy-go" data-cy="start">开始接龙</button>
  <div class="cy-rules" data-rules hidden><p>${esc(ch)} 先出一个成语，你用它的最后一个字接下一个，轮流来，接不上、超时或认输就输。同音接：首字和尾字读音相同（不论声调）也可以。词库收了常用成语 ${D.n} 条，不在词库里的不算。点上面的小按钮可以换 ${esc(ch)} 的水平和限时。</p></div>
</div>`;
            if (!noSay) api.say(api.rnd(['来接龙吗？我词汇量可大了。', '成语接龙，输了的人要听对方一句话。', '今天想玩哪种规则？']));
        }

        /* ---------- 对局 ---------- */
        function opener(max) {
            for (let t = 0; t < 300; t++) {
                const i = Math.floor(Math.random() * Math.min(1500, D.n));
                if (nextOf(D, i, cfg.mode === 'homo', null, Math.min(max, 4000)).length >= 6) return i;
            }
            return D.idx['一心一意'] ?? 0;
        }
        function start() {
            stopTimers();
            const homo = cfg.mode === 'homo';
            G = { homo, used: new Set(), chain: [], who: [], hints: 3, over: false, turn: 'ta', max: LEVELS[cfg.level][1], left: 0 };
            el.classList.add('cy-fit');
            el.innerHTML = `<div class="cy-play">
  <div class="cy-chain" data-chain></div>
  <div class="cy-dock" data-dock>
    <div class="cy-row1">
      <div class="cy-need" data-need></div>
      <div class="cy-in"><input type="text" maxlength="8" enterkeyhint="send" autocomplete="off" data-q placeholder="接一个四字成语"><button type="button" class="ga-btn" data-cy="send">接</button></div>
    </div>
    <div class="cy-row2"><span class="cy-tipb" data-tipb></span><button type="button" class="cy-act" data-cy="hint">${svg(IC.bulb)}提示 <em data-hn>3</em></button><button type="button" class="cy-act ghost" data-cy="quit">${svg(IC.flag)}<span>认输</span></button></div>
  </div>
</div>`;
            el.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
            api.sub('ta', `${MODES[cfg.mode]} · ${LEVELS[cfg.level][0]}`);
            api.sub('me', '');
            const first = opener(G.max);
            api.say(api.rnd(L.open));
            play('ta', first);
            userTurn();
        }
        /* 一排四个字块；和上一排之间画一条从尾字拐到首字的连线 */
        function addRow(who, i) {
            const box = chainBox();
            const w = D.W[i];
            box.querySelectorAll('.cy-row.new').forEach(r => r.classList.remove('new'));
            if (G.chain.length > 1) box.appendChild(api.el(`<svg class="cy-link" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true"><path d="M88.4 0V8H11.6V16" vector-effect="non-scaling-stroke"/></svg>`));
            const head = G.chain.length > 1;
            box.appendChild(api.el(`<div class="cy-row new ${who}">${[...w].map((c, k) => `<span class="cy-t${k === 0 && head ? ' head' : ''}${k === 3 ? ' tail' : ''}" style="--d:${k * 60}ms">${esc(c)}${k === 3 ? `<small>${esc(py(i))}</small>` : k === 0 && head && G.homo ? `<small>${esc(pyF(i))}</small>` : ''}</span>`).join('')}</div>`));
            scrollEnd();
        }
        function play(who, i) {
            G.used.add(i); G.chain.push(i); G.who.push(who);
            addRow(who, i);
            api.info('me', `第 ${Math.ceil((G.chain.length + 1) / 2)} 轮`);
        }
        const R = 25, CIRC = 2 * Math.PI * R;
        function need(thinking) {
            const n = el.querySelector('[data-need]');
            if (!n) return;
            if (thinking) { n.className = 'cy-need wait'; n.innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>'; return; }
            const last = G.chain[G.chain.length - 1];
            n.className = 'cy-need' + (cfg.time ? ' timed' : '');
            n.innerHTML = `${cfg.time ? `<svg viewBox="0 0 60 60" class="cy-ring"><circle cx="30" cy="30" r="${R}" class="bg"/><circle cx="30" cy="30" r="${R}" class="fg" data-ring style="stroke-dasharray:${CIRC};stroke-dashoffset:0"/></svg>` : ''}<b>${esc(D.W[last][3])}</b><small>${esc(py(last))}</small>${cfg.time ? `<em data-sec>${cfg.time}</em>` : ''}`;
        }
        function userTurn() {
            if (!G || G.over) return;
            G.turn = 'me';
            api.turn('me');
            need(false);
            setBar(true);
            tipb('');
            const inp = el.querySelector('[data-q]');
            inp.focus();
            if (cfg.time) {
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
            const h = el.querySelector('[data-cy=hint]'); if (h && on) h.disabled = G.hints <= 0;
        }
        function tipb(html) { const t = el.querySelector('[data-tipb]'); if (t) t.innerHTML = html; }
        function bad(msg) {
            tipb(`<span class="bad">${esc(msg)}</span>`);
            const inp = el.querySelector('[data-q]');
            if (inp) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); clearTimeout(inp._t); inp._t = setTimeout(() => inp.classList.remove('shake'), 1200); }
        }
        function submit() {
            if (!G || G.over || G.turn !== 'me') return;
            const inp = el.querySelector('[data-q]');
            const w = inp.value.replace(/\s/g, '');
            if (!w) { inp.focus(); return; }
            if (!/^[\u3400-\u9fff]{4}$/.test(w)) { bad('要四个字的成语'); return; }
            const i = D.idx[w];
            if (i == null) { bad(`「${w}」不在词库里，换一个`); return; }
            if (G.used.has(i)) { bad(`「${w}」已经用过了`); return; }
            const prev = G.chain[G.chain.length - 1];
            if (!linkOk(D, prev, i, G.homo)) { bad(`「${w[0]}」接不上「${D.W[prev][3]}」`); return; }
            inp.value = '';
            clearInterval(timer); timer = 0;
            play('me', i);
            taTurn();
        }
        function taTurn() {
            G.turn = 'ta';
            api.turn('ta');
            setBar(false);
            need(true);
            tipb(`${esc(ch)} 在想…`);
            const prev = G.chain[G.chain.length - 1];
            taTimer = setTimeout(() => {
                taTimer = 0;
                if (!G || G.over) return;
                const cand = nextOf(D, prev, G.homo, G.used, G.max);
                if (!cand.length) { taLose(); return; }
                const i = choose(cand);
                play('ta', i);
                if (Math.random() < 0.3) api.say(api.rnd(L.good));
                userTurn();
            }, 600 + Math.random() * 700);
        }
        /* 角色选词：简单=随便挑；普通=偏常用，偶尔使坏；困难=专挑让你难接的 */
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
            if (!cand.length) { tipb('词库里也找不到能接的了……'); api.say('这个……好像真的没得接。'); return; }
            const w = D.W[cand[0]];
            tipb(`试试 <b>${esc(w[0])}${esc(w[1])}</b><i>□□</i>`);
            api.say(api.rnd(['给你个提示，别说我欺负你。', '偷偷告诉你开头两个字。']));
        }
        async function taLose() {
            const prev = G.chain[G.chain.length - 1];
            finish(true, `${ch} 接不上「${D.W[prev][3]}」`, '');
            api.think();
            const t = await api.ai(`你们在玩成语接龙，对方出了「${D.W[prev]}」，你实在接不上，认输。用你的口吻说一句（可以不服气、撒娇或夸对方），20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.fail));
        }
        function timeUp() {
            if (!G || G.over) return;
            api.say(api.rnd(L.timeout));
            youLose('时间到了');
        }
        async function youLose(why) {
            const prev = G.chain[G.chain.length - 1];
            const cand = nextOf(D, prev, G.homo, G.used, null);
            finish(false, why, cand.length ? D.W[cand[0]] : '');
            api.think();
            const t = await api.ai(`你们在玩成语接龙，你出了「${D.W[prev]}」，对方${why === '时间到了' ? '超时了' : '认输了'}，你赢了。用你的口吻得意或安慰地说一句，20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.gloat));
        }
        let quitArm = 0, quitT = 0;
        function quit() {
            if (!G || G.over) return;
            const b = el.querySelector('[data-cy=quit]');
            if (!quitArm) {
                quitArm = 1; b.classList.add('arm'); b.querySelector('span').textContent = '确定认输？';
                clearTimeout(quitT);
                quitT = setTimeout(() => { quitArm = 0; if (b.isConnected) { b.classList.remove('arm'); b.querySelector('span').textContent = '认输'; } }, 3000);
                return;
            }
            quitArm = 0; clearTimeout(quitT);
            clearInterval(timer); timer = 0;
            youLose('你认输了');
        }
        function finish(win, why, could) {
            stopTimers();
            G.over = true;
            const rounds = Math.floor(G.chain.length / 2);
            if (win) st.win++; else st.lose++;
            const best = rounds > st.best;
            if (best) st.best = rounds;
            saveSt();
            api.turn(null);
            setBar(false);
            el.querySelector('[data-dock]').hidden = true;
            el.querySelectorAll('.cy-row.new').forEach(r => r.classList.remove('new'));
            api.result({
                win, title: win ? '你赢了' : '你输了',
                sub: `${why} · 接了 ${G.chain.length} 个成语`,
                html: `<div class="ga-g-idiom cy-rs"><div><b>${rounds}</b><small>本局轮数${best ? ' · 新纪录' : ''}</small></div><div><b>${st.win}<i>:</i>${st.lose}</b><small>总战绩</small></div><div><b>${st.best}</b><small>最长</small></div></div>${could ? `<div class="ga-g-idiom cy-could">其实可以接 ${[...could].map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}`,
                again: start, againText: '再来一局',
            });
        }

        const onClick = e => {
            const b = e.target.closest('[data-cy]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.cy;
            if (a === 'mode') { cfg.mode = b.dataset.v; api.store.set('cfg', cfg); home(true); }
            else if (a === 'level') { const ks = Object.keys(LEVELS); cfg.level = ks[(ks.indexOf(cfg.level) + 1) % ks.length]; api.store.set('cfg', cfg); home(true); }
            else if (a === 'time') { const ks = Object.keys(TIMES).map(Number); cfg.time = ks[(ks.indexOf(cfg.time) + 1) % ks.length]; api.store.set('cfg', cfg); home(true); }
            else if (a === 'rules') { const r = el.querySelector('[data-rules]'); r.hidden = !r.hidden; b.classList.toggle('on', !r.hidden); }
            else if (a === 'start') start();
            else if (a === 'send') submit();
            else if (a === 'hint') hint();
            else if (a === 'quit') quit();
        };
        el.addEventListener('click', onClick);
        home();
        return () => { stopTimers(); clearTimeout(quitT); el.removeEventListener('click', onClick); G = null; };
    },
});
})();

/* ===== 30_tarot.js ===== */
// 游戏厅 · 塔罗：78 张牌，单张 / 三张牌阵，正逆位，角色用自己口吻解牌
(function () {
'use strict';
if (!window.GA) return;

/* ---------- 大阿卡纳：名、关键词、正位、逆位、图形 ---------- */
const MAJOR = [
    ['愚者', '开始·自由·冒险', '新的旅程刚刚开始。带着好奇和单纯出发，不必把一切想清楚，勇敢迈出第一步就好。', '冲动、轻率或者迟迟不敢开始。看清脚下再走，别把天真当成理由。', '<circle cx="12" cy="7" r="2.5"/><path d="M12 9.5V15M8 21l4-6 4 6M7.5 12.5h9"/><path d="M3 21h18"/>'],
    ['魔术师', '创造·行动·资源', '你手里的资源已经够用了。把想法变成行动，专注、自信，就能把事情做成。', '能力没有用对地方，或者有人在耍小聪明。小心空谈和操控。', '<path d="M12 12c-2-3-6.5-3-6.5 0s4.5 3 6.5 0 6.5-3 6.5 0-4.5 3-6.5 0z"/><path d="M12 15.5V21M9 21h6"/>'],
    ['女祭司', '直觉·静默·秘密', '答案藏在安静里。少说多看，相信你的第一感觉，时机到了真相自然浮现。', '忽视了直觉，或者被表面信息迷惑。有些事被藏着，需要你更诚实地面对自己。', '<path d="M6 3.5v17M18 3.5v17"/><path d="M13.5 8.5a3.5 3.5 0 1 0 0 7 4.5 4.5 0 0 1 0-7z"/>'],
    ['皇后', '丰盛·滋养·美', '生活正在变得丰盛。适合照顾自己、照顾所爱，也适合创作和孕育新的东西。', '过度付出或者过度依赖，忘了自己的需要。先把自己照顾好。', '<circle cx="12" cy="8.5" r="4.5"/><path d="M12 13v8M8.5 17.5h7"/>'],
    ['皇帝', '秩序·掌控·责任', '需要建立规则和结构。理性、有担当，用稳定的方式把局面掌控住。', '控制欲太强或者太固执，也可能是缺乏方向。刚柔要并济。', '<rect x="5" y="5" width="14" height="14" rx="1"/><path d="M8.5 15.5L12 8.5l3.5 7"/>'],
    ['教皇', '传统·指引·信念', '向有经验的人请教，遵循可靠的方法。也可能有一段需要承诺的关系或学习。', '被规矩束缚，或者盲从权威。可以按自己的方式来。', '<path d="M12 3v18M7.5 7h9M8.5 10.5h7M9.5 14h5"/>'],
    ['恋人', '选择·契合·爱', '一段真诚的联结，或者一个需要用心做的选择。跟随真正的价值观，而不只是一时心动。', '关系失衡、价值观不合，或者在选择前犹豫不决。', '<circle cx="9.5" cy="12" r="4.5"/><circle cx="14.5" cy="12" r="4.5"/>'],
    ['战车', '意志·前进·胜利', '目标明确就全速前进。控制好互相拉扯的力量，你能赢。', '方向混乱、用力过猛或者失去控制。先停下来校准。', '<rect x="5" y="7.5" width="14" height="8" rx="1"/><circle cx="8" cy="18" r="2"/><circle cx="16" cy="18" r="2"/><path d="M12 3.5v4"/>'],
    ['力量', '勇气·温柔·耐心', '真正的力量是温柔的。用耐心和包容去面对困难，而不是硬碰硬。', '自我怀疑、缺乏底气，或者情绪压不住。给自己多一点信心。', '<path d="M12 7.5c-2-3-6.5-3-6.5 0s4.5 3 6.5 0 6.5-3 6.5 0-4.5 3-6.5 0z"/><circle cx="12" cy="16" r="3.5"/>'],
    ['隐士', '独处·内省·寻找', '需要一点独处的时间。往内看，你要找的灯其实就在自己手里。', '过度孤立，或者逃避和别人交流。也可能是不肯听内心的声音。', '<path d="M12 3v3M9 6h6l-1 7h-4z"/><path d="M10.5 13l-.5 3h4l-.5-3"/><path d="M7 21h10"/>'],
    ['命运之轮', '转折·周期·机遇', '运势在转动，变化正在到来。顺势而为，抓住出现的机会。', '暂时的低谷或者不顺。周期总会过去，别和潮水对着干。', '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 4v5.8M12 14.2V20M4 12h5.8M14.2 12H20"/>'],
    ['正义', '公平·因果·决断', '事情会按它该有的方式得到结果。诚实、公正地做决定，种什么因得什么果。', '不公平、偏见，或者在逃避责任。重新审视自己的立场。', '<path d="M12 3.5v16M8 20.5h8M5 7.5h14"/><path d="M5 7.5l-2.5 5h5zM19 7.5l-2.5 5h5z"/>'],
    ['倒吊人', '暂停·换位·牺牲', '换个角度看问题。暂时停下来、放下执念，反而会有新的领悟。', '无意义的拖延和牺牲，或者不肯改变视角。该动了。', '<path d="M5 3.5h14M12 3.5v6"/><path d="M12 9.5l-4.5 9h9z"/>'],
    ['死神', '结束·转化·新生', '一段旧的东西要结束了。放手不是失去，是为新的开始腾出地方。', '害怕改变、紧抓着该结束的东西不放。拖着只会更累。', '<path d="M7 21L16.5 4"/><path d="M16.5 4C12 4 8 6.5 7 11"/>'],
    ['节制', '平衡·调和·耐心', '找到中间的平衡点。慢一点、调和各方，事情会自然流动起来。', '失衡、过度或者急躁。哪里用力过头了，就收一收。', '<path d="M4.5 5h6l-1 5.5h-4zM13.5 13.5h6l-1 5.5h-4z"/><path d="M8 10.5c1 3.5 5 4 8 3"/>'],
    ['恶魔', '欲望·束缚·执着', '看见那些让你上瘾或被困住的东西。锁链其实是松的，你可以自己解开。', '正在挣脱束缚，或者终于看清了某种执念。是好转的信号。', '<path d="M6.5 3.5c0 4.5 2.5 7 5.5 7s5.5-2.5 5.5-7"/><circle cx="12" cy="15.5" r="4.5"/>'],
    ['高塔', '突变·崩塌·觉醒', '突如其来的变化会打破旧局面。虽然震动，但不稳的东西本来就该倒。', '躲过了一次危机，或者变化被推迟。与其等它塌，不如主动修。', '<path d="M9 21V8.5h6V21M8 8.5l1-3h6l1 3"/><path d="M18.5 2.5l-2 4h3l-2 4"/>'],
    ['星星', '希望·疗愈·灵感', '风雨过后的平静和希望。相信未来，慢慢疗愈，愿望会被听见。', '暂时失去信心，觉得前路渺茫。星星还在，只是被云遮住了。', '<path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.3L12 17l-5.6 3.2 1.4-6.3L3 9.6 9.4 9z"/>'],
    ['月亮', '迷惘·幻象·潜意识', '事情还看不清，有不安和猜疑。别急着下结论，留意梦和直觉给的提示。', '迷雾正在散去，误会慢慢解开。真相会比你想的简单。', '<path d="M15 3.5a8.5 8.5 0 1 0 5.5 14 7 7 0 0 1-5.5-14z"/>'],
    ['太阳', '成功·快乐·坦诚', '明亮、温暖、一切顺利。大方地展现自己，快乐会传染给身边的人。', '快乐打了折扣，或者有点过于乐观。但底色仍然是好的。', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'],
    ['审判', '召唤·复苏·反思', '一个重新开始的机会在召唤你。回顾过去、原谅自己，然后回应它。', '自我批判太重，或者对召唤充耳不闻。别再拿过去惩罚自己。', '<path d="M4 9.5v5l10 4V5.5z"/><path d="M14 8.5c3 0 5 1.5 5 3.5s-2 3.5-5 3.5"/>'],
    ['世界', '完成·圆满·整合', '一个阶段圆满完成。你走完了一整圈，可以好好庆祝，然后迎接下一程。', '还差最后一步，或者迟迟不肯结束。把尾巴收好。', '<ellipse cx="12" cy="12" rx="6.5" ry="8.5"/><circle cx="12" cy="12" r="2"/>'],
];
const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

/* ---------- 小阿卡纳：花色 × 点数 ---------- */
const SUITS = [
    { n: '权杖', d: '行动和热情', g: '<path d="M7 20.5L17 3.5"/><path d="M15.2 6.6c1.6-.6 2.8-.1 3.4 1M11.4 13c-1.6.3-2.6 1.2-2.8 2.4"/>' },
    { n: '圣杯', d: '感情和关系', g: '<path d="M6 4h12c0 6-3 9-6 9s-6-3-6-9z"/><path d="M12 13v5M8 20.5h8"/>' },
    { n: '宝剑', d: '想法和沟通', g: '<path d="M12 2.5l1.6 3V16h-3.2V5.5z"/><path d="M7.5 16h9M12 16v5"/>' },
    { n: '星币', d: '金钱和现实', g: '<circle cx="12" cy="12" r="8.5"/><path d="M12 5.5l1.9 4.2 4.4.4-3.4 2.9 1 4.4L12 15.1l-3.9 2.3 1-4.4-3.4-2.9 4.4-.4z"/>' },
];
const RANKS = [
    ['王牌', '开端', '新的机会和源头正在出现', '机会还没成熟，开局受阻'],
    ['二', '抉择', '需要在两者之间找到平衡', '犹豫不决，难以取舍'],
    ['三', '合作', '合作带来初步的成果', '配合不顺，进展被耽搁'],
    ['四', '稳定', '可以稍作休整，享受安稳', '停滞不前，或者守得太紧'],
    ['五', '冲突', '有摩擦和失去，要学会面对', '矛盾渐渐平息，开始放下'],
    ['六', '和解', '关系缓和，事情往前走', '回头看太多，前进变慢'],
    ['七', '坚持', '会有考验，守住立场就好', '信心动摇，想要放弃'],
    ['八', '变化', '节奏加快，变化来得很快', '节奏被打乱，进退两难'],
    ['九', '临近', '快要收获了，再撑一下', '疲惫或焦虑到了临界点'],
    ['十', '终章', '一个循环走到了尽头', '负担太重，该卸下一些了'],
    ['侍从', '消息', '新的消息，和一颗想学习的心', '消息延误，或者有点孩子气'],
    ['骑士', '行动', '主动出击，去追求目标', '冲得太快，或者半途而废'],
    ['王后', '体贴', '成熟、体贴地照顾局面', '情绪化，过度保护或依赖'],
    ['国王', '掌控', '有权威，能做出稳妥的决定', '固执专断，或者失去分寸'],
];

const DECK = [];
MAJOR.forEach((m, i) => DECK.push({ id: 'M' + i, major: true, name: m[0], no: ROMAN[i], kw: m[1], up: m[2], rev: m[3], g: m[4] }));
SUITS.forEach((s, si) => RANKS.forEach((r, ri) => DECK.push({
    id: 'S' + si + '_' + ri, major: false, suit: si,
    name: s.n + r[0], no: ri < 10 ? (ri === 0 ? 'A' : String(ri + 1)) : ['侍', '骑', '后', '王'][ri - 10],
    kw: `${s.d.replace('和', ' · ')} · ${r[1]}`, up: `${r[2]}。这股力量主要落在${s.d}上。`, rev: `${r[3]}。要多留意${s.d}方面。`, g: s.g,
})));

const SPREADS = {
    one: { n: '单张指引', pos: ['指引'] },
    three: { n: '过去 · 现在 · 未来', pos: ['过去', '现在', '未来'] },
};
const OPEN_LINES = ['我来看看牌怎么说。', '别紧张，我陪你一起看。', '想问什么，心里默念一下。', '牌已经准备好了。'];

GA.reg({
    id: 'tarot',
    name: '塔罗',
    desc: '抽牌，让 TA 为你解读',
    icon: '<rect x="4" y="3.5" width="11" height="16" rx="1.8"/><path d="M9 20.5h8.2a1.8 1.8 0 0 0 1.8-1.8V7"/><path d="M9.5 8.5l1 2.2 2.2.2-1.7 1.5.5 2.2-2-1.2-2 1.2.5-2.2-1.7-1.5 2.2-.2z"/>',
    order: 30,
    meSeat: false,
    mount(el, api) {
        const { esc, svg } = api;
        const C = api.char.name, U = api.user.name;
        el.style.setProperty('--ga-tint', api.tint || '#ede5dc'); // 外壳切全屏会清掉根上的变量，这里自己挂一份
        // phase: idle（等洗牌）/ shuffle / deal / flip（等翻牌）/ read（解读）
        let st = { q: '', sp: api.store.get('sp', 'three'), cards: [], phase: 'idle', reading: '' };
        let dead = false, ro = null, fullH = 0;
        const ok = () => api.alive() && !dead;

        const BACK = `<div class="tr-back"><div class="tr-bin">${svg('<path d="M12 2.5l9.5 9.5-9.5 9.5L2.5 12z"/><path d="M12 7.5l4.5 4.5-4.5 4.5L7.5 12z"/><circle cx="12" cy="12" r="1.2"/>')}</div></div>`;
        const EMB = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="80"/><circle cx="100" cy="100" r="34"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); return `<line x1="${100 + c * 80}" y1="${100 + s * 80}" x2="${100 + c * (i % 3 ? 88 : 96)}" y2="${100 + s * (i % 3 ? 88 : 96)}"/>`; }).join('')}<path d="M100 40l14 46 46 14-46 14-14 46-14-46-46-14 46-14z"/></svg>`;
        const face = c => `<div class="tr-face"><div class="tr-in${c.rev ? ' rev' : ''}${c.card.major ? ' major' : ''}">
  <span class="tr-no">${esc(c.card.no)}</span>
  <i class="tr-g">${svg(c.card.g)}</i>
  <b class="tr-nm">${esc(c.card.name)}</b>
</div></div>`;
        const ori = c => `<span class="tr-ori${c.rev ? ' r' : ''}">${c.rev ? '逆位' : '正位'}</span>`;

        function infos() {
            const n = api.store.get('count', 0);
            api.sub('ta', '占卜师');
            api.info('ta', n ? `第 ${n + (st.phase === 'read' ? 0 : 1)} 次` : '');
        }

        function render() {
            const pos = SPREADS[st.sp].pos;
            el.innerHTML = `<div class="tr-wrap ph-${st.phase}">
  <div class="tr-qrow">
    <label class="tr-qin">${svg('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="16.6" r=".5" fill="currentColor"/>')}<input type="text" maxlength="60" placeholder="心里想问的事（可不写）" data-q value="${esc(st.q)}"${st.phase === 'idle' ? '' : ' disabled'}></label>
    <div class="tr-seg">${Object.keys(SPREADS).map(k => `<button type="button" data-sp="${k}" class="${st.sp === k ? 'on' : ''}"${st.phase === 'idle' ? '' : ' disabled'}>${k === 'one' ? '单张' : '三张'}</button>`).join('')}</div>
  </div>
  <div class="tr-table n${pos.length}" data-table>
    <div class="tr-cloth"></div>
    <div class="tr-emb">${EMB}</div>
    <div class="tr-slots" data-slots>${pos.map((p, i) => slotHtml(p, i)).join('')}</div>
    <div class="tr-deck" data-deck>${st.phase === 'idle' || st.phase === 'shuffle' ? [0, 1, 2, 3, 4, 5].map(i => `<div class="tr-dc" style="--i:${i}">${BACK}</div>`).join('') : ''}</div>
    <div class="tr-tip" data-tip>${tipText()}</div>
  </div>
  <div class="tr-bar" data-bar>${barHtml()}</div>
  <div class="tr-read" data-read></div>
</div>`;
            bindFit();
            infos();
        }
        function slotHtml(p, i) {
            const c = st.cards[i];
            return `<div class="tr-slot" data-slot="${i}">
  <div class="tr-pos">${esc(p)}</div>
  <div class="tr-frame">${c ? `<button type="button" class="tr-card${c.open ? ' open' : ''}" data-flip="${i}" aria-label="翻开${esc(p)}"><div class="tr-flip">${BACK}${face(c)}</div></button>` : ''}</div>
  <div class="tr-cap" data-cap="${i}">${c && c.open ? `<b>${esc(c.card.name)}</b>${ori(c)}` : ''}</div>
</div>`;
        }
        function tipText() {
            if (st.phase === 'idle') return '78 张牌 · 正逆位随机';
            if (st.phase === 'flip') return st.cards.length > 1 ? '点牌翻开' : '点牌翻开';
            return '';
        }
        function barHtml() {
            if (st.phase === 'idle') return `<button type="button" class="ga-btn tr-go" data-act="shuffle">洗牌 · 抽${st.sp === 'one' ? '一' : '三'}张</button>`;
            if (st.phase === 'flip') return st.cards.length > 1 ? '<button type="button" class="ga-btn ghost tr-go" data-act="all">全部翻开</button>' : '';
            return '';
        }

        /* 牌的尺寸跟着牌桌大小走 */
        function fit() {
            const t = el.querySelector('[data-table]');
            if (!t) return;
            const n = SPREADS[st.sp].pos.length;
            const W = t.clientWidth, H = t.clientHeight;
            const pad = Math.max(12, Math.min(W, H) * 0.06);
            const gap = Math.max(10, W * 0.045);
            const lab = 46; // 上面位置名 + 下面牌名
            let cw = Math.min((W - pad * 2 - gap * (n - 1)) / n, (H - pad * 2 - lab) / 1.68, n === 1 ? 190 : 170);
            cw = Math.max(48, Math.floor(cw));
            t.style.setProperty('--cw', cw + 'px');
            t.style.setProperty('--gap', gap + 'px');
        }
        function bindFit() {
            if (ro) ro.disconnect();
            const t = el.querySelector('[data-table]');
            if (!t) return;
            if (st.phase === 'read' && fullH) t.style.height = Math.max(200, Math.round(fullH * 0.62)) + 'px';
            fit();
            if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (ok()) fit(); }); ro.observe(t); }
        }

        async function doShuffle() {
            if (st.phase !== 'idle') return;
            const qi = el.querySelector('[data-q]');
            st.q = qi ? qi.value.trim() : '';
            st.phase = 'shuffle';
            el.querySelectorAll('[data-q],[data-sp]').forEach(x => { x.disabled = true; });
            const bar = el.querySelector('[data-bar]'); if (bar) bar.innerHTML = '<button type="button" class="ga-btn tr-go" disabled>洗牌中…</button>';
            const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '';
            const deck = el.querySelector('[data-deck]');
            if (deck) deck.classList.add('shuf');
            api.say(st.q ? '想着你的问题……' : '洗牌中，心里默念就好。');
            await api.sleep(1300);
            if (!ok()) return;
            const pos = SPREADS[st.sp].pos;
            st.cards = api.shuffle(DECK).slice(0, pos.length).map((card, i) => ({ card, rev: Math.random() < 0.38, pos: pos[i], open: false }));
            st.phase = 'deal';
            await deal();
            if (!ok()) return;
            st.phase = 'flip';
            const b2 = el.querySelector('[data-bar]'); if (b2) b2.innerHTML = barHtml();
            const t2 = el.querySelector('[data-tip]'); if (t2) t2.textContent = tipText();
            el.querySelector('[data-table]')?.classList.add('ready');
            api.say(pos.length > 1 ? '三张牌，一张一张翻开吧。' : '就是这张了，翻开看看。');
        }

        // 牌从牌堆飞到牌阵的虚线框里
        async function deal() {
            const deck = el.querySelector('[data-deck]');
            const dr = deck ? deck.getBoundingClientRect() : null;
            deck?.classList.remove('shuf');
            for (let i = 0; i < st.cards.length; i++) {
                const fr = el.querySelector(`[data-slot="${i}"] .tr-frame`);
                if (!fr) continue;
                fr.innerHTML = `<button type="button" class="tr-card" data-flip="${i}" aria-label="翻开${esc(st.cards[i].pos)}"><div class="tr-flip">${BACK}${face(st.cards[i])}</div></button>`;
                const card = fr.firstElementChild;
                if (dr) {
                    const r = fr.getBoundingClientRect();
                    card.style.setProperty('--dx', (dr.left + dr.width / 2 - r.left - r.width / 2) + 'px');
                    card.style.setProperty('--dy', (dr.top + dr.height / 2 - r.top - r.height / 2) + 'px');
                }
                card.classList.add('deal');
                const top = deck && deck.lastElementChild; if (top) top.remove();
                await api.sleep(230);
                if (!ok()) return;
            }
            if (deck) { deck.classList.add('gone'); }
            await api.sleep(320);
            if (deck && ok()) deck.innerHTML = '';
        }

        async function flip(i) {
            if (st.phase !== 'flip') return;
            const c = st.cards[i];
            if (!c || c.open) return;
            c.open = true;
            const b = el.querySelector(`[data-flip="${i}"]`);
            if (b) { b.classList.remove('deal'); b.classList.add('open'); }
            const cap = el.querySelector(`[data-cap="${i}"]`);
            setTimeout(() => { if (ok() && cap) cap.innerHTML = `<b>${esc(c.card.name)}</b>${ori(c)}`; }, 380);
            if (st.cards.every(x => x.open)) {
                st.phase = 'reveal';
                const bar = el.querySelector('[data-bar]'); if (bar) bar.innerHTML = '';
                const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '';
                el.querySelector('[data-table]')?.classList.remove('ready');
                await api.sleep(900);
                if (!ok()) return;
                read();
            } else if (st.cards.length > 1) {
                const left = st.cards.filter(x => !x.open).length;
                const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = `还有 ${left} 张`;
            }
        }

        function fallbackReading() {
            const parts = st.cards.map(c => `${st.cards.length > 1 ? c.pos + '是' : '这张是'}「${c.card.name}」${c.rev ? '逆位' : '正位'}——${c.rev ? c.card.rev : c.card.up}`);
            const ups = st.cards.filter(c => !c.rev).length;
            const end = ups * 2 >= st.cards.length
                ? api.rnd(['整体是往好的方向走的，放心去做吧。', '牌面挺温柔的，别太担心。', '大方向没问题，照着自己的节奏来。'])
                : api.rnd(['有点小阻力，但不是坏事，慢一点就好。', '牌在提醒你先照顾好自己，再去解决问题。', '别着急，逆位多只是说时机还没到。']);
            return parts.join('\n') + '\n' + end;
        }

        async function read() {
            const t0 = el.querySelector('[data-table]');
            fullH = t0 ? t0.clientHeight : 0;
            st.phase = 'read';
            const wrap = el.querySelector('.tr-wrap');
            if (wrap) { wrap.classList.remove('ph-reveal', 'ph-flip'); wrap.classList.add('ph-read'); }
            bindFit();
            const box = el.querySelector('[data-read]');
            if (!box) return;
            box.innerHTML = `<div class="tr-rcard">
  ${st.q ? `<div class="tr-rq">「${esc(st.q)}」</div>` : ''}
  <div class="tr-rows">${st.cards.map(c => `<div class="tr-mrow"><i class="tr-th${c.rev ? ' rev' : ''}">${svg(c.card.g)}</i><div class="tr-mb">
    <div class="tr-mh"><em>${esc(c.pos)}</em><b>${esc(c.card.name)}</b>${ori(c)}</div>
    <div class="tr-kw">${esc(c.card.kw)}</div>
    <p>${esc(c.rev ? c.card.rev : c.card.up)}</p>
  </div></div>`).join('')}</div>
  <div class="tr-say"><div class="tr-sh">${svg('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/>')}<b>${esc(C)} 的解读</b></div><div class="tr-rt" data-rt><span class="ga-dots"><i></i><i></i><i></i></span></div></div>
  <button type="button" class="ga-btn tr-go" data-act="again">再抽一次</button>
</div>`;
            setTimeout(() => { if (ok()) box.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
            api.think();
            const desc = st.cards.map(c => `${c.pos}：${c.card.name}（${c.rev ? '逆位' : '正位'}，${c.card.kw}；牌义：${c.rev ? c.card.rev : c.card.up}）`).join('\n');
            const task = `${U}请你帮忙看塔罗。${st.q ? `问题是：「${st.q}」。` : '没有具体问题，想看看最近的运势。'}\n用的是「${SPREADS[st.sp].n}」牌阵，抽到：\n${desc}\n` +
                `请用你自己的口吻和性格给${U}解牌：${st.cards.length > 1 ? '按顺序每张牌说一两句，再把三张串起来' : '说说这张牌对这个问题意味着什么'}，最后给一句贴心的建议。总共 150 字以内，纯文字，不要标题、列表符号和 markdown。`;
            let t = await api.ai(task, { maxTokens: 600 });
            if (!ok()) return;
            t = (t || '').replace(/[*#>`]/g, '').trim();
            if (!t) t = fallbackReading();
            st.reading = t;
            const rt = el.querySelector('[data-rt]');
            if (rt) { rt.textContent = t; rt.classList.add('in'); }
            api.say(api.rnd(['解好了，你看看。', '这就是牌想告诉你的。', '我说的你要记住哦。']));
            const h = api.store.get('hist', []);
            h.unshift({ q: st.q, cards: st.cards.map(c => c.card.name + (c.rev ? '(逆)' : '')).join(' · '), t: Date.now() });
            api.store.set('hist', h.slice(0, 20));
            api.store.set('count', api.store.get('count', 0) + 1);
            infos();
        }

        function again() {
            st.cards = []; st.phase = 'idle'; st.reading = ''; fullH = 0;
            render();
            const b = el.closest('.ga-body'); if (b) b.scrollTop = 0;
            api.say(api.rnd(['再来一次？洗牌吧。', '换个问题也可以。', '牌重新准备好了。']));
        }

        el.addEventListener('click', e => {
            const sp = e.target.closest('[data-sp]');
            if (sp) {
                if (st.phase !== 'idle' || sp.dataset.sp === st.sp) return;
                const qi = el.querySelector('[data-q]'); st.q = qi ? qi.value.trim() : st.q;
                st.sp = sp.dataset.sp; api.store.set('sp', st.sp); render(); return;
            }
            const f = e.target.closest('[data-flip]');
            if (f) { flip(+f.dataset.flip); return; }
            const a = e.target.closest('[data-act]')?.dataset.act;
            if (a === 'shuffle') doShuffle();
            else if (a === 'all') st.cards.forEach((c, i) => { if (!c.open) setTimeout(() => ok() && flip(i), i * 260); });
            else if (a === 'again') again();
        });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-q]')) doShuffle(); });

        render();
        api.say(api.rnd(OPEN_LINES));
        return () => { dead = true; if (ro) ro.disconnect(); };
    },
});
})();

/* ===== 31_fortune.js ===== */
// 游戏厅 · 占卜抽签：摇签筒，上上签 ~ 下下签，角色解签；每个角色每天一次
(function () {
'use strict';
if (!window.GA) return;

const LV = [['上上签', 8, 'top'], ['上吉签', 20, 'good'], ['中吉签', 26, 'mid'], ['中平签', 24, 'mid'], ['下签', 14, 'low'], ['下下签', 8, 'low']];
// [等级下标, 签名, 签诗(四句用，分隔), 白话]
const STICKS = [
    [0, '鹏程万里', '春风得意马蹄轻，万里晴空一鹤鸣，莫问前程多少事，花开自有好音声', '运势正旺。想做的事可以大胆去做，好消息会自己找上门。'],
    [0, '云开见月', '云开月出照前川，一叶轻舟到岸边，昨日愁思今已散，良缘佳信喜相连', '烦恼即将散去，心里挂念的事会有好结果，感情和消息都顺。'],
    [0, '鱼跃龙门', '金鳞出水跃龙门，紫气东来满院春，所求诸事皆如意，贵人相助福星临', '有贵人相助，考试、求职、升迁都有好机会，要把握住。'],
    [0, '桃李成蹊', '桃李无言自成蹊，枝头喜鹊报佳期，心诚所愿终能遂，莫负春光好景时', '踏实的付出会被看见，愿望能成，别辜负眼下的好时机。'],
    [0, '旭日东升', '一轮红日出东山，照彻千峰万壑间，旧日阴霾都散尽，前程锦绣在眼前', '低谷已经过去，新的开始非常明亮，适合开启新计划。'],
    [0, '双喜临门', '门前喜鹊叫双双，好事成双福满堂，行人归来财亦至，家和事顺乐无疆', '好事接连而来，家人、财运、出行都吉利。'],
    [1, '细雨耕耘', '细雨春风润物新，耕耘自有满仓春，只须守得心中定，不怕前途少故人', '持续努力就会有收成。心定下来，身边自然有人相伴。'],
    [1, '渐入佳境', '山前路转见青松，渐入佳境步步通，小有波折休挂念，回头一笑月明中', '事情越来越顺，中间的小波折不用放在心上。'],
    [1, '清茶慢斟', '一盏清茶慢慢斟，窗前梅蕊吐芳心，今朝种下真心意，他日花开自有音', '真心付出不会白费，耐心等一等，会有回应。'],
    [1, '顺风行舟', '舟行水阔趁东风，前路虽遥势可通，且把烦忧都放下，好音多在不言中', '大势对你有利，路虽然远但走得通，放下多余的担心。'],
    [1, '梅开二度', '寒梅数点报春回，旧事重提喜自来，莫道当初多错过，今番缘分又重开', '错过的事有机会重来，旧缘、旧计划都值得再试一次。'],
    [1, '灯下读书', '十年灯火伴书声，一举成名天下惊，功夫不负勤学子，莫因小挫废前程', '利于学业和考试，之前的积累会兑现，别因一时失利泄气。'],
    [1, '春燕归巢', '春燕衔泥绕画梁，归来旧垒好安藏，家中自有温存在，何必他乡觅暖阳', '身边的人是你最大的依靠，回到熟悉的地方就能安稳。'],
    [2, '守得云开', '半阴半晴天未定，行人莫急且安心，守得云开终见日，平常心里有黄金', '局势还没定，别着急，保持平常心，终会转晴。'],
    [2, '莲叶田田', '池中莲叶正田田，花未开时且耐闲，凡事三思方落子，静中自得一分天', '时机未到，先沉住气，想清楚再出手。'],
    [2, '秋水长天', '秋水长天一色同，欲行还止意朦胧，且将心事交明月，缓步徐行路自通', '心里有些犹豫，不用逼自己马上决定，慢慢走路会清晰。'],
    [2, '一灯在心', '门前小径草青青，得失由来未可评，莫向他方寻答案，一灯常在此心明', '答案不在别人那里，相信自己的判断。'],
    [2, '种瓜得瓜', '种瓜得瓜豆得豆，此中道理最分明，眼前收获虽然小，日积月累自成林', '回报和付出相当。眼下收获不大，但方向对了，慢慢积累。'],
    [2, '半山听泉', '登山才到半山腰，忽听清泉响石桥，歇脚喝茶休嫌慢，山顶风光自不遥', '事情进行到一半，可以稍作休息，不必急于求成。'],
    [2, '风筝借力', '纸鸢欲上碧云霄，全凭东风一线牵，手中线索休放松，高低进退在心田', '可以借别人或时机的力，但主导权要握在自己手里。'],
    [3, '平湖无波', '平湖如镜不生波，日日寻常奈若何，无忧无喜皆是福，粗茶淡饭也安和', '近来平淡无大事。平安就是福，不必强求起伏。'],
    [3, '雾里看花', '雾里看花花未真，隔窗听雨雨难分，且等日出雾消散，是非真假自然闻', '眼前看不清，先别下判断，等信息明朗再决定。'],
    [3, '老马徐行', '老马徐行过小桥，不疾不徐路迢迢，前头未必多风雨，只是归期稍嫌遥', '进展慢但稳当，结果会来，只是比预期晚一些。'],
    [3, '歧路相望', '路逢歧口两相望，东也茫茫西也茫，问取心中真所愿，莫随旁人乱商量', '面临选择，别被别人的意见左右，问问自己真正想要什么。'],
    [3, '月有圆缺', '月到十五方才圆，十六清辉已半残，得意之时须谨慎，失意之时莫心寒', '起伏是常态，顺的时候别骄傲，低的时候别灰心。'],
    [3, '闲庭信步', '庭前花开又花落，天上云卷复云舒，凡事随缘休执念，心宽何处不安居', '不必太执着，放宽心，事情自有安排。'],
    [4, '逆水行舟', '风急天高雁影斜，小舟逆水暂停槎，且收锋芒藏心事，待到春来再看花', '眼下阻力大，先收一收，等时机好转再行动。'],
    [4, '乌云遮月', '乌云遮月夜沉沉，莫把闲言挂在心，今日宜静不宜动，添衣早睡养精神', '今天宜静不宜动，别被闲话影响，好好休息。'],
    [4, '枯枝待春', '枯枝犹待雪消融，此刻艰难莫怨风，退一步时天地阔，否极终有泰来逢', '现在比较难，但退一步会轻松很多，坏运总会到头。'],
    [4, '雨中暂歇', '路遇泥泞步难行，不如暂歇听雨声，凡事慢些休强求，下签亦是转运灵', '路不好走就先歇一歇，不要强求，慢下来反而是转机。'],
    [4, '画饼充饥', '画饼原来不充饥，空谈万事总成虚，不如脚下行一步，胜过空想十年余', '想得多、做得少，容易落空。从一件小事开始落实。'],
    [4, '口舌是非', '闲言碎语满街头，是是非非莫强求，少说多听心自静，风波过后自然休', '容易有口舌和误会，少争辩，事情会自己过去。'],
    [5, '竹篮打水', '竹篮打水一场空，费尽心机总不同，莫怨天公不作美，回头检点在心中', '方法不对会白费力气，停下来想想方向，比硬撑重要。'],
    [5, '夜行无灯', '夜行山路月无光，荆棘丛中步步伤，且住且停休冒进，天明自有好时光', '近期诸事不宜冒进，先保护好自己，等天亮。'],
    [5, '船漏逢风', '船漏偏逢打头风，屋漏偏遇雨连宵，莫慌莫乱先补漏，雨过天晴浪自消', '麻烦可能接连来，先处理最要紧的，稳住就能渡过。'],
    [5, '镜花水月', '镜里看花水底月，看来分明摸却无，劝君早把痴心放，换个方向好前途', '所求的可能只是空想，早点放下、换个方向反而更好。'],
];
const TOPICS = ['综合', '感情', '学业', '事业', '财运', '健康'];
const JIE = {
    top: ['是支好签！想做的事放心去做，好运要你自己伸手去接。', '上上签哎，今天的你运气很好，记得分我一点。'],
    good: ['挺好的签，大方向是对的，小坎别慌，慢慢走就到了。', '吉签，说明你最近的努力没白费，继续保持。'],
    mid: ['不好不坏，说明主动权在你手里。别急着要结果，先把眼前的事做好。', '中签最实在，平平稳稳也是一种福气。'],
    low: ['下签别怕，只是提醒你最近慢一点、多休息。坏运气会过去的，有我在。', '签只是提醒，不是定数。这几天小心一点，我陪着你。'],
};

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const lvOf = i => LV[STICKS[i][0]];

const CN = n => { const d = '零一二三四五六七八九'; if (n < 10) return d[n]; if (n < 20) return '十' + (n % 10 ? d[n % 10] : ''); return d[Math.floor(n / 10)] + '十' + (n % 10 ? d[n % 10] : ''); };
const SHAKE_NEED = 1400; // 拖动摇签需要的「力气」（像素累计）

GA.reg({
    id: 'fortune',
    name: '占卜抽签',
    desc: '摇签筒，请 TA 解签',
    icon: '<path d="M6.5 10h11l-1.3 10.2a1.5 1.5 0 0 1-1.5 1.3H9.3a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 10L8 3.5M11.5 10V2.5M14 10l1.5-6"/>',
    order: 31,
    meSeat: false,
    mount(el, api) {
        const { esc, svg } = api;
        const C = api.char.name, U = api.user.name, cid = api.char.id || C;
        el.style.setProperty('--ga-tint', api.tint || '#ede5dc'); // 外壳切全屏会清掉根上的变量，这里自己挂一份
        let topic = '综合', busy = false, dead = false, ro = null, energy = 0, drag = null, showHist = false;
        const ok = () => api.alive() && !dead;

        const days = () => api.store.get('days', {});
        const todayRec = () => { const r = days()[cid]; return r && r.d === today() ? r : null; };
        const saveRec = r => { const all = days(); all[cid] = r; api.store.set('days', all); };
        const hist = () => api.store.get('hist', []).filter(x => x.cid === cid);

        function seat(drawn) {
            api.sub('ta', drawn ? '今天已解签' : '帮你解签');
            const n = hist().length;
            api.info('ta', n ? `求过 ${n} 次` : '');
        }

        const STK = [[18, 9, -9], [28, 2, -5], [39, 8, -2], [50, 0, 1], [61, 7, 4], [72, 3, 8], [33, 16, -6], [56, 15, 5], [45, 21, 0]];
        const tubeHtml = () => `<div class="ft-tube" data-tube>
  <div class="ft-sticks">${STK.map(([l, t, r], i) => `<i style="left:${l}%;top:${t}%;--r:${r}deg;--d:${(i * 0.07).toFixed(2)}s"></i>`).join('')}</div>
  <div class="ft-cup"><i class="ft-rim"></i><i class="ft-band"></i><span class="ft-lab">灵签</span><i class="ft-band b2"></i></div>
</div>`;

        /* ---------- 摇签页 ---------- */
        function home() {
            const r = todayRec();
            if (r) { result(r, false); return; }
            energy = 0;
            el.innerHTML = `<div class="ft-wrap">
  <div class="ft-topics" role="tablist"><div class="ft-tin"><span class="ft-tq">问</span>${TOPICS.map(t => `<button type="button" data-tp="${t}" class="${t === topic ? 'on' : ''}">${t}</button>`).join('')}</div></div>
  <div class="ft-stage" data-stage>
    <div class="ft-floor"></div>
    <div class="ft-shadow" data-shadow></div>
    ${tubeHtml()}
    <div class="ft-fly" data-fly hidden><i><b></b></i></div>
    <div class="ft-meter"><i data-meter></i></div>
    <div class="ft-tip" data-tip>按住签筒左右摇</div>
  </div>
  <div class="ft-bar"><button type="button" class="ga-btn ft-go" data-act="shake">摇 签</button></div>
</div>`;
            bindFit();
            seat(false);
            api.say(api.rnd(['心里想着要问的事，然后摇一摇。', '来，我陪你求一支。', '别紧张，好签坏签我都在。']));
        }

        function fit() {
            const sg = el.querySelector('[data-stage]');
            if (!sg) return;
            const W = sg.clientWidth, H = sg.clientHeight;
            const th = Math.max(140, Math.min((H - 42) * 0.84, W * 1.1, 440));
            sg.style.setProperty('--th', Math.round(th) + 'px');
        }
        function bindFit() {
            if (ro) ro.disconnect();
            const sg = el.querySelector('[data-stage]');
            if (!sg) return;
            fit();
            if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (ok()) fit(); }); ro.observe(sg); }
        }

        function setEnergy(v) {
            energy = Math.min(SHAKE_NEED, v);
            const m = el.querySelector('[data-meter]');
            if (m) m.style.width = (energy / SHAKE_NEED * 100) + '%';
        }

        /* 拖动签筒：跟手倾斜，摇够了掉签 */
        function onDown(e) {
            if (busy || todayRec()) return;
            const tb = e.target.closest('[data-stage]');
            if (!tb || e.target.closest('button')) return;
            e.preventDefault();
            drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId };
            try { tb.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
            const tube = el.querySelector('[data-tube]');
            if (tube) tube.classList.add('hold');
            const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '用力摇……';
        }
        function onMove(e) {
            if (!drag || e.pointerId !== drag.id) return;
            const tube = el.querySelector('[data-tube]');
            if (!tube) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            const mv = Math.abs(e.clientX - drag.lx) + Math.abs(e.clientY - drag.ly);
            drag.lx = e.clientX; drag.ly = e.clientY;
            tube.style.transform = `translate(${api.clamp(dx * 0.35, -30, 30)}px,${api.clamp(dy * 0.25, -16, 16)}px) rotate(${api.clamp(dx * 0.22, -20, 20)}deg)`;
            if (mv > 2) {
                tube.classList.add('jig');
                clearTimeout(drag.t); drag.t = setTimeout(() => tube.classList.remove('jig'), 140);
            }
            setEnergy(energy + mv);
            if (energy >= SHAKE_NEED) { endDrag(); draw(); }
        }
        function endDrag() {
            if (!drag) return;
            clearTimeout(drag.t); drag = null;
            const tube = el.querySelector('[data-tube]');
            if (tube) { tube.classList.remove('hold', 'jig'); tube.style.transform = ''; }
            const tip = el.querySelector('[data-tip]');
            if (tip && !busy) tip.textContent = energy > 0 ? '再摇一会儿' : '按住签筒左右摇';
        }

        function pick() {
            let r = Math.random() * 100, li = 2;
            for (let i = 0; i < LV.length; i++) { r -= LV[i][1]; if (r < 0) { li = i; break; } }
            const pool = STICKS.map((s, i) => [s, i]).filter(x => x[0][0] === li);
            return api.rnd(pool)[1];
        }

        async function autoShake() {
            if (busy || todayRec()) return;
            busy = true;
            const tube = el.querySelector('[data-tube]');
            const btn = el.querySelector('[data-act=shake]'); if (btn) btn.disabled = true;
            const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '哗啦哗啦……';
            if (tube) tube.classList.add('shk', 'jig');
            const t0 = Date.now(), from = energy;
            while (Date.now() - t0 < 1500) {
                setEnergy(from + (SHAKE_NEED - from) * ((Date.now() - t0) / 1500));
                await api.sleep(50);
                if (!ok()) return;
            }
            if (tube) tube.classList.remove('shk', 'jig');
            busy = false;
            draw();
        }

        async function draw() {
            if (busy || todayRec()) return;
            busy = true;
            setEnergy(SHAKE_NEED);
            const btn = el.querySelector('[data-act=shake]'); if (btn) btn.disabled = true;
            el.querySelectorAll('[data-tp]').forEach(b => { b.disabled = true; });
            const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '';
            api.say('……');
            const i = pick();
            const tube = el.querySelector('[data-tube]');
            if (tube) { tube.style.transform = ''; tube.classList.add('tilt'); }
            await api.sleep(260);
            if (!ok()) return;
            el.querySelector('[data-stage]')?.classList.add('drawn');
            const fly = el.querySelector('[data-fly]');
            if (fly) { fly.hidden = false; fly.querySelector('b').textContent = CN(i + 1); void fly.offsetWidth; fly.classList.add('go'); }
            await api.sleep(1150);
            if (!ok()) return;
            if (tube) tube.classList.remove('tilt');
            if (fly) fly.classList.add('show');
            api.say(`第${CN(i + 1)}签。`);
            await api.sleep(900);
            if (!ok()) return;
            const rec = { d: today(), i, topic, jie: '', t: Date.now() };
            saveRec(rec);
            const h = api.store.get('hist', []);
            h.unshift({ cid, d: rec.d, i, topic });
            api.store.set('hist', h.slice(0, 60));
            busy = false;
            result(rec, true);
        }

        /* ---------- 签文 ---------- */
        function slipHtml(r, fresh) {
            const s = STICKS[r.i] || STICKS[0], l = LV[s[0]];
            const lines = s[2].split('，');
            return `<div class="ft-slip ${l[2]}${fresh ? ' in' : ''}">
  <div class="ft-sl-hd"><span class="ft-stamp">${esc(l[0].replace('签', ''))}</span></div>
  <div class="ft-sl-body">
    <div class="ft-col no">第${esc(CN(r.i + 1))}签</div>
    <div class="ft-col nm">${esc(s[1])}</div>
    ${lines.map(x => `<div class="ft-col pm">${esc(x)}</div>`).join('')}
    <div class="ft-col tp">问${esc(r.topic)}</div>
  </div>
</div>`;
        }
        function result(r, fresh) {
            const s = STICKS[r.i] || STICKS[0], l = LV[s[0]];
            if (ro) { ro.disconnect(); ro = null; }
            el.innerHTML = `<div class="ft-wrap res">
  <div class="ft-rstage">
    <div class="ft-rs-slip">${slipHtml(r, fresh)}</div>
    <div class="ft-rs-txt">
      <div class="ft-lvbig ${l[2]}"><b>${esc(l[0])}</b><span>第 ${r.i + 1} 签 · ${esc(s[1])}</span></div>
      <div class="ft-plain"><em>白话</em><p>${esc(s[3])}</p></div>
      <div class="ft-jie"><div class="ft-jh">${svg('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/>')}<b>${esc(C)} 解签</b></div><div class="ft-jt" data-jie>${r.jie ? esc(r.jie) : '<span class="ga-dots"><i></i><i></i><i></i></span>'}</div></div>
    </div>
  </div>
  <div class="ft-done">${svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')}<span>今天的签已经求过了，明天再来</span></div>
  ${histHtml()}
</div>`;
            seat(true);
            if (!r.jie) loadJie(r);
            else api.say(api.rnd(['今天的签在这里，忘了就回来看看。', '签我已经解过啦，再看一遍？', '明天再来，我还在这儿。']));
        }
        function histHtml() {
            const h = hist().filter(x => x.d !== today()).slice(0, 10);
            if (!h.length) return '';
            return `<div class="ft-hist${showHist ? ' open' : ''}"><button type="button" class="ft-hbtn" data-act="hist">往日签文 · ${h.length}${svg('<path d="M7 10l5 5 5-5"/>')}</button>
  <div class="ft-hl">${h.map(x => { const s = STICKS[x.i] || STICKS[0]; const l = LV[s[0]]; return `<div class="ft-hrow"><span class="ft-dot ${l[2]}">${esc(l[0].replace('签', ''))}</span><b>第 ${x.i + 1} 签 · ${esc(s[1])}</b><em>${esc(x.topic)} · ${esc(String(x.d).slice(5))}</em></div>`; }).join('')}</div></div>`;
        }

        async function loadJie(r) {
            const s = STICKS[r.i], l = LV[s[0]];
            api.think();
            const task = `${U}在签筒前求了一支签，问的是「${r.topic}」：第${r.i + 1}签「${s[1]}」，${l[0]}。签诗：${s[2]}。白话：${s[3]}\n` +
                `请你用自己的身份和说话方式给${U}解签：先用一两句结合「${r.topic}」说说签意，再说点贴心的话或叮嘱。80 到 130 字，纯文字，不要 markdown，不要动作描写。`;
            let t = await api.ai(task, { maxTokens: 500 });
            if (!ok()) return;
            t = (t || '').replace(/[*#>`]/g, '').trim();
            if (!t) t = `${s[3]}${r.topic === '综合' ? '' : `问${r.topic}的话，`}${api.rnd(JIE[l[2]])}`;
            r.jie = t;
            const cur = todayRec();
            if (cur && cur.t === r.t) saveRec(r);
            const n = el.querySelector('[data-jie]');
            if (n) { n.textContent = t; n.classList.add('in'); }
            api.say(l[2] === 'low' ? api.rnd(['别往心里去，签而已。', '有我在呢。']) : api.rnd(['好签就要好好收着。', '今天会是不错的一天。', '记住我说的话哦。']));
        }

        el.addEventListener('click', e => {
            const tp = e.target.closest('[data-tp]');
            if (tp) { if (busy) return; topic = tp.dataset.tp; el.querySelectorAll('[data-tp]').forEach(x => x.classList.toggle('on', x === tp)); return; }
            const a = e.target.closest('[data-act]')?.dataset.act;
            if (a === 'shake') autoShake();
            else if (a === 'hist') { showHist = !showHist; el.querySelector('.ft-hist')?.classList.toggle('open', showHist); }
        });
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', endDrag);
        el.addEventListener('pointercancel', endDrag);
        el.addEventListener('lostpointercapture', endDrag);

        home();
        return () => { dead = true; busy = false; if (ro) ro.disconnect(); };
    },
});
})();

/* ===== 32_claw.js ===== */
// 游戏厅 · 抓娃娃：左右移动爪子，按下去抓；抓到的进收藏，可以送给 TA。每天 10 次免费。
(function () {
'use strict';
if (!window.GA) return;

const K = 'stroke="#3a3a3c" stroke-width="1.1" stroke-linejoin="round"';
const EYES = (y = 20, a = 16, b = 24) => `<circle cx="${a}" cy="${y}" r="1.4" fill="#2c2c2e" stroke="none"/><circle cx="${b}" cy="${y}" r="1.4" fill="#2c2c2e" stroke="none"/>`;
const BLUSH = (y = 23) => `<ellipse cx="13" cy="${y}" rx="1.8" ry="1" fill="#d9a9a0" stroke="none" opacity=".55"/><ellipse cx="27" cy="${y}" rx="1.8" ry="1" fill="#d9a9a0" stroke="none" opacity=".55"/>`;
const DOLLS = [
    { id: 'bear', n: '小熊', d: '圆耳朵的棕色小熊', s: `<g ${K} fill="#c9b49a"><circle cx="11" cy="10" r="4.5"/><circle cx="29" cy="10" r="4.5"/><ellipse cx="20" cy="32" rx="10" ry="6.5"/><circle cx="20" cy="19" r="10.5"/><ellipse cx="20" cy="23" rx="4" ry="3" fill="#efe6d8"/></g>${EYES(18)}<circle cx="20" cy="22" r="1.1" fill="#2c2c2e"/>` },
    { id: 'cat', n: '猫猫', d: '灰色的尖耳朵猫', s: `<g ${K} fill="#bfc5cc"><path d="M10 16L11 4.5l7 6.5z"/><path d="M30 16L29 4.5l-7 6.5z"/><ellipse cx="20" cy="32" rx="9.5" ry="6.5"/><circle cx="20" cy="19" r="10.5"/></g>${EYES(19)}<path d="M18.5 22.5q1.5 1.3 3 0" stroke="#2c2c2e" stroke-width="1" fill="none"/><path d="M7 21h5M7.5 24l4.5-1M28 21h5M28 23l4.5 1" stroke="#8e8e93" stroke-width=".8"/>` },
    { id: 'bunny', n: '兔兔', d: '长耳朵的米白兔子', s: `<g ${K} fill="#ece7de"><ellipse cx="15" cy="8.5" rx="3.2" ry="7.5"/><ellipse cx="25" cy="8.5" rx="3.2" ry="7.5"/><ellipse cx="20" cy="33" rx="9" ry="5.5"/><circle cx="20" cy="22" r="9.5"/></g><ellipse cx="15" cy="9" rx="1.3" ry="4.5" fill="#e4c8c0"/><ellipse cx="25" cy="9" rx="1.3" ry="4.5" fill="#e4c8c0"/>${EYES(21)}${BLUSH(25)}` },
    { id: 'chick', n: '小鸡', d: '一团黄色的小鸡', s: `<g ${K} fill="#e6d59c"><path d="M18 9c0-3 3-4 4-2-2 0-2 2-1 3"/><ellipse cx="20" cy="24" rx="12.5" ry="11.5"/></g><path d="M18 22.5l2 2.5 2-2.5z" fill="#c99a5a" stroke="#3a3a3c" stroke-width=".9"/>${EYES(19)}${BLUSH(24)}` },
    { id: 'frog', n: '青蛙', d: '笑眯眯的绿青蛙', s: `<g ${K} fill="#a9bfa3"><circle cx="13" cy="13" r="5"/><circle cx="27" cy="13" r="5"/><ellipse cx="20" cy="25" rx="14" ry="10"/></g><circle cx="13" cy="13" r="2.6" fill="#fff"/><circle cx="27" cy="13" r="2.6" fill="#fff"/><circle cx="13" cy="13.5" r="1.3" fill="#2c2c2e"/><circle cx="27" cy="13.5" r="1.3" fill="#2c2c2e"/><path d="M14 25q6 5 12 0" stroke="#2c2c2e" stroke-width="1.1" fill="none"/>${BLUSH(25)}` },
    { id: 'ghost', n: '小幽灵', d: '软乎乎的白色小幽灵', s: `<path d="M9 35V18a11 11 0 0 1 22 0v17l-3.7-3-3.6 3-3.7-3-3.6 3-3.7-3z" fill="#f7f7f8" stroke="#8e8e93" stroke-width="1.1" stroke-linejoin="round"/>${EYES(18)}<ellipse cx="20" cy="23" rx="1.8" ry="2.2" fill="#2c2c2e"/>${BLUSH(21)}` },
    { id: 'penguin', n: '企鹅', d: '黑白小企鹅', s: `<g ${K}><ellipse cx="20" cy="22" rx="12" ry="14" fill="#48484c"/><ellipse cx="20" cy="25" rx="8" ry="10" fill="#f7f7f8"/><path d="M18 18l2 2.5 2-2.5z" fill="#d1a35f"/></g><circle cx="16.5" cy="15" r="1.4" fill="#fff"/><circle cx="23.5" cy="15" r="1.4" fill="#fff"/><path d="M14 36h4M22 36h4" stroke="#d1a35f" stroke-width="2" stroke-linecap="round"/>` },
    { id: 'cloud', n: '云朵', d: '蓝灰色的小云朵', s: `<path d="M10 31a6.5 6.5 0 0 1-.6-13A9 9 0 0 1 26.5 14 7.5 7.5 0 0 1 31 31z" fill="#dfe6ee" stroke="#3a3a3c" stroke-width="1.1" stroke-linejoin="round"/>${EYES(23, 16, 24)}<path d="M18.5 26q1.5 1.2 3 0" stroke="#2c2c2e" stroke-width="1" fill="none"/>` },
    { id: 'star', n: '星星', d: '暖黄色的五角星', s: `<path d="M20 4l4.4 9.3 10.1 1.3-7.4 7 1.9 10L20 26.8l-9 4.8 1.9-10-7.4-7 10.1-1.3z" fill="#dcc98f" stroke="#3a3a3c" stroke-width="1.1" stroke-linejoin="round"/>${EYES(18, 17, 23)}<path d="M18.5 21.5q1.5 1.2 3 0" stroke="#2c2c2e" stroke-width="1" fill="none"/>` },
    { id: 'shroom', n: '蘑菇', d: '红帽子小蘑菇', s: `<g ${K}><rect x="13" y="19" width="14" height="16" rx="5" fill="#efe6d8"/><path d="M5 21a15 13 0 0 1 30 0z" fill="#c4887c"/></g><circle cx="13" cy="15" r="2" fill="#f7f1ea"/><circle cx="22" cy="10" r="2.4" fill="#f7f1ea"/><circle cx="28" cy="17" r="1.6" fill="#f7f1ea"/>${EYES(26, 17, 23)}` },
    { id: 'whale', n: '小鲸鱼', d: '会喷水的蓝鲸', s: `<g ${K} fill="#a3b6c9"><path d="M5 25c0-7 6-11 14-11 7 0 12 4 13 9l4-4 1 1-2 6 2 6-1 1-4-4c-2 5-7 8-14 8C10 37 5 32 5 25z"/></g><path d="M8 28q9 6 22 0" stroke="#3a3a3c" stroke-width="1" fill="none"/><circle cx="14" cy="23" r="1.4" fill="#2c2c2e"/><path d="M17 11c0-3 2-4 2-6M17 11c0-3-2-4-2-6" stroke="#8fb0c6" stroke-width="1.2" fill="none"/>` },
    { id: 'mochi', n: '团子', d: '淡紫色的软团子', s: `<path d="M5 31c0-11 6-19 15-19s15 8 15 19c0 3-3 4-15 4S5 34 5 31z" fill="#c4bdd8" stroke="#3a3a3c" stroke-width="1.1"/><ellipse cx="12" cy="20" rx="2.5" ry="1.5" fill="#fff" opacity=".7"/>${EYES(25)}<path d="M18.5 28q1.5 1.2 3 0" stroke="#2c2c2e" stroke-width="1" fill="none"/>${BLUSH(28)}` },
    { id: 'pup', n: '小狗', d: '耷拉耳朵的小狗', s: `<g ${K} fill="#dcc8ad"><ellipse cx="20" cy="32" rx="9.5" ry="6"/><circle cx="20" cy="19" r="10.5"/><path d="M9.5 13c-3 1-4 7-2 10 2 1 4-2 4-5z" fill="#a8896a"/><path d="M30.5 13c3 1 4 7 2 10-2 1-4-2-4-5z" fill="#a8896a"/></g>${EYES(18)}<ellipse cx="20" cy="22.5" rx="1.6" ry="1.2" fill="#2c2c2e"/><path d="M20 24v1.5" stroke="#2c2c2e" stroke-width=".9"/>` },
];
const DMAP = Object.fromEntries(DOLLS.map(d => [d.id, d]));
const FREE = 10;
const MIN_X = 24, MAX_X = 92, CHUTE_X = 10;
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dollSvg = d => `<svg viewBox="0 0 40 40" class="cw-svg">${d.s}</svg>`;
const CLAW_SVG = '<svg viewBox="0 0 40 30" class="cw-hand"><rect x="13" y="0" width="14" height="7" rx="2" fill="#1d1d1f" stroke="none"/><path class="cw-l" d="M16 7L8 18l5 9" stroke="#1d1d1f" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="cw-r" d="M24 7l8 11-5 9" stroke="#1d1d1f" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

GA.reg({
    id: 'claw',
    name: '抓娃娃',
    desc: '抓个娃娃送给 TA',
    icon: '<path d="M12 3v5"/><path d="M8 13l-2 4 3 3M16 13l2 4-3 3"/><path d="M8 13a4 4 0 0 1 8 0"/><path d="M4 3h16"/>',
    order: 32,
    mount(el, api) {
        const { esc, svg } = api;
        const C = api.char.name, U = api.user.name;
        el.style.setProperty('--ga-tint', api.tint || '#e4e9ec');
        let x = 52, busy = false, moveT = null, moveDir = 0, dolls = [], uid = 0, dead = false, ro = null, shelf = false, joy = null;
        const ok = () => api.alive() && !dead;

        const day = () => { const d = api.store.get('day', null); return d && d.d === today() ? d : { d: today(), used: 0 }; };
        const left = () => Math.max(0, FREE - day().used);
        const col = () => api.store.get('col', {});
        const stat = () => api.store.get('stat', { tries: 0, wins: 0, gifts: 0 });

        function spawn(n) {
            while (dolls.length < n) {
                let px = 0, tries = 0;
                do { px = MIN_X + 2 + Math.random() * (MAX_X - MIN_X - 4); tries++; } while (tries < 20 && dolls.some(d => Math.abs(d.x - px) < 9 && d.row === 0));
                const row = dolls.filter(d => Math.abs(d.x - px) < 9).length ? 1 : 0;
                dolls.push({ k: ++uid, t: api.rnd(DOLLS).id, x: px, row, tilt: Math.round((Math.random() - 0.5) * 16) });
            }
        }
        const dollEl = d => `<div class="cw-doll r${d.row}" data-k="${d.k}" style="left:${d.x}%;--tl:${d.tilt || 0}deg">${dollSvg(DMAP[d.t])}</div>`;
        const deco = Array.from({ length: 6 }, (_, i) => ({ t: api.rnd(DOLLS).id, x: MIN_X + 4 + i * (MAX_X - MIN_X - 6) / 5 + (Math.random() - 0.5) * 6, tilt: Math.round((Math.random() - 0.5) * 30) }));
        const decoHtml = () => deco.map(d => `<div class="cw-doll r2" style="left:${d.x}%;--tl:${d.tilt}deg">${dollSvg(DMAP[d.t])}</div>`).join('');
        const floorHtml = () => decoHtml() + dolls.map(dollEl).join('');
        const bulbs = n => Array.from({ length: n }, (_, i) => `<i style="--b:${i}"></i>`).join('');

        function render() {
            el.innerHTML = `<div class="cw-wrap">
  <div class="cw-stage" data-stage>
    <div class="cw-mach" data-mach>
      <div class="cw-sign"><span class="cw-bulbs">${bulbs(4)}</span><b>抓娃娃</b><span class="cw-bulbs">${bulbs(4)}</span></div>
      <div class="cw-glass" data-glass>
        <div class="cw-rail"></div>
        <div class="cw-shine"></div>
        <div class="cw-chute"><span>出口</span></div>
        <div class="cw-plat"></div>
        <div class="cw-floor" data-floor>${floorHtml()}</div>
        <div class="cw-claw" data-claw style="left:${x}%"><i class="cw-cable"></i><div class="cw-head">${CLAW_SVG}<div class="cw-hold" data-hold></div></div></div>
        <div class="cw-out" data-out hidden><b>今天的次数用完了</b><span>明天再来陪 ${esc(C)} 抓吧</span></div>
        <div class="cw-shelf" data-shelf hidden></div>
      </div>
      <div class="cw-con">
        <div class="cw-pad">
          <button type="button" class="cw-key" data-mv="-1" aria-label="向左">${svg('<path d="M14.5 6l-6 6 6 6"/>')}</button>
          <div class="cw-joy" data-joy><i class="cw-joy-base"></i><i class="cw-joy-stick" data-knob><b></b></i></div>
          <button type="button" class="cw-key" data-mv="1" aria-label="向右">${svg('<path d="M9.5 6l6 6-6 6"/>')}</button>
        </div>
        <button type="button" class="cw-colbtn" data-act="shelf">${svg('<path d="M4 9.5h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M3 6.5h18v3H3zM12 6.5v14M12 6.5c-1.5-3-5-3.2-5-1.2 0 1.6 3 1.2 5 1.2zm0 0c1.5-3 5-3.2 5-1.2 0 1.6-3 1.2-5 1.2z"/>')}<em data-coln></em></button>
        <button type="button" class="cw-grab" data-grab><span>抓</span></button>
      </div>
    </div>
  </div>
</div>`;
            bindFit();
            seats();
            el.querySelectorAll('[data-mv]').forEach(b => b.addEventListener('pointerleave', () => stopMove()));
        }

        /* 机器尺寸：高度撑满，宽度按比例，窄窗就贴满宽 */
        function fit() {
            const sg = el.querySelector('[data-stage]'), m = el.querySelector('[data-mach]');
            if (!sg || !m) return;
            const W = sg.clientWidth, H = sg.clientHeight;
            const mw = Math.round(Math.min(W, Math.max(Math.min(300, W), H * 0.8), 560));
            m.style.width = mw + 'px';
            m.style.setProperty('--mw', mw + 'px');
            const g = el.querySelector('[data-glass]');
            if (!g) return;
            const gw = g.clientWidth, gh = g.clientHeight;
            const dw = Math.max(26, Math.min(gw * 0.15, gh * 0.24, 90));
            g.style.setProperty('--gw', gw + 'px');
            g.style.setProperty('--gh', gh + 'px');
            g.style.setProperty('--dw', Math.round(dw) + 'px');
        }
        function bindFit() {
            if (ro) ro.disconnect();
            fit();
            const sg = el.querySelector('[data-stage]'), g = el.querySelector('[data-glass]');
            if (window.ResizeObserver && sg) { ro = new ResizeObserver(() => { if (ok()) fit(); }); ro.observe(sg); if (g) ro.observe(g); }
        }

        function seats() {
            const l = left(), s = stat();
            api.sub('me', l ? `今天还能抓 ${l} 次` : '今天的次数用完了');
            api.info('me', s.wins ? `抓到 ${s.wins} 个` : '');
            api.sub('ta', s.gifts ? `收到你 ${s.gifts} 个娃娃` : '在旁边看着');
            api.info('ta', '');
            const g = el.querySelector('[data-grab]');
            if (g) g.disabled = busy || !l;
            el.querySelectorAll('[data-mv]').forEach(m => { m.disabled = busy || !l; });
            el.querySelector('[data-joy]')?.classList.toggle('off', busy || !l);
            const out = el.querySelector('[data-out]'); if (out) out.hidden = !!l || busy;
            const n = Object.values(col()).reduce((a, b) => a + b, 0);
            const cn = el.querySelector('[data-coln]'); if (cn) { cn.textContent = n || ''; cn.hidden = !n; }
            if (shelf) renderShelf();
        }

        function renderShelf() {
            const box = el.querySelector('[data-shelf]');
            if (!box) return;
            box.hidden = !shelf;
            if (!shelf) return;
            const c = col();
            const have = DOLLS.filter(d => c[d.id] > 0);
            box.innerHTML = `<div class="cw-sh-hd"><b>我的收藏</b><span>点娃娃送给 ${esc(C)}</span><button type="button" class="cw-sh-x" data-act="shelf" aria-label="收起">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
<div class="cw-sh-grid">${have.length ? have.map(d => `<button type="button" class="cw-item" data-give="${d.id}"${busy ? ' disabled' : ''}>
  <span class="cw-ip">${dollSvg(d)}${c[d.id] > 1 ? `<em>×${c[d.id]}</em>` : ''}</span><b>${esc(d.n)}</b><span class="cw-send">送</span></button>`).join('') : `<div class="cw-sh-empty">还没抓到娃娃，先去抓一个吧</div>`}</div>`;
        }

        const setX = v => { x = api.clamp(v, MIN_X, MAX_X); const c = el.querySelector('[data-claw]'); if (c) c.style.left = x + '%'; };
        const stopMove = () => { if (moveT) { clearInterval(moveT); moveT = null; } moveDir = 0; el.querySelector('[data-joy]')?.classList.remove('l', 'r'); };
        function startMove(dir) {
            if (busy || !left()) return;
            if (moveDir === dir && moveT) return;
            stopMove();
            moveDir = dir;
            el.querySelector('[data-joy]')?.classList.add(dir < 0 ? 'l' : 'r');
            setX(x + dir * 2);
            moveT = setInterval(() => { if (!ok()) { stopMove(); return; } setX(x + dir * 1.1); }, 30);
        }

        async function anim(ms) { await api.sleep(ms); return ok(); }
        const blink = on => el.querySelector('[data-mach]')?.classList.toggle('lit', !!on);

        async function grab() {
            if (busy || !left()) return;
            busy = true; stopMove();
            if (shelf) { shelf = false; renderShelf(); }
            const d0 = day(); d0.used++; api.store.set('day', d0);
            const s = stat(); s.tries++; api.store.set('stat', s);
            seats();
            api.turn(null);
            el.querySelector('[data-grab]')?.classList.add('hit');
            setTimeout(() => el.querySelector('[data-grab]')?.classList.remove('hit'), 200);
            const claw = el.querySelector('[data-claw]'), hold = el.querySelector('[data-hold]');
            claw.classList.add('open', 'down');
            if (!await anim(900)) return;
            claw.classList.remove('open');
            if (!await anim(300)) return;
            // 找最近的娃娃（前排优先）
            let best = null, bd = 99;
            dolls.forEach(d => { const dx = Math.abs(d.x - x) + d.row * 1.5; if (dx < bd) { bd = dx; best = d; } });
            let got = null;
            if (best && bd < 7 && Math.random() < 0.82 - bd * 0.07) {
                got = best;
                dolls = dolls.filter(d => d !== best);
                el.querySelector(`[data-k="${best.k}"]`)?.remove();
                hold.innerHTML = dollSvg(DMAP[best.t]);
            }
            claw.classList.remove('down');
            let dropped = false;
            if (got && Math.random() < 0.3) {
                if (!await anim(450)) return;
                dropped = true;
                hold.innerHTML = '';
                claw.classList.add('open');
                got.x = x; got.row = dolls.some(d => Math.abs(d.x - x) < 9 && d.row === 0) ? 1 : 0;
                dolls.push(got);
                el.querySelector('[data-floor]')?.appendChild(api.el(dollEl(got).replace('cw-doll ', 'cw-doll fall ')));
                if (!await anim(520)) return;
                claw.classList.remove('open');
                if (!await anim(450)) return;
            } else if (!await anim(950)) return;
            if (got && !dropped) {
                claw.classList.add('slow');
                claw.style.left = CHUTE_X + '%';
                if (!await anim(900)) return;
                claw.classList.add('open');
                hold.classList.add('drop');
                if (!await anim(480)) return;
                hold.innerHTML = ''; hold.classList.remove('drop');
                claw.classList.remove('open');
                const c = col(); c[got.t] = (c[got.t] || 0) + 1; api.store.set('col', c);
                const s2 = stat(); s2.wins++; api.store.set('stat', s2);
                blink(true);
                const dd = DMAP[got.t];
                api.say(api.rnd([`哇，抓到${dd.n}了！`, `${dd.n}好可爱……是要送我的吗？`, `厉害厉害，一下就抓到了。`, `这个${dd.n}，我想要。`]));
                x = 52; claw.style.left = x + '%';
                if (!await anim(900)) return;
                claw.classList.remove('slow');
                spawn(7);
                const fl = el.querySelector('[data-floor]'); if (fl) fl.innerHTML = floorHtml();
                busy = false;
                seats();
                showWin(got.t);
                return;
            }
            api.say(dropped
                ? api.rnd(['啊，掉了！就差一点点。', '刚刚明明抓住了……', '这爪子松得很，不怪你。'])
                : api.rnd(['没抓到，再往旁边一点试试？', '差一点，对准正中间。', '这个机器好狡猾。']));
            busy = false;
            seats();
            api.turn(left() ? 'me' : null);
            if (!left()) api.say('今天的次数用完了，明天再来陪我抓吧。');
        }

        function showWin(id) {
            const d = DMAP[id];
            api.result({
                win: true, title: `抓到${d.n}了`, sub: d.d,
                html: `<div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:2px"><div style="width:96px;animation:cwPop .5s cubic-bezier(.3,1.6,.5,1)">${dollSvg(d)}</div><button type="button" class="ga-btn ghost" style="flex:none;padding:0 18px;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:40px" data-cw-gift="${id}">${svg('<path d="M4 9.5h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M3 6.5h18v3H3zM12 6.5v14M12 6.5c-1.5-3-5-3.2-5-1.2 0 1.6 3 1.2 5 1.2zm0 0c1.5-3 5-3.2 5-1.2 0 1.6-3 1.2-5 1.2z"/>', '" style="width:17px;height:17px')}送给 ${esc(C)}</button></div>`,
                again: () => { blink(false); api.turn(left() ? 'me' : null); },
                againText: left() ? `继续抓（剩 ${left()} 次）` : '收进收藏',
            });
            const sh = el.closest('#ga_root')?.querySelector('.ga-sheet');
            const b = sh && sh.querySelector('[data-cw-gift]');
            if (b) b.addEventListener('click', () => { api.closeResult(); blink(false); give(id); });
        }

        async function give(id) {
            if (busy) return;
            const c = col();
            if (!(c[id] > 0)) return;
            const d = DMAP[id];
            busy = true;
            c[id]--; if (!c[id]) delete c[id];
            api.store.set('col', c);
            const g = api.store.get('given', {}); g[id] = (g[id] || 0) + 1; api.store.set('given', g);
            const s = stat(); s.gifts++; api.store.set('stat', s);
            seats();
            // 娃娃飞向上面的 TA
            const fly = api.el(`<div class="cw-gift">${dollSvg(d)}</div>`);
            el.querySelector('[data-stage]')?.appendChild(fly);
            setTimeout(() => fly.remove(), 1000);
            api.think();
            let t = await api.ai(`${U}把刚从娃娃机里抓到的「${d.n}」（${d.d}）送给了你${g[id] > 1 ? `，这已经是${U}送你的第 ${g[id]} 个${d.n}了` : ''}。收到礼物，用你自己的口吻回应一句，30 字以内。`, { maxTokens: 120 });
            if (!ok()) return;
            t = (t || '').trim();
            if (!t) t = api.rnd([`给我的？那我收下了，${d.n}今晚陪我睡。`, `谢谢，我会好好放在床头的。`, `你特意抓给我的吗……有点开心。`, `${d.n}和你一样可爱。`, `收到！这是今天最好的礼物。`]);
            api.say(t);
            busy = false;
            seats();
            api.turn(left() ? 'me' : null);
        }

        /* 摇杆：按住往左右推 */
        function joyDown(e) {
            const j = e.target.closest('[data-joy]');
            if (!j || busy || !left()) return;
            e.preventDefault();
            const r = j.getBoundingClientRect();
            joy = { cx: r.left + r.width / 2, w: r.width, id: e.pointerId };
            try { j.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
            joyMove(e);
        }
        function joyMove(e) {
            if (!joy || e.pointerId !== joy.id) return;
            const dx = api.clamp((e.clientX - joy.cx) / (joy.w * 0.5), -1, 1);
            const k = el.querySelector('[data-knob]'); if (k) k.style.setProperty('--ja', (dx * 22) + 'deg');
            if (dx < -0.25) startMove(-1); else if (dx > 0.25) startMove(1); else stopMove();
        }
        function joyUp() {
            if (!joy) return;
            joy = null; stopMove();
            const k = el.querySelector('[data-knob]'); if (k) k.style.removeProperty('--ja');
        }

        el.addEventListener('pointerdown', e => {
            if (e.target.closest('[data-joy]')) { joyDown(e); return; }
            const m = e.target.closest('[data-mv]');
            if (m && !m.disabled) { e.preventDefault(); startMove(+m.dataset.mv); }
        });
        el.addEventListener('pointermove', joyMove);
        const stopEv = () => { joyUp(); stopMove(); };
        document.addEventListener('pointerup', stopEv);
        document.addEventListener('pointercancel', stopEv);
        window.addEventListener('blur', stopEv);
        el.addEventListener('contextmenu', e => { if (e.target.closest('[data-mv],[data-joy],[data-grab]')) e.preventDefault(); });
        el.addEventListener('click', e => {
            if (e.target.closest('[data-grab]')) { grab(); return; }
            const g = e.target.closest('[data-give]');
            if (g) { give(g.dataset.give); return; }
            if (e.target.closest('[data-act=shelf]')) { shelf = !shelf; renderShelf(); }
        });
        const onKey = e => {
            if (!ok() || !el.isConnected || /input|textarea/i.test(document.activeElement?.tagName || '')) return;
            if (!el.closest('#ga_root')) return;
            if (e.key === 'ArrowLeft') setX(x - 3); else if (e.key === 'ArrowRight') setX(x + 3); else if (e.key === ' ' && el.contains(document.activeElement)) { e.preventDefault(); grab(); }
        };
        document.addEventListener('keydown', onKey);

        spawn(7);
        render();
        api.turn(left() ? 'me' : null);
        api.say(left() ? api.rnd(['抓一个给我嘛。', '对准了再按，我帮你看着。', '我想要那只小熊……']) : '今天抓够啦，明天再来。');
        return () => { dead = true; stopMove(); if (ro) ro.disconnect(); document.removeEventListener('keydown', onKey); document.removeEventListener('pointerup', stopEv); document.removeEventListener('pointercancel', stopEv); window.removeEventListener('blur', stopEv); };
    },
});
})();

/* ===== 34_mini.js ===== */
// 游戏厅 · 小游戏合集：石头剪刀布 / 猜硬币 / 比大小，三局两胜，输的人受惩罚
(function () {
'use strict';
if (!window.GA) return;

const GAMES = {
    rps: { n: '石头剪刀布', hint: '出拳吧，先赢两局的人获胜' },
    coin: { n: '猜硬币', hint: '猜正反面，猜中你得一分，猜错 TA 得一分' },
    dice: { n: '比大小', hint: '各掷一颗骰子，点数大的得分，平局重掷' },
};
const HANDS = {
    r: { n: '石头', s: '<path d="M7 11V8.5a1.5 1.5 0 0 1 3 0V11M10 10V7.5a1.5 1.5 0 0 1 3 0V10M13 10V8a1.5 1.5 0 0 1 3 0v3"/><path d="M16 10.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-2a1.5 1.5 0 0 1 3 0"/>' },
    s: { n: '剪刀', s: '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="6.5" cy="6.5" r="2.5"/><path d="M8.6 8L20 18M8.6 16L20 6"/>' },
    p: { n: '布', s: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v7M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13"/><path d="M17 11a1.5 1.5 0 0 1 3 0v3a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L4.2 15a1.5 1.5 0 0 1 2.5-1.7L8 15"/>' },
};
const BEAT = { r: 's', s: 'p', p: 'r' };          // key 赢 value
const COUNTER = { r: 'p', s: 'r', p: 's' };        // 克制 key 的那一手
const PUNISH = [
    '对 TA 说三句夸夸，不能重复',
    '用小猫的语气说一句「我输了」',
    '给 TA 讲一个冷笑话',
    '喝一杯温水，然后汇报「喝完了」',
    '站起来伸个懒腰，拉伸十秒',
    '唱两句最近在听的歌',
    '认真说出 TA 的三个优点',
    '学一种小动物叫三声',
    '下一局让 TA 先选',
    '今晚早睡半小时',
    '用叠词说一句话，比如「吃饭饭」',
    '告诉 TA 今天最开心的一件事',
    '对着屏幕比一个大大的心',
    '坦白一件最近的小糗事',
    '给 TA 起一个新的可爱昵称',
    '闭上眼睛，慢慢深呼吸三次',
    '用最温柔的语气说一句「晚安」',
    '接下来五分钟说话都要加「喵」',
    '写一句短短的诗送给 TA',
    '真诚地夸自己一句',
    '把手机放下，看窗外一分钟',
];
const TEASE = ['嘿嘿，我赢啦。乖乖接受惩罚吧。', '愿赌服输哦。', '这次是我厉害，不许耍赖。', '承让承让～该你受罚了。'];
const ADMIT = ['好吧好吧，我认输。罚我什么都行，别太狠哦。', '输了就是输了，我认罚，说吧要我做什么？', '哼，这次是让着你的……好啦，愿赌服输。', '怎么会输给你……行，我认罚。'];
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

const MODE_IC = {
    rps: HANDS.s.s,
    coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9.2v5.6M10.2 10.6h3.6"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="8.6" cy="8.6" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="15.4" cy="15.4" r="1.1" fill="currentColor"/>',
};
const SHORT = { rps: '出拳吧', coin: '猜中得分，猜错 TA 得分', dice: '点数大的得分' };

GA.reg({
    id: 'mini',
    name: '小游戏合集',
    desc: '猜拳、猜硬币、比大小',
    icon: '<rect x="3.5" y="3.5" width="8" height="8" rx="2"/><circle cx="7.5" cy="7.5" r=".7" fill="currentColor"/><circle cx="16.5" cy="7.5" r="4"/><path d="M14.5 7.5h4"/><path d="M5 20.5l2.5-5 2.5 5z"/><path d="M14 14.5l5 5M19 14.5l-5 5"/>',
    order: 34,
    mount(el, api) {
        const { esc, svg } = api;
        const C = api.char.name, U = api.user.name;
        el.style.setProperty('--ga-tint', api.tint || '#ebe6e1');
        let g = 'rps', sc = [0, 0], busy = false, over = false, hist = [], coinDeg = 0, dead = false, ro = null;
        const ok = () => api.alive() && !dead;

        const rec = () => api.store.get('rec', {});
        const recOf = k => rec()[k] || { w: 0, l: 0 };
        const die = (n, cls = '') => `<div class="mn-die ${cls}">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[n].includes(i) ? ' class="on"' : ''}></i>`).join('')}</div>`;
        const handTok = k => k ? `<i class="mn-ic">${svg(HANDS[k].s)}</i><span>${HANDS[k].n}</span>` : '<i class="mn-ic q">?</i><span>&nbsp;</span>';

        // 座位右侧：三局两胜的小圆点（座位在游戏根节点外，用行内样式）
        const pips = n => `<span style="display:inline-flex;gap:4px;align-items:center">${[0, 1].map(i => `<i style="display:inline-block;width:9px;height:9px;border-radius:50%;${i < n ? 'background:#1d1d1f' : 'background:transparent;box-shadow:inset 0 0 0 1.5px #c9c8c2'}"></i>`).join('')}</span>`;
        function seats() {
            api.info('ta', pips(sc[1])); api.info('me', pips(sc[0]));
            const r = recOf(g);
            api.sub('me', r.w + r.l ? `${GAMES[g].n} ${r.w} 胜 ${r.l} 负` : GAMES[g].n);
            api.sub('ta', '');
        }

        function render() {
            el.innerHTML = `<div class="mn-wrap">
  <div class="mn-modes">${Object.entries(GAMES).map(([k, v]) => `<button type="button" data-g="${k}" class="${k === g ? 'on' : ''}"><i>${svg(MODE_IC[k])}</i><b>${v.n}</b></button>`).join('')}</div>
  <div class="mn-arena g-${g}" data-arena>
    <div class="mn-row ta"><div class="mn-lane ta" data-lta>${laneTa()}</div><div class="mn-pt ta"><b data-s1>${sc[1]}</b><em>${esc(C)}</em></div></div>
    <div class="mn-mid"><span class="mn-vs">VS</span><div class="mn-msg" data-msg>三局两胜 · ${esc(SHORT[g])}</div></div>
    <div class="mn-row me"><div class="mn-lane me" data-lme>${laneMe()}</div><div class="mn-pt me"><b data-s0>${sc[0]}</b><em>你</em></div></div>
  </div>
  <div class="mn-ctrl" data-ctrl>${ctrl()}</div>
</div>`;
            bindFit();
            seats();
        }
        function laneTa() {
            if (g === 'rps') return `<div class="mn-tok ta" data-ta>${handTok()}</div>`;
            if (g === 'coin') return `<div class="mn-coinbox"><div class="mn-coin" data-coin style="transform:rotateY(${coinDeg}deg)"><div class="mn-cf">正</div><div class="mn-cb">反</div></div></div>`;
            return `<div class="mn-dbox" data-d1>${die(1, 'idle')}</div>`;
        }
        function laneMe() {
            if (g === 'rps') return `<div class="mn-tok me" data-me>${handTok()}</div>`;
            if (g === 'coin') return `<div class="mn-tok me guess" data-guess><i class="mn-ic q">?</i></div>`;
            return `<div class="mn-dbox" data-d0>${die(1, 'idle')}</div>`;
        }
        function ctrl() {
            if (g === 'rps') return Object.keys(HANDS).map(k => `<button type="button" class="mn-pick" data-rps="${k}">${svg(HANDS[k].s)}<span>${HANDS[k].n}</span></button>`).join('');
            if (g === 'coin') return `<button type="button" class="mn-pick wide" data-coin-g="1"><i class="mn-cm">正</i><span>猜正面</span></button><button type="button" class="mn-pick wide" data-coin-g="0"><i class="mn-cm b">反</i><span>猜反面</span></button>`;
            return `<button type="button" class="ga-btn mn-roll" data-roll>${svg(MODE_IC.dice)}<span>掷骰子</span></button>`;
        }

        function fit() {
            const a = el.querySelector('[data-arena]');
            if (!a) return;
            const W = a.clientWidth, H = a.clientHeight;
            const s = Math.round(api.clamp(Math.min(W * 0.34, (H - 64) / 2), 48, 132));
            a.style.setProperty('--s', s + 'px');
        }
        function bindFit() {
            if (ro) ro.disconnect();
            fit();
            const a = el.querySelector('[data-arena]');
            if (window.ResizeObserver && a) { ro = new ResizeObserver(() => { if (ok()) fit(); }); ro.observe(a); }
        }

        const setMsg = t => { const m = el.querySelector('[data-msg]'); if (m) { m.textContent = t; m.classList.remove('in'); void m.offsetWidth; m.classList.add('in'); } };
        function setScore(w) {
            const a = el.querySelector('[data-s0]'), b = el.querySelector('[data-s1]');
            if (a) a.textContent = sc[0];
            if (b) b.textContent = sc[1];
            const hit = w === 0 ? a : w === 1 ? b : null;
            if (hit) { hit.classList.remove('bump'); void hit.offsetWidth; hit.classList.add('bump'); }
            seats();
        }
        const lock = v => { el.querySelectorAll('[data-ctrl] button').forEach(b => { b.disabled = v; }); api.turn(v || over ? null : 'me'); };

        function reset(newG) {
            if (newG) g = newG;
            sc = [0, 0]; over = false; busy = false; hist = [];
            api.closeResult();
            render();
            api.turn('me');
        }

        // 角色出拳：有一点策略，但不会每次都猜中
        function taRps() {
            const x = Math.random();
            if (hist.length >= 2 && x < 0.35) {
                const cnt = { r: 0, s: 0, p: 0 }; hist.forEach(h => cnt[h]++);
                const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
                return COUNTER[top];
            }
            if (hist.length && x < 0.55) return COUNTER[COUNTER[hist[hist.length - 1]]]; // 预判你会换成克制上一手的
            return api.rnd(['r', 's', 'p']);
        }

        async function clash(meEl, taEl, w) {
            const ar = el.querySelector('[data-arena]');
            ar?.classList.add('clash');
            await api.sleep(260);
            if (!ok()) return false;
            ar?.classList.remove('clash');
            meEl?.classList.toggle('win', w === 0); meEl?.classList.toggle('lose', w === 1);
            taEl?.classList.toggle('win', w === 1); taEl?.classList.toggle('lose', w === 0);
            if (w < 0) { meEl?.classList.add('tie'); taEl?.classList.add('tie'); }
            return true;
        }
        const clearMarks = (...els) => els.forEach(x => x && x.classList.remove('win', 'lose', 'tie', 'pump', 'show'));

        async function playRps(k) {
            if (busy || over) return;
            busy = true; lock(true);
            const t = taRps();
            hist.push(k);
            const me = el.querySelector('[data-me]'), ta = el.querySelector('[data-ta]');
            clearMarks(me, ta);
            me.innerHTML = handTok('r'); ta.innerHTML = handTok('r');
            me.classList.add('pump'); ta.classList.add('pump');
            setMsg('石头——剪刀——布！');
            await api.sleep(1000);
            if (!ok()) return;
            me.classList.remove('pump'); ta.classList.remove('pump');
            me.innerHTML = handTok(k); ta.innerHTML = handTok(t);
            me.classList.add('show'); ta.classList.add('show');
            let w = -1;
            if (BEAT[k] === t) w = 0; else if (k !== t) w = 1;
            if (!await clash(me, ta, w)) return;
            if (w < 0) setMsg(`都出了${HANDS[k].n}，平局再来`);
            else if (w === 0) setMsg(`${HANDS[k].n}赢${HANDS[t].n}，你得一分`);
            else setMsg(`${HANDS[t].n}赢${HANDS[k].n}，${C} 得一分`);
            await point(w);
        }

        async function playCoin(guess) {
            if (busy || over) return;
            busy = true; lock(true);
            const res = Math.random() < 0.5 ? 1 : 0;
            const gu = el.querySelector('[data-guess]');
            clearMarks(gu);
            if (gu) gu.innerHTML = `<i class="mn-cm big${guess ? '' : ' b'}">${guess ? '正' : '反'}</i><span>猜${guess ? '正面' : '反面'}</span>`;
            setMsg(`${C} 把硬币抛了起来……`);
            const c = el.querySelector('[data-coin]');
            const base = Math.ceil(coinDeg / 360) * 360 + 1800;
            coinDeg = base + (res ? 0 : 180);
            c.parentElement.classList.remove('fly'); void c.offsetWidth;
            c.parentElement.classList.add('fly');
            c.style.transform = `rotateY(${coinDeg}deg)`;
            await api.sleep(1350);
            if (!ok()) return;
            c.parentElement.classList.remove('fly');
            const w = res === guess ? 0 : 1;
            gu?.classList.add(w === 0 ? 'win' : 'lose');
            c.parentElement.classList.toggle('win', w === 1);
            setTimeout(() => c.parentElement?.classList.remove('win'), 900);
            setMsg(`是${res ? '正面' : '反面'}！${w === 0 ? '猜中了，你得一分' : `猜错了，${C} 得一分`}`);
            await point(w);
        }

        async function playDice() {
            if (busy || over) return;
            busy = true; lock(true);
            const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
            const d0 = el.querySelector('[data-d0]'), d1 = el.querySelector('[data-d1]');
            clearMarks(d0, d1);
            setMsg('骰子在转……');
            d0.classList.add('rolling'); d1.classList.add('rolling');
            for (let i = 0; i < 9; i++) {
                d0.innerHTML = die(1 + Math.floor(Math.random() * 6));
                d1.innerHTML = die(1 + Math.floor(Math.random() * 6));
                await api.sleep(85);
                if (!ok()) return;
            }
            d0.classList.remove('rolling'); d1.classList.remove('rolling');
            d0.innerHTML = die(a); d1.innerHTML = die(b);
            let w = -1;
            if (a > b) w = 0; else if (b > a) w = 1;
            if (!await clash(d0, d1, w)) return;
            if (w < 0) setMsg(`都是 ${a} 点，平局再掷`);
            else setMsg(`你 ${a} 点，${C} ${b} 点，${w === 0 ? '你得一分' : `${C} 得一分`}`);
            await point(w);
        }

        async function point(w) {
            if (w >= 0) sc[w]++;
            setScore(w);
            if (sc[0] >= 2 || sc[1] >= 2) { await api.sleep(650); if (ok()) await end(sc[0] >= 2); return; }
            if (w === 1 && sc[1] === 1 && sc[0] === 0) api.say(api.rnd(['先拿一分～', '嘿嘿，领先了。', '你要加油哦。']));
            else if (w === 0 && sc[0] === 1 && sc[1] === 0) api.say(api.rnd(['哎？被你抢先了。', '运气不错嘛。', '下一局我认真了。']));
            else if (sc[0] === 1 && sc[1] === 1 && w >= 0) api.say(api.rnd(['一比一，决胜局！', '最后一局，紧张吗？']));
            busy = false; lock(false);
        }

        const PUN_BOX = 'margin-top:4px;padding:14px 14px 12px;border-radius:16px;background:#f5f4f0;text-align:center';
        async function end(userWon) {
            over = true;
            api.turn(null);
            const all = rec(); const r = all[g] || { w: 0, l: 0 };
            if (userWon) r.w++; else r.l++;
            all[g] = r; api.store.set('rec', all);
            seats();
            const sub = `${GAMES[g].n} · ${sc[0]} : ${sc[1]} · 战绩 ${r.w} 胜 ${r.l} 负`;
            if (!userWon) {
                const P = () => api.rnd(PUNISH).replace(/TA/g, C);
                api.result({
                    win: false, title: '你输了', sub,
                    html: `<div style="${PUN_BOX}"><div style="font-size:11.5px;letter-spacing:.2em;color:#a39f96">惩 罚</div><div data-pun style="font-size:17px;font-weight:700;line-height:1.5;margin:6px 0 10px">${esc(P())}</div><button type="button" data-mn-swap style="height:30px;padding:0 14px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px #e2e1dc;font-size:12.5px;color:#55555a">换一条（只能换一次）</button></div>`,
                    again: () => reset(), againText: '再来一局',
                });
                const sh = el.closest('#ga_root')?.querySelector('.ga-sheet');
                const sw = sh && sh.querySelector('[data-mn-swap]');
                if (sw) sw.addEventListener('click', () => {
                    const pe = sh.querySelector('[data-pun]');
                    if (pe) { const cur = pe.textContent; let n = cur; for (let i = 0; i < 6 && n === cur; i++) n = P(); pe.textContent = n; }
                    sw.disabled = true; sw.textContent = '已经换过了';
                    api.say(api.rnd(['只能换一次哦。', '好吧，给你换一个。']));
                });
                api.say(api.rnd(TEASE));
                busy = false;
                return;
            }
            api.result({
                win: true, title: '你赢了', sub,
                html: `<div style="${PUN_BOX}"><div style="font-size:11.5px;letter-spacing:.2em;color:#a39f96">${esc(C)} 认罚</div><div data-admit style="font-size:15px;line-height:1.6;margin-top:6px"><span class="ga-dots"><i></i><i></i><i></i></span></div></div>`,
                again: () => reset(), againText: '再来一局',
            });
            api.think();
            busy = false;
            const t0 = await api.ai(`你刚刚在「${GAMES[g].n}」里以 ${sc[1]}:${sc[0]} 输给了${U}。说好输的人要受惩罚。用你自己的口吻认罚，说一句话：可以有点不服气或撒娇，也可以自己提一个温和的小惩罚并表示愿意做。40 字以内。`, { maxTokens: 150 });
            if (!ok()) return;
            const t = (t0 || '').trim() || api.rnd(ADMIT);
            const a = el.closest('#ga_root')?.querySelector('.ga-sheet [data-admit]');
            if (a) a.textContent = t;
            api.say(t);
        }

        el.addEventListener('click', e => {
            const tb = e.target.closest('[data-g]');
            if (tb) {
                if (busy && !over) return;
                if (tb.dataset.g === g && !over && sc[0] + sc[1] === 0) return;
                reset(tb.dataset.g);
                api.say(api.rnd(['这个我拿手。', '来吧，输了可要受罚哦。', `${GAMES[g].n}？好呀。`]));
                return;
            }
            const k = e.target.closest('[data-rps]');
            if (k) { playRps(k.dataset.rps); return; }
            const cg = e.target.closest('[data-coin-g]');
            if (cg) { playCoin(+cg.dataset.coinG); return; }
            if (e.target.closest('[data-roll]')) playDice();
        });

        reset('rps');
        api.say(api.rnd(['玩什么？输了要受罚的。', '来比一比，谁输谁受罚。', '三局两胜，不许赖皮。']));
        return () => { dead = true; if (ro) ro.disconnect(); };
    },
});
})();
