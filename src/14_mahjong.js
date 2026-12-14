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
