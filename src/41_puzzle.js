// 游戏厅 · 拼图：内置图（canvas 现画的银白抽象图 + 角色/你的头像）或自己上传；3×3 ~ 6×6。
// 拖一块到另一格就交换，放对的块锁定。模式：单人 / 和角色竞速（角色进度本地模拟）/ 轮流（角色按概率放对一块）。
(function () {
'use strict';
if (!window.GA) return;

const SZ = 600;
function cv() { const c = document.createElement('canvas'); c.width = c.height = SZ; return [c, c.getContext('2d')]; }
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
/* 三张内置图：都是银灰同色系，块与块之间有足够区别 */
function artWaves() {
    const [c, g] = cv();
    g.fillStyle = '#f4f5f7'; g.fillRect(0, 0, SZ, SZ);
    const tones = ['#d9dce2', '#c3c7cf', '#a9aeb8', '#8b919c', '#6d737e', '#e7e9ed'];
    for (let i = 0; i < 9; i++) {
        g.beginPath(); g.moveTo(0, SZ);
        for (let x = 0; x <= SZ; x += 10) g.lineTo(x, 130 + i * 52 + Math.sin(x / 70 + i * .9) * (26 + i * 3) + Math.cos(x / 31 + i) * 8);
        g.lineTo(SZ, SZ); g.closePath(); g.fillStyle = tones[i % tones.length]; g.globalAlpha = .55 + (i % 3) * .15; g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#fbfbfc'; g.beginPath(); g.arc(440, 120, 62, 0, 7); g.fill();
    g.strokeStyle = '#8b919c'; g.lineWidth = 3; g.beginPath(); g.arc(440, 120, 62, 0, 7); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 2;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(150, 140, 30 + i * 18, 3.4, 5.6); g.stroke(); }
    return c.toDataURL('image/jpeg', .9);
}
function artFacets() {
    const [c, g] = cv(), r = rng(7), n = 6, s = SZ / n, pts = [];
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) pts.push([x * s + (x % n ? (r() - .5) * s * .7 : 0), y * s + (y % n ? (r() - .5) * s * .7 : 0)]);
    const P = (x, y) => pts[y * (n + 1) + x];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const a = P(x, y), b = P(x + 1, y), d = P(x, y + 1), e = P(x + 1, y + 1);
        for (const tri of [[a, b, e], [a, e, d]]) {
            const v = Math.round(150 + 95 * ((Math.sin(x * 1.3 + y * .7) + 1) / 2) * (.6 + r() * .4));
            g.fillStyle = `rgb(${v - 6},${v - 3},${v + 4})`;
            g.beginPath(); g.moveTo(...tri[0]); g.lineTo(...tri[1]); g.lineTo(...tri[2]); g.closePath(); g.fill();
            g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5; g.stroke();
        }
    }
    g.strokeStyle = '#4d525b'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 470); g.lineTo(300, 160); g.lineTo(540, 470); g.stroke();
    return c.toDataURL('image/jpeg', .9);
}
function artRings() {
    const [c, g] = cv();
    g.fillStyle = '#eceef1'; g.fillRect(0, 0, SZ, SZ);
    const C = [[170, 190, 150, '#c9cdd4'], [410, 230, 120, '#9da3ad'], [300, 430, 140, '#dfe2e7'], [470, 480, 70, '#6d737e'], [110, 470, 60, '#fbfbfc']];
    for (const [x, y, rr, col] of C) {
        g.fillStyle = col; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
        g.strokeStyle = '#ffffff'; g.lineWidth = 2;
        for (let k = rr - 16; k > 8; k -= 16) { g.beginPath(); g.arc(x, y, k, 0, 7); g.stroke(); }
    }
    g.strokeStyle = '#3f434b'; g.lineWidth = 4; g.strokeRect(36, 36, SZ - 72, SZ - 72);
    g.fillStyle = '#3f434b'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(80 + i * 88, 80, 6, 0, 7); g.fill(); }
    return c.toDataURL('image/jpeg', .9);
}
/* 把任意图片裁成正方形 dataURL（头像 / 上传） */
function squareOf(src) {
    return new Promise(res => {
        if (!src) return res(null);
        const im = new Image();
        im.onload = () => {
            try {
                const [c, g] = cv(), m = Math.min(im.naturalWidth, im.naturalHeight);
                if (!m) return res(null);
                g.fillStyle = '#fff'; g.fillRect(0, 0, SZ, SZ);
                g.drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, 0, 0, SZ, SZ);
                res(c.toDataURL('image/jpeg', .9));
            } catch (e) { res(null); }
        };
        im.onerror = () => res(null);
        im.src = src;
    });
}
const fmt = s => (s >= 60 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : s + '″');
const MODES = [['solo', '单人'], ['race', '和角色竞速'], ['turn', '轮流']];
const DIFF = ['轻松', '普通', '高手'];

GA.reg({
    id: 'puzzle',
    name: '拼图游戏',
    desc: '拖动碎片，拼回原图',
    icon: '<path d="M4 4h7v3a1.5 1.5 0 0 0 3 0V4h6v7h-3a1.5 1.5 0 0 0 0 3h3v6h-7v-3a1.5 1.5 0 0 0-3 0v3H4v-7h3a1.5 1.5 0 0 0 0-3H4z"/>',
    order: 41,
    group: 'brain',
    players: { min: 1, max: 4, note: '轮流或竞速时角色一起玩' },
    mount(el, api) {
        const $ = s => el.querySelector(s);
        let N = api.store.get('n', 3), mode = api.store.get('mode', 'solo'), diff = api.store.get('diff', 1), pick = api.store.get('pick', 0);
        let imgs = [], img = null, at = [], moves = 0, t0 = 0, over = true, busy = false, timers = [], tick = null, sel = -1;
        let race = [], order = [], tp = 0, placed = {}, saidHalf = false;
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms * (window.__gaSpeed || 1)); timers.push(t); };
        const clearT = () => { timers.forEach(clearTimeout); timers = []; clearInterval(tick); tick = null; };
        const lead = () => api.chars[0].id;
        const talk = async (pid, task, fb, ctx) => {
            api.thinkAs(pid);
            const t = await api.aiAs(pid, task, { maxTokens: 70, ctx });
            if (!api.alive()) return;
            api.sayAs(pid, t || api.rnd(fb));
        };

        /* ---------- 图片 ---------- */
        imgs = [{ name: '银波', src: artWaves() }, { name: '棱镜', src: artFacets() }, { name: '月环', src: artRings() }];
        const avs = [[api.chars[0], api.chars[0].name], [api.me, '你']];
        Promise.all(avs.map(([p]) => squareOf(p && p.avatar))).then(rs => {
            if (!api.alive()) return;
            rs.forEach((src, i) => { if (src) imgs.push({ name: avs[i][1], src, av: 1 }); });
            if (over && $('[data-imgs]')) menu();
        });

        /* ---------- 菜单 ---------- */
        function menu() {
            clearT(); over = true; busy = false;
            api.closeResult && api.closeResult();
            api.turnP(null); api.subP('me', ''); api.infoP('me', '');
            api.chars.forEach(c => { api.subP(c.id, ''); api.infoP(c.id, ''); });
            if (pick >= imgs.length) pick = 0;
            const best = api.store.get('best', {})[N];
            el.innerHTML = `
<div class="pz-menu">
  <div class="pz-hero"><div class="pz-prev"><img src="${imgs[pick].src}" alt=""><i class="pz-grid g${N}"></i></div>
    <div class="pz-hi"><div class="pz-h1">拼图游戏</div><div class="pz-h2">${N}×${N} · ${N * N} 块${best ? ` · 最佳 ${fmt(best.t)} / ${best.m} 步` : ''}</div></div></div>
  <div class="pz-lab">选图</div>
  <div class="pz-imgs" data-imgs>${imgs.map((m, i) => `<button type="button" class="pz-ti${i === pick ? ' on' : ''}" data-img="${i}"><img src="${m.src}" alt=""><span>${api.esc(m.name)}</span></button>`).join('')}
    <label class="pz-ti pz-up"><input type="file" accept="image/*" data-up hidden><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><span>上传</span></label></div>
  <div class="pz-lab">块数</div>
  <div class="ga-seg pz-seg" data-g="n">${[3, 4, 5, 6].map(n => `<button type="button" data-v="${n}" class="${n === N ? 'on' : ''}">${n}×${n}</button>`).join('')}</div>
  <div class="pz-lab">模式</div>
  <div class="ga-seg pz-seg" data-g="mode">${MODES.map(([k, t]) => `<button type="button" data-v="${k}" class="${k === mode ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div class="ga-seg pz-seg" data-g="diff"${mode === 'solo' ? ' hidden' : ''}>${DIFF.map((t, i) => `<button type="button" data-v="${i}" class="${i === diff ? 'on' : ''}">角色${t}</button>`).join('')}</div>
</div>
<div class="pz-act"><button type="button" class="ga-btn" data-a="go">开始拼图</button></div>`;
            if (!menu.said) { menu.said = 1; api.sayAs(lead(), api.rnd(['选一张图，我们来拼吧。', '要不要拼我的头像？', '块数越多越难哦。'])); }
        }

        /* ---------- 对局 ---------- */
        function start() {
            clearT();
            api.closeResult && api.closeResult();
            img = imgs[pick] || imgs[0];
            const T = N * N;
            do { at = api.shuffle([...Array(T).keys()]); } while (at.some((p, s) => p === s));
            moves = 0; over = false; busy = false; sel = -1; saidHalf = false;
            placed = {}; api.players.forEach(p => { placed[p.id] = 0; });
            el.innerHTML = `
<div class="pz-stage" data-st>
  <div class="pz-race" data-race hidden></div>
  <div class="pz-bwrap" data-bw><div class="pz-board" data-bd style="--n:${N}"><img class="pz-full" src="${img.src}" alt="" data-full></div></div>
</div>
<div class="pz-act">
  <button type="button" class="ga-btn ghost sm" data-a="menu">换图</button>
  <button type="button" class="ga-btn ghost" data-a="peek">原图</button>
  <button type="button" class="ga-btn ghost" data-a="redo">重新打乱</button>
</div>`;
            const bd = $('[data-bd]');
            let h = '';
            for (let id = 0; id < T; id++) h += `<div class="pz-pc" data-id="${id}" style="background-image:url(${img.src});background-position:${(id % N) / (N - 1) * 100}% ${Math.floor(id / N) / (N - 1) * 100}%"></div>`;
            bd.insertAdjacentHTML('beforeend', h);
            layout(); fit();
            t0 = Date.now();
            api.subP('me', `${N}×${N} · 0 步`);
            if (mode === 'race') {
                const spp = [5.2, 3.4, 2.2][diff];
                race = api.chars.map(c => ({ id: c.id, total: T * spp * 1000 * (0.85 + Math.random() * 0.35) * (window.__gaRace || 1), p: 0 }));
                race.forEach(r => api.subP(r.id, '拼图中…'));
                talk(lead(), `你和${api.me.name}比赛拼一张${N}×${N}的拼图，说一句开赛的话，20字内。`, ['开始！看谁先拼完。', '这张图我熟，你可要快点。', '输了的人请喝奶茶哦。']);
            } else if (mode === 'turn') {
                order = ['me', ...api.chars.map(c => c.id)]; tp = 0;
                api.chars.forEach(c => api.subP(c.id, '等待'));
                talk(lead(), `你们轮流拼一张${N}×${N}的拼图，每人一次交换两块，说一句开场的话，20字内。`, ['轮流来，你先换一块。', '我们一起拼，看谁放对的多。', '你先，我在后面接着拼。']);
            } else {
                race = [];
                api.chars.forEach(c => api.subP(c.id, '观战'));
                talk(lead(), `${api.me.name}开始拼一张${N}×${N}的拼图，你在旁边看，说一句鼓励的话，20字内。`, ['先从角落拼起会快一点。', '加油，我看着你拼。', '慢慢来，不着急。']);
            }
            bars(); fit();
            tick = setInterval(upd, 400); upd();
            turnTo('me');
        }
        const nOk = () => at.filter((p, s) => p === s).length;
        function bars() {
            const box = $('[data-race]'); if (!box) return;
            const st = $('[data-st]');
            // 舞台太矮时不画进度条（座位角标里已有百分比）
            if (mode !== 'race' || !st || st.clientHeight < 300 + race.length * 18) { if (!box.hidden) { box.hidden = true; fit(); } return; }
            if (box.hidden) { box.hidden = false; requestAnimationFrame(fit); }
            const rows = [{ id: 'me', p: nOk() / (N * N) }].concat(race.map(r => ({ id: r.id, p: r.p })));
            box.innerHTML = rows.map(r => `<div class="pz-rr">${api.avatarP(r.id, 'pz-rav')}<span class="pz-bar"><b style="width:${Math.round(r.p * 100)}%"></b></span><em>${Math.round(r.p * 100)}%</em></div>`).join('');
        }
        function upd() {
            if (!api.alive() || over) return;
            const s = Math.floor((Date.now() - t0) / 1000);
            api.infoP('me', fmt(s));
            if (mode === 'race') {
                for (const r of race) {
                    // 模拟：进度随时间推进，带一点停顿感
                    const lin = Math.min(1, (Date.now() - t0) / r.total);
                    r.p = Math.max(r.p, Math.floor(lin * N * N * (0.92 + Math.random() * .08)) / (N * N));
                    if (lin >= 1) r.p = 1;
                    api.infoP(r.id, Math.round(r.p * 100) + '%');
                    if (r.p >= 1) { bars(); return finish(r.id); }
                }
                bars();
            }
        }
        function turnTo(pid) {
            api.turnP(pid);
            if (mode === 'turn') {
                api.chars.forEach(c => api.subP(c.id, c.id === pid ? '思考中…' : `放对 ${placed[c.id]} 块`));
                api.subP('me', pid === 'me' ? `轮到你 · 放对 ${placed.me} 块` : `放对 ${placed.me} 块`);
            } else api.subP('me', `${N}×${N} · ${moves} 步`);
        }

        /* ---------- 棋盘 ---------- */
        function layout(won) {
            const bd = $('[data-bd]'); if (!bd) return;
            bd.querySelectorAll('.pz-pc').forEach(e => {
                const id = +e.dataset.id, s = at.indexOf(id);
                e.style.left = (s % N) * 100 / N + '%'; e.style.top = Math.floor(s / N) * 100 / N + '%';
                e.classList.toggle('ok', s === id); e.classList.toggle('sel', s === sel && !won);
            });
        }
        const fit = () => {
            const st = $('[data-st]'), bw = $('[data-bw]'); if (!st || !bw) return;
            const rc = $('[data-race]'), rh = rc && !rc.hidden ? rc.offsetHeight + 8 : 0;
            const s = Math.max(150, Math.min(st.clientWidth - 16, st.clientHeight - 16 - rh));
            bw.style.width = bw.style.height = Math.floor(s) + 'px';
        };
        const ro = new ResizeObserver(() => { fit(); if (!over && mode === 'race') bars(); }); ro.observe(el);
        function swap(a, b, who) {
            if (a === b || a < 0 || b < 0) return false;
            if (at[a] === a || at[b] === b) return false;
            const before = nOk();
            [at[a], at[b]] = [at[b], at[a]];
            const got = nOk() - before;
            placed[who] = (placed[who] || 0) + Math.max(0, got);
            if (who === 'me') moves++;
            sel = -1; layout();
            if (mode === 'race') bars();
            if (nOk() === N * N) { finish(who); return true; }
            if (!saidHalf && nOk() >= N * N / 2) {
                saidHalf = true;
                const pid = mode === 'turn' && who !== 'me' ? who : lead();
                talk(pid, `拼图已经拼好一半了，说一句话，20字内。`, ['一半啦，图案出来了！', '快了快了，再加把劲。', '我已经看出来是什么了。']);
            }
            if (mode === 'turn') nextTurn(); else turnTo('me');
            return true;
        }
        function nextTurn() {
            tp = (tp + 1) % order.length;
            const pid = order[tp];
            turnTo(pid);
            if (pid === 'me') { busy = false; return; }
            busy = true;
            later(() => {
                if (over) return;
                const p = [0.45, 0.65, 0.85][diff];
                const free = [...Array(N * N).keys()].filter(s => at[s] !== s);
                if (Math.random() < p) {
                    const s = api.rnd(free), from = at.indexOf(s); // 把属于 s 的那块换过来
                    swap(s, from, pid);
                } else {
                    const a = api.rnd(free); let b = api.rnd(free.filter(x => x !== a));
                    if (b == null) b = a;
                    if (!swap(a, b, pid)) nextTurn();
                }
            }, 650 + Math.random() * 450);
        }
        function finish(who) {
            if (over) return;
            over = true; busy = false; clearInterval(tick); tick = null;
            const sec = Math.round((Date.now() - t0) / 1000);
            const youWin = who === 'me' || mode === 'turn';
            if (who === 'me' || mode === 'turn') { $('[data-bd]')?.classList.add('won'); at = [...Array(N * N).keys()]; layout(true); }
            api.turnP(null);
            const name = img.name;
            let rec = '';
            if (mode === 'solo') {
                const all = api.store.get('best', {}), b = all[N];
                if (!b || sec < b.t) { all[N] = { t: sec, m: moves }; api.store.set('best', all); rec = '新纪录！'; }
                const bb = api.store.get('best', {})[N]; rec = rec || `最佳 ${fmt(bb.t)} / ${bb.m} 步`;
            }
            const html = `<div class="pz-res"><img src="${img.src}" alt=""><div class="ga-sub">${N}×${N} · 用时 ${fmt(sec)} · ${moves} 步${rec ? ' · ' + rec : ''}</div></div>`;
            const o = { html, again: start };
            if (mode === 'solo') {
                Object.assign(o, { win: true, title: '拼好了', sub: `「${name}」完成` });
                talk(lead(), `${api.me.name}用${sec}秒拼好了${N}×${N}的拼图，夸一句，20字内。`, ['拼得好快，厉害！', '完美，一块不差。', '下次挑战更多块？']);
            } else if (mode === 'race') {
                const ranking = [{ id: 'me', p: who === 'me' ? 2 : nOk() / (N * N) }].concat(race.map(r => ({ id: r.id, p: r.id === who ? 2 : r.p }))).sort((a, b) => b.p - a.p)
                    .map(x => ({ id: x.id, text: x.p >= 2 ? '完成 ' + fmt(sec) : Math.round(x.p * 100) + '%' }));
                Object.assign(o, { winners: [who], ranking, title: youWin ? '你先拼完了' : `${api.player(who).name}先拼完了`, sub: `${N}×${N} 竞速 · 角色${DIFF[diff]}` });
                if (!api.multi) o.win = youWin;
                if (youWin) talk(lead(), `${api.me.name}比你先拼完了拼图，说一句不服的话，20字内。`, ['你也太快了！再来一局。', '我就差一点点……']);
                else talk(who, `你比${api.me.name}先拼完了拼图，得意地说一句，20字内。`, ['我拼完啦！你还差好几块呢。', '嘿嘿，这局是我的。']);
            } else {
                const ranking = api.players.map(p => ({ id: p.id, n: placed[p.id] || 0 })).sort((a, b) => b.n - a.n);
                const top = ranking[0].n, winners = ranking.filter(r => r.n === top).map(r => r.id);
                Object.assign(o, { winners, ranking: ranking.map(r => ({ id: r.id, text: `放对 ${r.n} 块` })), title: winners.includes('me') ? '你放对的最多' : `${api.player(winners[0]).name}放对的最多`, sub: `${N}×${N} 轮流拼图完成` });
                if (!api.multi) o.win = winners.length > 1 ? null : winners[0] === 'me';
                talk(winners.includes('me') ? lead() : winners[0], `你们轮流把拼图拼完了，${api.player(winners[0]).name}放对的块最多，说一句话，20字内。`, ['一起拼完啦，好有成就感。', '合作愉快！再来一张？']);
            }
            later(() => api.result(o), who === 'me' || mode === 'turn' ? 1100 : 500);
        }

        /* ---------- 交互：拖到另一格交换；或点一块再点一块 ---------- */
        let drag = null;
        const slotAt = (x, y) => {
            const r = $('[data-bd]').getBoundingClientRect();
            const c = Math.floor((x - r.left) / r.width * N), rr = Math.floor((y - r.top) / r.height * N);
            return c >= 0 && c < N && rr >= 0 && rr < N ? rr * N + c : -1;
        };
        el.addEventListener('pointerdown', e => {
            const pc = e.target.closest('.pz-pc'); if (!pc || over || busy) return;
            const id = +pc.dataset.id, s = at.indexOf(id);
            if (s === id) return;
            e.preventDefault();
            drag = { pc, s, x: e.clientX, y: e.clientY, moved: false, pid: e.pointerId };
            try { pc.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
        });
        el.addEventListener('pointermove', e => {
            if (!drag || e.pointerId !== drag.pid) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            if (!drag.moved && Math.hypot(dx, dy) < 6) return;
            drag.moved = true; drag.pc.classList.add('drag');
            drag.pc.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`;
        });
        const up = e => {
            if (!drag || e.pointerId !== drag.pid) return;
            const d = drag; drag = null;
            d.pc.classList.remove('drag'); d.pc.style.transform = '';
            if (over || busy) return;
            if (d.moved) { const t = slotAt(e.clientX, e.clientY); if (t >= 0 && t !== d.s) swap(d.s, t, 'me'); return; }
            if (sel < 0) { sel = d.s; layout(); }
            else if (sel === d.s) { sel = -1; layout(); }
            else swap(sel, d.s, 'me');
        };
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
        el.addEventListener('change', e => {
            const f = e.target.closest('[data-up]')?.files?.[0]; if (!f) return;
            const rd = new FileReader();
            rd.onload = async () => {
                const src = await squareOf(rd.result);
                if (!api.alive()) return;
                if (!src) { api.toast('这张图片读不了'); return; }
                imgs.push({ name: '我的图', src }); pick = imgs.length - 1; menu();
            };
            rd.readAsDataURL(f);
        });
        el.addEventListener('click', e => {
            const t = e.target.closest('[data-img],[data-a],[data-g] [data-v]'); if (!t) return;
            if (t.dataset.img != null) { pick = +t.dataset.img; if (!imgs[pick].av && pick < 3) api.store.set('pick', pick); menu(); return; }
            if (t.dataset.v != null) {
                const g = t.parentNode.dataset.g, v = t.dataset.v;
                if (g === 'n') { N = +v; api.store.set('n', N); menu(); return; }
                if (g === 'mode') { mode = v; api.store.set('mode', mode); }
                if (g === 'diff') { diff = +v; api.store.set('diff', diff); }
                t.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === t));
                const dg = $('[data-g=diff]'); if (dg) dg.hidden = mode === 'solo';
                return;
            }
            const a = t.dataset.a;
            if (a === 'go') start();
            else if (a === 'menu') menu();
            else if (a === 'redo' && !over && !busy) start();
            else if (a === 'peek') { const b = $('[data-bd]'); b.classList.toggle('peek'); t.classList.toggle('on', b.classList.contains('peek')); t.textContent = b.classList.contains('peek') ? '收起原图' : '原图'; }
        });

        el._t = () => ({ N, at, over, busy, mode, race, placed, moves, swap, start, menu, imgs,
            set: o => { if (o.n) N = o.n; if (o.mode) mode = o.mode; if (o.diff != null) diff = o.diff; },
            solveStep: () => { const s = at.findIndex((p, i) => p !== i); if (s >= 0) swap(s, at.indexOf(s), 'me'); return s; } });
        menu();
        return () => { clearT(); ro.disconnect(); };
    },
});
})();
