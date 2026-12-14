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
