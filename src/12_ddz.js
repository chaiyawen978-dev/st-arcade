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
