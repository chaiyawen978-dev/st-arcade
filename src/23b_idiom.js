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
const IC = {
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    same: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8M12 8v8"/>',
};
/* 开始页舞台：两排字块，首尾相接 */
function stageSvg() {
    const tile = (x, y, c, k) => `<g class="cy-st${k ? ' ' + k : ''}"><rect x="${x}" y="${y}" width="30" height="30" rx="7" fill="${k === 'dk' ? '#2b2b2e' : k === 'hot' ? '#f5ecd6' : '#fff'}" stroke="${k === 'hot' ? '#d9b765' : k === 'dk' ? '#2b2b2e' : '#d8d4c8'}" stroke-width="1.6"/><text x="${x + 15}" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="700" fill="${k === 'dk' ? '#fff' : '#2b2b2e'}">${c}</text></g>`;
    const r1 = ['一', '心', '一', '意'], r2 = ['意', '气', '风', '发'];
    return `<svg viewBox="0 0 240 150" class="cy-art" aria-hidden="true">
  ${r1.map((c, i) => tile(48 + i * 37, 22, c, i === 3 ? 'hot' : '')).join('')}
  <path d="M174 55v10H63v10" stroke="#c4bba8" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
  ${r2.map((c, i) => tile(48 + i * 37, 78, c, i === 0 ? 'hot' : 'dk')).join('')}
  <g class="cy-st3"><rect x="48" y="124" width="30" height="22" rx="7" fill="none" stroke="#c4bba8" stroke-width="1.6" stroke-dasharray="4 3"/><text x="63" y="139.5" text-anchor="middle" font-size="13" font-weight="700" fill="#b0a690">发</text></g>
</svg>`;
}

GA.reg({
    id: 'idiom', name: '成语接龙', desc: '轮流接成语，接不上就输', icon: ICON, order: 23,
    mount(el, api) {
        const { esc, svg } = api;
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
        const pyF = i => D.sy[D.F[i]] || '';
        const chainBox = () => el.querySelector('[data-chain]');
        const scrollEnd = () => { const b = chainBox(); if (b) requestAnimationFrame(() => { b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }); }); };
        const lvDots = k => [1, 2, 3].map(n => `<i class="${n <= ({ easy: 1, normal: 2, hard: 3 })[k] ? 'on' : ''}"></i>`).join('');

        /* ---------- 开始页 ---------- */
        function home(noSay) {
            stopTimers(); G = null;
            el.classList.add('cy-fit');
            api.turn(null); api.sub('ta', ''); api.info('ta', ''); api.info('me', ''); api.sub('me', `${st.win} 胜 ${st.lose} 负`);
            el.innerHTML = `<div class="cy-menu">
  <div class="cy-stage">${stageSvg()}<span class="cy-chip">最长 ${st.best} 轮</span></div>
  <div class="cy-mcs">
    <button type="button" class="cy-mc${cfg.mode === 'homo' ? ' on' : ''}" data-cy="mode" data-v="homo"><i>${svg(IC.sound)}</i><b>同音接</b><span>首尾同音就算</span></button>
    <button type="button" class="cy-mc${cfg.mode === 'same' ? ' on' : ''}" data-cy="mode" data-v="same"><i>${svg(IC.same)}</i><b>同字接</b><span>必须是同一个字</span></button>
  </div>
  <div class="cy-opts">
    <button type="button" class="cy-opt" data-cy="level"><b>${esc(LEVELS[cfg.level][0])}</b><em class="cy-lv">${lvDots(cfg.level)}</em></button>
    <button type="button" class="cy-opt" data-cy="time">${svg(IC.clock)}<b>${esc(TIMES[cfg.time])}</b></button>
    <button type="button" class="cy-opt cy-rb" data-cy="rules">规则</button>
  </div>
  <button type="button" class="ga-btn cy-go" data-cy="start">开始接龙</button>
  <div class="cy-rules" data-rules hidden><p>${esc(ch)} 先出一个成语，你用它的最后一个字接下一个，轮流来，接不上、超时或认输就输。同音接：首字和尾字读音相同（不论声调）也可以。词库收了常用成语 ${D.n} 条，不在词库里的不算。点上面的小按钮可以换 ${esc(ch)} 的水平和限时。</p></div>
</div>`;
            if (!noSay) api.say(api.rnd(['来接龙吗？我词汇量可大了。', '成语接龙，输了的人要听对方一句话。', '今天想玩哪种规则？']));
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
            G = { homo, used: new Set(), chain: [], who: [], hints: 3, over: false, turn: 'ta', max: LEVELS[cfg.level][1], left: 0 };
            el.classList.add('cy-fit');
            el.innerHTML = `<div class="cy-play">
  <div class="cy-chain" data-chain></div>
  <div class="cy-dock" data-dock>
    <div class="cy-row1">
      <div class="cy-need" data-need></div>
      <div class="cy-in"><input type="text" maxlength="8" enterkeyhint="send" autocomplete="off" data-q placeholder="接一个四字成语"><button type="button" class="ga-btn" data-cy="send">接</button></div>
    </div>
    <div class="cy-row2"><span class="cy-tipb" data-tipb></span><button type="button" class="cy-act" data-cy="hint">${svg(IC.bulb)}提示 <em data-hn>3</em></button><button type="button" class="cy-act ghost" data-cy="quit">${svg(IC.flag)}<span>认输</span></button></div>
  </div>
</div>`;
            el.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
            api.sub('ta', `${MODES[cfg.mode]} · ${LEVELS[cfg.level][0]}`);
            api.sub('me', '');
            const first = opener(G.max);
            api.say(api.rnd(L.open));
            play('ta', first);
            userTurn();
        }
        /* 一排四个字块；和上一排之间画一条从尾字拐到首字的连线 */
        function addRow(who, i) {
            const box = chainBox();
            const w = D.W[i];
            box.querySelectorAll('.cy-row.new').forEach(r => r.classList.remove('new'));
            if (G.chain.length > 1) box.appendChild(api.el(`<svg class="cy-link" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true"><path d="M88.4 0V8H11.6V16" vector-effect="non-scaling-stroke"/></svg>`));
            const head = G.chain.length > 1;
            box.appendChild(api.el(`<div class="cy-row new ${who}">${[...w].map((c, k) => `<span class="cy-t${k === 0 && head ? ' head' : ''}${k === 3 ? ' tail' : ''}" style="--d:${k * 60}ms">${esc(c)}${k === 3 ? `<small>${esc(py(i))}</small>` : k === 0 && head && G.homo ? `<small>${esc(pyF(i))}</small>` : ''}</span>`).join('')}</div>`));
            scrollEnd();
        }
        function play(who, i) {
            G.used.add(i); G.chain.push(i); G.who.push(who);
            addRow(who, i);
            api.info('me', `第 ${Math.ceil((G.chain.length + 1) / 2)} 轮`);
        }
        const R = 25, CIRC = 2 * Math.PI * R;
        function need(thinking) {
            const n = el.querySelector('[data-need]');
            if (!n) return;
            if (thinking) { n.className = 'cy-need wait'; n.innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>'; return; }
            const last = G.chain[G.chain.length - 1];
            n.className = 'cy-need' + (cfg.time ? ' timed' : '');
            n.innerHTML = `${cfg.time ? `<svg viewBox="0 0 60 60" class="cy-ring"><circle cx="30" cy="30" r="${R}" class="bg"/><circle cx="30" cy="30" r="${R}" class="fg" data-ring style="stroke-dasharray:${CIRC};stroke-dashoffset:0"/></svg>` : ''}<b>${esc(D.W[last][3])}</b><small>${esc(py(last))}</small>${cfg.time ? `<em data-sec>${cfg.time}</em>` : ''}`;
        }
        function userTurn() {
            if (!G || G.over) return;
            G.turn = 'me';
            api.turn('me');
            need(false);
            setBar(true);
            tipb('');
            const inp = el.querySelector('[data-q]');
            inp.focus();
            if (cfg.time) {
                G.left = cfg.time;
                tick();
                timer = setInterval(() => { G.left--; tick(); if (G.left <= 0) { clearInterval(timer); timer = 0; timeUp(); } }, 1000);
            }
        }
        function tick() {
            const r = el.querySelector('[data-ring]'), s = el.querySelector('[data-sec]'), n = el.querySelector('[data-need]');
            const left = Math.max(0, G.left);
            if (r) r.style.strokeDashoffset = String(CIRC * (1 - left / cfg.time));
            if (s) s.textContent = left;
            if (n) n.classList.toggle('warn', left <= 5);
        }
        function setBar(on) {
            el.querySelectorAll('[data-dock] input,[data-dock] button').forEach(x => { x.disabled = !on; });
            const h = el.querySelector('[data-cy=hint]'); if (h && on) h.disabled = G.hints <= 0;
        }
        function tipb(html) { const t = el.querySelector('[data-tipb]'); if (t) t.innerHTML = html; }
        function bad(msg) {
            tipb(`<span class="bad">${esc(msg)}</span>`);
            const inp = el.querySelector('[data-q]');
            if (inp) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); clearTimeout(inp._t); inp._t = setTimeout(() => inp.classList.remove('shake'), 1200); }
        }
        function submit() {
            if (!G || G.over || G.turn !== 'me') return;
            const inp = el.querySelector('[data-q]');
            const w = inp.value.replace(/\s/g, '');
            if (!w) { inp.focus(); return; }
            if (!/^[\u3400-\u9fff]{4}$/.test(w)) { bad('要四个字的成语'); return; }
            const i = D.idx[w];
            if (i == null) { bad(`「${w}」不在词库里，换一个`); return; }
            if (G.used.has(i)) { bad(`「${w}」已经用过了`); return; }
            const prev = G.chain[G.chain.length - 1];
            if (!linkOk(D, prev, i, G.homo)) { bad(`「${w[0]}」接不上「${D.W[prev][3]}」`); return; }
            inp.value = '';
            clearInterval(timer); timer = 0;
            play('me', i);
            taTurn();
        }
        function taTurn() {
            G.turn = 'ta';
            api.turn('ta');
            setBar(false);
            need(true);
            tipb(`${esc(ch)} 在想…`);
            const prev = G.chain[G.chain.length - 1];
            taTimer = setTimeout(() => {
                taTimer = 0;
                if (!G || G.over) return;
                const cand = nextOf(D, prev, G.homo, G.used, G.max);
                if (!cand.length) { taLose(); return; }
                const i = choose(cand);
                play('ta', i);
                if (Math.random() < 0.3) api.say(api.rnd(L.good));
                userTurn();
            }, 600 + Math.random() * 700);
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
            if (!cand.length) { tipb('词库里也找不到能接的了……'); api.say('这个……好像真的没得接。'); return; }
            const w = D.W[cand[0]];
            tipb(`试试 <b>${esc(w[0])}${esc(w[1])}</b><i>□□</i>`);
            api.say(api.rnd(['给你个提示，别说我欺负你。', '偷偷告诉你开头两个字。']));
        }
        async function taLose() {
            const prev = G.chain[G.chain.length - 1];
            finish(true, `${ch} 接不上「${D.W[prev][3]}」`, '');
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
            finish(false, why, cand.length ? D.W[cand[0]] : '');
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
                quitArm = 1; b.classList.add('arm'); b.querySelector('span').textContent = '确定认输？';
                clearTimeout(quitT);
                quitT = setTimeout(() => { quitArm = 0; if (b.isConnected) { b.classList.remove('arm'); b.querySelector('span').textContent = '认输'; } }, 3000);
                return;
            }
            quitArm = 0; clearTimeout(quitT);
            clearInterval(timer); timer = 0;
            youLose('你认输了');
        }
        function finish(win, why, could) {
            stopTimers();
            G.over = true;
            const rounds = Math.floor(G.chain.length / 2);
            if (win) st.win++; else st.lose++;
            const best = rounds > st.best;
            if (best) st.best = rounds;
            saveSt();
            api.turn(null);
            setBar(false);
            el.querySelector('[data-dock]').hidden = true;
            el.querySelectorAll('.cy-row.new').forEach(r => r.classList.remove('new'));
            api.result({
                win, title: win ? '你赢了' : '你输了',
                sub: `${why} · 接了 ${G.chain.length} 个成语`,
                html: `<div class="ga-g-idiom cy-rs"><div><b>${rounds}</b><small>本局轮数${best ? ' · 新纪录' : ''}</small></div><div><b>${st.win}<i>:</i>${st.lose}</b><small>总战绩</small></div><div><b>${st.best}</b><small>最长</small></div></div>${could ? `<div class="ga-g-idiom cy-could">其实可以接 ${[...could].map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}`,
                again: start, againText: '再来一局',
            });
        }

        const onClick = e => {
            const b = e.target.closest('[data-cy]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.cy;
            if (a === 'mode') { cfg.mode = b.dataset.v; api.store.set('cfg', cfg); home(true); }
            else if (a === 'level') { const ks = Object.keys(LEVELS); cfg.level = ks[(ks.indexOf(cfg.level) + 1) % ks.length]; api.store.set('cfg', cfg); home(true); }
            else if (a === 'time') { const ks = Object.keys(TIMES).map(Number); cfg.time = ks[(ks.indexOf(cfg.time) + 1) % ks.length]; api.store.set('cfg', cfg); home(true); }
            else if (a === 'rules') { const r = el.querySelector('[data-rules]'); r.hidden = !r.hidden; b.classList.toggle('on', !r.hidden); }
            else if (a === 'start') start();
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
