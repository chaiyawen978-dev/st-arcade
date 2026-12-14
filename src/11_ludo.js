// 游戏厅 · 飞行棋（双人简化）：每人 2 架，28 格方形跑道，6 起飞（6 点再掷）、踩人送回家、刚好回到起点算到达；踩「真」格玩真心话。
// v1.1：跑道撑满舞台、骰子滚动、飞机一格一格飞；名牌交给外壳座位；结局用 api.result。
(function () {
'use strict';
if (!window.GA) return;

const L = 28, GOAL = 28;
const START = { u: 0, t: 14 };
const TRUTH = [4, 9, 18, 23, 11, 25];
// 跑道坐标：8×8 外圈，从左下角往上 → 顶边往右 → 右边往下 → 底边往左
const CELLS = [];
for (let i = 0; i < 8; i++) CELLS.push([7 - i, 0]);
for (let i = 1; i < 8; i++) CELLS.push([0, i]);
for (let i = 1; i < 8; i++) CELLS.push([i, 7]);
for (let i = 6; i >= 1; i--) CELLS.push([7, i]);
// 每格朝向（飞机头的方向）
const DIR = CELLS.map((_, i) => i < 7 ? 0 : i < 14 ? 90 : i < 21 ? 180 : 270);
const COL = { u: '#5f8f74', t: '#c27b55' };

const FB_Q = [
    '最近一次因为我而开心是什么时候？', '你第一次见我时的印象是什么？', '有没有一件事一直想跟我说却没说？',
    '你觉得我最可爱的地方是哪里？', '如果明天放假，你最想和我做什么？', '你偷偷在意过我的哪句话？',
    '最近有什么让你睡不着的事？', '你最怕我对你说哪句话？', '你会怎么形容我们现在的关系？', '说一个你没告诉过别人的小习惯。',
];
const FB_SELF = [
    { q: '有没有偷偷想过对方？', a: '……有。行了吧，别笑。' },
    { q: '最近最开心的事？', a: '大概就是现在，和你一起玩这个。' },
    { q: '有什么一直没说出口的话？', a: '其实每次你找我，我都挺高兴的。' },
    { q: '最怕什么？', a: '怕你哪天突然不理我了。' },
];
const FB_REPLY = ['嗯，我记住了。', '原来是这样啊……', '你这么说，我有点开心。', '真的假的？那我信你一次。', '好吧，这个回答我收下了。'];

const PLANE = 'M0 -3.3L.75 -1.1L3.3 .55V1.35L.75 .7L.55 2.4L1.45 3.05V3.6L0 3.2L-1.45 3.6V3.05L-.55 2.4L-.75 .7L-3.3 1.35V.55L-.75 -1.1Z';
const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/* 座位信息位：两架飞机，到达的实心 */
const planesInfo = (side, fin) => `<span style="display:inline-flex;gap:3px;align-items:center">${[0, 1].map(i => `<svg viewBox="-4 -4 8 8" style="width:18px;height:18px;display:block"><path d="${PLANE}" fill="${i < fin ? COL[side] : 'none'}" stroke="${COL[side]}" stroke-width=".55" stroke-linejoin="round"/></svg>`).join('')}</span>`;

GA.reg({
    id: 'ludo',
    name: '飞行棋',
    desc: '掷骰起飞，踩格说真心话',
    icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><rect x="8" y="8" width="8" height="8" rx="1.5"/><circle cx="6" cy="18" r="1" fill="currentColor"/><path d="M12 10.3v3.4M10.3 12h3.4"/>',
    order: 11,
    _t: { CELLS, TRUTH },
    mount(el, api) {
        const ta = api.char.name, me = api.user.name;
        const esc = api.esc;
        let pos, turn, phase, dice, movable, said, timers = [], truthQ = '', truthDone = null, gen = 0;
        const rec = () => api.store.get('rec', { w: 0, l: 0 });

        el.innerHTML = `
<div class="fj-table" data-tb>
  <div class="fj-board" data-board>
    <svg class="fj-bd" viewBox="0 0 80 80" data-bd></svg>
    <button type="button" class="fj-die" data-a="roll" aria-label="掷骰子"><span class="fj-dc" data-die></span></button>
  </div>
  <button type="button" class="fj-rule" data-a="rule">规则</button>
  <div class="fj-tip" data-tip hidden>掷到 6 才能起飞，掷 6 再掷一次。<br>落到对方飞机上，把它撞回机库。<br>踩到「真」格说一句真心话。<br>两架飞机都绕一圈回到起点就赢。</div>
  <div class="fj-truth" data-truth hidden>
    <div class="fj-tq"><b>真心话</b><span data-q></span></div>
    <div class="fj-tin"><input type="text" data-ans maxlength="120" placeholder="写下你的回答" autocomplete="off"><button type="button" class="ga-btn" data-a="ans">回答</button></div>
    <button type="button" class="fj-skip" data-a="skip">跳过这题</button>
  </div>
</div>
<div class="fj-act"><button type="button" class="ga-btn" data-a="roll">掷骰子</button></div>`;
        const $ = s => el.querySelector(s);
        const bd = $('[data-bd]'), tb = $('[data-tb]'), board = $('[data-board]');
        const wait = ms => new Promise(r => { const t = setTimeout(r, ms * (window.__gaSpeed || 1)); timers.push(t); });
        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 90 });
            if (!api.alive()) return '';
            const s = t || api.rnd(fb); api.say(s); return s;
        };
        const absOf = (side, p) => (START[side] + p) % L;
        const other = s => s === 'u' ? 't' : 'u';
        const seatOf = s => s === 'u' ? 'me' : 'ta';
        const status = (side, t) => { api.sub(seatOf(side), t || ''); if (side) api.sub(seatOf(other(side)), ''); };

        /* ---------- 尺寸 ---------- */
        const fit = () => {
            const P = el.parentElement ? el.parentElement.clientHeight : 400;
            el.classList.toggle('fj-short', P < 300);
            const W = tb.clientWidth, H = tb.clientHeight;
            if (!W || !H) return;
            const s = Math.max(140, Math.floor(Math.min(W, H) - 16));
            board.style.width = board.style.height = s + 'px';
            const d = $('.fj-die'); d.style.setProperty('width', Math.round(s * .2) + 'px', 'important'); d.style.setProperty('height', Math.round(s * .2) + 'px', 'important');
        };
        const ro = new ResizeObserver(fit); ro.observe(tb); ro.observe(el);

        /* ---------- 底板 ---------- */
        let base = '<rect x="0" y="0" width="80" height="80" rx="5" class="fj-bg"/>';
        base += '<rect x="11" y="11" width="58" height="58" rx="4" class="fj-in"/>';
        base += '<rect x="12.5" y="12.5" width="25" height="25" rx="3" class="fj-yd y"/><rect x="42.5" y="12.5" width="25" height="25" rx="3" class="fj-yd t"/><rect x="12.5" y="42.5" width="25" height="25" rx="3" class="fj-yd u"/><rect x="42.5" y="42.5" width="25" height="25" rx="3" class="fj-yd b"/>';
        CELLS.forEach(([r, c], i) => {
            const x = c * 10, y = r * 10, tr = TRUTH.includes(i);
            const st = i === START.u ? ' su' : i === START.t ? ' st' : '';
            base += `<rect x="${x + .8}" y="${y + .8}" width="8.4" height="8.4" rx="2.2" class="fj-c${tr ? ' tr' : ''}${st}"/>`;
            if (tr) base += `<text x="${x + 5}" y="${y + 5.3}" class="fj-tt">真</text>`;
        });
        base += '<text x="5" y="75.3" class="fj-tt w">起</text><text x="75" y="5.3" class="fj-tt w">起</text>';
        // 方向小箭头
        base += '<path d="M3.6 66.5l1.4-1.6 1.4 1.6M13.5 3.6l1.6 1.4-1.6 1.4M76.4 13.5l-1.4 1.6-1.4-1.6M66.5 76.4l-1.6-1.4 1.6-1.4" class="fj-arw"/>';
        // 机库
        base += '<rect x="14" y="52" width="23" height="14" rx="3.5" class="fj-hg u"/><text x="25.5" y="50.2" class="fj-hl">机库</text>';
        base += '<rect x="43" y="14" width="23" height="14" rx="3.5" class="fj-hg t"/><text x="54.5" y="32.6" class="fj-hl">机库</text>';
        base += '<g data-tk></g>';
        bd.innerHTML = base;
        const tkG = bd.querySelector('[data-tk]');
        // 4 架飞机，常驻节点，用 transform 过渡移动
        const TK = {};
        for (const side of ['u', 't']) for (const i of [0, 1]) {
            const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('class', `fj-tk ${side}`);
            g.dataset.side = side; g.dataset.i = i;
            g.innerHTML = `<circle r="6" class="fj-hit"/><circle r="4.9" class="fj-ring"/><g class="fj-hop"><circle cy=".45" r="3.7" class="fj-sh"/><circle r="3.7" class="fj-tb" fill="${COL[side]}"/><path d="${PLANE}" class="fj-pl" transform="scale(.72)"/></g>`;
            tkG.appendChild(g);
            TK[side + i] = g;
        }

        /* ---------- 画 ---------- */
        const drawDie = (v, rolling) => {
            const d = $('[data-die]');
            d.innerHTML = Array.from({ length: 9 }, (_, i) => `<i class="${v && PIPS[v].includes(i) ? 'on' : ''}"></i>`).join('');
            d.classList.toggle('six', v === 6 && !rolling);
        };
        function place(side, i, p, hop) {
            const g = TK[side + i];
            let x, y, rot = 0, sc = 1;
            if (p < 0) { x = side === 'u' ? 20 + i * 11 : 49 + i * 11; y = side === 'u' ? 59 : 21; rot = side === 'u' ? 0 : 180; }
            else if (p >= GOAL) { x = side === 'u' ? 20 + i * 11 : 49 + i * 11; y = side === 'u' ? 59 : 21; rot = 0; g.classList.add('fin'); }
            else {
                const a = absOf(side, p), [r, c] = CELLS[a];
                x = c * 10 + 5; y = r * 10 + 5; rot = DIR[a];
                // 同格叠放
                const mates = [];
                for (const s of ['u', 't']) pos[s].forEach((q, j) => { if (q >= 0 && q < GOAL && absOf(s, q) === a) mates.push(s + j); });
                if (mates.length > 1) { const k = mates.indexOf(side + i); x += (k - (mates.length - 1) / 2) * 3.4; y += (k - (mates.length - 1) / 2) * 1.6; sc = .82; }
            }
            if (p < GOAL) g.classList.remove('fin');
            g.style.transform = `translate(${x}px,${y}px) scale(${sc})`;
            g.querySelector('.fj-pl').setAttribute('transform', `rotate(${rot}) scale(.72)`);
            if (hop) { const h = g.querySelector('.fj-hop'); h.classList.remove('go'); void h.getBoundingClientRect(); h.classList.add('go'); }
        }
        function draw() {
            for (const side of ['u', 't']) pos[side].forEach((p, i) => {
                place(side, i, p);
                const can = side === 'u' && phase === 'pick' && movable.includes(i);
                TK[side + i].classList.toggle('can', can);
            });
            const fin = s => pos[s].filter(p => p >= GOAL).length;
            api.info('me', planesInfo('u', fin('u')));
            api.info('ta', planesInfo('t', fin('t')));
            const myRoll = turn === 'u' && phase === 'roll';
            el.querySelectorAll('[data-a=roll]').forEach(b => { b.disabled = !myRoll; });
            $('.fj-die').classList.toggle('ready', myRoll);
        }

        /* ---------- 规则 ---------- */
        function canMove(side, i, d) {
            const p = pos[side][i];
            if (p >= GOAL) return false;
            if (p < 0) return d === 6;
            return p + d <= GOAL;
        }
        // 一格一格飞过去，最后结算
        async function doMove(side, i, d) {
            const ev = {};
            const p = pos[side][i];
            const my = gen;
            if (p < 0) { pos[side][i] = 0; ev.takeoff = true; place(side, i, 0, true); await wait(260); }
            else {
                for (let k = 1; k <= d; k++) {
                    pos[side][i] = p + k;
                    place(side, i, p + k, true);
                    await wait(190);
                    if (!api.alive() || my !== gen) return null;
                }
            }
            const np = pos[side][i];
            if (np >= GOAL) { ev.finish = true; draw(); return ev; }
            const a = absOf(side, np), o = other(side);
            pos[o].forEach((q, j) => { if (q >= 0 && q < GOAL && absOf(o, q) === a) { pos[o][j] = -1; ev.hit = (ev.hit || 0) + 1; TK[o + j].classList.add('bump'); setTimeout(() => TK[o + j].classList.remove('bump'), 500); } });
            if (!ev.takeoff && TRUTH.includes(a)) ev.truth = true;
            draw();
            return ev;
        }
        const won = side => pos[side].every(p => p >= GOAL);

        function aiPick(d, opts) {
            let best = opts[0], bv = -1e9;
            const threatTo = (a) => pos.u.some(q => q >= 0 && q < GOAL && (() => { const qa = absOf('u', q); const dist = (a - qa + L) % L; return dist >= 1 && dist <= 6; })());
            for (const i of opts) {
                const p = pos.t[i];
                let v = 0;
                const np = p < 0 ? 0 : p + d;
                if (np >= GOAL) v += 90;
                else {
                    const a = absOf('t', np);
                    if (pos.u.some(q => q >= 0 && q < GOAL && absOf('u', q) === a)) v += 120;
                    if (threatTo(a)) v -= 30;
                    if (p >= 0 && threatTo(absOf('t', p))) v += 25;
                    if (TRUTH.includes(a)) v += 4;
                    v += np * 0.8;
                }
                if (p < 0) v += pos.t.some(q => q >= 0 && q < GOAL) ? 35 : 70;
                v += Math.random() * 3;
                if (v > bv) { bv = v; best = i; }
            }
            return best;
        }

        /* ---------- 流程 ---------- */
        async function rollAnim() {
            const die = $('.fj-die');
            die.classList.remove('roll'); void die.offsetWidth; die.classList.add('roll');
            for (let k = 0; k < 8; k++) { drawDie(1 + Math.floor(Math.random() * 6), true); await wait(60); if (!api.alive()) return 0; }
            const d = 1 + Math.floor(Math.random() * 6);
            drawDie(d);
            die.classList.remove('roll');
            return d;
        }
        async function nextTurn(side) {
            if (!api.alive() || phase === 'over') return;
            turn = side; api.turn(seatOf(side));
            if (side === 'u') { phase = 'roll'; status('u', dice === 6 && turn === 'u' && pos.u.some(p => p >= 0) ? '再掷一次' : '轮到你掷骰'); draw(); }
            else { phase = 'wait'; draw(); status('t', '掷骰中…'); await wait(500); if (api.alive()) taTurn(); }
        }
        async function userRoll() {
            if (turn !== 'u' || phase !== 'roll') return;
            phase = 'wait'; draw();
            dice = await rollAnim(); if (!dice) return;
            movable = [0, 1].filter(i => canMove('u', i, dice));
            if (!movable.length) {
                status('u', `掷出 ${dice}，走不了`);
                await wait(800);
                return nextTurn(dice === 6 ? 'u' : 't');
            }
            if (movable.length === 1 || (pos.u[0] === pos.u[1] && movable.length === 2)) return userMove(movable[0]);
            phase = 'pick'; status('u', `掷出 ${dice}，点一架飞机`); draw();
        }
        async function userMove(i) {
            phase = 'wait'; draw();
            status('u', `掷出 ${dice}`);
            const ev = await doMove('u', i, dice);
            if (ev) await after('u', ev);
        }
        async function taTurn() {
            if (!api.alive() || phase === 'over') return;
            dice = await rollAnim(); if (!dice) return;
            const opts = [0, 1].filter(i => canMove('t', i, dice));
            if (!opts.length) {
                status('t', `掷出 ${dice}，走不了`);
                await wait(800);
                return nextTurn(dice === 6 ? 't' : 'u');
            }
            status('t', `掷出 ${dice}`);
            await wait(380); if (!api.alive()) return;
            const ev = await doMove('t', aiPick(dice, opts), dice);
            if (ev) await after('t', ev);
        }
        async function after(side, ev) {
            if (!api.alive()) return;
            if (ev.hit) api.say(side === 'u' ? api.rnd(['喂！我的飞机！', '你也太狠了吧……', '记住了，等着。']) : api.rnd(['抱歉啦，回家去吧～', '嘿嘿，撞到你了。', '这一下不是故意的……大概。']));
            else if (ev.finish) status(side, '一架飞机到达');
            if (won(side)) return end(side);
            if (ev.truth) {
                if (side === 'u') await userTruth(); else await taTruth();
                if (!api.alive() || phase === 'over') return;
            }
            nearCheck();
            await wait(side === 't' ? 450 : 150);
            nextTurn(dice === 6 ? side : other(side));
        }
        function nearCheck() {
            const close = s => pos[s].filter(p => p >= 20).length === 2 || (pos[s].some(p => p >= GOAL) && pos[s].some(p => p >= 18));
            if (!said.u && close('u')) {
                said.u = 1;
                talk(`飞行棋里${me}的两架飞机都快到终点了，你有点急，说一句话，20字内。`, ['等等，你怎么这么快！', '别急着赢嘛，等等我。', '不行，我得追上去。']);
            } else if (!said.t && close('t')) {
                said.t = 1;
                talk(`飞行棋里你的飞机快到终点了，${me}还落后，你得意地说一句，20字内。`, ['我快到啦，你要加油哦。', '看来这局是我的了。', '追不上我了吧？']);
            }
        }
        function userTruth() {
            return new Promise(async res => {
                phase = 'truth'; status('u', '真心话时间');
                const card = $('[data-truth]');
                card.hidden = false;
                $('[data-q]').textContent = '…';
                $('[data-ans]').value = '';
                $('[data-a=ans]').disabled = true;
                api.think();
                let q = await api.ai(`飞行棋里${me}踩到了「真心话」格。你向${me}提一个真心话问题（符合你们的关系，有点心动或有趣），只输出问题本身，30字内。`, { maxTokens: 80 });
                if (!api.alive()) return res();
                q = (q || api.rnd(FB_Q)).replace(/^["“「]|["”」]$/g, '');
                truthQ = q;
                api.say(q);
                $('[data-q]').textContent = q;
                $('[data-a=ans]').disabled = false;
                truthDone = res;
                try { $('[data-ans]').focus({ preventScroll: true }); } catch (e) { /* ignore */ }
            });
        }
        async function answer(skip) {
            if (phase !== 'truth' || !truthDone) return;
            const a = $('[data-ans]').value.trim();
            if (!skip && !a) { api.toast('先写点什么吧'); return; }
            const done = truthDone; truthDone = null;
            phase = 'wait';
            $('[data-a=ans]').disabled = true;
            $('[data-truth]').hidden = true;
            if (skip) api.say(api.rnd(['哼，不说就不说。', '这么不想回答啊……下次可跑不掉。', '好吧，先放过你。']));
            else await talk(`你问${me}真心话「${truthQ}」，${me}回答：「${a}」。用你的口吻回应一句，30字内。`, FB_REPLY);
            done();
        }
        async function taTruth() {
            status('t', '踩到真心话');
            api.think();
            const fb = api.rnd(FB_SELF);
            const j = await api.aiJSON(`飞行棋里你自己踩到了「真心话」格。给自己出一个关于${me}或你们关系的真心话问题，并坦白回答。格式：{"q":"问题","a":"你的回答（30字内）"}`, fb, { maxTokens: 160 });
            if (!api.alive()) return;
            const q = (j && j.q) || fb.q, a = (j && j.a) || fb.a;
            api.say(`【${q}】${a}`);
            await wait(1500);
        }
        function end(side) {
            phase = 'over'; draw(); api.turn(null); status(null);
            api.sub('me', ''); api.sub('ta', '');
            const r = rec();
            if (side === 'u') r.w++; else r.l++;
            api.store.set('rec', r);
            if (side === 'u') talk(`飞行棋${me}赢了你。说一句不服气或认输的话，25字内。`, ['好吧，这局你赢了，再来！', '运气真好……下次我一定赢回来。']);
            else talk(`飞行棋你赢了${me}。说一句得意或者安慰的话，25字内。`, ['我先到啦！要不要再来一局？', '承让承让～下次让你先起飞。']);
            const t = setTimeout(() => {
                if (!api.alive()) return;
                api.result({
                    win: side === 'u',
                    title: side === 'u' ? '两架都到了，你赢了' : `${ta} 先到终点`,
                    sub: `战绩 ${r.w} 胜 ${r.l} 负`,
                    again: newGame,
                });
            }, 700); timers.push(t);
        }
        function newGame() {
            timers.forEach(clearTimeout); timers = []; gen++;
            pos = { u: [-1, -1], t: [-1, -1] }; turn = 'u'; phase = 'roll'; dice = 0; movable = []; said = {};
            truthDone = null; $('[data-truth]').hidden = true; $('[data-tip]').hidden = true;
            drawDie(6); draw(); fit();
            api.turn('me'); status('u', '掷到 6 起飞');
            talk(`飞行棋开局了，规则：掷到6才能起飞，踩到「真」格要说真心话。跟${me}说一句开局的话，20字内。`, ['来吧，踩到真心话可不许耍赖。', '这次我要先到终点。', '掷个 6 给我看看？']);
        }

        bd.addEventListener('click', e => {
            const g = e.target.closest('.fj-tk');
            if (!g || phase !== 'pick' || g.dataset.side !== 'u') return;
            const i = +g.dataset.i;
            if (movable.includes(i)) userMove(i);
        });
        el.addEventListener('click', e => {
            const a = e.target.closest('[data-a]')?.dataset.a;
            if (a === 'roll') userRoll();
            else if (a === 'ans') answer(false);
            else if (a === 'skip') answer(true);
            else if (a === 'rule') $('[data-tip]').hidden = !$('[data-tip]').hidden;
            else if (!e.target.closest('[data-tip]')) $('[data-tip]').hidden = true;
        });
        $('[data-ans]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) answer(false); });

        el._t = () => ({ pos, turn, phase, dice, movable });
        newGame();
        return () => { timers.forEach(clearTimeout); timers = []; gen++; ro.disconnect(); };
    },
});
})();
