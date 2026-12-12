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

const MODE_IC = {
    rps: HANDS.s.s,
    coin: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><path d="M12 9.2v5.6M10.2 10.6h3.6"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="8.6" cy="8.6" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="15.4" cy="15.4" r="1.1" fill="currentColor"/>',
};
const SHORT = { rps: '出拳吧', coin: '猜中得分，猜错 TA 得分', dice: '点数大的得分' };

GA.reg({
    id: 'mini',
    name: '小游戏合集',
    desc: '猜拳、猜硬币、比大小',
    icon: '<rect x="3.5" y="3.5" width="8" height="8" rx="2"/><circle cx="7.5" cy="7.5" r=".7" fill="currentColor"/><circle cx="16.5" cy="7.5" r="4"/><path d="M14.5 7.5h4"/><path d="M5 20.5l2.5-5 2.5 5z"/><path d="M14 14.5l5 5M19 14.5l-5 5"/>',
    order: 34,
    mount(el, api) {
        const { esc, svg } = api;
        const C = api.char.name, U = api.user.name;
        el.style.setProperty('--ga-tint', api.tint || '#ebe6e1');
        let g = 'rps', sc = [0, 0], busy = false, over = false, hist = [], coinDeg = 0, dead = false, ro = null;
        const ok = () => api.alive() && !dead;

        const rec = () => api.store.get('rec', {});
        const recOf = k => rec()[k] || { w: 0, l: 0 };
        const die = (n, cls = '') => `<div class="mn-die ${cls}">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[n].includes(i) ? ' class="on"' : ''}></i>`).join('')}</div>`;
        const handTok = k => k ? `<i class="mn-ic">${svg(HANDS[k].s)}</i><span>${HANDS[k].n}</span>` : '<i class="mn-ic q">?</i><span>&nbsp;</span>';

        // 座位右侧：三局两胜的小圆点（座位在游戏根节点外，用行内样式）
        const pips = n => `<span style="display:inline-flex;gap:4px;align-items:center">${[0, 1].map(i => `<i style="display:inline-block;width:9px;height:9px;border-radius:50%;${i < n ? 'background:#1d1d1f' : 'background:transparent;box-shadow:inset 0 0 0 1.5px #c9c8c2'}"></i>`).join('')}</span>`;
        function seats() {
            api.info('ta', pips(sc[1])); api.info('me', pips(sc[0]));
            const r = recOf(g);
            api.sub('me', r.w + r.l ? `${GAMES[g].n} ${r.w} 胜 ${r.l} 负` : GAMES[g].n);
            api.sub('ta', '');
        }

        function render() {
            el.innerHTML = `<div class="mn-wrap">
  <div class="mn-modes">${Object.entries(GAMES).map(([k, v]) => `<button type="button" data-g="${k}" class="${k === g ? 'on' : ''}"><i>${svg(MODE_IC[k])}</i><b>${v.n}</b></button>`).join('')}</div>
  <div class="mn-arena g-${g}" data-arena>
    <div class="mn-row ta"><div class="mn-lane ta" data-lta>${laneTa()}</div><div class="mn-pt ta"><b data-s1>${sc[1]}</b><em>${esc(C)}</em></div></div>
    <div class="mn-mid"><span class="mn-vs">VS</span><div class="mn-msg" data-msg>三局两胜 · ${esc(SHORT[g])}</div></div>
    <div class="mn-row me"><div class="mn-lane me" data-lme>${laneMe()}</div><div class="mn-pt me"><b data-s0>${sc[0]}</b><em>你</em></div></div>
  </div>
  <div class="mn-ctrl" data-ctrl>${ctrl()}</div>
</div>`;
            bindFit();
            seats();
        }
        function laneTa() {
            if (g === 'rps') return `<div class="mn-tok ta" data-ta>${handTok()}</div>`;
            if (g === 'coin') return `<div class="mn-coinbox"><div class="mn-coin" data-coin style="transform:rotateY(${coinDeg}deg)"><div class="mn-cf">正</div><div class="mn-cb">反</div></div></div>`;
            return `<div class="mn-dbox" data-d1>${die(1, 'idle')}</div>`;
        }
        function laneMe() {
            if (g === 'rps') return `<div class="mn-tok me" data-me>${handTok()}</div>`;
            if (g === 'coin') return `<div class="mn-tok me guess" data-guess><i class="mn-ic q">?</i></div>`;
            return `<div class="mn-dbox" data-d0>${die(1, 'idle')}</div>`;
        }
        function ctrl() {
            if (g === 'rps') return Object.keys(HANDS).map(k => `<button type="button" class="mn-pick" data-rps="${k}">${svg(HANDS[k].s)}<span>${HANDS[k].n}</span></button>`).join('');
            if (g === 'coin') return `<button type="button" class="mn-pick wide" data-coin-g="1"><i class="mn-cm">正</i><span>猜正面</span></button><button type="button" class="mn-pick wide" data-coin-g="0"><i class="mn-cm b">反</i><span>猜反面</span></button>`;
            return `<button type="button" class="ga-btn mn-roll" data-roll>${svg(MODE_IC.dice)}<span>掷骰子</span></button>`;
        }

        function fit() {
            const a = el.querySelector('[data-arena]');
            if (!a) return;
            const W = a.clientWidth, H = a.clientHeight;
            const s = Math.round(api.clamp(Math.min(W * 0.34, (H - 64) / 2), 48, 132));
            a.style.setProperty('--s', s + 'px');
        }
        function bindFit() {
            if (ro) ro.disconnect();
            fit();
            const a = el.querySelector('[data-arena]');
            if (window.ResizeObserver && a) { ro = new ResizeObserver(() => { if (ok()) fit(); }); ro.observe(a); }
        }

        const setMsg = t => { const m = el.querySelector('[data-msg]'); if (m) { m.textContent = t; m.classList.remove('in'); void m.offsetWidth; m.classList.add('in'); } };
        function setScore(w) {
            const a = el.querySelector('[data-s0]'), b = el.querySelector('[data-s1]');
            if (a) a.textContent = sc[0];
            if (b) b.textContent = sc[1];
            const hit = w === 0 ? a : w === 1 ? b : null;
            if (hit) { hit.classList.remove('bump'); void hit.offsetWidth; hit.classList.add('bump'); }
            seats();
        }
        const lock = v => { el.querySelectorAll('[data-ctrl] button').forEach(b => { b.disabled = v; }); api.turn(v || over ? null : 'me'); };

        function reset(newG) {
            if (newG) g = newG;
            sc = [0, 0]; over = false; busy = false; hist = [];
            api.closeResult();
            render();
            api.turn('me');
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

        async function clash(meEl, taEl, w) {
            const ar = el.querySelector('[data-arena]');
            ar?.classList.add('clash');
            await api.sleep(260);
            if (!ok()) return false;
            ar?.classList.remove('clash');
            meEl?.classList.toggle('win', w === 0); meEl?.classList.toggle('lose', w === 1);
            taEl?.classList.toggle('win', w === 1); taEl?.classList.toggle('lose', w === 0);
            if (w < 0) { meEl?.classList.add('tie'); taEl?.classList.add('tie'); }
            return true;
        }
        const clearMarks = (...els) => els.forEach(x => x && x.classList.remove('win', 'lose', 'tie', 'pump', 'show'));

        async function playRps(k) {
            if (busy || over) return;
            busy = true; lock(true);
            const t = taRps();
            hist.push(k);
            const me = el.querySelector('[data-me]'), ta = el.querySelector('[data-ta]');
            clearMarks(me, ta);
            me.innerHTML = handTok('r'); ta.innerHTML = handTok('r');
            me.classList.add('pump'); ta.classList.add('pump');
            setMsg('石头——剪刀——布！');
            await api.sleep(1000);
            if (!ok()) return;
            me.classList.remove('pump'); ta.classList.remove('pump');
            me.innerHTML = handTok(k); ta.innerHTML = handTok(t);
            me.classList.add('show'); ta.classList.add('show');
            let w = -1;
            if (BEAT[k] === t) w = 0; else if (k !== t) w = 1;
            if (!await clash(me, ta, w)) return;
            if (w < 0) setMsg(`都出了${HANDS[k].n}，平局再来`);
            else if (w === 0) setMsg(`${HANDS[k].n}赢${HANDS[t].n}，你得一分`);
            else setMsg(`${HANDS[t].n}赢${HANDS[k].n}，${C} 得一分`);
            await point(w);
        }

        async function playCoin(guess) {
            if (busy || over) return;
            busy = true; lock(true);
            const res = Math.random() < 0.5 ? 1 : 0;
            const gu = el.querySelector('[data-guess]');
            clearMarks(gu);
            if (gu) gu.innerHTML = `<i class="mn-cm big${guess ? '' : ' b'}">${guess ? '正' : '反'}</i><span>猜${guess ? '正面' : '反面'}</span>`;
            setMsg(`${C} 把硬币抛了起来……`);
            const c = el.querySelector('[data-coin]');
            const base = Math.ceil(coinDeg / 360) * 360 + 1800;
            coinDeg = base + (res ? 0 : 180);
            c.parentElement.classList.remove('fly'); void c.offsetWidth;
            c.parentElement.classList.add('fly');
            c.style.transform = `rotateY(${coinDeg}deg)`;
            await api.sleep(1350);
            if (!ok()) return;
            c.parentElement.classList.remove('fly');
            const w = res === guess ? 0 : 1;
            gu?.classList.add(w === 0 ? 'win' : 'lose');
            c.parentElement.classList.toggle('win', w === 1);
            setTimeout(() => c.parentElement?.classList.remove('win'), 900);
            setMsg(`是${res ? '正面' : '反面'}！${w === 0 ? '猜中了，你得一分' : `猜错了，${C} 得一分`}`);
            await point(w);
        }

        async function playDice() {
            if (busy || over) return;
            busy = true; lock(true);
            const a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
            const d0 = el.querySelector('[data-d0]'), d1 = el.querySelector('[data-d1]');
            clearMarks(d0, d1);
            setMsg('骰子在转……');
            d0.classList.add('rolling'); d1.classList.add('rolling');
            for (let i = 0; i < 9; i++) {
                d0.innerHTML = die(1 + Math.floor(Math.random() * 6));
                d1.innerHTML = die(1 + Math.floor(Math.random() * 6));
                await api.sleep(85);
                if (!ok()) return;
            }
            d0.classList.remove('rolling'); d1.classList.remove('rolling');
            d0.innerHTML = die(a); d1.innerHTML = die(b);
            let w = -1;
            if (a > b) w = 0; else if (b > a) w = 1;
            if (!await clash(d0, d1, w)) return;
            if (w < 0) setMsg(`都是 ${a} 点，平局再掷`);
            else setMsg(`你 ${a} 点，${C} ${b} 点，${w === 0 ? '你得一分' : `${C} 得一分`}`);
            await point(w);
        }

        async function point(w) {
            if (w >= 0) sc[w]++;
            setScore(w);
            if (sc[0] >= 2 || sc[1] >= 2) { await api.sleep(650); if (ok()) await end(sc[0] >= 2); return; }
            if (w === 1 && sc[1] === 1 && sc[0] === 0) api.say(api.rnd(['先拿一分～', '嘿嘿，领先了。', '你要加油哦。']));
            else if (w === 0 && sc[0] === 1 && sc[1] === 0) api.say(api.rnd(['哎？被你抢先了。', '运气不错嘛。', '下一局我认真了。']));
            else if (sc[0] === 1 && sc[1] === 1 && w >= 0) api.say(api.rnd(['一比一，决胜局！', '最后一局，紧张吗？']));
            busy = false; lock(false);
        }

        const PUN_BOX = 'margin-top:4px;padding:14px 14px 12px;border-radius:16px;background:#f5f4f0;text-align:center';
        async function end(userWon) {
            over = true;
            api.turn(null);
            const all = rec(); const r = all[g] || { w: 0, l: 0 };
            if (userWon) r.w++; else r.l++;
            all[g] = r; api.store.set('rec', all);
            seats();
            const sub = `${GAMES[g].n} · ${sc[0]} : ${sc[1]} · 战绩 ${r.w} 胜 ${r.l} 负`;
            if (!userWon) {
                const P = () => api.rnd(PUNISH).replace(/TA/g, C);
                api.result({
                    win: false, title: '你输了', sub,
                    html: `<div style="${PUN_BOX}"><div style="font-size:11.5px;letter-spacing:.2em;color:#a39f96">惩 罚</div><div data-pun style="font-size:17px;font-weight:700;line-height:1.5;margin:6px 0 10px">${esc(P())}</div><button type="button" data-mn-swap style="height:30px;padding:0 14px;border-radius:999px;background:#fff;box-shadow:inset 0 0 0 1px #e2e1dc;font-size:12.5px;color:#55555a">换一条（只能换一次）</button></div>`,
                    again: () => reset(), againText: '再来一局',
                });
                const sh = el.closest('#ga_root')?.querySelector('.ga-sheet');
                const sw = sh && sh.querySelector('[data-mn-swap]');
                if (sw) sw.addEventListener('click', () => {
                    const pe = sh.querySelector('[data-pun]');
                    if (pe) { const cur = pe.textContent; let n = cur; for (let i = 0; i < 6 && n === cur; i++) n = P(); pe.textContent = n; }
                    sw.disabled = true; sw.textContent = '已经换过了';
                    api.say(api.rnd(['只能换一次哦。', '好吧，给你换一个。']));
                });
                api.say(api.rnd(TEASE));
                busy = false;
                return;
            }
            api.result({
                win: true, title: '你赢了', sub,
                html: `<div style="${PUN_BOX}"><div style="font-size:11.5px;letter-spacing:.2em;color:#a39f96">${esc(C)} 认罚</div><div data-admit style="font-size:15px;line-height:1.6;margin-top:6px"><span class="ga-dots"><i></i><i></i><i></i></span></div></div>`,
                again: () => reset(), againText: '再来一局',
            });
            api.think();
            busy = false;
            const t0 = await api.ai(`你刚刚在「${GAMES[g].n}」里以 ${sc[1]}:${sc[0]} 输给了${U}。说好输的人要受惩罚。用你自己的口吻认罚，说一句话：可以有点不服气或撒娇，也可以自己提一个温和的小惩罚并表示愿意做。40 字以内。`, { maxTokens: 150 });
            if (!ok()) return;
            const t = (t0 || '').trim() || api.rnd(ADMIT);
            const a = el.closest('#ga_root')?.querySelector('.ga-sheet [data-admit]');
            if (a) a.textContent = t;
            api.say(t);
        }

        el.addEventListener('click', e => {
            const tb = e.target.closest('[data-g]');
            if (tb) {
                if (busy && !over) return;
                if (tb.dataset.g === g && !over && sc[0] + sc[1] === 0) return;
                reset(tb.dataset.g);
                api.say(api.rnd(['这个我拿手。', '来吧，输了可要受罚哦。', `${GAMES[g].n}？好呀。`]));
                return;
            }
            const k = e.target.closest('[data-rps]');
            if (k) { playRps(k.dataset.rps); return; }
            const cg = e.target.closest('[data-coin-g]');
            if (cg) { playCoin(+cg.dataset.coinG); return; }
            if (e.target.closest('[data-roll]')) playDice();
        });

        reset('rps');
        api.say(api.rnd(['玩什么？输了要受罚的。', '来比一比，谁输谁受罚。', '三局两胜，不许赖皮。']));
        return () => { dead = true; if (ro) ro.disconnect(); };
    },
});
})();
