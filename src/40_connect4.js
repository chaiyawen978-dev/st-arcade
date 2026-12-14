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
