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
