// 游戏厅 · UNO 一对一：108 张，跳过/反转(=跳过)/+2/变色/+4，喊 UNO（忘喊罚 2 张），角色本地 AI 出牌选色。
// v1.1：牌桌布局（对方牌背在上、牌堆和弃牌在中、手牌扇形在下），名牌/剩余张数交给外壳座位，结局用 api.result。
(function () {
'use strict';
if (!window.GA) return;

const COLORS = ['r', 'y', 'g', 'b'];
const CNAME = { r: '红', y: '黄', g: '绿', b: '蓝', w: '黑' };
const CHEX = { r: '#d0574a', y: '#e2b03a', g: '#4f9a6a', b: '#4a78b0', w: '#2a2a2e' };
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
    rev: '<path d="M6 9.5h10.5l-3-3M18 14.5H7.5l3 3"/>',
};
const QUAD = '<i class="uu-q"><b class="r"></b><b class="b"></b><b class="y"></b><b class="g"></b></i>';
function face(v) {
    if (v === 'skip' || v === 'rev') return `<svg viewBox="0 0 24 24" class="uu-ic">${ICON[v]}</svg>`;
    if (v === 'wild') return QUAD;
    if (v === '+4') return `${QUAD}<span class="uu-v p4">+4</span>`;
    return `<span class="uu-v${v === '+2' ? ' p2' : ''}">${v}</span>`;
}
const corner = v => v === 'skip' ? '⊘' : v === 'rev' ? '⇄' : v === 'wild' ? '' : v;
const cname = c => `${c.c === 'w' ? '' : CNAME[c.c]}${c.v === 'skip' ? '跳过' : c.v === 'rev' ? '反转' : c.v === 'wild' ? '变色' : c.v}`;

GA.reg({
    id: 'uno',
    name: 'UNO',
    desc: '同色或同数字，先出完赢',
    icon: '<rect x="3.5" y="5" width="10" height="14" rx="2"/><rect x="10.5" y="5" width="10" height="14" rx="2" transform="rotate(10 15.5 12)"/><path d="M7 10v3.5a1.5 1.5 0 0 0 3 0V10"/>',
    order: 13,
    _t: { makeDeck },
    mount(el, api) {
        const ta = api.char.name, me = api.user.name, esc = api.esc;
        let S = null, timers = [], firstU = true, flyFrom = null, dealAnim = false;
        const tilt = {}; // 弃牌堆里每张牌的随机角度
        const rec = () => api.store.get('rec', { w: 0, l: 0 });

        el.innerHTML = `
<div class="uu-table" data-tb>
  <div class="uu-top"><div class="uu-seat"><i>${esc((ta || '?').slice(0, 1))}</i><b>${esc(ta)}</b></div><div class="uu-oback" data-ob></div></div>
  <div class="uu-mid">
    <button type="button" class="uu-pile" data-a="draw" aria-label="抽牌"><span class="uu-stk"><i></i><i></i><i></i></span><em data-dn></em></button>
    <div class="uu-disc" data-disc></div>
  </div>
  <div class="uu-cur" data-cur></div>
  <div class="uu-picker" data-picker hidden><div class="uu-pt">选一个颜色</div><div class="uu-pg">${COLORS.map(c => `<button type="button" class="uu-pc ${c}" data-col="${c}">${CNAME[c]}</button>`).join('')}</div></div>
  <button type="button" class="uu-rule" data-a="rule">规则</button>
  <div class="uu-tip" data-tip hidden>出一张同颜色或同数字/符号的牌；黑色牌随时能出并改颜色。<br>跳过、反转：对方停一回合。+2 / +4：对方抽牌并停一回合。<br>出到剩一张时要按「UNO!」，忘了罚抽 2 张。先出完的赢。</div>
</div>
<div class="uu-ctl" data-btns></div>
<div class="uu-hand" data-hand></div>`;
        const $ = s => el.querySelector(s);
        const wait = ms => new Promise(r => { const t = setTimeout(r, ms * (window.__gaSpeed || 1)); timers.push(t); });
        const later = (fn, ms) => { const t = setTimeout(() => { if (api.alive()) fn(); }, ms * (window.__gaSpeed || 1)); timers.push(t); };
        const meSub = t => api.sub('me', t || '');
        const talk = async (task, fb) => {
            api.think();
            const t = await api.ai(task, { maxTokens: 90 });
            if (!api.alive()) return;
            api.say(t || api.rnd(fb));
        };
        const cardHtml = (c, cls = '', attr = '') => `<div class="uu-cd ${c.c} ${cls}" ${attr}><em>${corner(c.v)}</em><span class="uu-ov">${face(c.v)}</span><em class="br">${corner(c.v)}</em></div>`;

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

        /* ---------- 尺寸档位 ---------- */
        function sizeClass() {
            const H0 = el.parentElement ? el.parentElement.clientHeight : 400, W0 = el.clientWidth;
            const sz = H0 < 340 ? 'sm' : (W0 > 560 && H0 > 540) ? 'lg' : (H0 > 600 || W0 > 480) ? 'md' : '';
            for (const k of ['sm', 'md', 'lg']) el.classList.toggle('uu-' + k, sz === k);
        }
        /* ---------- 手牌：扇形 / 叠两排 ---------- */
        function layoutHand() {
            sizeClass();
            const box = $('[data-hand]');
            const cards = [...box.querySelectorAll('.uu-cd')];
            const n = cards.length, pad = 8;
            const cw = box.clientWidth - pad * 2;
            if (!n) { box.style.height = '0px'; return; }
            const W = cards[0].offsetWidth || 50, H = cards[0].offsetHeight || 74;
            const two = n > 8 && (cw - W) / (n - 1) < W * .34;
            const rows = two ? [cards.slice(0, Math.ceil(n / 2)), cards.slice(Math.ceil(n / 2))] : [cards];
            const rowOff = Math.round(H * .48);
            rows.forEach((row, ri) => {
                const m = row.length; if (!m) return;
                const step = m > 1 ? Math.min(W * .72, (cw - W) / (m - 1)) : 0;
                const off = Math.max(0, (cw - (W + step * (m - 1))) / 2);
                row.forEach((c, i) => {
                    const t = m > 1 ? i / (m - 1) - .5 : 0;
                    const rot = two ? 0 : t * Math.min(18, m * 2);
                    const dy = two ? 0 : t * t * Math.min(20, m * 2);
                    c.style.left = (pad + off + i * step) + 'px';
                    c.style.top = (16 + ri * rowOff) + 'px';
                    c.style.zIndex = ri * 40 + i + 1;
                    c.style.setProperty('--rot', rot.toFixed(2) + 'deg');
                    c.style.setProperty('--dy', dy.toFixed(1) + 'px');
                    if (dealAnim) c.style.animationDelay = (ri * rows[0].length + i) * 45 + 'ms';
                });
            });
            box.style.height = (16 + H + (two ? rowOff : 0) + 8) + 'px';
        }

        /* ---------- 画 ---------- */
        function draw() {
            const my = S.turn === 'u' && (S.phase === 'play' || S.phase === 'drawn');
            // 座位
            api.sub('ta', `${S.t.length} 张`);
            api.info('ta', S.t.length === 1 && S.phase !== 'over' ? '<span style="display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:#d0574a;color:#fff;font-size:12px;font-weight:700;letter-spacing:.04em">UNO!</span>' : '');
            api.info('me', S.unoCalled && S.u.length <= 2 && S.phase !== 'over' ? '<span style="display:inline-flex;align-items:center;height:22px;padding:0 9px;border-radius:999px;background:#d0574a;color:#fff;font-size:12px;font-weight:700;letter-spacing:.04em">UNO!</span>' : '');
            api.turn(S.phase === 'over' ? null : S.turn === 'u' ? 'me' : 'ta');
            // 对方牌背
            const n = S.t.length;
            $('[data-ob]').innerHTML = Array.from({ length: Math.min(n, 20) }, (_, i) => `<div class="uu-cd back xs" style="--i:${i - (Math.min(n, 20) - 1) / 2}"></div>`).join('');
            $('[data-ob]').dataset.n = n + ' 张';
            // 牌堆
            $('[data-dn]').textContent = S.deck.length;
            $('[data-a=draw].uu-pile').disabled = !(my && S.phase === 'play');
            $('[data-a=draw].uu-pile').classList.toggle('ready', my && S.phase === 'play' && !S.u.some(playable));
            // 弃牌：最上面三张叠着
            const ds = S.disc.slice(-3);
            $('[data-disc]').innerHTML = `<div class="uu-ring" style="--cc:${CHEX[S.color]}"></div>` + ds.map((c, i) => {
                if (tilt[c.id] == null) tilt[c.id] = (Math.random() * 24 - 12).toFixed(1);
                const last = i === ds.length - 1;
                return cardHtml(c, 'big' + (last && flyFrom ? ' fly-' + flyFrom : ''), `style="--t:${tilt[c.id]}deg;z-index:${i + 1}"`);
            }).join('');
            flyFrom = null;
            $('[data-cur]').innerHTML = `<i style="background:${CHEX[S.color]}"></i>${CNAME[S.color]}色`;
            // 手牌
            const box = $('[data-hand]');
            box.innerHTML = S.u.map((c, i) => {
                const ok = my && (S.phase === 'drawn' ? c === S.drawn : playable(c));
                return cardHtml(c, (my ? (ok ? 'ok' : 'dim') : '') + (c === S.drawn && S.phase === 'drawn' ? ' new' : '') + (dealAnim ? ' deal' : ''), `data-i="${i}" role="button"`);
            }).join('');
            layoutHand(); dealAnim = false;
            // 按钮
            $('[data-picker]').hidden = S.phase !== 'color';
            const b = $('[data-btns]');
            const unoOn = S.grace || (my && S.u.length === 2 && !S.unoCalled);
            const unoBtn = `<button type="button" class="ga-btn uu-uno${S.grace ? ' hot' : ''}" data-a="uno"${unoOn ? '' : ' disabled'}>UNO!</button>`;
            if (S.phase === 'color') b.innerHTML = '<div class="uu-wait">点上面的颜色</div>';
            else if (S.phase === 'drawn' && S.turn === 'u') b.innerHTML = `<button type="button" class="ga-btn ghost" data-a="keep">留着</button>${unoBtn}<button type="button" class="ga-btn" data-a="playdrawn">出这张</button>`;
            else if (S.phase === 'over') b.innerHTML = '<button type="button" class="ga-btn" data-a="new">再来一局</button>';
            else if (S.grace) b.innerHTML = unoBtn;
            else if (my) b.innerHTML = `<button type="button" class="ga-btn ghost" data-a="draw">抽一张</button>${unoBtn}`;
            else b.innerHTML = `<div class="uu-wait">${esc(ta)} 出牌中<span class="ga-dots"><i></i><i></i><i></i></span></div>`;
        }

        /* ---------- 流程 ---------- */
        function newGame() {
            timers.forEach(clearTimeout); timers = [];
            api.closeResult && api.closeResult();
            const deck = api.shuffle(makeDeck());
            S = { deck, disc: [], u: [], t: [], color: 'r', turn: firstU ? 'u' : 't', phase: 'play', drawn: null, unoCalled: false, grace: false, said: {}, pendingWild: null };
            firstU = !firstU;
            for (let i = 0; i < 7; i++) { S.u.push(S.deck.pop()); S.t.push(S.deck.pop()); }
            let i = S.deck.length - 1;
            while (!/^\d$/.test(S.deck[i].v)) i--;
            const f = S.deck.splice(i, 1)[0];
            S.disc.push(f); S.color = f.c;
            $('[data-tip]').hidden = true;
            dealAnim = true;
            draw();
            talk(`UNO 一对一开局了，${S.turn === 'u' ? me + '先出' : '你先出'}。说一句开局的话，20字内。`, ['来吧，看谁先喊 UNO。', '这次我可要赢你。', '+4 准备好了吗？']);
            startTurn();
        }
        function startTurn() {
            if (S.phase === 'over') return;
            S.drawn = null;
            if (S.turn === 'u') {
                S.phase = 'play';
                meSub(S.u.some(playable) ? '出一张亮着的牌' : '没有能出的，抽一张');
                draw();
            } else {
                S.phase = 'wait'; meSub(''); draw();
                wait(750 + Math.random() * 400).then(() => { if (api.alive()) taTurn(); });
            }
        }
        async function taTurn() {
            if (S.phase === 'over') return;
            let c = aiChoose(S.t);
            if (!c) {
                const [d] = drawN('t', 1);
                api.sub('ta', `${S.t.length} 张 · 抽了一张`); draw();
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
            flyFrom = side;
            const other = side === 'u' ? 't' : 'u';
            S.phase = 'wait';
            if (side === 'u') meSub(c.c === 'w' ? `变成${CNAME[col]}色` : '');
            draw();
            if (side === 't' && c.c === 'w') api.sub('ta', `${S.t.length} 张 · 换成${CNAME[col]}色`);
            if (!h.length) return end(side);
            if (h.length === 1) {
                if (side === 't') {
                    api.say('UNO！');
                    if (!S.said.t) {
                        S.said.t = 1;
                        later(() => talk(`UNO 里你只剩最后一张牌了，马上要赢${me}，得意地说一句，20字内。`, ['最后一张啦，你拦得住吗？', '嘿嘿，我要赢了哦。']), 900);
                    }
                } else if (!S.unoCalled) {
                    S.grace = true; meSub('只剩一张了！快按 UNO'); draw();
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
                draw();
            }
            await wait(side === 'u' ? 300 : 450); if (!api.alive()) return;
            S.turn = next;
            startTurn();
        }
        function end(side) {
            S.phase = 'over'; S.grace = false;
            const r = rec();
            if (side === 'u') r.w++; else r.l++;
            api.store.set('rec', r);
            meSub(''); api.sub('ta', `${S.t.length} 张`);
            draw();
            if (side === 'u') talk(`UNO 一对一${me}先出完牌赢了你。说一句不服或认输的话，25字内。`, ['好吧，你赢了，再来一把！', '可恶……下次我一定赢。']);
            else talk(`UNO 一对一你先出完牌赢了${me}。说一句得意或安慰的话，25字内。`, ['我赢啦～再来一局？', '承让承让，下把让你先出。']);
            later(() => api.result({
                win: side === 'u',
                title: side === 'u' ? '出完了，你赢了' : `${ta} 先出完了`,
                sub: side === 'u' ? `${ta} 手里还剩 ${S.t.length} 张` : `你手里还剩 ${S.u.length} 张`,
                html: `<div style="text-align:center;color:#8a8a8e;font-size:13px">战绩 ${r.w} 胜 ${r.l} 负</div>`,
                again: newGame,
            }), 900);
        }
        function userPlay(c) {
            if (c.c === 'w') { S.pendingWild = c; S.phase = 'color'; meSub('选一个颜色'); draw(); return; }
            playCard('u', c);
        }

        /* ---------- 交互 ---------- */
        el.addEventListener('click', e => {
            if (!S) return;
            const a0 = e.target.closest('[data-a]')?.dataset.a;
            if (a0 === 'rule') { $('[data-tip]').hidden = !$('[data-tip]').hidden; return; }
            if (!e.target.closest('[data-tip]')) $('[data-tip]').hidden = true;
            const col = e.target.closest('[data-col]');
            if (col && S.phase === 'color') { const c = S.pendingWild; S.pendingWild = null; playCard('u', c, col.dataset.col); return; }
            const cd = e.target.closest('[data-i]');
            if (cd && S.turn === 'u') {
                const c = S.u[+cd.dataset.i];
                if (!c) return;
                if (S.phase === 'play' && playable(c)) userPlay(c);
                else if (S.phase === 'drawn' && c === S.drawn) userPlay(c);
                else if (S.phase === 'play') api.toast(`要出${CNAME[S.color]}色${top().c === 'w' ? '' : '，或者 ' + corner(top().v)}`);
                return;
            }
            const a = a0;
            if (!a) return;
            if (a === 'new') { if (S.phase === 'over') newGame(); }
            else if (a === 'uno') {
                if (S.grace) { S.grace = false; S.unoCalled = true; meSub(''); api.say(api.rnd(['哼，被你喊到了。', '反应挺快嘛。'])); draw(); }
                else if (S.turn === 'u' && S.u.length === 2) { S.unoCalled = true; api.toast('UNO！'); draw(); }
            } else if (a === 'draw' && S.turn === 'u' && S.phase === 'play') {
                const [d] = drawN('u', 1);
                if (d && playable(d)) { S.drawn = d; S.phase = 'drawn'; meSub('抽到一张能出的'); draw(); }
                else { meSub('抽了一张，出不了'); S.phase = 'wait'; draw(); wait(650).then(() => { if (api.alive()) pass('u'); }); }
            } else if (a === 'playdrawn' && S.phase === 'drawn' && S.drawn) userPlay(S.drawn);
            else if (a === 'keep' && S.phase === 'drawn') pass('u');
        });
        const hand = $('[data-hand]');
        hand.addEventListener('animationend', e => e.target.classList && e.target.classList.remove('deal'));
        const ro = new ResizeObserver(() => layoutHand());
        ro.observe(hand); ro.observe(el);

        el._t = () => S && { phase: S.phase, turn: S.turn, u: S.u.map(c => c.c + c.v), t: S.t.length, color: S.color, top: top().c + top().v, grace: S.grace, deck: S.deck.length, total: S.deck.length + S.disc.length + S.u.length + S.t.length };
        el._rig = f => { f(S); draw(); };
        newGame();
        return () => { timers.forEach(clearTimeout); timers = []; ro.disconnect(); };
    },
});
})();
