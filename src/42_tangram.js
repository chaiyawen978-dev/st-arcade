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
