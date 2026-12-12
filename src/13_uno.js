// 游戏厅 · UNO 一对一：108 张，跳过/反转(=跳过)/+2/变色/+4，喊 UNO（忘喊罚 2 张），角色本地 AI 出牌选色。
(function () {
'use strict';
if (!window.GA) return;

const COLORS = ['r', 'y', 'g', 'b'];
const CNAME = { r: '红', y: '黄', g: '绿', b: '蓝', w: '黑' };
function makeDeck() {
    const d = []; let id = 0;
    for (const c of COLORS) {
        d.push({ id: id++, c, v: '0' });
        for (let k = 0; k < 2; k++) {
            for (let n = 1; n <= 9; n++) d.push({ id: id++, c, v: String(n) });
            for (const v of ['skip', 'rev', '+2']) d.push({ id: id++, c, v });
        }
    }
    for (let k = 0; k < 4; k++) { d.push({ id: id++, c: 'w', v: 'wild' }); d.push({ id: id++, c: 'w', v: '+4' }); }
    return d; // 108
}
const ICON = {
    skip: '<circle cx="12" cy="12" r="7"/><path d="M7 17L17 7"/>',
    rev: '<path d="M7 9h9l-3-3M17 15H8l3 3"/>',
    wild: '',
};
function face(v) {
    if (v === 'skip' || v === 'rev') return `<svg viewBox="0 0 24 24" class="un-ic">${ICON[v]}</svg>`;
    if (v === 'wild') return '<i class="un-q"><b class="r"></b><b class="y"></b><b class="b"></b><b class="g"></b></i>';
    return `<span class="un-v">${v}</span>`;
}
const corner = v => v === 'skip' ? '⊘' : v === 'rev' ? '⇄' : v === 'wild' ? '' : v;

GA.reg({
    id: 'uno',
    name: 'UNO',
    desc: '同色或同数字，先出完赢',
    icon: '<rect x="3.5" y="5" width="10" height="14" rx="2"/><rect x="10.5" y="5" width="10" height="14" rx="2" transform="rotate(10 15.5 12)"/><path d="M7 10v3.5a1.5 1.5 0 0 0 3 0V10"/>',
    order: 13,
    _t: { makeDeck },
    mount(el, api) {
        const ta = api.char.name, me = api.user.name, esc = api.esc;
        let S = null, timers = [], firstU = true;
        const rec = () => api.store.get('rec', { w: 0, l: 0 });

        el.innerHTML = `
<div class="un-opp">
  <div class="un-who">${api.avatar('ta', 'un-av')}<div class="un-wt"><b>${esc(ta)}</b><span data-on></span></div></div>
  <div class="un-back" data-ob></div>
</div>
<div class="un-table">
  <button type="button" class="un-pile" data-a="draw" aria-label="抽牌"><span data-dn></span></button>
  <div class="un-top" data-top></div>
  <div class="un-cur" data-cur></div>
</div>
<div class="un-bar">
  <span class="un-st" data-st></span>
  <div class="un-btns" data-btns></div>
</div>
<div class="un-hand" data-hand></div>
<div class="un-foot"><span class="ga-sub" data-rec></span><button type="button" class="ga-btn ghost un-new" data-a="new">重新开始</button></div>`;
        const $ = s => el.querySelector(s);
        const wait = ms => new Promise(r => { const t = setTimeout(r, ms * (window.__gaSpeed || 1)); timers.push(t); });
        const setSt = t => { $('[data-st]').textContent = t; };
        const showRec = () => { const r = rec(); $('[data-rec]').textContent = `战绩 ${r.w} 胜 · ${r.l} 负`; };
        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 90 });
            if (!api.alive()) return;
            api.say(t || api.rnd(fb));
        };
        const cardHtml = (c, cls = '', attr = '') => `<div class="un-cd ${c.c} ${cls}" ${attr}><em>${corner(c.v)}</em>${face(c.v)}</div>`;

        /* ---------- 规则 ---------- */
        const top = () => S.disc[S.disc.length - 1];
        const playable = c => c.c === 'w' || c.c === S.color || c.v === top().v;
        function drawN(side, n) {
            const got = [];
            for (let i = 0; i < n; i++) {
                if (!S.deck.length) {
                    const t = S.disc.pop();
                    S.deck = api.shuffle(S.disc); S.disc = [t];
                    if (!S.deck.length) break;
                }
                const c = S.deck.pop(); S[side].push(c); got.push(c);
            }
            if (side === 'u' && S.u.length > 1) S.unoCalled = false;
            return got;
        }
        function bestColor(hand) {
            const n = { r: 0, y: 0, g: 0, b: 0 };
            hand.forEach(c => { if (c.c !== 'w') n[c.c]++; });
            const m = Math.max(...Object.values(n));
            return m ? api.rnd(COLORS.filter(c => n[c] === m)) : api.rnd(COLORS);
        }
        function aiChoose(hand) {
            const opts = hand.filter(playable);
            if (!opts.length) return null;
            const oppN = S.u.length;
            const per = { r: 0, y: 0, g: 0, b: 0 };
            hand.forEach(c => { if (c.c !== 'w') per[c.c]++; });
            let best = null, bv = -1e9;
            for (const c of opts) {
                let v = 0;
                if (c.v === '+4') v = oppN <= 2 ? 60 : opts.length === 1 ? 5 : -40;
                else if (c.v === 'wild') v = oppN <= 2 ? 8 : opts.length === 1 ? 4 : -20;
                else {
                    v = 10 + per[c.c] * 3;
                    if (/^\d$/.test(c.v)) v += +c.v / 3;
                    else v += oppN <= 3 ? 25 : 6;
                    if (c.v === '+2') v += oppN <= 3 ? 10 : 2;
                    if (c.c === S.color) v += 2;
                }
                v += Math.random();
                if (v > bv) { bv = v; best = c; }
            }
            return best;
        }

        /* ---------- 画 ---------- */
        function draw() {
            const my = S.turn === 'u' && (S.phase === 'play' || S.phase === 'drawn');
            $('[data-on]').textContent = `${S.t.length} 张${S.t.length === 1 ? ' · UNO' : ''}`;
            $('[data-ob]').innerHTML = Array.from({ length: Math.min(S.t.length, 12) }, () => '<i></i>').join('');
            $('[data-dn]').textContent = S.deck.length;
            $('[data-top]').innerHTML = cardHtml(top(), 'big');
            $('[data-cur]').innerHTML = `<i class="un-dot ${S.color}"></i>${CNAME[S.color]}色`;
            $('[data-a=draw]').disabled = !(my && S.phase === 'play');
            $('[data-hand]').innerHTML = S.u.map((c, i) => {
                const ok = my && (S.phase === 'drawn' ? c === S.drawn : playable(c));
                return cardHtml(c, (my ? (ok ? 'ok' : 'dim') : '') + (c === S.drawn && S.phase === 'drawn' ? ' new' : ''), `data-i="${i}" role="button"`);
            }).join('');
            const b = $('[data-btns]');
            const unoBtn = `<button type="button" class="ga-btn ${S.grace ? 'hot' : 'ghost'}" data-a="uno"${(S.grace || (my && S.u.length === 2 && !S.unoCalled)) ? '' : ' disabled'}>${S.unoCalled ? '已喊 UNO' : '喊 UNO'}</button>`;
            if (S.phase === 'color') b.innerHTML = COLORS.map(c => `<button type="button" class="un-pick ${c}" data-col="${c}">${CNAME[c]}</button>`).join('');
            else if (S.phase === 'drawn' && S.turn === 'u') b.innerHTML = `<button type="button" class="ga-btn ghost" data-a="keep">不出</button>${unoBtn}<button type="button" class="ga-btn" data-a="playdrawn">出这张</button>`;
            else if (S.phase === 'over') b.innerHTML = '<button type="button" class="ga-btn" data-a="new">再来一局</button>';
            else b.innerHTML = `<button type="button" class="ga-btn ghost" data-a="draw"${my && S.phase === 'play' ? '' : ' disabled'}>抽一张</button>${unoBtn}`;
            $('[data-a=new].un-new').disabled = S.phase !== 'over' && S.turn !== 'u';
            $('[data-a=new].un-new').hidden = S.phase === 'over';
        }

        /* ---------- 流程 ---------- */
        function newGame() {
            timers.forEach(clearTimeout); timers = [];
            const deck = api.shuffle(makeDeck());
            S = { deck, disc: [], u: [], t: [], color: 'r', turn: firstU ? 'u' : 't', phase: 'play', drawn: null, unoCalled: false, grace: false, said: {}, pendingWild: null };
            firstU = !firstU;
            for (let i = 0; i < 7; i++) { S.u.push(S.deck.pop()); S.t.push(S.deck.pop()); }
            // 翻第一张数字牌
            let i = S.deck.length - 1;
            while (!/^\d$/.test(S.deck[i].v)) i--;
            const f = S.deck.splice(i, 1)[0];
            S.disc.push(f); S.color = f.c;
            showRec();
            draw();
            talk(`UNO 一对一开局了，${S.turn === 'u' ? me + '先出' : '你先出'}。说一句开局的话，20字内。`, ['来吧，看谁先喊 UNO。', '这次我可要赢你。', '+4 准备好了吗？']);
            startTurn();
        }
        function startTurn() {
            if (S.phase === 'over') return;
            S.drawn = null;
            if (S.turn === 'u') {
                S.phase = 'play';
                setSt(S.u.some(playable) ? '轮到你：出一张，或抽一张' : '没有能出的，抽一张吧');
                draw();
            } else {
                S.phase = 'wait'; setSt(`${ta} 出牌中…`); draw();
                wait(700 + Math.random() * 400).then(() => { if (api.alive()) taTurn(); });
            }
        }
        async function taTurn() {
            if (S.phase === 'over') return;
            let c = aiChoose(S.t);
            if (!c) {
                const [d] = drawN('t', 1);
                setSt(`${ta} 抽了一张`); draw();
                await wait(600); if (!api.alive()) return;
                if (d && playable(d)) c = d;
                else return pass('t');
            }
            const col = c.c === 'w' ? bestColor(S.t.filter(x => x !== c)) : null;
            playCard('t', c, col);
        }
        function pass(side) {
            S.turn = side === 'u' ? 't' : 'u';
            startTurn();
        }
        async function playCard(side, c, col) {
            const h = S[side];
            h.splice(h.indexOf(c), 1);
            S.disc.push(c);
            S.color = c.c === 'w' ? col : c.c;
            S.drawn = null;
            const other = side === 'u' ? 't' : 'u';
            const who = side === 'u' ? '你' : ta;
            let msg = `${who}出了 ${c.c === 'w' ? '' : CNAME[c.c]}${c.v === 'skip' ? '跳过' : c.v === 'rev' ? '反转' : c.v === 'wild' ? '变色' : c.v}`;
            if (c.c === 'w') msg += `，变成${CNAME[col]}色`;
            S.phase = 'wait';
            setSt(msg); draw();
            if (!h.length) return end(side);
            // 喊 UNO
            if (h.length === 1) {
                if (side === 't') {
                    api.say('UNO！');
                    if (!S.said.t) {
                        S.said.t = 1;
                        later(() => talk(`UNO 里你只剩最后一张牌了，马上要赢${me}，得意地说一句，20字内。`, ['最后一张啦，你拦得住吗？', '嘿嘿，我要赢了哦。']), 900);
                    }
                } else if (!S.unoCalled) {
                    S.grace = true; setSt('只剩一张了！快喊 UNO'); draw();
                    await wait(1700); if (!api.alive()) return;
                    if (S.grace) {
                        S.grace = false;
                        drawN('u', 2);
                        api.toast('忘喊 UNO，罚抽 2 张');
                        api.say(api.rnd(['抓到了！没喊 UNO，罚两张～', '你忘喊 UNO 啦，罚！']));
                    }
                    draw();
                }
                if (side === 'u' && S.u.length === 1 && !S.said.u) {
                    S.said.u = 1;
                    talk(`UNO 里${me}只剩最后一张牌了，你有点慌，说一句，20字内。`, ['等等！你怎么就剩一张了！', '不行不行，我要拦住你。']);
                }
            }
            let next = other;
            if (c.v === 'skip' || c.v === 'rev') next = side;
            else if (c.v === '+2' || c.v === '+4') {
                const n = c.v === '+2' ? 2 : 4;
                drawN(other, n);
                next = side;
                if (side === 't') api.say(api.rnd(c.v === '+4' ? ['+4，接好～', '不好意思，再抽四张吧。'] : ['+2，拿去。', '抽两张吧～']));
                else api.say(api.rnd(['……你好狠。', '又让我抽牌！', '记住了。']));
            }
            await wait(side === 'u' ? 250 : 400); if (!api.alive()) return;
            S.turn = next;
            startTurn();
        }
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms); timers.push(t); };
        function end(side) {
            S.phase = 'over'; S.grace = false;
            const r = rec();
            if (side === 'u') r.w++; else r.l++;
            api.store.set('rec', r); showRec();
            setSt(side === 'u' ? '你赢了！' : `${ta} 赢了`);
            draw();
            if (side === 'u') talk(`UNO 一对一${me}先出完牌赢了你。说一句不服或认输的话，25字内。`, ['好吧，你赢了，再来一把！', '可恶……下次我一定赢。']);
            else talk(`UNO 一对一你先出完牌赢了${me}。说一句得意或安慰的话，25字内。`, ['我赢啦～再来一局？', '承让承让，下把让你先出。']);
        }
        function userPlay(c) {
            if (c.c === 'w') { S.pendingWild = c; S.phase = 'color'; setSt('选一个颜色'); draw(); return; }
            playCard('u', c);
        }

        /* ---------- 交互 ---------- */
        el.addEventListener('click', e => {
            if (!S) return;
            const col = e.target.closest('[data-col]');
            if (col && S.phase === 'color') { const c = S.pendingWild; S.pendingWild = null; playCard('u', c, col.dataset.col); return; }
            const cd = e.target.closest('[data-i]');
            if (cd && S.turn === 'u') {
                const c = S.u[+cd.dataset.i];
                if (!c) return;
                if (S.phase === 'play' && playable(c)) userPlay(c);
                else if (S.phase === 'drawn' && c === S.drawn) userPlay(c);
                else if (S.phase === 'play') api.toast(`要出${CNAME[S.color]}色，或者 ${corner(top().v) || '变色牌'}`);
                return;
            }
            const a = e.target.closest('[data-a]')?.dataset.a;
            if (!a) return;
            if (a === 'new') { if (S.phase === 'over' || S.turn === 'u') newGame(); }
            else if (a === 'uno') {
                if (S.grace) { S.grace = false; S.unoCalled = true; api.say(api.rnd(['哼，被你喊到了。', '反应挺快嘛。'])); draw(); }
                else if (S.turn === 'u' && S.u.length === 2) { S.unoCalled = true; api.toast('UNO！'); draw(); }
            } else if (a === 'draw' && S.turn === 'u' && S.phase === 'play') {
                const [d] = drawN('u', 1);
                if (d && playable(d)) { S.drawn = d; S.phase = 'drawn'; setSt('抽到一张能出的：出，还是留着？'); draw(); }
                else { setSt('抽了一张，出不了'); draw(); S.phase = 'wait'; wait(600).then(() => { if (api.alive()) pass('u'); }); }
            } else if (a === 'playdrawn' && S.phase === 'drawn' && S.drawn) userPlay(S.drawn);
            else if (a === 'keep' && S.phase === 'drawn') pass('u');
        });

        el._t = () => S && { phase: S.phase, turn: S.turn, u: S.u.map(c => c.c + c.v), t: S.t.length, color: S.color, top: top().c + top().v, grace: S.grace, deck: S.deck.length, total: S.deck.length + S.disc.length + S.u.length + S.t.length + (S.pendingWild ? 0 : 0) };
        el._rig = f => { f(S); draw(); };
        newGame();
        return () => { timers.forEach(clearTimeout); timers = []; };
    },
});
})();
