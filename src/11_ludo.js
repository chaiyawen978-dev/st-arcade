// 游戏厅 · 飞行棋（双人简化）：每人 2 架，28 格方形跑道，6 起飞、踩人送回家、刚好到终点；踩「真」格玩真心话。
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
        let pos, turn, phase, dice, movable, said, timers = [], truthQ = '';
        const rec = () => api.store.get('rec', { w: 0, l: 0 });

        el.innerHTML = `
<div class="ld-top">
  <span class="ga-pill"><i class="ld-dot u"></i>你</span>
  <span class="ld-st" data-st></span>
  <span class="ga-pill"><i class="ld-dot t"></i><span class="ld-nm">${esc(ta)}</span></span>
</div>
<div class="ld-stage"><svg class="ld-bd" viewBox="0 0 80 80" data-bd></svg></div>
<div class="ld-ctl">
  <div class="ld-die" data-die></div>
  <button type="button" class="ga-btn" data-a="roll">掷骰子</button>
</div>
<div class="ga-card ld-truth" data-truth hidden>
  <div class="ld-tq"><b>真心话</b><span data-q></span></div>
  <div class="ga-in"><input type="text" data-ans maxlength="120" placeholder="写下你的回答" autocomplete="off"><button type="button" class="ga-btn" data-a="ans">回答</button></div>
  <button type="button" class="ld-skip" data-a="skip">跳过</button>
</div>
<div class="ga-log ld-log" data-log></div>
<div class="ld-foot"><span class="ga-sub" data-rec></span><button type="button" class="ga-btn ghost ld-new" data-a="new">重新开始</button></div>`;
        const $ = s => el.querySelector(s);
        const bd = $('[data-bd]');
        const wait = ms => new Promise(r => { const t = setTimeout(r, ms * (window.__gaSpeed || 1)); timers.push(t); });
        const setSt = t => { $('[data-st]').textContent = t; };
        const showRec = () => { const r = rec(); $('[data-rec]').textContent = `战绩 ${r.w} 胜 · ${r.l} 负`; };
        const log = (cls, t) => {
            const box = $('[data-log]');
            box.appendChild(api.el(`<div class="ga-msg ${cls}">${esc(t)}</div>`));
            while (box.children.length > 16) box.firstChild.remove();
            box.scrollTop = box.scrollHeight;
        };
        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 90 });
            if (!api.alive()) return '';
            const s = t || api.rnd(fb); api.say(s); return s;
        };
        const absOf = (side, p) => (START[side] + p) % L;
        const other = s => s === 'u' ? 't' : 'u';

        /* ---------- 画 ---------- */
        const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
        const drawDie = v => {
            $('[data-die]').innerHTML = Array.from({ length: 9 }, (_, i) => `<i class="${v && PIPS[v].includes(i) ? 'on' : ''}"></i>`).join('');
            $('[data-die]').classList.toggle('six', v === 6);
        };
        let base = '';
        CELLS.forEach(([r, c], i) => {
            const x = c * 10, y = r * 10, tr = TRUTH.includes(i);
            const st = i === START.u ? ' su' : i === START.t ? ' st' : '';
            base += `<rect x="${x + .7}" y="${y + .7}" width="8.6" height="8.6" rx="2.2" class="ld-c${tr ? ' tr' : ''}${st}"/>`;
            if (tr) base += `<text x="${x + 5}" y="${y + 5.2}" class="ld-tt">真</text>`;
        });
        // 起点箭头
        base += '<text x="5" y="75.2" class="ld-tt">起</text><text x="75" y="5.2" class="ld-tt">起</text>';
        // 机库 & 终点
        base += `<rect x="12" y="52" width="22" height="16" rx="4" class="ld-hg"/><text x="23" y="66.3" class="ld-hl">你的机库</text>`;
        base += `<rect x="46" y="12" width="22" height="16" rx="4" class="ld-hg"/><text x="57" y="15.6" class="ld-hl">${esc(ta.length > 6 ? ta.slice(0, 6) + '…' : ta)}</text>`;
        base += `<circle cx="40" cy="40" r="10" class="ld-goal"/><text x="40" y="36.6" class="ld-hl">终点</text>`;

        function tokenAt(side, i, x, y, small) {
            const can = side === 'u' && phase === 'pick' && movable.includes(i);
            const r = small ? 2.6 : 3.2;
            return `<g class="ld-tk ${side}${can ? ' can' : ''}" data-tk="${i}" ${can ? 'role="button"' : ''}>
${can ? `<circle cx="${x}" cy="${y}" r="${r + 1.6}" class="ld-ring"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" class="ld-tb"/><text x="${x}" y="${y + .05}" class="ld-tn">${i + 1}</text>
${can ? `<circle cx="${x}" cy="${y}" r="5" class="ld-hit"/>` : ''}</g>`;
        }
        function draw() {
            let s = base;
            const fin = { u: 0, t: 0 };
            const onCell = {};
            for (const side of ['u', 't']) pos[side].forEach((p, i) => {
                if (p >= GOAL) fin[side]++;
                else if (p >= 0) (onCell[absOf(side, p)] = onCell[absOf(side, p)] || []).push([side, i]);
            });
            s += `<text x="40" y="43.6" class="ld-fc">${fin.u} : ${fin.t}</text>`;
            // 机库里的
            pos.u.forEach((p, i) => { if (p < 0) s += tokenAt('u', i, 18 + i * 10, 59); });
            pos.t.forEach((p, i) => { if (p < 0) s += tokenAt('t', i, 52 + i * 10, 21); });
            for (const k in onCell) {
                const [r, c] = CELLS[k], arr = onCell[k];
                arr.forEach(([side, i], j) => {
                    const off = arr.length > 1 ? (j - (arr.length - 1) / 2) * 3.2 : 0;
                    s += tokenAt(side, i, c * 10 + 5 + off, r * 10 + 5 + off * .5, arr.length > 1);
                });
            }
            bd.innerHTML = s;
            $('[data-a=roll]').disabled = !(turn === 'u' && phase === 'roll');
            $('[data-a=new]').disabled = !['roll', 'pick', 'over'].includes(phase);
        }

        /* ---------- 规则 ---------- */
        function canMove(side, i, d) {
            const p = pos[side][i];
            if (p >= GOAL) return false;
            if (p < 0) return d === 6;
            return p + d <= GOAL;
        }
        // 走一步，返回事件
        function doMove(side, i, d) {
            const ev = {};
            const p = pos[side][i];
            const np = p < 0 ? 0 : p + d;
            pos[side][i] = np;
            if (p < 0) ev.takeoff = true;
            if (np >= GOAL) { ev.finish = true; return ev; }
            const a = absOf(side, np), o = other(side);
            pos[o].forEach((q, j) => { if (q >= 0 && q < GOAL && absOf(o, q) === a) { pos[o][j] = -1; ev.hit = (ev.hit || 0) + 1; } });
            if (!ev.takeoff && TRUTH.includes(a)) ev.truth = true;
            return ev;
        }
        const won = side => pos[side].every(p => p >= GOAL);

        // 角色选哪架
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
            for (let k = 0; k < 6; k++) { drawDie(1 + Math.floor(Math.random() * 6)); await wait(55); if (!api.alive()) return 0; }
            const d = 1 + Math.floor(Math.random() * 6);
            drawDie(d);
            return d;
        }
        async function nextTurn(side) {
            if (!api.alive() || phase === 'over') return;
            turn = side;
            if (side === 'u') { phase = 'roll'; setSt('轮到你掷骰'); draw(); }
            else { phase = 'wait'; draw(); setSt(`${ta} 掷骰中`); await wait(550); if (api.alive()) taTurn(); }
        }
        async function userRoll() {
            if (turn !== 'u' || phase !== 'roll') return;
            phase = 'wait'; draw();
            dice = await rollAnim(); if (!dice) return;
            movable = [0, 1].filter(i => canMove('u', i, dice));
            if (!movable.length) {
                setSt(`掷出 ${dice}，没有能走的`);
                await wait(800);
                return nextTurn(dice === 6 ? 'u' : 't');
            }
            if (movable.length === 1 || (pos.u[0] === pos.u[1] && movable.length === 2)) return userMove(movable[0]);
            phase = 'pick'; setSt(`掷出 ${dice}，点一架飞机`); draw();
        }
        async function userMove(i) {
            phase = 'wait';
            const ev = doMove('u', i, dice);
            draw();
            await after('u', ev);
        }
        async function taTurn() {
            if (!api.alive() || phase === 'over') return;
            dice = await rollAnim(); if (!dice) return;
            const opts = [0, 1].filter(i => canMove('t', i, dice));
            if (!opts.length) {
                setSt(`${ta} 掷出 ${dice}，走不了`);
                await wait(800);
                return nextTurn(dice === 6 ? 't' : 'u');
            }
            setSt(`${ta} 掷出 ${dice}`);
            await wait(450); if (!api.alive()) return;
            const ev = doMove('t', aiPick(dice, opts), dice);
            draw();
            await after('t', ev);
        }
        async function after(side, ev) {
            if (!api.alive()) return;
            const who = side === 'u' ? '你' : ta;
            if (ev.hit) {
                log('sys', `${who}把对方的飞机撞回了机库`);
                api.say(side === 'u' ? api.rnd(['喂！我的飞机！', '你也太狠了吧……', '记住了，等着。']) : api.rnd(['抱歉啦，回家去吧～', '嘿嘿，撞到你了。', '这一下不是故意的……大概。']));
            } else if (ev.finish) log('sys', `${who}有一架飞机到达终点`);
            if (won(side)) return end(side);
            if (ev.truth) {
                if (side === 'u') await userTruth(); else await taTruth();
                if (!api.alive() || phase === 'over') return;
            }
            nearCheck();
            await wait(side === 't' ? 500 : 150);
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
                phase = 'truth'; setSt('真心话时间');
                const card = $('[data-truth]');
                card.hidden = false;
                $('[data-q]').textContent = '…';
                $('[data-ans]').value = '';
                $('[data-a=ans]').disabled = true;
                try { card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { /* ignore */ }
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
        let truthDone = null;
        async function answer(skip) {
            if (phase !== 'truth' || !truthDone) return;
            const a = $('[data-ans]').value.trim();
            if (!skip && !a) { api.toast('先写点什么吧'); return; }
            const done = truthDone; truthDone = null;
            $('[data-truth]').hidden = true;
            log('ta', truthQ);
            if (skip) {
                log('sys', '你跳过了这个问题');
                api.say(api.rnd(['哼，不说就不说。', '这么不想回答啊……下次可跑不掉。', '好吧，先放过你。']));
            } else {
                log('me', a);
                await talk(`你问${me}真心话「${truthQ}」，${me}回答：「${a}」。用你的口吻回应一句，30字内。`, FB_REPLY);
            }
            if (api.alive()) phase = 'wait';
            done();
        }
        async function taTruth() {
            setSt(`${ta} 踩到真心话`);
            api.think();
            const fb = api.rnd(FB_SELF);
            const j = await api.aiJSON(`飞行棋里你自己踩到了「真心话」格。给自己出一个关于${me}或你们关系的真心话问题，并坦白回答。格式：{"q":"问题","a":"你的回答（30字内）"}`, fb, { maxTokens: 160 });
            if (!api.alive()) return;
            const q = (j && j.q) || fb.q, a = (j && j.a) || fb.a;
            log('sys', `${ta} 的真心话：${q}`);
            log('ta', a);
            api.say(a);
            await wait(1200);
        }
        function end(side) {
            phase = 'over'; draw();
            const r = rec();
            if (side === 'u') r.w++; else r.l++;
            api.store.set('rec', r); showRec();
            setSt(side === 'u' ? '你赢了' : `${ta} 赢了`);
            $('[data-a=new]').textContent = '再来一局';
            $('[data-a=new]').classList.remove('ghost');
            if (side === 'u') talk(`飞行棋${me}赢了你。说一句不服气或认输的话，25字内。`, ['好吧，这局你赢了，再来！', '运气真好……下次我一定赢回来。']);
            else talk(`飞行棋你赢了${me}。说一句得意或者安慰的话，25字内。`, ['我先到啦！要不要再来一局？', '承让承让～下次让你先起飞。']);
        }
        function newGame() {
            timers.forEach(clearTimeout); timers = [];
            pos = { u: [-1, -1], t: [-1, -1] }; turn = 'u'; phase = 'roll'; dice = 0; movable = []; said = {};
            truthDone = null; $('[data-truth]').hidden = true; $('[data-log]').innerHTML = '';
            $('[data-a=new]').textContent = '重新开始'; $('[data-a=new]').classList.add('ghost');
            drawDie(0); draw(); showRec(); setSt('你先掷，6 点起飞');
            talk(`飞行棋开局了，规则：掷到6才能起飞，踩到「真」格要说真心话。跟${me}说一句开局的话，20字内。`, ['来吧，踩到真心话可不许耍赖。', '这次我要先到终点。', '掷个 6 给我看看？']);
        }

        bd.addEventListener('click', e => {
            const g = e.target.closest('[data-tk]');
            if (!g || phase !== 'pick' || !g.classList.contains('u')) return;
            const i = +g.dataset.tk;
            if (movable.includes(i)) userMove(i);
        });
        el.addEventListener('click', e => {
            const a = e.target.closest('[data-a]')?.dataset.a;
            if (a === 'roll') userRoll();
            else if (a === 'new') newGame();
            else if (a === 'ans') answer(false);
            else if (a === 'skip') answer(true);
        });
        $('[data-ans]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) answer(false); });

        el._t = () => ({ pos, turn, phase, dice, movable });
        newGame();
        return () => { timers.forEach(clearTimeout); timers = []; };
    },
});
})();
