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
