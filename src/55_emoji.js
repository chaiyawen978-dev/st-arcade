// 游戏厅 · 表情猜词：系统出一组表情（成语 / 电影 / 词语，带类别和字数），大家轮流猜。2–8 人。
// 猜对得 2 分（用过提示得 1 分）；一圈没人猜中自动给首字提示再来一圈；两圈都没中就公布答案。
// 角色猜：每次一个模型调用（只回答猜测）；模型不可用时本地模拟（有一定概率猜中，否则报一个同类错答案）。
(function () {
'use strict';
if (!window.GA) return;

// [表情, 答案, 类别, 别名…]
const BANK = [
    ['1️⃣🏹2️⃣🦅', '一箭双雕', '成语'], ['🐮🎸', '对牛弹琴', '成语'], ['🎨🐍➕🦶', '画蛇添足', '成语'], ['🌳⏳🐰', '守株待兔', '成语'],
    ['🕳️🐸', '井底之蛙', '成语'], ['3️⃣❤️2️⃣💭', '三心二意', '成语'], ['7️⃣⬆️8️⃣⬇️', '七上八下', '成语'], ['1️⃣🪨2️⃣🐦', '一石二鸟', '成语'],
    ['9️⃣🐂1️⃣🪶', '九牛一毛', '成语'], ['🦊🐯', '狐假虎威', '成语'], ['🐑❌🔨', '亡羊补牢', '成语'], ['🐟💧', '如鱼得水', '成语'],
    ['🐎➡️🏆', '马到成功', '成语'], ['❄️🎁🔥', '雪中送炭', '成语'], ['🔥⬆️🛢️', '火上浇油', '成语'], ['🙉🔔', '掩耳盗铃', '成语'],
    ['1️⃣👀🔔❤️', '一见钟情', '成语'], ['💯🏹🎯', '百发百中', '成语'], ['🐯🐍', '虎头蛇尾', '成语'], ['🎨🐉👁️', '画龙点睛', '成语'],
    ['🚶🐎👀🌸', '走马观花', '成语'], ['💧⬇️🪨⬆️', '水落石出', '成语'], ['🚗💧🐎🐉', '车水马龙', '成语'], ['👤⛰️👤🌊', '人山人海', '成语'],
    ['😄🔪', '笑里藏刀', '成语'], ['👄✅❤️❌', '口是心非', '成语'],
    ['🚢🧊💔', '泰坦尼克号', '电影', '泰坦尼克'], ['🦁👑', '狮子王', '电影'], ['❄️👸⛄', '冰雪奇缘', '电影'], ['⚡👓🧙', '哈利波特', '电影', '哈利·波特'],
    ['🦖🏞️', '侏罗纪公园', '电影', '侏罗纪世界'], ['🐠🔍🌊', '海底总动员', '电影', '寻找尼莫'], ['🕷️🦸', '蜘蛛侠', '电影'], ['🥋🐼', '功夫熊猫', '电影'],
    ['🌍🚀', '流浪地球', '电影'], ['⭐🪐⚔️', '星球大战', '电影', '星战'], ['🐰🦊🏙️', '疯狂动物城', '电影', '动物城'], ['🧸🤠🚀', '玩具总动员', '电影'],
    ['💀🎸🌼', '寻梦环游记', '电影'], ['🦈🌊😱', '大白鲨', '电影'], ['💤🌀🏙️', '盗梦空间', '电影'], ['🐵🐷🐴🧘', '西游记', '电影'],
    ['👸🍎🪞', '白雪公主', '电影'], ['👸🌹🐃', '美女与野兽', '电影'], ['👧🐉🛁', '千与千寻', '电影'], ['🚗💨🔥', '速度与激情', '电影'],
    ['💛👓🍌', '小黄人', '电影', '神偷奶爸'],
    ['🔥🐶', '热狗', '词语'], ['❄️🧍', '雪人', '词语'], ['🐱👤🦅', '猫头鹰', '词语'], ['🌊🐴', '海马', '词语'],
    ['🌕🍪', '月饼', '词语'], ['🧊📦', '冰箱', '词语'], ['🌬️🚗', '风车', '词语'], ['🔥⛰️', '火山', '词语'],
    ['🪙🐟', '金鱼', '词语'], ['👁️🪞', '眼镜', '词语'], ['📚👜', '书包', '词语'], ['🦷🖌️', '牙刷', '词语'],
    ['🌸👶', '花生', '词语'], ['🐻🐱', '熊猫', '词语'], ['🏞️🐴', '河马', '词语'], ['🐉🦐', '龙虾', '词语'],
    ['💧👩', '水母', '词语'], ['🔥🍲', '火锅', '词语'], ['🌊⭐', '海星', '词语'], ['❄️🌸', '雪花', '词语'],
];
const norm = s => String(s || '').replace(/[\s·・，,。.、！!？?；;：:"'“”‘’（）()【】《》「」<>-]/g, '').toLowerCase();
const L = {
    ok: ['猜中啦！', '这还不简单。', '我就知道是这个。', '哼，小菜一碟。'],
    no: ['嗯……不对吗？', '我再想想。', '差一点吧？', '这表情太抽象了。'],
    start: ['看图说话我最在行。', '表情包我可熟了。', '来吧，看谁眼神好。'],
};

GA.reg({
    id: 'emoji', name: '表情猜词', desc: '看表情组合，猜成语电影', order: 55, group: 'words',
    icon: '<circle cx="8" cy="12" r="5"/><circle cx="16" cy="12" r="5"/><path d="M6.5 11h.01M9.5 11h.01M14.5 11h.01M17.5 11h.01M6.5 13.8c.9.8 2.1.8 3 0M14.5 14h3"/>',
    players: { min: 2, max: 8, note: '轮流猜，猜对 2 分，用提示 1 分' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        let nQ = api.store.get('nq', 8), qs = [], qi = 0, Q = null, score = {}, token = 0, busy = false, starter = 0;
        const who = p => p.kind === 'user' ? '你' : p.name;
        const sc = id => score[id] || 0;

        function menu() {
            token++;
            const rec = api.store.get('rec', { n: 0, w: 0 });
            el.innerHTML = `<div class="mg-menu">
  <div class="mg-prev em-prev">🐮🎸</div>
  <div class="mg-mt">表情猜词</div>
  <div class="mg-ms">看一组表情，猜成语、电影或词语<br>轮流作答，猜对 2 分，用提示 1 分</div>
  <div class="mg-lab">题数</div>
  <div class="mg-seg">${[5, 8, 12].map(n => `<button type="button" data-em="nq" data-n="${n}" class="${n === nQ ? 'on' : ''}">${n} 题</button>`).join('')}</div>
  <button type="button" class="ga-btn mg-go" data-em="go">开始</button>
  <div class="mg-rec">${rec.n ? `已玩 ${rec.n} 场 · 你拿第一 ${rec.w} 次` : `题库 ${BANK.length} 题，随机抽`}</div>
</div>`;
            api.turnP(null);
        }
        function frame() {
            el.innerHTML = `<div class="mg-wrap"><div class="mg-top"><div class="mg-tl"><b>第 ${qi + 1}/${qs.length} 题</b><span data-pass></span></div><button type="button" class="mg-end" data-em="end">结束</button></div>
  <div class="mg-score">${P.map(p => `<div class="mg-sc" data-sc="${esc(p.id)}">${api.avatarP(p.id)}<span>${esc(who(p))}</span><b>${sc(p.id)}</b></div>`).join('')}</div>
  <div class="em-stage"><div class="em-face" data-face>${Q.e}</div><div class="em-meta"><span class="mg-tag">${Q.c}</span><span class="em-len">${Q.a.length} 个字</span><span class="em-hint" data-hint></span></div></div>
  <div class="mg-card" data-card></div>
  <div class="em-log" data-log></div></div>`;
            P.forEach(p => api.infoP(p.id, String(sc(p.id))));
        }
        const card = () => el.querySelector('[data-card]');
        function setCard(h) { const c = card(); if (c) { c.innerHTML = h; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } }
        function log(p, txt, ok) {
            const l = el.querySelector('[data-log]'); if (!l) return;
            l.insertBefore(api.el(`<div class="em-li${ok ? ' ok' : ''}">${api.avatarP(p.id)}<b>${esc(who(p))}</b><span>${esc(txt)}</span><i>${ok ? '猜中' : '不对'}</i></div>`), l.firstChild);
        }
        function mark() {
            el.querySelectorAll('.mg-sc').forEach(x => x.classList.toggle('cur', !!Q && Q.turn != null && x.dataset.sc === Q.order[Q.turn].id));
            const ps = el.querySelector('[data-pass]'); if (ps && Q) ps.textContent = Q.pass ? '第二圈 · 有提示' : '';
        }
        const match = (g, q) => { const n = norm(g); return !!n && [q.a, ...(q.alt || [])].some(x => norm(x) === n); };

        function nextQ() {
            if (qi >= qs.length) return finish();
            const r = qs[qi];
            const order = P.slice(); for (let i = 0; i < starter % P.length; i++) order.push(order.shift()); starter++;
            Q = { e: r[0], a: r[1], c: r[2], alt: r.slice(3), order, turn: -1, pass: 0, hinted: {}, wrong: [], done: false };
            frame(); nextTurn();
        }
        function nextTurn() {
            if (!Q || Q.done) return;
            Q.turn++;
            if (Q.turn >= Q.order.length) {
                if (!Q.pass) { Q.pass = 1; Q.turn = 0; showHint(); api.toast('一圈都没猜中，给个提示'); }
                else return reveal(null);
            }
            mark();
            const p = Q.order[Q.turn];
            api.turnP(p.id);
            if (p.kind === 'user') {
                setCard(`<div class="mg-who">${api.avatarP('me')}<b>轮到你猜</b></div>
  <div class="mg-row"><input class="mg-in" data-in type="text" maxlength="12" placeholder="${Q.c} · ${Q.a.length} 个字" autocomplete="off"><button type="button" class="ga-btn" data-em="guess">猜</button></div>
  <div class="em-acts"><button type="button" class="ga-btn ghost sm" data-em="hint" ${Q.hinted.me || Q.pass ? 'disabled' : ''}>提示（得 1 分）</button><button type="button" class="ga-btn ghost sm" data-em="skip">跳过</button></div>`);
                const i = el.querySelector('[data-in]'); try { i.focus(); } catch (e) { /* */ }
            } else charGuess(p);
        }
        function showHint() { const h = el.querySelector('[data-hint]'); if (h) h.textContent = `首字「${Q.a[0]}」`; }
        function award(p) {
            const pts = (Q.pass || Q.hinted[p.id]) ? 1 : 2;
            score[p.id] = sc(p.id) + pts;
            api.infoP(p.id, String(score[p.id]));
            const b = el.querySelector(`[data-sc="${CSS.escape(p.id)}"] b`); if (b) b.textContent = score[p.id];
            return pts;
        }
        function userGuess() {
            if (!Q || Q.done || busy) return;
            const p = Q.order[Q.turn]; if (!p || p.kind !== 'user') return;
            const inp = el.querySelector('[data-in]'); const g = (inp && inp.value || '').trim();
            if (!g) { api.toast('先输入你的答案'); return; }
            if (match(g, Q)) { log(p, g, true); reveal(p); return; }
            Q.wrong.push(g); log(p, g, false);
            const f = el.querySelector('[data-face]'); if (f) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
            const c = api.rnd(api.chars); api.sayAs(c.id, api.rnd(['不是这个哦。', '哈哈，猜歪了。', '再想想？', '差得有点远。']));
            nextTurn();
        }
        async function charGuess(p) {
            busy = true;
            const my = ++token;
            setCard(`<div class="mg-who">${api.avatarP(p.id)}<b>${esc(p.name)} 在想……</b></div><div><span class="ga-dots"><i></i><i></i><i></i></span></div>`);
            api.thinkAs(p.id);
            const t = await api.aiAs(p.id, `你在玩表情猜词。表情：${Q.e}　类别：${Q.c}　答案 ${Q.a.length} 个字${Q.pass ? `，首字是「${Q.a[0]}」` : ''}。${Q.wrong.length ? `已经有人猜错：${Q.wrong.slice(-5).join('、')}。` : ''}只回答你的猜测（就是那 ${Q.a.length} 个字），不要解释。`, { maxTokens: 40, quiet: true });
            if (!api.alive() || my !== token || !Q || Q.done) return;
            let g = (t || '').replace(/[「」"“”。！!？?\s]/g, '').replace(/^(我猜|是|答案是|应该是)/, '').slice(0, 12);
            if (!g) { // 本地模拟
                const pr = Q.pass ? 0.55 : 0.3;
                if (Math.random() < pr) g = Q.a;
                else { const pool = BANK.filter(r => r[2] === Q.c && r[1] !== Q.a && !Q.wrong.includes(r[1]) && (!Q.pass || r[1][0] === Q.a[0] || true)); g = pool.length ? api.rnd(pool)[1] : '不知道'; }
            }
            await api.sleep(250);
            if (!api.alive() || my !== token) return;
            busy = false;
            if (match(g, Q)) { log(p, g, true); api.sayAs(p.id, `「${g}」！` + api.rnd(L.ok)); reveal(p); return; }
            Q.wrong.push(g); log(p, g, false);
            api.sayAs(p.id, `是「${g}」吗？` + api.rnd(L.no));
            await api.sleep(700);
            if (!api.alive() || my !== token) return;
            nextTurn();
        }
        function reveal(p) {
            Q.done = true; busy = false; token++;
            api.turnP(null);
            let pts = 0; if (p) { pts = award(p); api.subP(p.id, `+${pts}`); }
            mark();
            const f = el.querySelector('[data-face]'); if (f) f.classList.add('done');
            setCard(`<div class="em-ans">${esc(Q.a)}</div><div class="mg-sub">${p ? `${esc(who(p))} 猜中，+${pts} 分` : '没人猜中，答案公布'}</div><button type="button" class="ga-btn" data-em="next">${qi + 1 >= qs.length ? '看结果' : '下一题'}</button>`);
        }
        function finish() {
            token++; busy = false; api.turnP(null);
            const rk = P.slice().sort((a, b) => sc(b.id) - sc(a.id));
            const top = sc(rk[0].id);
            const winners = top > 0 ? rk.filter(p => sc(p.id) === top).map(p => p.id) : [];
            const rec = api.store.get('rec', { n: 0, w: 0 }); rec.n++; if (winners.includes('me')) rec.w++; api.store.set('rec', rec);
            const o = { winners, title: !winners.length ? '一题都没猜中' : winners.length > 1 ? '并列第一' : winners[0] === 'me' ? '你眼神最好！' : `${who(rk[0])} 赢了`,
                sub: `${qi} 题表情猜词`, ranking: rk.map(p => ({ id: p.id, text: `${sc(p.id)} 分` })), again: start, againText: '再来一场' };
            if (!api.multi) o.win = winners.length !== 1 ? null : winners[0] === 'me';
            api.result(o);
        }
        function start() {
            score = {}; qi = 0; starter = 0; busy = false; token++;
            qs = api.shuffle(BANK.slice()).slice(0, nQ);
            P.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, '0'); });
            api.sayAs(api.chars[0].id, api.rnd(L.start));
            nextQ();
        }
        const onClick = e => {
            const b = e.target.closest('[data-em]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.em;
            if (a === 'nq') { nQ = +b.dataset.n; api.store.set('nq', nQ); el.querySelectorAll('[data-em=nq]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (a === 'go') start();
            else if (a === 'guess') userGuess();
            else if (a === 'hint') { if (Q && !Q.done) { Q.hinted.me = 1; showHint(); b.disabled = true; } }
            else if (a === 'skip') { if (Q && !Q.done && !busy) { log(api.me, '跳过', false); nextTurn(); } }
            else if (a === 'next') { qi++; nextQ(); }
            else if (a === 'end') finish();
        };
        const onKey = e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-in]')) { e.preventDefault(); userGuess(); } };
        el.addEventListener('click', onClick); el.addEventListener('keydown', onKey);
        menu();
        return () => { token++; el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); };
    },
});
GA.emojiBank = BANK;
})();
