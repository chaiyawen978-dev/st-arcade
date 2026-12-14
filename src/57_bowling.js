// 游戏厅 · 保龄球：轮流投球，拖动瞄准、点两下定力度，简单物理（球撞瓶、瓶撞瓶），10 局（可选 5 局），全中/补中计分。2–8 人。
// 角色投球完全本地（每人一个随机水平），模型只在开局/全中/结局偶尔说一句。
(function () {
'use strict';
if (!window.GA) return;
const L = {
    start: ['看我来个全中。', '保龄球我还挺拿手的。', '别紧张，放松打。'],
    strike: ['全中！', '漂亮吧？', '就是这个手感。'],
    gutter: ['……洗沟了。', '手滑了手滑了。'],
    end: ['打得真开心。', '下次我要破两百分。'],
};
// 计分：返回每局累计分（还不能算的为 null）
function scoreFrames(frames, nF) {
    const rolls = [].concat(...frames);
    const out = []; let i = 0, tot = 0;
    for (let f = 0; f < nF; f++) {
        const fr = frames[f]; if (!fr || !fr.length) { out.push(null); continue; }
        const a = rolls[i], b = rolls[i + 1], c = rolls[i + 2];
        if (f === nF - 1) {
            const done = fr.length === 3 || (fr.length === 2 && fr[0] + fr[1] < 10);
            if (!done) { out.push(null); continue; }
            tot += fr.reduce((x, y) => x + y, 0); out.push(tot); continue;
        }
        if (a === 10) { if (b == null || c == null) { out.push(null); i += 1; continue; } tot += 10 + b + c; i += 1; }
        else if (fr.length < 2) { out.push(null); i += 2; continue; }
        else if (a + b === 10) { if (c == null) { out.push(null); i += 2; continue; } tot += 10 + c; i += 2; }
        else { tot += a + b; i += 2; }
        out.push(tot);
    }
    return out;
}
function frameDone(fr, last) {
    if (!last) return fr[0] === 10 || fr.length === 2;
    if (fr.length === 3) return true;
    return fr.length === 2 && fr[0] + fr[1] < 10;
}
function marks(fr, last) {
    const m = []; let fresh = true, prev = 0;
    fr.forEach(v => {
        if (fresh) { m.push(v === 10 ? 'X' : v ? String(v) : '-'); if (!(v === 10 && last)) { fresh = false; prev = v; } }
        else { m.push(prev + v === 10 ? '/' : v ? String(v) : '-'); fresh = last && prev + v === 10; }
    });
    return m;
}
GA.bowlingScore = { scoreFrames, frameDone, marks };

/* 物理：单位以车道宽为 1，长 4.2；y 从犯规线 0 往瓶区增大 */
const LANE_W = 1, LANE_L = 4.2, PIN_R = 0.032, BALL_R = 0.055;
GA._bowlSim = (a, p) => { const st = { ballX: 0.5, pins: pinSpots().map((s, id) => ({ ...s, id, up: true })) }; return simulate(st, a, p); };
function pinSpots() {
    const s = [], gap = 0.17, y0 = 3.55;
    for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) s.push({ x: 0.5 + (k - row / 2) * gap, y: y0 + row * gap * 0.87 });
    return s;
}
function simulate(st, angleDeg, power, onFrame) {
    // st.pins: [{x,y,up}]；返回 Promise<倒了几个>
    const a = angleDeg * Math.PI / 180;
    const ball = { x: st.ballX, y: 0.15, vx: Math.sin(a) * power * 3.2, vy: Math.cos(a) * power * 3.2, gutter: false };
    const pins = st.pins.filter(p => p.up).map(p => ({ ...p, ox: p.x, oy: p.y, vx: 0, vy: 0, hit: false }));
    const dt = 1 / 120;
    return new Promise(res => {
        let t = 0;
        const stepOnce = () => {
            if (!ball.gutter) {
                ball.x += ball.vx * dt; ball.y += ball.vy * dt;
                if (ball.x < BALL_R || ball.x > LANE_W - BALL_R) { ball.gutter = true; ball.early = ball.y < 3.4; ball.vx = 0; ball.x = ball.x < 0.5 ? -0.04 : 1.04; }
            } else ball.y += ball.vy * dt;
            for (const p of pins) {
                if (!ball.gutter) {
                    const dx = p.x - ball.x, dy = p.y - ball.y, d = Math.hypot(dx, dy);
                    if (d < PIN_R + BALL_R && d > 0) {
                        const nx = dx / d, ny = dy / d, rel = (ball.vx - p.vx) * nx + (ball.vy - p.vy) * ny;
                        if (rel > 0) { const j = rel * 1.7; p.vx += j * nx; p.vy += j * ny; ball.vx -= j * nx * 0.12; ball.vy -= j * ny * 0.12; p.hit = true; }
                    }
                }
                p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; p.vy *= 0.985;
            }
            for (let i = 0; i < pins.length; i++) for (let k = i + 1; k < pins.length; k++) {
                const A = pins[i], B = pins[k], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
                if (d < PIN_R * 2 && d > 0) {
                    const nx = dx / d, ny = dy / d, rel = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny;
                    if (rel > 0) { A.vx -= rel * nx * 0.9; A.vy -= rel * ny * 0.9; B.vx += rel * nx * 0.9; B.vy += rel * ny * 0.9; A.hit = B.hit = true; }
                }
            }
            t += dt;
        };
        const fast = window.__bowlFast;
        const loop = () => {
            for (let n = 0; n < (fast ? 2000 : 2); n++) {
                stepOnce();
                const moving = pins.some(p => Math.hypot(p.vx, p.vy) > 0.02);
                if ((ball.y > LANE_L + 0.3 && !moving) || t > 6) {
                    const down = pins.filter(p => p.hit && (Math.hypot(p.x - p.ox, p.y - p.oy) > PIN_R * 0.8 || p.x < 0 || p.x > 1)).length;
                    const ids = new Set(pins.filter(p => p.hit && (Math.hypot(p.x - p.ox, p.y - p.oy) > PIN_R * 0.8 || p.x < 0 || p.x > 1)).map(p => p.id));
                    st.pins.forEach(p => { if (ids.has(p.id)) p.up = false; });
                    onFrame && onFrame(ball, pins);
                    return res({ down, gutter: !!ball.early && down === 0 });
                }
            }
            onFrame && onFrame(ball, pins);
            requestAnimationFrame(loop);
        };
        if (fast) setTimeout(loop, 0); else requestAnimationFrame(loop);
    });
}

GA.reg({
    id: 'bowling', name: '保龄球', desc: '拖动瞄准，全中补中', order: 57, group: 'party',
    icon: '<circle cx="10" cy="14" r="6"/><path d="M8.5 12.5h.01M11 11.5h.01M10 14.5h.01M17 4c1.5 0 1.5 2 1 3.5-.4 1.3.8 2.5.8 4.5 0 2-1 3-1.8 3s-1.8-1-1.8-3c0-2 1.2-3.2.8-4.5C15.5 6 15.5 4 17 4z"/>',
    players: { min: 2, max: 8, note: '每人投完一局换下一位' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        let nF = api.store.get('frames', 10), F = {}, fi = 0, pi = 0, st = null, token = 0, over = true, busy = false;
        let aim = 0, ballX = 0.5, meter = null, power = 0, phase = 'aim', skill = {};
        let cv = null, ctx2 = null, anim = null;
        const who = p => p.kind === 'user' ? '你' : p.name;

        function menu() {
            token++; over = true;
            const rec = api.store.get('rec', { best: 0, n: 0 });
            el.innerHTML = `<div class="bw-menu"><div class="bw-prev">${pinSpots().map(s => `<i style="left:${(s.x - 0.5) * 180 + 50}%;top:${(4.1 - s.y) * 90}%"></i>`).join('')}</div>
  <div class="bw-mt">保龄球</div><div class="bw-ms">左右拖动瞄准，点「出球」开始蓄力，再点一下出手<br>${P.length} 人轮流，每人投完一局换下一位</div>
  <div class="bw-lab">局数</div><div class="bw-seg">${[5, 10].map(n => `<button type="button" data-bw="nf" data-n="${n}" class="${nF === n ? 'on' : ''}">${n} 局</button>`).join('')}</div>
  <button type="button" class="ga-btn bw-go" data-bw="go">开始</button>
  <div class="bw-rec">${rec.n ? `最高 ${rec.best} 分 · 已玩 ${rec.n} 场` : ''}</div></div>`;
            api.turnP(null);
        }
        function frame() {
            el.innerHTML = `<div class="bw-wrap"><div class="bw-sheet" data-sheet></div>
  <div class="bw-lanebox" data-box><canvas class="bw-cv" data-cv></canvas><div class="bw-msg" data-msg></div></div>
  <div class="bw-ctl"><div class="bw-pow"><i data-pow></i></div><button type="button" class="ga-btn" data-bw="throw">出球</button></div></div>`;
            cv = el.querySelector('[data-cv]'); ctx2 = cv.getContext('2d');
            sizeCv(); bindAim();
        }
        function sizeCv() {
            const box = el.querySelector('[data-box]'); if (!box || !cv) return;
            const w = Math.min(box.clientWidth, 340), h = Math.round(Math.min(w * 1.35, Math.max(320, (el.closest('.ga-body') || box).clientHeight - 200)));
            const dpr = window.devicePixelRatio || 1;
            cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
            ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
            draw();
        }
        // 车道坐标 → 画布：画布显示 y∈[0, LANE_L+0.2]，透视简化成梯形
        function proj(x, y) {
            const w = parseFloat(cv.style.width), h = parseFloat(cv.style.height);
            const t = y / (LANE_L + 0.25), sc = 1 - t * 0.38, lw = w * 0.78 * sc;
            return { x: w / 2 + (x - 0.5) * lw, y: h - 18 - t * (h - 34), s: sc, lw };
        }
        function draw(ball, pins) {
            if (!ctx2) return;
            const w = parseFloat(cv.style.width), h = parseFloat(cv.style.height);
            const g = ctx2; g.clearRect(0, 0, w, h);
            const a = proj(0, 0), b = proj(1, 0), c = proj(1, LANE_L + 0.25), d = proj(0, LANE_L + 0.25);
            const gw = 0.09;
            const ga = proj(-gw, 0), gb = proj(1 + gw, 0), gc = proj(1 + gw, LANE_L + 0.25), gd = proj(-gw, LANE_L + 0.25);
            g.fillStyle = '#ededed'; g.beginPath(); g.moveTo(ga.x, ga.y); g.lineTo(gb.x, gb.y); g.lineTo(gc.x, gc.y); g.lineTo(gd.x, gd.y); g.fill();
            g.fillStyle = '#fbfaf7'; g.strokeStyle = '#d8d8d8'; g.lineWidth = 1;
            g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); g.stroke();
            // 木板线、箭头标记
            g.strokeStyle = '#efece6';
            for (let k = 1; k < 10; k++) { const p1 = proj(k / 10, 0), p2 = proj(k / 10, LANE_L + 0.25); g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke(); }
            g.fillStyle = '#bdbdbd';
            for (let k = 1; k < 7; k++) { const p = proj(k / 7, 1.4 + Math.abs(k - 3.5) * 0.12); g.beginPath(); g.moveTo(p.x, p.y - 6 * p.s); g.lineTo(p.x - 3 * p.s, p.y + 3 * p.s); g.lineTo(p.x + 3 * p.s, p.y + 3 * p.s); g.fill(); }
            const fl = proj(0, 0.05), fr = proj(1, 0.05); g.strokeStyle = '#111'; g.beginPath(); g.moveTo(fl.x, fl.y); g.lineTo(fr.x, fr.y); g.stroke();
            // 瓶
            const ps = pins || (st ? st.pins.filter(p => p.up) : []);
            ps.slice().sort((x, y) => y.y - x.y).forEach(p => {
                const q = proj(p.x, p.y), r = Math.max(3, PIN_R * q.lw * 1.25);
                const down = pins && p.hit && Math.hypot(p.x - p.ox, p.y - p.oy) > PIN_R * 0.8;
                g.fillStyle = down ? '#e4e4e4' : '#fff'; g.strokeStyle = down ? '#c8c8c8' : '#222'; g.lineWidth = 1.2;
                g.beginPath(); g.arc(q.x, q.y, r, 0, Math.PI * 2); g.fill(); g.stroke();
                if (!down) { g.strokeStyle = '#b44'; g.lineWidth = 1; g.beginPath(); g.arc(q.x, q.y, r * 0.55, 0, Math.PI * 2); g.stroke(); }
            });
            // 瞄准线 + 球
            const bx = ball ? ball.x : ballX, by = ball ? ball.y : 0.15;
            if (!ball && phase !== 'roll' && P[pi] && P[pi].kind === 'user' && !over) {
                const ar = aim * Math.PI / 180, e = proj(ballX + Math.sin(ar) * 1.6, 0.15 + Math.cos(ar) * 1.6), s0 = proj(ballX, 0.15);
                g.strokeStyle = '#111'; g.setLineDash([4, 4]); g.lineWidth = 1.2; g.beginPath(); g.moveTo(s0.x, s0.y); g.lineTo(e.x, e.y); g.stroke(); g.setLineDash([]);
            }
            if (by < LANE_L + 0.3) { const q = proj(bx, by); g.fillStyle = '#111'; g.beginPath(); g.arc(q.x, q.y, Math.max(4, BALL_R * q.lw), 0, Math.PI * 2); g.fill(); }
        }
        function bindAim() {
            let sx = null, sa = 0;
            cv.addEventListener('pointerdown', e => { if (!canAct()) return; sx = e.clientX; sa = aim; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
            cv.addEventListener('pointermove', e => { if (sx == null || !canAct()) return; aim = api.clamp(sa + (e.clientX - sx) * 0.12, -9, 9); draw(); });
            const up = () => { sx = null; };
            cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        }
        const canAct = () => !over && !busy && P[pi] && P[pi].kind === 'user' && phase === 'aim';
        function sheet() {
            const sc = {};
            P.forEach(p => { sc[p.id] = scoreFrames(F[p.id], nF); });
            const box = el.querySelector('[data-sheet]'); if (!box) return;
            box.innerHTML = `<table class="bw-tb"><tr><th></th>${[...Array(nF)].map((_, k) => `<th class="${k === fi ? 'cur' : ''}">${k + 1}</th>`).join('')}<th>总</th></tr>${P.map((p, i) => {
                const fr = F[p.id], tot = sc[p.id].filter(x => x != null).pop() || 0;
                return `<tr class="${i === pi && !over ? 'on' : ''}"><td class="bw-pn">${esc(who(p))}</td>${[...Array(nF)].map((_, k) => { const m = fr[k] ? marks(fr[k], k === nF - 1) : []; return `<td><div class="bw-mk">${m.map(x => `<span>${x}</span>`).join('')}</div><div class="bw-cs">${sc[p.id][k] ?? ''}</div></td>`; }).join('')}<td class="bw-tot">${tot}</td></tr>`;
            }).join('')}</table>`;
            P.forEach(p => api.infoP(p.id, String(sc[p.id].filter(x => x != null).pop() || 0)));
        }
        function msg(t) { const m = el.querySelector('[data-msg]'); if (m) { m.textContent = t || ''; m.classList.toggle('show', !!t); } }
        function rack() { st = { ballX: 0.5, pins: pinSpots().map((s, id) => ({ ...s, id, up: true })) }; }
        function start() {
            token++; over = false; fi = 0; pi = 0; busy = false; phase = 'aim'; aim = 0;
            P.forEach(p => { F[p.id] = []; skill[p.id] = 0.55 + Math.random() * 0.35; api.subP(p.id, ''); });
            frame(); rack(); sheet();
            api.sayAs(api.chars[0].id, api.rnd(L.start));
            turn();
        }
        function turn() {
            if (over) return;
            const p = P[pi];
            if (!api.multi) api.turn(p.kind === 'user' ? 'me' : 'ta'); else api.turnP(p.id);
            const fr = F[p.id][fi] || (F[p.id][fi] = []);
            if (!fr.length) rack();
            phase = 'aim'; aim = 0; power = 0; sheet(); draw();
            const pw = el.querySelector('[data-pow]'); if (pw) pw.style.width = '0%';
            const tb = el.querySelector('[data-bw=throw]');
            if (p.kind === 'user') { if (tb) { tb.disabled = false; tb.textContent = '出球'; } msg(`第 ${fi + 1} 局 · 第 ${fr.length + 1} 球 · 左右拖动瞄准`); }
            else {
                if (tb) { tb.disabled = true; tb.textContent = `${p.name} 投球中`; }
                msg(`${p.name} · 第 ${fi + 1} 局`);
                const my = ++token;
                setTimeout(() => {
                    if (!api.alive() || my !== token || over) return;
                    const sk = skill[p.id], left = st.pins.filter(x => x.up);
                    const tx = left.length < 10 ? left.reduce((s, x) => s + x.x, 0) / left.length : 0.5 + (Math.random() - 0.5) * 0.06;
                    const ang = Math.atan2(tx - 0.5, 3.4) * 180 / Math.PI + (Math.random() - 0.5) * 9 * (1 - sk);
                    roll(ang, 0.72 + Math.random() * 0.25);
                }, window.__bowlFast ? 10 : 700);
            }
        }
        function startMeter() {
            phase = 'power'; const t0 = performance.now();
            const tb = el.querySelector('[data-bw=throw]'); if (tb) tb.textContent = '出手';
            const pw = el.querySelector('[data-pow]');
            const loop = () => {
                if (phase !== 'power' || !api.alive()) return;
                const t = (performance.now() - t0) / 900; power = 0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI / 2));
                if (pw) pw.style.width = (power * 100) + '%';
                meter = requestAnimationFrame(loop);
            };
            loop();
            if (window.__bowlFast) power = 0.9;
        }
        async function roll(ang, pw) {
            busy = true; phase = 'roll'; const my = token;
            if (meter) cancelAnimationFrame(meter);
            const tb = el.querySelector('[data-bw=throw]'); if (tb) tb.disabled = true;
            const p = P[pi];
            const r = await simulate(st, ang, pw, (b, ps) => { if (api.alive()) draw(b, ps); });
            if (!api.alive() || my !== token || over) return;
            const fr = F[p.id][fi]; const last = fi === nF - 1;
            fr.push(r.down);
            const strike = r.down === 10 && (fr.length === 1 || last);
            const spare = !strike && fr.length >= 2 && fr[fr.length - 2] + r.down === 10 && fr[fr.length - 2] !== 10;
            msg(strike ? '全中 STRIKE' : spare ? '补中 SPARE' : r.gutter ? '洗沟' : `击倒 ${r.down} 个`);
            api.subP(p.id, strike ? '全中' : spare ? '补中' : `${r.down} 瓶`);
            if (p.kind === 'char' && (strike || (r.gutter && Math.random() < 0.5)) && Math.random() < 0.6) api.sayAs(p.id, api.rnd(strike ? L.strike : L.gutter));
            sheet();
            await api.sleep(window.__bowlFast ? 20 : 900);
            if (!api.alive() || my !== token || over) return;
            busy = false;
            if (last && !frameDone(fr, true) && st.pins.every(x => !x.up)) rack();
            if (frameDone(fr, last)) {
                pi++;
                if (pi >= P.length) { pi = 0; fi++; }
                if (fi >= nF) return finish();
            }
            turn();
        }
        async function finish() {
            over = true; token++; const my = token; phase = 'aim';
            api.turnP(null); sheet(); msg('');
            const tot = {}; P.forEach(p => { tot[p.id] = scoreFrames(F[p.id], nF).filter(x => x != null).pop() || 0; });
            const rank = P.slice().sort((a, b) => tot[b.id] - tot[a.id]);
            const top = tot[rank[0].id], winners = rank.filter(p => tot[p.id] === top);
            const rec = api.store.get('rec', { best: 0, n: 0 }); rec.n++; if (tot.me > rec.best) rec.best = tot.me; api.store.set('rec', rec);
            const sp = winners.find(p => p.kind === 'char') || api.chars[0];
            api.thinkAs(sp.id);
            const t = await api.aiAs(sp.id, `保龄球打完了，${rank.map(p => `${who(p) === '你' ? api.me.name : p.name} ${tot[p.id]} 分`).join('，')}。用你的口吻说一句，20 字内。`, { maxTokens: 80, quiet: true });
            if (!api.alive() || my !== token) return;
            api.sayAs(sp.id, t || api.rnd(L.end));
            await api.sleep(window.__bowlFast ? 100 : 900);
            if (!api.alive() || my !== token) return;
            const o = { winners: winners.map(p => p.id), title: winners.length > 1 ? '平分' : winners[0].kind === 'user' ? '你赢了' : `${winners[0].name} 赢了`, sub: `${nF} 局 · 最高 ${top} 分`,
                ranking: rank.map(p => ({ id: p.id, text: `${tot[p.id]} 分` })), again: start, againText: '再来一场' };
            if (!api.multi) o.win = winners.length > 1 ? null : winners[0].kind === 'user';
            api.result(o);
        }
        const onClick = e => {
            const b = e.target.closest('[data-bw]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.bw;
            if (a === 'nf') { nF = +b.dataset.n; api.store.set('frames', nF); menu(); }
            else if (a === 'go') start();
            else if (a === 'throw') {
                if (over || busy || P[pi].kind !== 'user') return;
                if (phase === 'aim') startMeter(); else if (phase === 'power') roll(aim, power);
            }
        };
        const onRs = () => { if (cv && api.alive()) sizeCv(); };
        el.addEventListener('click', onClick); window.addEventListener('resize', onRs);
        let ro = null; try { ro = new ResizeObserver(onRs); ro.observe(el); } catch (e) { /* 旧 WebView */ }
        menu();
        GA._bowlPeek = () => ({ over, pi, fi, phase, mine: !!(P[pi] && P[pi].kind === 'user'), busy });
        return () => { token++; over = true; phase = 'x'; if (meter) cancelAnimationFrame(meter); el.removeEventListener('click', onClick); window.removeEventListener('resize', onRs); if (ro) ro.disconnect(); };
    },
});
})();
