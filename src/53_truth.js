// 游戏厅 · 真心话大冒险：转盘转到谁，谁就选真心话或大冒险。2–8 人。
// 你：自己选、自己作答（打字）；角色：你可以替 TA 选，也可以让 TA 自己选，TA 用自己的口吻回答 / 表演（每轮最多调一次模型）。
(function () {
'use strict';
if (!window.GA) return;

const TRUTH = [
    '你最近一次哭是因为什么？', '说一件你从没告诉过别人的小事。', '在场的人里，你第一印象最差的是谁？为什么？',
    '你做过最丢脸的一件事是什么？', '你现在最想见的人是谁？', '你有没有偷偷喜欢过身边的人？',
    '你最害怕失去的东西是什么？', '如果可以重来一天，你想重来哪一天？', '你说过最大的一个谎是什么？',
    '你觉得自己最大的缺点是什么？', '在场谁最可能成为你的知己？', '你最近一次心动是什么时候？',
    '你有什么奇怪的小习惯？', '你最后悔没说出口的一句话是什么？', '你理想中的另一半是什么样子？',
    '你偷偷羡慕过在场的谁？羡慕什么？', '你最近一次撒谎是对谁？', '你最想删掉的一段记忆是什么？',
    '如果只能带一个人去荒岛，你带在场的谁？', '你觉得自己哪一点最迷人？', '你做过最冲动的一件事是什么？',
    '你最近在烦恼什么？', '对你影响最大的一个人是谁？', '说出在场每个人给你的一个印象词。',
    '你小时候最想成为什么样的人？', '你最不想被别人知道的爱好是什么？', '你吃过最难吃的东西是什么？',
    '你有没有对在场的人说过违心的话？', '你最近一次失眠在想什么？', '你觉得自己是个容易被看穿的人吗？',
    '你收到过最难忘的礼物是什么？', '你最想对十年前的自己说什么？', '你曾经为谁做过最傻的事？',
    '你觉得在场谁最会装？', '你认为爱情里最重要的是什么？', '你上一次真正生气是因为什么？',
];
const DARE = [
    '用最肉麻的语气对 {X} 说一句话。', '学一种动物叫三声。', '用三个词夸一夸 {X}。',
    '模仿 {X} 平时说话的样子说一句话。', '即兴编一句情诗送给 {X}。', '用撒娇的语气说「我错了」。',
    '用播音腔念一句你今天说过的话。', '给自己起一个霸气的外号并解释。', '对 {X} 说一句你平时不好意思说的话。',
    '用一句话向大家推销你自己。', '假装你是天气预报员，播报一下此刻的心情。', '用三句话讲一个恐怖故事。',
    '模仿一个你认识的人的口头禅。', '说一句土味情话给 {X}。', '假装接到了中大奖的电话，说出你的反应。',
    '用古风的方式向 {X} 告白一句。', '唱一句你最近单曲循环的歌词。', '夸自己三句，不许谦虚。',
    '用「喵」结尾说完接下来的三句话。', '向 {X} 认真道个歉，理由随便编。', '用一句话吐槽一下自己。',
    '假装你是导游，介绍一下这个房间。', '用 {X} 的口吻夸你自己一句。', '说一个你会的冷笑话。',
];
const L = {
    spin: ['转起来！', '看看转到谁。', '心跳加速了。'],
    react: ['哈哈，这个回答我记住了。', '真的假的？', '好坦诚，给你点个赞。', '可以可以，过关。', '这也太敢说了吧。'],
    skip: ['怂了怂了。', '这就不敢了？', '记一次，下次可跑不掉。'],
    tAns: ['这个嘛……好吧，我说实话，确实有过。', '你们非要问的话……我承认。', '这个问题有点难，但我会认真回答：是的。'],
    dAns: ['好吧好吧，我做——（清清嗓子）完成了！', '看好了，我只做一次。', '这点小事难不倒我。'],
};

const ICON = '<rect x="3.5" y="4" width="8" height="12" rx="1.5"/><rect x="12.5" y="8" width="8" height="12" rx="1.5"/><path d="M7.5 8.5v3M7.5 13.5h.01M15 12l3 4M18 12l-3 4"/>';
const IC = {
    spin: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4.5h-4.5"/>',
    end: '<path d="M6 6l12 12M18 6L6 18"/>',
};

GA.reg({
    id: 'truth', name: '真心话大冒险', desc: '转到谁，谁就选真心话或大冒险', icon: ICON, order: 53, group: 'party',
    players: { min: 2, max: 8, note: '转盘随机转到谁，谁就选真心话或大冒险' },
    mount(el, api) {
        const { esc, svg } = api;
        const P = api.players;
        let tally = {};     // id -> { t, d, s }
        let R = null;       // 当前一轮
        let round = 0, hist = [], angle = 0, busy = false, token = 0;
        let usedT = [], usedD = [];
        const tl = id => (tally[id] = tally[id] || { t: 0, d: 0, s: 0 });
        const who = p => p.kind === 'user' ? '你' : p.name;
        const others = p => P.filter(x => x.id !== p.id);

        const draw = (bank, used) => {
            let pool = bank.filter(q => !used.includes(q));
            if (!pool.length) { used.length = 0; pool = bank.slice(); }
            const q = api.rnd(pool); used.push(q); return q;
        };
        const fill = (q, p) => q.replace(/\{X\}/g, () => api.rnd(others(p)).name);

        function layout() {
            const n = P.length;
            const seats = P.map((p, i) => {
                const a = (i / n) * Math.PI * 2 - Math.PI / 2;
                const x = 50 + Math.cos(a) * 39, y = 50 + Math.sin(a) * 39;
                return `<div class="td-seat" data-p="${esc(p.id)}" style="left:${x}%;top:${y}%">${api.avatarP(p.id)}<b>${esc(who(p))}</b></div>`;
            }).join('');
            el.innerHTML = `<div class="td-wrap">
  <div class="td-top"><b data-rd>真心话大冒险</b><button type="button" class="td-end" data-td="end">结束</button></div>
  <div class="td-ringbox"><div class="td-ring" data-ring><div class="td-circle"></div>${seats}<div class="td-needle" data-needle><i></i></div><div class="td-hub"></div></div></div>
  <div class="td-card" data-card></div>
</div>`;
        }
        function setCard(html) { const c = el.querySelector('[data-card]'); if (c) { c.innerHTML = html; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); } }
        function idle() {
            R = null; busy = false;
            api.turnP(null);
            setCard(`<div class="td-idle"><div class="td-big">${round ? `第 ${round} 轮结束` : '准备好了吗'}</div><div class="td-sub">${P.length} 人 · 转到谁，谁就选真心话或大冒险</div><button type="button" class="ga-btn td-spin" data-td="spin">${svg(IC.spin)}<span>${round ? '下一轮' : '转一下'}</span></button></div>`);
        }
        function setRound() { const x = el.querySelector('[data-rd]'); if (x) x.textContent = `第 ${round} 轮`; }
        function pickTarget() {
            // 随机，但同一个人不会连续被转到三次
            let pool = P.slice();
            if (hist.length >= 2 && hist[hist.length - 1] === hist[hist.length - 2]) pool = pool.filter(p => p.id !== hist[hist.length - 1]);
            return api.rnd(pool);
        }
        async function spin() {
            if (busy) return;
            busy = true; round++; setRound();
            const my = ++token;
            const t = pickTarget(); hist.push(t.id); if (hist.length > 6) hist.shift();
            const i = P.indexOf(t), n = P.length;
            const target = (i / n) * 360;
            const curMod = ((angle % 360) + 360) % 360;
            angle += 720 + ((target - curMod + 360) % 360);
            el.querySelectorAll('.td-seat').forEach(x => x.classList.remove('hit'));
            const nd = el.querySelector('[data-needle]');
            if (nd) nd.style.transform = `rotate(${angle}deg)`;
            setCard(`<div class="td-idle"><div class="td-big">转呀转……</div><div class="td-sub">${esc(api.rnd(L.spin))}</div></div>`);
            api.turnP(null);
            await api.sleep(1700);
            if (!api.alive() || my !== token) return;
            el.querySelector(`.td-seat[data-p="${CSS.escape(t.id)}"]`)?.classList.add('hit');
            api.turnP(t.id);
            R = { p: t, kind: null, q: '' };
            busy = false;
            if (t.kind === 'user') {
                setCard(`<div class="td-ask"><div class="td-big">转到你了</div><div class="td-sub">选一个</div><div class="td-two"><button type="button" class="ga-btn ghost" data-td="pick" data-k="t">真心话</button><button type="button" class="ga-btn" data-td="pick" data-k="d">大冒险</button></div></div>`);
            } else {
                setCard(`<div class="td-ask"><div class="td-big">转到 ${esc(t.name)}</div><div class="td-sub">替 TA 选，或者让 TA 自己选</div><div class="td-two"><button type="button" class="ga-btn ghost" data-td="pick" data-k="t">真心话</button><button type="button" class="ga-btn ghost" data-td="pick" data-k="d">大冒险</button></div><button type="button" class="ga-btn td-self" data-td="pick" data-k="self">让 ${esc(t.name)} 自己选</button></div>`);
            }
        }
        const tag = k => `<span class="td-tag">${k === 't' ? '真心话' : '大冒险'}</span>`;
        async function pick(k) {
            if (!R || R.kind || busy) return;
            const p = R.p;
            if (k === 'self') k = Math.random() < 0.55 ? 't' : 'd';
            R.kind = k;
            R.q = fill(k === 't' ? draw(TRUTH, usedT) : draw(DARE, usedD), p);
            if (p.kind === 'user') {
                setCard(`<div class="td-q">${tag(k)}<div class="td-qt">${esc(R.q)}</div>
  <textarea class="td-in" data-ans rows="2" maxlength="200" placeholder="${k === 't' ? '写下你的真心话' : '写下你怎么做的（可不写）'}"></textarea>
  <div class="td-two"><button type="button" class="ga-btn ghost" data-td="skip">做不到</button><button type="button" class="ga-btn" data-td="done">${k === 't' ? '说完了' : '完成了'}</button></div>
  <button type="button" class="td-link" data-td="swap">换一题</button></div>`);
                return;
            }
            // 角色作答
            busy = true;
            const my = token;
            setCard(`<div class="td-q">${tag(k)}<div class="td-qt">${esc(R.q)}</div><div class="td-ans wait"><span class="ga-dots"><i></i><i></i><i></i></span></div></div>`);
            api.thinkAs(p.id);
            const names = others(p).map(o => o.kind === 'user' ? `${o.name}（真人）` : o.name).join('、');
            const task = k === 't'
                ? `你们在玩真心话大冒险，你选了真心话。问题：「${R.q}」\n用你本人的口吻、按你的人设真实回答，可以害羞、嘴硬或坦白，60 字以内。只说回答本身。`
                : `你们在玩真心话大冒险，你选了大冒险。任务：「${R.q}」\n用你本人的口吻、按你的人设把这个任务做出来（直接说出你要说的话 / 你的表演台词），60 字以内。不要旁白。`;
            const t = await api.aiAs(p.id, task, { ctx: `在场的人：${names}。现在是第 ${round} 轮。`, maxTokens: 160, quiet: true });
            if (!api.alive() || my !== token || !R) return;
            const ans = (t || api.rnd(k === 't' ? L.tAns : L.dAns)).replace(/\s+/g, ' ').trim().slice(0, 160);
            R.ans = ans; busy = false;
            tl(p.id)[k]++;
            api.sayAs(p.id, ans);
            api.subP(p.id, k === 't' ? '真心话' : '大冒险');
            setCard(`<div class="td-q">${tag(k)}<div class="td-qt">${esc(R.q)}</div><div class="td-ans"><div class="td-who">${api.avatarP(p.id)}<b>${esc(p.name)}</b></div><p>${esc(ans)}</p></div>
  <button type="button" class="ga-btn" data-td="spin">${svg(IC.spin)}<span>下一轮</span></button></div>`);
        }
        async function userDone(skip) {
            if (!R || !R.kind || busy) return;
            const p = R.p, k = R.kind;
            const ans = (el.querySelector('[data-ans]')?.value || '').trim().slice(0, 200);
            if (!skip && k === 't' && !ans) { api.toast('写一句真心话再提交'); el.querySelector('[data-ans]')?.focus(); return; }
            busy = true;
            const my = token;
            if (skip) tl(p.id).s++; else tl(p.id)[k]++;
            api.subP(p.id, skip ? '跳过' : k === 't' ? '真心话' : '大冒险');
            setCard(`<div class="td-q">${tag(k)}<div class="td-qt">${esc(R.q)}</div>${ans && !skip ? `<div class="td-ans me"><div class="td-who">${api.avatarP('me')}<b>你</b></div><p>${esc(ans)}</p></div>` : `<div class="td-sub td-skip">${skip ? '你选择了跳过' : '你完成了大冒险'}</div>`}
  <div class="td-react" data-react></div>
  <button type="button" class="ga-btn" data-td="spin" disabled>${svg(IC.spin)}<span>下一轮</span></button></div>`);
            // 一个角色来评价（一次模型）
            const c = api.rnd(api.chars);
            api.thinkAs(c.id);
            const task = skip
                ? `你们在玩真心话大冒险，${p.name} 抽到${k === 't' ? '真心话' : '大冒险'}「${R.q}」，但选择了跳过。用你的口吻起哄或调侃一句，20 字以内。`
                : k === 't'
                    ? `你们在玩真心话大冒险，${p.name} 回答了真心话「${R.q}」，回答是：「${ans}」。用你的口吻回应一句（追问、起哄、感动都行），30 字以内。`
                    : `你们在玩真心话大冒险，${p.name} 完成了大冒险「${R.q}」${ans ? `，TA 说：「${ans}」` : ''}。用你的口吻回应一句，30 字以内。`;
            const t = await api.aiAs(c.id, task, { maxTokens: 100, quiet: true });
            if (!api.alive() || my !== token) return;
            const line = t || api.rnd(skip ? L.skip : L.react);
            api.sayAs(c.id, line);
            const rc = el.querySelector('[data-react]');
            if (rc) rc.innerHTML = `<div class="td-who">${api.avatarP(c.id)}<b>${esc(c.name)}</b></div><p>${esc(line)}</p>`;
            busy = false;
            const nb = el.querySelector('[data-td=spin]'); if (nb) nb.disabled = false;
        }
        function end() {
            token++; busy = false;
            const rank = P.map(p => ({ p, x: tl(p.id) })).sort((a, b) => (b.x.t + b.x.d) - (a.x.t + a.x.d) || a.x.s - b.x.s);
            const o = {
                winners: [], title: round ? '今晚就玩到这儿' : '还没开始呢', sub: `一共玩了 ${round} 轮`,
                ranking: rank.map(r => ({ id: r.p.id, text: `真心话 ${r.x.t} · 大冒险 ${r.x.d}${r.x.s ? ` · 跳过 ${r.x.s}` : ''}` })),
                again: restart, againText: '再玩一场',
            };
            if (!api.multi) o.win = null;
            api.result(o);
        }
        function restart() {
            tally = {}; round = 0; hist = []; R = null; busy = false; token++;
            P.forEach(p => api.subP(p.id, ''));
            layout(); idle();
            api.sayAs(api.chars[0].id, api.rnd(['来吧，谁先被转到谁倒霉。', '今晚谁都别想逃。', '我准备好说真心话了……才怪。']));
        }

        const onClick = e => {
            const b = e.target.closest('[data-td]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.td;
            if (a === 'spin') spin();
            else if (a === 'pick') pick(b.dataset.k);
            else if (a === 'done') userDone(false);
            else if (a === 'skip') userDone(true);
            else if (a === 'swap') { if (R && R.kind && !busy) { const k = R.kind; R.kind = null; pick(k); } }
            else if (a === 'end') end();
        };
        el.addEventListener('click', onClick);
        restart();
        return () => { token++; el.removeEventListener('click', onClick); };
    },
});
})();
