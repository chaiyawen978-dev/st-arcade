// 游戏厅 · 小游戏合集：石头剪刀布 / 猜硬币 / 比大小，三局两胜，输的人受惩罚
(function () {
'use strict';
if (!window.GA) return;

const GAMES = {
    rps: { n: '石头剪刀布', hint: '出拳吧，先赢两局的人获胜' },
    coin: { n: '猜硬币', hint: '猜正反面，猜中你得一分，猜错 TA 得一分' },
    dice: { n: '比大小', hint: '各掷一颗骰子，点数大的得分，平局重掷' },
};
const HANDS = {
    r: { n: '石头', s: '<path d="M7 11V8.5a1.5 1.5 0 0 1 3 0V11M10 10V7.5a1.5 1.5 0 0 1 3 0V10M13 10V8a1.5 1.5 0 0 1 3 0v3"/><path d="M16 10.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-2a1.5 1.5 0 0 1 3 0"/>' },
    s: { n: '剪刀', s: '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="6.5" cy="6.5" r="2.5"/><path d="M8.6 8L20 18M8.6 16L20 6"/>' },
    p: { n: '布', s: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v7M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13"/><path d="M17 11a1.5 1.5 0 0 1 3 0v3a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L4.2 15a1.5 1.5 0 0 1 2.5-1.7L8 15"/>' },
};
const BEAT = { r: 's', s: 'p', p: 'r' };          // key 赢 value
const COUNTER = { r: 'p', s: 'r', p: 's' };        // 克制 key 的那一手
const PUNISH = [
    '对 TA 说三句夸夸，不能重复',
    '用小猫的语气说一句「我输了」',
    '给 TA 讲一个冷笑话',
    '喝一杯温水，然后汇报「喝完了」',
    '站起来伸个懒腰，拉伸十秒',
    '唱两句最近在听的歌',
    '认真说出 TA 的三个优点',
    '学一种小动物叫三声',
    '下一局让 TA 先选',
    '今晚早睡半小时',
    '用叠词说一句话，比如「吃饭饭」',
    '告诉 TA 今天最开心的一件事',
    '对着屏幕比一个大大的心',
    '坦白一件最近的小糗事',
    '给 TA 起一个新的可爱昵称',
    '闭上眼睛，慢慢深呼吸三次',
    '用最温柔的语气说一句「晚安」',
    '接下来五分钟说话都要加「喵」',
    '写一句短短的诗送给 TA',
    '真诚地夸自己一句',
    '把手机放下，看窗外一分钟',
];
const TEASE = ['嘿嘿，我赢啦。乖乖接受惩罚吧。', '愿赌服输哦。', '这次是我厉害，不许耍赖。', '承让承让～该你受罚了。'];
const ADMIT = ['好吧好吧，我认输。罚我什么都行，别太狠哦。', '输了就是输了，我认罚，说吧要我做什么？', '哼，这次是让着你的……好啦，愿赌服输。', '怎么会输给你……行，我认罚。'];
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

GA.reg({
    id: 'mini',
    name: '小游戏合集',
    desc: '猜拳、猜硬币、比大小',
    icon: '<rect x="3.5" y="3.5" width="8" height="8" rx="2"/><circle cx="7.5" cy="7.5" r=".7" fill="currentColor"/><circle cx="16.5" cy="7.5" r="4"/><path d="M14.5 7.5h4"/><path d="M5 20.5l2.5-5 2.5 5z"/><path d="M14 14.5l5 5M19 14.5l-5 5"/>',
    order: 34,
    mount(el, api) {
        const { esc, svg } = api;
        const C = api.char.name, U = api.user.name;
        let g = 'rps', sc = [0, 0], busy = false, over = false, hist = [], coinDeg = 0, dead = false;

        const rec = () => api.store.get('rec', {});
        const recOf = k => rec()[k] || { w: 0, l: 0 };
        const die = (n, cls = '') => `<div class="mn-die ${cls}">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[n].includes(i) ? ' class="on"' : ''}></i>`).join('')}</div>`;
        const hand = k => k ? `${svg(HANDS[k].s)}<span>${HANDS[k].n}</span>` : '<span class="mn-q">?</span>';

        function render() {
            const r = recOf(g);
            el.innerHTML = `<div class="mn-wrap">
  <div class="mn-tabs">${Object.entries(GAMES).map(([k, v]) => `<button type="button" data-g="${k}" class="${k === g ? 'on' : ''}">${v.n}</button>`).join('')}</div>
  <div class="mn-score">
    <div class="mn-side">${api.avatar('user')}<span>${esc(U)}</span></div>
    <div class="mn-num"><b data-s0>${sc[0]}</b><i>:</i><b data-s1>${sc[1]}</b></div>
    <div class="mn-side r">${api.avatar('ta')}<span>${esc(C)}</span></div>
  </div>
  <div class="mn-meta ga-sub">三局两胜 · 战绩 ${r.w} 胜 ${r.l} 负</div>
  <div class="mn-stage" data-stage>${stage()}</div>
  <div class="mn-msg" data-msg>${esc(GAMES[g].hint.replace('TA', C))}</div>
  <div class="mn-ctrl" data-ctrl>${ctrl()}</div>
  <div data-end></div>
</div>`;
        }
        function stage() {
            if (g === 'rps') return `<div class="mn-duel"><div class="mn-hand" data-me>${hand()}</div><em>VS</em><div class="mn-hand ta" data-ta>${hand()}</div></div>`;
            if (g === 'coin') return `<div class="mn-coinbox"><div class="mn-coin" data-coin style="transform:rotateY(${coinDeg}deg)"><div class="mn-cf">正</div><div class="mn-cb">反</div></div></div>`;
            return `<div class="mn-duel"><div class="mn-dbox"><span>${esc(U)}</span><div data-d0>${die(1, 'idle')}</div></div><em>VS</em><div class="mn-dbox"><span>${esc(C)}</span><div data-d1>${die(1, 'idle')}</div></div></div>`;
        }
        function ctrl() {
            if (g === 'rps') return `<div class="mn-picks">${Object.keys(HANDS).map(k => `<button type="button" data-rps="${k}">${svg(HANDS[k].s)}<span>${HANDS[k].n}</span></button>`).join('')}</div>`;
            if (g === 'coin') return `<div class="mn-row"><button type="button" class="ga-btn ghost" data-coin-g="1">猜正面</button><button type="button" class="ga-btn ghost" data-coin-g="0">猜反面</button></div>`;
            return `<div class="mn-row"><button type="button" class="ga-btn" data-roll>掷骰子</button></div>`;
        }
        const setMsg = t => { const m = el.querySelector('[data-msg]'); if (m) m.textContent = t; };
        const setScore = () => { const a = el.querySelector('[data-s0]'), b = el.querySelector('[data-s1]'); if (a) a.textContent = sc[0]; if (b) b.textContent = sc[1]; };
        const lock = v => { el.querySelectorAll('[data-ctrl] button').forEach(b => { b.disabled = v; }); };
        const ok = () => api.alive() && !dead;

        function reset(newG) {
            if (newG) g = newG;
            sc = [0, 0]; over = false; busy = false; hist = [];
            render();
        }

        // 角色出拳：有一点策略，但不会每次都猜中
        function taRps() {
            const x = Math.random();
            if (hist.length >= 2 && x < 0.35) {
                const cnt = { r: 0, s: 0, p: 0 }; hist.forEach(h => cnt[h]++);
                const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
                return COUNTER[top];
            }
            if (hist.length && x < 0.55) return COUNTER[COUNTER[hist[hist.length - 1]]]; // 预判你会换成克制上一手的
            return api.rnd(['r', 's', 'p']);
        }

        async function playRps(k) {
            if (busy || over) return;
            busy = true; lock(true);
            const t = taRps();
            hist.push(k);
            const me = el.querySelector('[data-me]'), ta = el.querySelector('[data-ta]');
            me.innerHTML = hand(); ta.innerHTML = hand();
            me.classList.add('shake'); ta.classList.add('shake');
            setMsg('石头——剪刀——布！');
            await api.sleep(900);
            if (!ok()) return;
            me.classList.remove('shake'); ta.classList.remove('shake');
            me.innerHTML = hand(k); ta.innerHTML = hand(t);
            let w = -1;
            if (k === t) setMsg(`都出了${HANDS[k].n}，平局，再来`);
            else if (BEAT[k] === t) { w = 0; setMsg(`${HANDS[k].n}赢${HANDS[t].n}，你得一分`); }
            else { w = 1; setMsg(`${HANDS[t].n}赢${HANDS[k].n}，${C} 得一分`); }
            me.classList.toggle('win', w === 0); ta.classList.toggle('win', w === 1);
            await point(w);
        }

        async function playCoin(guess) {
            if (busy || over) return;
            busy = true; lock(true);
            const res = Math.random() < 0.5 ? 1 : 0;
            setMsg(`你猜${guess ? '正面' : '反面'}，${C} 把硬币抛了起来……`);
            const c = el.querySelector('[data-coin]');
            const base = Math.ceil(coinDeg / 360) * 360 + 1440;
            coinDeg = base + (res ? 0 : 180);
            c.classList.add('fly');
            c.style.transform = `rotateY(${coinDeg}deg)`;
            await api.sleep(1250);
            if (!ok()) return;
            c.classList.remove('fly');
            const w = res === guess ? 0 : 1;
            setMsg(`是${res ? '正面' : '反面'}！${w === 0 ? '猜中了，你得一分' : `猜错了，${C} 得一分`}`);
            await point(w);
        }

        async function playDice() {
            if (busy || over) return;
            busy = true; lock(true);
            const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
            const d0 = el.querySelector('[data-d0]'), d1 = el.querySelector('[data-d1]');
            setMsg('骰子在转……');
            for (let i = 0; i < 8; i++) {
                d0.innerHTML = die(1 + Math.floor(Math.random() * 6), 'roll');
                d1.innerHTML = die(1 + Math.floor(Math.random() * 6), 'roll');
                await api.sleep(90);
                if (!ok()) return;
            }
            d0.innerHTML = die(a, a > b ? 'win' : ''); d1.innerHTML = die(b, b > a ? 'win' : '');
            let w = -1;
            if (a === b) setMsg(`都是 ${a} 点，平局，再掷一次`);
            else if (a > b) { w = 0; setMsg(`${a} 比 ${b}，你得一分`); }
            else { w = 1; setMsg(`${a} 比 ${b}，${C} 得一分`); }
            await point(w);
        }

        async function point(w) {
            if (w >= 0) sc[w]++;
            setScore();
            if (sc[0] >= 2 || sc[1] >= 2) { await end(sc[0] >= 2 ? 1 : 0); return; }
            if (w === 1 && sc[1] === 1 && sc[0] === 0) api.say(api.rnd(['先拿一分～', '嘿嘿，领先了。', '你要加油哦。']));
            else if (w === 0 && sc[0] === 1 && sc[1] === 0) api.say(api.rnd(['哎？被你抢先了。', '运气不错嘛。', '下一局我认真了。']));
            else if (sc[0] === 1 && sc[1] === 1 && w >= 0) api.say(api.rnd(['一比一，决胜局！', '最后一局，紧张吗？']));
            busy = false; lock(false);
        }

        async function end(loser) {
            // loser: 0 = 你输了(角色赢)，1 = 角色输了
            over = true;
            const userWon = loser === 1;
            const all = rec(); const r = all[g] || { w: 0, l: 0 };
            if (userWon) r.w++; else r.l++;
            all[g] = r; api.store.set('rec', all);
            const meta = el.querySelector('.mn-meta'); if (meta) meta.textContent = `三局两胜 · 战绩 ${r.w} 胜 ${r.l} 负`;
            const box = el.querySelector('[data-end]');
            const ctl = el.querySelector('[data-ctrl]'); if (ctl) ctl.innerHTML = '';
            const seeEnd = () => setTimeout(() => { const c = box.firstElementChild; if (api.alive() && c && c.isConnected) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
            if (!userWon) {
                const P = () => api.rnd(PUNISH).replace(/TA/g, C);
                const p = P();
                setMsg(`${C} 赢了 ${sc[1]}:${sc[0]}`);
                box.innerHTML = `<div class="ga-card mn-end lose">
  <div class="mn-eh">你输了 · 惩罚</div>
  <div class="mn-pun" data-pun>${esc(p)}</div>
  <div class="ga-actions"><button type="button" class="ga-btn ghost" data-act="swap">换一条</button><button type="button" class="ga-btn" data-act="again">再来一局</button></div>
</div>`;
                api.say(api.rnd(TEASE));
                seeEnd();
                busy = false;
                return;
            }
            setMsg(`你赢了 ${sc[0]}:${sc[1]}`);
            box.innerHTML = `<div class="ga-card mn-end win">
  <div class="mn-eh">${esc(C)} 输了 · 认罚</div>
  <div class="mn-admit">${api.avatar('ta')}<span data-admit><span class="ga-dots"><i></i><i></i><i></i></span></span></div>
  <div class="ga-actions"><button type="button" class="ga-btn" data-act="again">再来一局</button></div>
</div>`;
            seeEnd();
            api.think();
            const t0 = await api.ai(`你刚刚在「${GAMES[g].n}」里以 ${sc[1]}:${sc[0]} 输给了${U}。说好输的人要受惩罚。用你自己的口吻认罚，说一句话：可以有点不服气或撒娇，也可以自己提一个温和的小惩罚并表示愿意做。40 字以内。`, { maxTokens: 150 });
            if (!ok()) return;
            const t = (t0 || '').trim() || api.rnd(ADMIT);
            const a = el.querySelector('[data-admit]'); if (a) a.textContent = t;
            api.say(t);
            busy = false;
        }

        el.addEventListener('click', e => {
            const tb = e.target.closest('[data-g]');
            if (tb) { if (busy && !over) return; reset(tb.dataset.g); api.say(api.rnd(['这个我拿手。', '来吧，输了可要受罚哦。', `${GAMES[g].n}？好呀。`])); return; }
            const k = e.target.closest('[data-rps]');
            if (k) { playRps(k.dataset.rps); return; }
            const cg = e.target.closest('[data-coin-g]');
            if (cg) { playCoin(+cg.dataset.coinG); return; }
            if (e.target.closest('[data-roll]')) { playDice(); return; }
            const a = e.target.closest('[data-act]')?.dataset.act;
            if (a === 'again') reset();
            else if (a === 'swap') {
                const pe = el.querySelector('[data-pun]');
                if (pe) { const cur = pe.textContent; let n = cur; for (let i = 0; i < 5 && n === cur; i++) n = api.rnd(PUNISH).replace(/TA/g, C); pe.textContent = n; }
                e.target.closest('[data-act]').disabled = true;
                api.say(api.rnd(['只能换一次哦。', '好吧，给你换一个。']));
            }
        });

        reset('rps');
        api.say(api.rnd(['玩什么？输了要受罚的。', '来比一比，谁输谁受罚。', '三局两胜，不许赖皮。']));
        return () => { dead = true; };
    },
});
})();
