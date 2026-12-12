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
