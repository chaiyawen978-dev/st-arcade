// 游戏厅 · 数字炸弹：系统在 1–100 里藏一个炸弹数，大家轮流猜，范围越缩越小，猜中炸弹的人出局，换一个新炸弹数，剩下的人继续，最后剩下的人赢。2–8 人。
// 角色出数完全本地（范围内随机），不调模型；只有爆炸时让一个角色用模型说一句（失败用内置台词）。
(function () {
'use strict';
if (!window.GA) return;
const MAX = 100;
const L = {
    safe: ['呼，安全。', '还好还好。', '稳住。', '下一个，轮到你了。', '这范围越来越吓人了。'],
    boomMe: ['哈哈哈，炸了吧！', '我就说这个数危险。', '轰——你输了哦。'],
    boomSelf: ['啊啊啊怎么是我！', '这不公平……再来！', '我就知道会这样。'],
    start: ['小心点，别踩雷。', '我才不会是那个倒霉蛋。', '来，看谁先炸。'],
};

GA.reg({
    id: 'bomb', name: '数字炸弹', desc: '轮流猜数，踩中炸弹出局', order: 56, group: 'party',
    icon: '<circle cx="11" cy="14" r="6.5"/><path d="M15.5 9.5l2-2M17 5l1-1.5M19.5 7.5L21 7M18.5 4.5l.5-1"/>',
    players: { min: 2, max: 8, note: '猜中炸弹的人出局，最后剩下的人赢' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        let lo = 1, hi = MAX, bomb = 0, ti = 0, order = [], hist = [], token = 0, busy = false, entry = '', over = false, outs = [], nGuess = 0, pausing = false;
        const who = p => p.kind === 'user' ? '你' : p.name;

        function menu() {
            token++;
            const rec = api.store.get('rec', { n: 0, boom: 0 });
            el.innerHTML = `<div class="mg-menu">
  <div class="mg-prev bm-prev"><span>1</span><i></i><span>100</span></div>
  <div class="mg-mt">数字炸弹</div>
  <div class="mg-ms">1–100 里藏着一个炸弹数<br>轮流猜一个数，范围不断缩小，猜中的人出局<br>换新炸弹继续，最后剩下的人获胜</div>
  <button type="button" class="ga-btn mg-go" data-bm="go" style="margin-top:28px">开始</button>
  <div class="mg-rec">${rec.n ? `已玩 ${rec.n} 局 · 你被炸 ${rec.boom} 次` : `${P.length} 人参加`}</div>
</div>`;
            api.turnP(null);
        }
        function frame() {
            el.innerHTML = `<div class="mg-wrap"><div class="mg-top"><div class="mg-tl"><b>数字炸弹</b><span data-cnt></span></div><button type="button" class="mg-end" data-bm="end">结束</button></div>
  <div class="bm-stage" data-stage>
    <div class="bm-range"><b data-lo>${lo}</b><span>—</span><b data-hi>${hi}</b></div>
    <div class="bm-sub" data-left></div>
    <div class="bm-bar"><i data-seg></i><u data-marks></u></div>
  </div>
  <div class="mg-card" data-card></div>
  <div class="mg-chips bm-hist" data-hist></div></div>`;
            draw();
        }
        function draw() {
            const s = (x, v) => { const n = el.querySelector(x); if (n) n.textContent = v; };
            s('[data-lo]', lo); s('[data-hi]', hi);
            s('[data-left]', over ? '' : `还剩 ${hi - lo + 1} 个数`);
            s('[data-cnt]', `剩 ${order.length} 人 · 第 ${outs.length + 1} 颗炸弹`);
            const seg = el.querySelector('[data-seg]');
            if (seg) { seg.style.left = ((lo - 1) / MAX * 100) + '%'; seg.style.width = ((hi - lo + 1) / MAX * 100) + '%'; }
            const mk = el.querySelector('[data-marks]');
            if (mk) mk.innerHTML = hist.map(h => `<em class="${h.v === bomb ? 'boom' : ''}" style="left:${(h.v - .5) / MAX * 100}%"></em>`).join('');
            const hs = el.querySelector('[data-hist]');
            if (hs) hs.innerHTML = hist.map(h => `<span class="mg-chip${h.v === bomb ? ' ok' : ''}">${esc(h.n)} ${h.v}</span>`).join('');
        }
        const card = () => el.querySelector('[data-card]');
        function setCard(h) { const c = card(); if (c) { c.innerHTML = h; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } }
        function keypad() {
            return `<div class="bm-disp${entry ? '' : ' empty'}" data-disp>${entry || `${lo}–${hi}`}</div>
  <div class="bm-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-bm="k" data-k="${n}">${n}</button>`).join('')}<button type="button" data-bm="k" data-k="c">清除</button><button type="button" data-bm="k" data-k="0">0</button><button type="button" data-bm="k" data-k="b">⌫</button></div>
  <button type="button" class="ga-btn" data-bm="ok">就猜这个</button>`;
        }
        function nextTurn() {
            if (over) return;
            const p = order[ti % order.length];
            api.turnP(p.id);
            if (lo === hi) { // 只剩炸弹本身，逃不掉
                setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(who(p))}</b></div><div class="mg-big">只剩 ${lo} 了……</div><div class="mg-sub">无路可退</div>`);
                setTimeout(() => { if (api.alive() && !over) guess(p, lo); }, 900);
                return;
            }
            if (p.kind === 'user') { entry = ''; setCard(`<div class="mg-who">${api.avatarP('me')}<b>轮到你</b></div>${keypad()}`); }
            else charTurn(p);
        }
        async function charTurn(p) {
            busy = true;
            const my = ++token;
            setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(p.name)} 在选数……</b></div><div><span class="ga-dots"><i></i><i></i><i></i></span></div>`);
            await api.sleep(700 + Math.random() * 500);
            if (!api.alive() || my !== token || over) return;
            const v = lo + Math.floor(Math.random() * (hi - lo + 1));
            busy = false;
            guess(p, v);
        }
        function guess(p, v) {
            if (over || pausing) return;
            hist.push({ id: p.id, n: who(p), v }); nGuess++;
            api.subP(p.id, `猜 ${v}`);
            if (v === bomb) return explode(p);
            if (v < bomb) lo = v + 1; else hi = v - 1;
            draw();
            const st = el.querySelector('[data-stage]'); if (st) { st.classList.remove('tick'); void st.offsetWidth; st.classList.add('tick'); }
            setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(who(p))} 猜了 ${v}</b></div><div class="mg-big">安全</div><div class="mg-sub">炸弹${v < bomb ? '比它大' : '比它小'} · 新范围 ${lo}–${hi}</div>`);
            if (p.kind === 'char' && Math.random() < 0.3) api.sayAs(p.id, api.rnd(L.safe));
            ti++;
            const my = token;
            setTimeout(() => { if (api.alive() && my === token && !over) nextTurn(); }, p.kind === 'user' ? 800 : 1000);
        }
        async function explode(p) {
            busy = false; pausing = true; token++;
            const my = token;
            api.turnP(null); api.outP(p.id, true); api.subP(p.id, '出局');
            draw();
            const st = el.querySelector('[data-stage]'); if (st) { st.classList.remove('boom'); void st.offsetWidth; st.classList.add('boom'); }
            const r = el.querySelector('.bm-range'); if (r) r.innerHTML = `<b class="bm-bomb">${bomb}</b>`;
            outs.push(p);
            const idx = order.indexOf(p); order.splice(idx, 1); if (ti > idx) ti--; ti = order.length ? ti % order.length : 0;
            const last = order.length <= 1;
            setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(who(p))} 猜了 ${bomb}</b></div><div class="bm-boom">BOOM</div><div class="mg-sub">${esc(who(p))} 出局${last ? '' : ` · 还剩 ${order.length} 人，换一颗新炸弹`}</div>`);
            if (p.kind === 'user') { const rec = api.store.get('rec', { n: 0, boom: 0 }); rec.boom++; api.store.set('rec', rec); }
            // 爆炸时的一句话：炸的是角色就让 TA 自己说，炸的是你就让一个还在场的角色说
            const live = order.filter(x => x.kind === 'char');
            const sp = p.kind === 'char' ? p : (live.length ? api.rnd(live) : api.rnd(api.chars));
            api.thinkAs(sp.id);
            const t = await api.aiAs(sp.id, p.kind === 'char'
                ? `你们在玩数字炸弹，你刚猜了 ${bomb}，正好踩中炸弹，出局了。用你的口吻说一句反应，20 字内。`
                : `你们在玩数字炸弹，${api.me.name} 刚猜了 ${bomb}，踩中炸弹出局了。用你的口吻说一句反应（幸灾乐祸或安慰都行），20 字内。`, { maxTokens: 80, quiet: true });
            if (!api.alive() || my !== token) return;
            api.sayAs(sp.id, t || api.rnd(p.kind === 'char' ? L.boomSelf : L.boomMe));
            await api.sleep(1400);
            if (!api.alive() || my !== token) return;
            if (last) { over = true; pausing = false; const rec = api.store.get('rec', { n: 0, boom: 0 }); rec.n++; api.store.set('rec', rec); result(order[0] || null); return; }
            lo = 1; hi = MAX; bomb = 1 + Math.floor(Math.random() * MAX); hist = []; pausing = false;
            frame(); nextTurn();
        }
        function result(winner) {
            const rank = (winner ? [winner] : order.slice()).concat(outs.slice().reverse());
            P.forEach(x => { if (!rank.includes(x)) rank.push(x); });
            const o = { winners: winner ? [winner.id] : [], title: !winner ? '游戏结束' : winner.kind === 'user' ? '你活到了最后' : `${winner.name} 活到了最后`,
                sub: `${outs.length} 颗炸弹 · 一共猜了 ${nGuess} 次`,
                ranking: rank.map((x, i) => ({ id: x.id, text: x === winner ? '最后幸存' : outs.includes(x) ? `第 ${i + 1} 名 · 出局` : '在场'})),
                again: start, againText: '再来一局' };
            if (!api.multi) o.win = winner ? winner.kind === 'user' : null;
            api.result(o);
        }
        function start() {
            lo = 1; hi = MAX; bomb = 1 + Math.floor(Math.random() * MAX); hist = []; busy = false; over = false; pausing = false; outs = []; nGuess = 0; token++;
            order = P.slice(); const s = Math.floor(Math.random() * P.length); for (let i = 0; i < s; i++) order.push(order.shift()); ti = 0;
            P.forEach(p => { api.subP(p.id, ''); api.outP(p.id, false); api.infoP(p.id, ''); });
            frame();
            api.sayAs(api.chars[0].id, api.rnd(L.start));
            nextTurn();
        }
        function key(k) {
            const p = order[ti % order.length]; if (!p || p.kind !== 'user' || over || busy || pausing) return;
            if (k === 'c') entry = ''; else if (k === 'b') entry = entry.slice(0, -1); else if (entry.length < 3) entry = (entry + k).replace(/^0+/, '');
            const d = el.querySelector('[data-disp]'); if (d) { d.textContent = entry || `${lo}–${hi}`; d.classList.toggle('empty', !entry); }
        }
        function ok() {
            const p = order[ti % order.length]; if (!p || p.kind !== 'user' || over || busy || pausing) return;
            const v = parseInt(entry, 10);
            if (!(v >= lo && v <= hi)) { api.toast(`请输入 ${lo}–${hi} 之间的数`); return; }
            entry = ''; guess(p, v);
        }
        const onClick = e => {
            const b = e.target.closest('[data-bm]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.bm;
            if (a === 'go') start();
            else if (a === 'k') key(b.dataset.k);
            else if (a === 'ok') ok();
            else if (a === 'end') { if (!over) { over = true; token++; result(null); } }
        };
        const onKey = e => {
            if (!el.querySelector('[data-disp]') || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
            if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('b'); else if (e.key === 'Enter') ok();
        };
        el.addEventListener('click', onClick); document.addEventListener('keydown', onKey);
        menu();
        GA._bombPeek = () => ({ lo, hi, bomb, over, left: order.length, outs: outs.length });
        return () => { token++; over = true; el.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
    },
});
})();
