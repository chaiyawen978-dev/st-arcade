// 游戏厅 · 成语接龙：你和角色轮流接，同音（首字与上一条尾字同音或同字）/ 同字两种规则。角色出招全用本地词库，不调 AI。
// 词库在 23a_idiom_data.js（window.__GA_IDIOM），开局时才解码，加载顺序不影响。
(function () {
'use strict';
if (!window.GA) return;

/* ---------- 词库 ---------- */
const A = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const d1 = c => A.indexOf(c);
let DB = null;
function db() {
    if (DB) return DB;
    const raw = window.__GA_IDIOM;
    if (!raw || !raw.w) return null;
    const sy = raw.sy.split(' ');
    const n = raw.w.length / 4;
    const W = new Array(n), F = new Int16Array(n), Lz = new Int16Array(n);
    const rd = Object.create(null);
    for (let i = 0; i + 2 < raw.t.length; i += 3) rd[raw.t[i]] = d1(raw.t[i + 1]) * 62 + d1(raw.t[i + 2]);
    const idx = Object.create(null), byF = Object.create(null), byC = Object.create(null);
    for (let i = 0; i < n; i++) {
        const w = raw.w.substr(i * 4, 4);
        W[i] = w; F[i] = rd[w[0]] ?? -1; Lz[i] = rd[w[3]] ?? -1;
    }
    for (let k = 0; k + 5 < raw.x.length; k += 6) {
        const i = d1(raw.x[k]) * 3844 + d1(raw.x[k + 1]) * 62 + d1(raw.x[k + 2]);
        const v = d1(raw.x[k + 4]) * 62 + d1(raw.x[k + 5]);
        if (raw.x[k + 3] === '0') F[i] = v; else Lz[i] = v;
    }
    for (let i = 0; i < n; i++) {
        idx[W[i]] = i;
        (byF[F[i]] = byF[F[i]] || []).push(i);
        (byC[W[i][0]] = byC[W[i][0]] || []).push(i);
    }
    DB = { sy, W, F, L: Lz, idx, byF, byC, n };
    return DB;
}
/* 能接在 prev（下标）后面的成语下标；homo=同音规则；used=已用集合；max=只取常用度前 max 条 */
function nextOf(D, prev, homo, used, max) {
    const lc = D.W[prev][3], out = [], seen = new Set();
    const push = i => { if (seen.has(i)) return; seen.add(i); if (used && used.has(i)) return; if (max != null && i >= max) return; out.push(i); };
    (D.byC[lc] || []).forEach(push);
    if (homo) (D.byF[D.L[prev]] || []).forEach(push);
    return out;
}
function linkOk(D, prev, i, homo) {
    if (prev == null) return true;
    return D.W[i][0] === D.W[prev][3] || (homo && D.F[i] === D.L[prev] && D.F[i] >= 0);
}

const L = {
    open: ['我先来，接好了哦。', '成语接龙？我可是很厉害的。', '准备好了吗，我先出。'],
    good: ['哟，接得不错。', '可以啊。', '这个我也想到了。', '嗯哼，轮到我了。'],
    fail: ['……一时想不起来，算我输。', '卡住了，这个我真接不上。', '等等……不行，想不出来，你赢了。'],
    gloat: ['嘿嘿，接不上了吧？', '这局是我赢啦。', '下次再接再厉哦。'],
    timeout: ['时间到！', '太慢啦，时间到了。'],
};
const MODES = { homo: '同音', same: '同字' };
const TIMES = { 0: '不限时', 20: '20 秒', 40: '40 秒' };
const LEVELS = { easy: ['简单', 2500], normal: ['普通', 6000], hard: ['困难', 1e9] };

const ICON = '<rect x="3" y="3.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13" width="7.5" height="7.5" rx="1.8"/><path d="M10.5 7.25h3.5a3 3 0 0 1 3 3V13"/>';

GA.reg({
    id: 'idiom', name: '成语接龙', desc: '轮流接成语，接不上就输', icon: ICON, order: 23,
    mount(el, api) {
        const { esc } = api;
        const ch = api.char.name;
        const D = db();
        if (!D) { el.innerHTML = '<div class="ga-empty">成语词库没有加载，重新安装一下扩展试试。</div>'; return; }
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { win: 0, lose: 0, best: 0 };
        const saveSt = () => api.store.set('st', st);
        const cfg = Object.assign({ mode: 'homo', time: 0, level: 'normal' }, api.store.get('cfg', {}));
        let G = null, timer = 0, taTimer = 0;
        const stopTimers = () => { clearInterval(timer); clearTimeout(taTimer); timer = 0; taTimer = 0; };
        const py = i => D.sy[D.L[i]] || '';
        const scrollEnd = () => { const body = el.closest('.ga-body'); if (body) requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; }); };

        /* ---------- 设置页 ---------- */
        function home() {
            stopTimers(); G = null;
            const seg = (k, opts) => `<div class="cy-seg">${Object.entries(opts).map(([v, t]) => `<button type="button" data-cy="cfg" data-k="${k}" data-v="${v}" class="${String(cfg[k]) === v ? 'on' : ''}">${Array.isArray(t) ? t[0] : t}</button>`).join('')}</div>`;
            el.innerHTML = `<div class="cy-wrap">
  <div class="ga-card cy-intro"><b>和 ${esc(ch)} 成语接龙</b><p>${esc(ch)} 先出一个成语，你用它的最后一个字接下一个，轮流来，接不上或超时就输。</p></div>
  <button type="button" class="ga-btn cy-start" data-cy="start">开始</button>
  <div class="cy-f"><span>规则</span>${seg('mode', MODES)}</div>
  <div class="ga-sub cy-tip">${cfg.mode === 'homo' ? '同音：首字和上一条的尾字同音（不论声调）或同字都行。' : '同字：首字必须和上一条的尾字是同一个字。'}</div>
  <div class="cy-f"><span>限时</span>${seg('time', TIMES)}</div>
  <div class="cy-f"><span>${esc(ch)} 的水平</span>${seg('level', LEVELS)}</div>
  <div class="cy-stat"><span class="ga-pill">赢 ${st.win}</span><span class="ga-pill">输 ${st.lose}</span><span class="ga-pill">最长 ${st.best} 轮</span></div>
  <div class="ga-sub cy-note">词库收了常用成语 ${D.n} 条，不在词库里的不算。</div>
</div>`;
            api.say(api.rnd(['来接龙吗？我词汇量可大了。', '成语接龙，输了的人要听对方一句话。', '今天想玩哪种规则？']));
        }

        /* ---------- 对局 ---------- */
        function opener(max) {
            for (let t = 0; t < 300; t++) {
                const i = Math.floor(Math.random() * Math.min(1500, D.n));
                if (nextOf(D, i, cfg.mode === 'homo', null, Math.min(max, 4000)).length >= 6) return i;
            }
            return D.idx['一心一意'] ?? 0;
        }
        function start() {
            stopTimers();
            const homo = cfg.mode === 'homo';
            G = { homo, used: new Set(), chain: [], hints: 3, over: false, turn: 'ta', max: LEVELS[cfg.level][1], left: 0 };
            el.innerHTML = `<div class="cy-wrap cy-playing">
  <div class="cy-head"><span class="ga-pill">${MODES[cfg.mode]}</span><span class="ga-pill">${esc(LEVELS[cfg.level][0])}</span>${cfg.time ? `<span class="ga-pill" data-clock>${cfg.time} 秒</span>` : ''}<span class="cy-gap"></span><span class="ga-sub" data-round>第 1 轮</span></div>
  ${cfg.time ? '<div class="cy-tbar"><i data-tbar></i></div>' : ''}
  <div class="ga-log cy-log" data-log></div>
  <div class="cy-end" data-end hidden></div>
  <div class="cy-bar" data-bar>
    <div class="cy-need" data-need></div>
    <div class="ga-in"><input type="text" maxlength="8" enterkeyhint="send" autocomplete="off" data-q placeholder="接一个四字成语"><button type="button" class="ga-btn" data-cy="send">接</button></div>
    <div class="cy-acts"><button type="button" class="cy-link" data-cy="hint">提示 <em data-hn>3</em></button><span class="cy-gap"></span><button type="button" class="cy-link" data-cy="quit">认输</button></div>
  </div>
</div>`;
            el.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
            const first = opener(G.max);
            api.say(api.rnd(L.open));
            play('ta', first);
            userTurn();
        }
        function addRow(who, i) {
            const box = el.querySelector('[data-log]');
            const w = D.W[i];
            box.appendChild(api.el(`<div class="ga-msg ${who === 'me' ? 'me' : 'ta'} cy-w"><b>${esc(w.slice(0, 3))}<u>${esc(w[3])}</u></b><small>${esc(py(i))}</small></div>`));
            scrollEnd();
        }
        function sys(t) { const box = el.querySelector('[data-log]'); if (!box) return; box.appendChild(api.el(`<div class="ga-msg sys">${esc(t)}</div>`)); scrollEnd(); }
        function play(who, i) {
            G.used.add(i); G.chain.push(i);
            addRow(who, i);
            const r = el.querySelector('[data-round]'); if (r) r.textContent = `第 ${Math.ceil((G.chain.length + 1) / 2)} 轮`;
        }
        function need() {
            const last = G.chain[G.chain.length - 1];
            const lc = D.W[last][3];
            const n = el.querySelector('[data-need]');
            n.innerHTML = `接<b>${esc(lc)}</b><span>${esc(py(last))}</span>${G.homo ? '<i>同音也行</i>' : ''}`;
        }
        function userTurn() {
            if (!G || G.over) return;
            G.turn = 'me';
            need();
            setBar(true);
            const inp = el.querySelector('[data-q]');
            inp.focus();
            if (cfg.time) {
                G.left = cfg.time;
                tick();
                timer = setInterval(() => { G.left--; tick(); if (G.left <= 0) { clearInterval(timer); timer = 0; timeUp(); } }, 1000);
            }
        }
        function tick() {
            const c = el.querySelector('[data-clock]'), b = el.querySelector('[data-tbar]');
            if (c) { c.textContent = `${Math.max(0, G.left)} 秒`; c.classList.toggle('warn', G.left <= 5); }
            if (b) b.style.width = Math.max(0, G.left / cfg.time * 100) + '%';
        }
        function setBar(on) {
            el.querySelectorAll('[data-bar] input,[data-bar] button').forEach(x => { x.disabled = !on; });
            const h = el.querySelector('[data-cy=hint]'); if (h && on) h.disabled = G.hints <= 0;
        }
        function submit() {
            if (!G || G.over || G.turn !== 'me') return;
            const inp = el.querySelector('[data-q]');
            const w = inp.value.replace(/\s/g, '');
            if (!w) { inp.focus(); return; }
            if (!/^[\u3400-\u9fff]{4}$/.test(w)) { api.toast('要四个字的成语'); return; }
            const i = D.idx[w];
            if (i == null) { api.toast(`「${w}」不在词库里，换一个`); return; }
            if (G.used.has(i)) { api.toast(`「${w}」已经用过了`); return; }
            const prev = G.chain[G.chain.length - 1];
            if (!linkOk(D, prev, i, G.homo)) { api.toast(`「${w[0]}」接不上「${D.W[prev][3]}」`); return; }
            inp.value = '';
            clearInterval(timer); timer = 0;
            play('me', i);
            taTurn();
        }
        function taTurn() {
            G.turn = 'ta';
            setBar(false);
            el.querySelector('[data-need]').innerHTML = `<span class="ga-dots"><i></i><i></i><i></i></span><span>${esc(ch)} 在想</span>`;
            const prev = G.chain[G.chain.length - 1];
            taTimer = setTimeout(() => {
                taTimer = 0;
                if (!G || G.over) return;
                const cand = nextOf(D, prev, G.homo, G.used, G.max);
                if (!cand.length) { taLose(); return; }
                const i = choose(cand);
                play('ta', i);
                if (Math.random() < 0.3) api.say(api.rnd(L.good));
                // 对方已经无路可走：直接判（不用等超时）——只在你也确实接不上时
                userTurn();
            }, 500 + Math.random() * 700);
        }
        /* 角色选词：简单=随便挑；普通=偏常用，偶尔使坏；困难=专挑让你难接的 */
        function choose(cand) {
            const opts = i => { const u = new Set(G.used); u.add(i); return nextOf(D, i, G.homo, u, 6000).length; };
            if (cfg.level === 'easy') return api.rnd(cand.slice(0, 12));
            if (cfg.level === 'normal') {
                if (Math.random() < 0.3) {
                    const s = api.shuffle(cand).slice(0, 20).map(i => [i, opts(i)]).filter(x => x[1] > 0).sort((a, b) => a[1] - b[1]);
                    if (s.length) return s[0][0];
                }
                return api.rnd(cand.slice(0, 8));
            }
            const s = cand.slice(0, 60).map(i => [i, opts(i)]).sort((a, b) => a[1] - b[1]);
            const low = s.filter(x => x[1] === s[0][1]);
            return api.rnd(low)[0];
        }
        function hint() {
            if (!G || G.over || G.turn !== 'me' || G.hints <= 0) return;
            const prev = G.chain[G.chain.length - 1];
            const cand = nextOf(D, prev, G.homo, G.used, null);
            G.hints--;
            el.querySelector('[data-hn]').textContent = G.hints;
            if (G.hints <= 0) el.querySelector('[data-cy=hint]').disabled = true;
            if (!cand.length) { sys('提示：词库里也找不到能接的了……'); api.say('这个……好像真的没得接。'); return; }
            const i = cand[0];
            const w = D.W[i];
            sys(`提示：可以试试「${w[0]}${w[1]}□□」`);
            api.say(api.rnd(['给你个提示，别说我欺负你。', '偷偷告诉你开头两个字。']));
        }
        async function taLose() {
            const prev = G.chain[G.chain.length - 1];
            finish(true, `${ch} 接不上「${D.W[prev][3]}」`);
            api.think();
            const t = await api.ai(`你们在玩成语接龙，对方出了「${D.W[prev]}」，你实在接不上，认输。用你的口吻说一句（可以不服气、撒娇或夸对方），20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.fail));
        }
        function timeUp() {
            if (!G || G.over) return;
            api.say(api.rnd(L.timeout));
            youLose('时间到了');
        }
        async function youLose(why) {
            const prev = G.chain[G.chain.length - 1];
            const cand = nextOf(D, prev, G.homo, G.used, null);
            finish(false, why + (cand.length ? `，其实可以接「${D.W[cand[0]]}」` : ''));
            api.think();
            const t = await api.ai(`你们在玩成语接龙，你出了「${D.W[prev]}」，对方${why === '时间到了' ? '超时了' : '认输了'}，你赢了。用你的口吻得意或安慰地说一句，20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.gloat));
        }
        let quitArm = 0, quitT = 0;
        function quit() {
            if (!G || G.over) return;
            const b = el.querySelector('[data-cy=quit]');
            if (!quitArm) {
                quitArm = 1; b.textContent = '确定认输？'; b.classList.add('arm');
                clearTimeout(quitT);
                quitT = setTimeout(() => { quitArm = 0; if (b.isConnected) { b.textContent = '认输'; b.classList.remove('arm'); } }, 3000);
                return;
            }
            quitArm = 0; clearTimeout(quitT);
            clearInterval(timer); timer = 0;
            youLose('你认输了');
        }
        function finish(win, why) {
            stopTimers();
            G.over = true;
            const rounds = Math.floor(G.chain.length / 2);
            if (win) st.win++; else st.lose++;
            if (rounds > st.best) st.best = rounds;
            saveSt();
            sys(why);
            el.querySelector('[data-bar]').hidden = true;
            const e = el.querySelector('[data-end]');
            e.hidden = false;
            e.innerHTML = `<div class="cy-res"><b>${win ? '你赢了' : '你输了'}</b><span class="ga-sub">接了 ${G.chain.length} 个成语 · 战绩 ${st.win} 胜 ${st.lose} 负 · 最长 ${st.best} 轮</span></div>
<div class="ga-actions"><button type="button" class="ga-btn" data-cy="start">再来一局</button><button type="button" class="ga-btn ghost" data-cy="home">改规则</button></div>`;
            scrollEnd();
        }

        const onClick = e => {
            const b = e.target.closest('[data-cy]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.cy;
            if (a === 'cfg') { const k = b.dataset.k; cfg[k] = k === 'time' ? Number(b.dataset.v) : b.dataset.v; api.store.set('cfg', cfg); home(); }
            else if (a === 'start') start();
            else if (a === 'home') home();
            else if (a === 'send') submit();
            else if (a === 'hint') hint();
            else if (a === 'quit') quit();
        };
        el.addEventListener('click', onClick);
        home();
        return () => { stopTimers(); clearTimeout(quitT); el.removeEventListener('click', onClick); G = null; };
    },
});
})();
