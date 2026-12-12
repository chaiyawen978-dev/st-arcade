// 游戏厅 · 五子棋：15×15，你执黑先手，角色执白（本地评分 AI），可悔棋一次。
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
// 在 (r,c) 落 me 子能形成的棋型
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
// 当前盘面某方是否已有「快赢」的威胁（下一手能成五 / 活四）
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

GA.reg({
    id: 'gomoku',
    name: '五子棋',
    desc: '黑白对弈，先连五子者胜',
    icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 9.2h17M3.5 14.8h17M9.2 3.5v17M14.8 3.5v17"/><circle cx="9.2" cy="9.2" r="2" fill="currentColor"/><circle cx="14.8" cy="14.8" r="2"/>',
    order: 10,
    _t: { aiMove, five, threat },
    mount(el, api) {
        const ta = api.char.name, me = api.user.name;
        let b, hist, over, busy, undoLeft, said, timers = [];
        const st = () => api.store.get('rec', { w: 0, l: 0, d: 0 });

        el.innerHTML = `
<div class="gm-top">
  <span class="ga-pill"><i class="gm-dot k"></i>你</span>
  <span class="gm-st" data-st></span>
  <span class="ga-pill"><i class="gm-dot w"></i><span class="gm-nm">${api.esc(ta)}</span></span>
</div>
<div class="gm-stage"><svg class="gm-bd" viewBox="0 0 16 16" data-bd></svg></div>
<div class="gm-rec ga-sub" data-rec></div>
<div class="ga-actions gm-act">
  <button type="button" class="ga-btn ghost" data-a="undo">悔棋</button>
  <button type="button" class="ga-btn ghost" data-a="give">认输</button>
  <button type="button" class="ga-btn" data-a="new">再来一局</button>
</div>`;
        const bd = el.querySelector('[data-bd]');
        const $ = s => el.querySelector(s);
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms); timers.push(t); };

        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 80 });
            if (!api.alive()) return;
            api.say(t || api.rnd(fb));
        };
        const setSt = t => { $('[data-st]').textContent = t; };
        const showRec = () => { const r = st(); $('[data-rec]').textContent = `战绩 ${r.w} 胜 · ${r.l} 负${r.d ? ' · ' + r.d + ' 和' : ''}`; };
        const btns = () => {
            $('[data-a=undo]').disabled = over || busy || undoLeft <= 0 || hist.length < 2;
            $('[data-a=undo]').textContent = undoLeft > 0 ? '悔棋' : '已悔棋';
            $('[data-a=give]').disabled = over || hist.length < 2;
            $('[data-a=new]').classList.toggle('ghost', !over);
        };

        // 底板：一次画好
        let grid = '<rect x=".25" y=".25" width="15.5" height="15.5" rx=".55" class="gm-bg"/>';
        for (let i = 1; i <= N; i++) grid += `<path d="M1 ${i}H15M${i} 1V15" class="gm-ln"/>`;
        for (const [y, x] of [[4, 4], [4, 12], [8, 8], [12, 4], [12, 12]]) grid += `<circle cx="${x}" cy="${y}" r=".12" class="gm-star"/>`;
        const draw = (win) => {
            let s = grid;
            for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
                const v = b[r][c]; if (!v) continue;
                s += `<circle cx="${c + 1}" cy="${r + 1}" r=".43" class="gm-s ${v === 1 ? 'k' : 'w'}"/>`;
            }
            const last = hist[hist.length - 1];
            if (last && !win) s += `<circle cx="${last[1] + 1}" cy="${last[0] + 1}" r=".11" class="gm-last ${b[last[0]][last[1]] === 1 ? 'k' : 'w'}"/>`;
            if (win) for (const [r, c] of win) s += `<circle cx="${c + 1}" cy="${r + 1}" r=".16" class="gm-win ${b[r][c] === 1 ? 'k' : 'w'}"/>`;
            bd.innerHTML = s;
        };

        function newGame() {
            b = Array.from({ length: N }, () => Array(N).fill(0));
            hist = []; over = false; busy = false; undoLeft = 1; said = {};
            draw(); showRec(); setSt('你先手'); btns();
            talk(`新的一局五子棋开始了，${me}执黑先下，你执白。说一句开局的话，20字内。`,
                ['你先吧，我可不会让着你。', '来，黑棋先走。', '这次我要认真了。', '慢慢下，我等你。']);
        }
        function end(who, line) {
            over = true;
            draw(line);
            const r = st();
            if (who === 1) r.w++; else if (who === 2) r.l++; else r.d++;
            api.store.set('rec', r); showRec();
            setSt(who === 1 ? '你赢了' : who === 2 ? `${ta} 赢了` : '和棋');
            btns();
            if (who === 1) talk(`${me}连成五子赢了你这局五子棋。说一句认输/不服的话，25字内。`, ['这局算你厉害，再来！', '哼，下次可不会让你。', '好吧，你赢了。']);
            else if (who === 2) talk(`你连成五子赢了${me}。说一句得意或安慰的话，25字内。`, ['我赢啦，要不要再来一局？', '五子连珠，承让承让。', '这次是我技高一筹。']);
            else talk('五子棋下成和棋了，说一句话，20字内。', ['平手，看来我们半斤八两。']);
        }
        function place(r, c, v) { b[r][c] = v; hist.push([r, c]); }

        function taTurn() {
            busy = true; btns(); setSt(`${ta} 思考中`);
            later(() => {
                if (over) return;
                const [r, c] = aiMove(b, 2);
                place(r, c, 2);
                const w = five(b, r, c);
                if (w) return end(2, w);
                if (hist.length >= N * N) return end(0);
                busy = false; draw(); setSt('轮到你'); btns();
                if (!said.ta && threat(b, 2)) {
                    said.ta = 1;
                    talk(`五子棋里你马上就要连成五子赢${me}了，说一句得意/挑衅的话，20字内。`, ['嘿嘿，看到我这一串了吗？', '你要输啦。', '这步你挡得住吗？']);
                } else if (!said.me && threat(b, 1)) {
                    said.me = 1;
                    talk(`五子棋里${me}眼看就要连成五子了，你有点慌，说一句话，20字内。`, ['等等，你这里怎么连起来了！', '糟了，我得好好想想……', '你什么时候布的局？']);
                }
            }, 350 + Math.random() * 350);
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
            if (a === 'new') { timers.forEach(clearTimeout); timers = []; newGame(); }
            else if (a === 'give' && !over) { timers.forEach(clearTimeout); timers = []; busy = false; end(2); }
            else if (a === 'undo' && !over && !busy && undoLeft > 0 && hist.length >= 2) {
                for (let i = 0; i < 2; i++) { const [r, c] = hist.pop(); b[r][c] = 0; }
                undoLeft--; draw(); btns(); setSt('已悔一步，轮到你');
                api.say(api.rnd(['悔棋？就这一次哦。', '好吧，让你一步。', '下不为例。']));
            }
        });

        el._t = () => ({ b, hist, over, busy });
        newGame();
        return () => { timers.forEach(clearTimeout); };
    },
});
})();
