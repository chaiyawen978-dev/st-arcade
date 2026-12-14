// 游戏厅 · 成语接龙（v1.2 多人）：你和邀请的角色轮流接。规则 经典(同字)/同音；玩法 标准/限时/无尽。
// 成语校验和角色出招全部用本地词库（首尾字拼音也在词库里），AI 只用来说一句台词。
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
    good: ['哟，接得不错。', '可以啊。', '这个我也想到了。', '嗯哼，下一个。', '轮到你了。'],
    fail: ['……一时想不起来。', '卡住了，这个我真接不上。', '等等……不行，想不出来。'],
    gloat: ['嘿嘿，接不上了吧？', '这局是我赢啦。', '下次再接再厉哦。'],
    timeout: ['时间到！', '太慢啦，时间到了。'],
    out: ['出局一个！', '少了一个对手。', '还剩我们几个了。'],
};
const RULES = { homo: '同音', same: '经典' };
const PLAYS = { std: '标准', time: '限时', endless: '无尽' };
const TIMES = [15, 20, 30];
const LEVELS = { easy: ['简单', 2500, 0.16], normal: ['普通', 6000, 0.07], hard: ['困难', 1e9, 0.025] };

const ICON = '<rect x="3" y="3.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13" width="7.5" height="7.5" rx="1.8"/><path d="M10.5 7.25h3.5a3 3 0 0 1 3 3V13"/>';
const IC = {
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    same: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8M12 8v8"/>',
    skip: '<path d="M5 6l7 6-7 6zM13 6l7 6-7 6z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
    inf: '<path d="M7.5 9a3 3 0 1 0 0 6c2.5 0 6.5-6 9-6a3 3 0 1 1 0 6c-2.5 0-6.5-6-9-6z"/>',
    chart: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
};
/* 开始页舞台：两排字块，首尾相接（银灰） */
function stageSvg() {
    const tile = (x, y, c, k) => `<g class="cy-st${k ? ' ' + k : ''}"><rect x="${x}" y="${y}" width="30" height="30" rx="7" fill="${k === 'dk' ? '#2a2b30' : k === 'hot' ? '#eef0f4' : '#fff'}" stroke="${k === 'hot' ? '#8d929d' : k === 'dk' ? '#2a2b30' : '#d6d9df'}" stroke-width="1.6"/><text x="${x + 15}" y="${y + 21}" text-anchor="middle" font-size="16" font-weight="700" fill="${k === 'dk' ? '#fff' : '#2a2b30'}">${c}</text></g>`;
    const r1 = ['一', '心', '一', '意'], r2 = ['意', '气', '风', '发'];
    return `<svg viewBox="0 0 240 150" class="cy-art" aria-hidden="true">
  ${r1.map((c, i) => tile(48 + i * 37, 22, c, i === 3 ? 'hot' : '')).join('')}
  <path d="M174 55v10H63v10" stroke="#b9bdc6" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
  ${r2.map((c, i) => tile(48 + i * 37, 78, c, i === 0 ? 'hot' : 'dk')).join('')}
  <g class="cy-st3"><rect x="48" y="124" width="30" height="22" rx="7" fill="none" stroke="#b9bdc6" stroke-width="1.6" stroke-dasharray="4 3"/><text x="63" y="139.5" text-anchor="middle" font-size="13" font-weight="700" fill="#a3a7b0">发</text></g>
</svg>`;
}

GA.reg({
    id: 'idiom', name: '成语接龙', desc: '轮流接成语，接不上就出局', icon: ICON, order: 23, group: 'words',
    players: { min: 2, max: 6, note: '轮流接龙，接不上的出局' },
    mount(el, api) {
        const { esc, svg } = api;
        const chars = api.chars;
        const D = db();
        if (!D) { el.innerHTML = '<div class="ga-empty">成语词库没有加载，重新安装一下扩展试试。</div>'; return; }
        const nm = id => (api.player(id) || {}).name || 'TA';
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { win: 0, lose: 0, best: 0 };
        if (!st.ps || typeof st.ps !== 'object') st.ps = {};
        const saveSt = () => api.store.set('st', st);
        const cfg = Object.assign({ mode: 'homo', time: 0, level: 'normal' }, api.store.get('cfg', {}));
        if (!PLAYS[cfg.play]) cfg.play = cfg.time ? 'time' : 'std';
        if (!TIMES.includes(cfg.time)) cfg.time = 20;
        if (!RULES[cfg.mode]) cfg.mode = 'homo';
        if (!LEVELS[cfg.level]) cfg.level = 'normal';
        const saveCfg = () => api.store.set('cfg', cfg);
        let G = null, timer = 0, taTimer = 0, armKey = '', armT = 0;
        const stopTimers = () => { clearInterval(timer); clearTimeout(taTimer); timer = 0; taTimer = 0; };
        const py = i => D.sy[D.L[i]] || '';
        const pyF = i => D.sy[D.F[i]] || '';
        const chainBox = () => el.querySelector('[data-chain]');
        const scrollEnd = () => { const b = chainBox(); if (b) requestAnimationFrame(() => { b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }); }); };
        const lvDots = k => [1, 2, 3].map(n => `<i class="${n <= ({ easy: 1, normal: 2, hard: 3 })[k] ? 'on' : ''}"></i>`).join('');
        const pKey = p => p.kind === 'user' ? '_me' : (p.key || p.name);

        /* ---------- 开始页 ---------- */
        function home(noSay) {
            stopTimers(); clearArm(); G = null;
            el.classList.add('cy-fit');
            api.turnP(null);
            api.players.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); api.outP(p.id, false); });
            api.subP('me', `${st.win} 胜 ${st.lose} 负`);
            const multi = chars.length > 1;
            el.innerHTML = `<div class="cy-menu">
  <div class="cy-stage">${stageSvg()}<span class="cy-chip">最长 ${st.best} 个</span><span class="cy-chip r">${multi ? `${api.players.length} 人轮流` : `和 ${esc(chars[0].name)} 对接`}</span></div>
  <div class="cy-mcs">
    <button type="button" class="cy-mc${cfg.mode === 'same' ? ' on' : ''}" data-cy="mode" data-v="same"><i>${svg(IC.same)}</i><b>经典接</b><span>尾字同字相接</span></button>
    <button type="button" class="cy-mc${cfg.mode === 'homo' ? ' on' : ''}" data-cy="mode" data-v="homo"><i>${svg(IC.sound)}</i><b>同音接</b><span>首尾同音就算</span></button>
  </div>
  <div class="cy-seg">${Object.keys(PLAYS).map(k => `<button type="button" class="${cfg.play === k ? 'on' : ''}" data-cy="play" data-v="${k}">${k === 'time' ? `限时 <em>${cfg.time}s</em>` : PLAYS[k]}</button>`).join('')}</div>
  <div class="cy-opts">
    <button type="button" class="cy-opt" data-cy="level"><span>角色</span><b>${esc(LEVELS[cfg.level][0])}</b><em class="cy-lv">${lvDots(cfg.level)}</em></button>
    <button type="button" class="cy-opt cy-rb" data-cy="rules">规则</button>
    <button type="button" class="cy-opt cy-rb" data-cy="stats">战绩</button>
  </div>
  <button type="button" class="ga-btn cy-go" data-cy="start">开始接龙</button>
  <div class="cy-rules" data-rules hidden></div>
</div>`;
            if (!noSay) api.sayAs(chars[0].id, api.rnd(['来接龙吗？我词汇量可大了。', '成语接龙，输了的人要听对方一句话。', '今天想玩哪种规则？']));
        }
        function rulesHtml() {
            return `<p>${esc(chars[0].name)} 先出一个成语，大家按顺序用上一个成语的最后一个字接下一个。<b>经典</b>必须同字；<b>同音</b>读音相同（不论声调）也算。<b>标准</b>接不上或认输就出局，剩到最后的赢；<b>限时</b>每回合 ${cfg.time} 秒，超时出局，快接有加分；<b>无尽</b>不出局，接不上只断连击，随时结束按分数排名。只认词库里的 ${D.n} 条成语。</p>`;
        }
        function statsHtml() {
            const rows = api.players.map(p => { const s = st.ps[pKey(p)] || { g: 0, w: 0, n: 0, b: 0 }; return `<li>${api.avatarP(p.id, 'cy-av')}<b>${esc(p.kind === 'user' ? '你' : p.name)}</b><span>${s.g} 局 · ${s.w} 胜 · 接了 ${s.n} 个 · 最高连击 ${s.b}</span></li>`; }).join('');
            return `<ul class="cy-stl">${rows}</ul>`;
        }

        /* ---------- 对局 ---------- */
        function opener(max) {
            for (let t = 0; t < 300; t++) {
                const i = Math.floor(Math.random() * Math.min(1500, D.n));
                if (G && G.used.has(i)) continue;
                if (nextOf(D, i, cfg.mode === 'homo', null, Math.min(max, 4000)).length >= 6) return i;
            }
            return D.idx['一心一意'] ?? 0;
        }
        function start() {
            stopTimers(); clearArm();
            const homo = cfg.mode === 'homo';
            const order = [...chars.map(p => p.id), 'me'];
            const ps = {};
            api.players.forEach(p => { ps[p.id] = { id: p.id, score: 0, n: 0, streak: 0, best: 0, out: false, outAt: 0, why: '' }; });
            G = { homo, used: new Set(), chain: [], who: [], hints: 3, over: false, turn: '', max: LEVELS[cfg.level][1], left: 0, order, cur: 0, ps, outN: 0, passes: 0, after: 0, aiN: 0, play: cfg.play, t0: 0 };
            el.classList.add('cy-fit');
            const endless = G.play === 'endless';
            el.innerHTML = `<div class="cy-play" data-homo="${homo ? 1 : 0}">
  <div class="cy-chain" data-chain></div>
  <div class="cy-dock" data-dock>
    <div class="cy-row1">
      <div class="cy-need" data-need></div>
      <div class="cy-in"><input type="text" maxlength="8" enterkeyhint="send" autocomplete="off" data-q placeholder="接一个四字成语"><button type="button" class="ga-btn" data-cy="send">接</button></div>
    </div>
    <div class="cy-row2"><span class="cy-tipb" data-tipb></span><button type="button" class="cy-act" data-cy="hint">${svg(IC.bulb)}提示 <em data-hn>3</em></button>${endless
        ? `<button type="button" class="cy-act ghost" data-cy="skip">${svg(IC.skip)}<span>跳过</span></button><button type="button" class="cy-act ghost" data-cy="end">${svg(IC.stop)}<span>结束</span></button>`
        : `<button type="button" class="cy-act ghost" data-cy="quit">${svg(IC.flag)}<span>认输</span></button>`}</div>
  </div>
</div>`;
            el.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
            const tag = `${RULES[cfg.mode]} · ${PLAYS[G.play]}${G.play === 'time' ? ' ' + cfg.time + 's' : ''} · ${LEVELS[cfg.level][0]}`;
            if (!api.multi) api.sub('ta', tag);
            api.players.forEach(p => { api.outP(p.id, false); api.infoP(p.id, ''); if (api.multi || p.id === 'me') api.subP(p.id, '0 分'); });
            if (api.multi) toast2(tag);
            const first = opener(G.max);
            api.sayAs(chars[0].id, api.rnd(L.open));
            G.cur = 0;
            play(order[0], first);
            advance();
        }
        function toast2(t) { const b = chainBox(); if (b) b.appendChild(api.el(`<div class="cy-sep">${esc(t)}</div>`)); }
        /* 一排：小头像 + 四个字块；和上一排之间画一条从尾字拐到首字的连线 */
        function addRow(who, i, fresh) {
            const box = chainBox();
            const w = D.W[i];
            box.querySelectorAll('.cy-row.new').forEach(r => r.classList.remove('new'));
            const linked = G.chain.length > 1 && !fresh;
            if (linked) box.appendChild(api.el(`<div class="cy-lk"><i></i><svg class="cy-link" viewBox="0 0 100 16" preserveAspectRatio="none" aria-hidden="true"><path d="M88.4 0V8H11.6V16" vector-effect="non-scaling-stroke"/></svg></div>`));
            box.appendChild(api.el(`<div class="cy-row new ${who === 'me' ? 'me' : 'ta'}">${api.avatarP(who, 'cy-av')}${[...w].map((c, k) => `<span class="cy-t${k === 0 && linked ? ' head' : ''}${k === 3 ? ' tail' : ''}" style="--d:${k * 60}ms">${esc(c)}${k === 3 ? `<small>${esc(py(i))}</small>` : k === 0 && linked && G.homo ? `<small>${esc(pyF(i))}</small>` : ''}</span>`).join('')}</div>`));
            scrollEnd();
        }
        function play(who, i, fresh) {
            G.used.add(i); G.chain.push(i); G.who.push(who);
            G.passes = 0;
            const p = G.ps[who];
            if (p) {
                p.n++; p.streak++; p.best = Math.max(p.best, p.streak);
                let pts = 1;
                if (G.play === 'time' && who === 'me' && G.t0 && Date.now() - G.t0 < cfg.time * 400) pts++;
                if (p.streak >= 3 && p.streak % 3 === 0) pts++;
                p.score += pts;
                api.subP(who, `${p.score} 分`);
                api.infoP(who, p.streak >= 2 ? '×' + p.streak : '');
            }
            addRow(who, i, fresh);
            if (who === 'me' && !api.multi) api.info('me', `第 ${Math.ceil((G.chain.length + 1) / 2)} 轮`);
        }
        const alive = () => G.order.filter(id => !G.ps[id].out);
        function advance() {
            if (!G || G.over) return;
            const al = alive();
            if (G.play !== 'endless' && al.length <= 1) { finish(); return; }
            if (G.play !== 'endless' && G.ps.me.out && G.after > 40) { finish(); return; }
            let k = 0;
            do { G.cur = (G.cur + 1) % G.order.length; k++; } while (G.ps[G.order[G.cur]].out && k <= G.order.length);
            const id = G.order[G.cur];
            if (G.ps.me.out) G.after++;
            if (id === 'me') userTurn(); else charTurn(id);
        }
        const R = 25, CIRC = 2 * Math.PI * R;
        function need(thinking, who) {
            const n = el.querySelector('[data-need]');
            if (!n) return;
            if (thinking) { n.className = 'cy-need wait'; n.innerHTML = `${who ? api.avatarP(who, 'cy-nav') : ''}<span class="ga-dots"><i></i><i></i><i></i></span>`; return; }
            const last = G.chain[G.chain.length - 1];
            const timed = G.play === 'time';
            n.className = 'cy-need' + (timed ? ' timed' : '');
            n.innerHTML = `${timed ? `<svg viewBox="0 0 60 60" class="cy-ring"><circle cx="30" cy="30" r="${R}" class="bg"/><circle cx="30" cy="30" r="${R}" class="fg" data-ring style="stroke-dasharray:${CIRC};stroke-dashoffset:0"/></svg>` : ''}<b>${esc(D.W[last][3])}</b><small>${esc(py(last))}</small>${timed ? `<em data-sec>${cfg.time}</em>` : ''}`;
        }
        function userTurn() {
            if (!G || G.over) return;
            G.turn = 'me';
            api.turnP('me');
            need(false);
            setBar(true);
            tipb('');
            const inp = el.querySelector('[data-q]');
            inp.focus();
            G.t0 = Date.now();
            if (G.play === 'time') {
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
            if (G && G.play === 'endless') { const e = el.querySelector('[data-cy=end]'); if (e) e.disabled = false; }
            const h = el.querySelector('[data-cy=hint]'); if (h && on) h.disabled = G.hints <= 0;
        }
        function tipb(html) { const t = el.querySelector('[data-tipb]'); if (t) t.innerHTML = html; }
        function bad(msg) {
            tipb(`<span class="bad">${esc(msg)}</span>`);
            const inp = el.querySelector('[data-q]');
            if (inp) { inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake'); clearTimeout(inp._t); inp._t = setTimeout(() => inp.classList.remove('shake'), 1200); }
        }
        /* 校验只用本地词库，不问 AI */
        function submit() {
            if (!G || G.over || G.turn !== 'me') return;
            const inp = el.querySelector('[data-q]');
            const w = inp.value.replace(/\s/g, '');
            if (!w) { inp.focus(); return; }
            if (!/^[\u3400-\u9fff]{4}$/.test(w)) { bad('要四个字的成语'); return; }
            const i = D.idx[w];
            if (i == null) { bad(`「${w}」不在成语词库里，换一个`); return; }
            if (G.used.has(i)) { bad(`「${w}」已经用过了`); return; }
            const prev = G.chain[G.chain.length - 1];
            if (!linkOk(D, prev, i, G.homo)) { bad(G.homo ? `「${w[0]}」(${pyF(i)}) 接不上「${D.W[prev][3]}」(${py(prev)})` : `要用「${D.W[prev][3]}」字开头`); return; }
            inp.value = '';
            clearInterval(timer); timer = 0;
            G.turn = '';
            play('me', i);
            advance();
        }
        function charTurn(pid) {
            G.turn = pid;
            api.turnP(pid);
            setBar(false);
            need(true, pid);
            tipb(`${esc(nm(pid))} 在想…`);
            const prev = G.chain[G.chain.length - 1];
            const fast = G.ps.me.out;
            taTimer = setTimeout(() => {
                taTimer = 0;
                if (!G || G.over) return;
                const cand = nextOf(D, prev, G.homo, G.used, G.max);
                const slip = LEVELS[cfg.level][2] + Math.min(0.1, G.chain.length * 0.003);
                if (!cand.length || Math.random() < slip) { fail(pid, cand.length ? '一时没想起来' : '接不上'); return; }
                const i = choose(cand);
                play(pid, i);
                if (Math.random() < 0.25) api.sayAs(pid, api.rnd(L.good));
                advance();
            }, fast ? 380 + Math.random() * 300 : 600 + Math.random() * 700);
        }
        /* 角色选词：简单=随便挑；普通=偏常用，偶尔使坏；困难=专挑让下家难接的 */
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
            if (!cand.length) { tipb('词库里也找不到能接的了……'); api.sayAs(chars[0].id, '这个……好像真的没得接。'); return; }
            const w = D.W[cand[0]];
            tipb(`试试 <b>${esc(w[0])}${esc(w[1])}</b><i>□□</i>`);
            api.sayAs(chars[0].id, api.rnd(['给你个提示，别说我欺负你。', '偷偷告诉你开头两个字。']));
        }
        /* 某人没接上：标准/限时出局；无尽只断连击，所有人都卡住就换个新开头 */
        function fail(pid, why) {
            if (!G || G.over) return;
            stopTimers();
            const p = G.ps[pid];
            p.streak = 0; api.infoP(pid, '');
            const prev = G.chain[G.chain.length - 1];
            const box = chainBox();
            if (G.play === 'endless') {
                G.passes++;
                box.appendChild(api.el(`<div class="cy-sep">${esc(pid === 'me' ? '你' : nm(pid))} ${esc(why)} · 连击中断</div>`));
                if (pid !== 'me') api.sayAs(pid, api.rnd(L.fail));
                if (G.passes >= G.order.length) {
                    G.passes = 0;
                    box.appendChild(api.el(`<div class="cy-sep">都接不上「${esc(D.W[prev][3])}」，换个新开头</div>`));
                    const id = G.order[(G.cur + 1) % G.order.length];
                    G.cur = (G.cur + 1) % G.order.length;
                    play(id, opener(G.max), true);
                }
                scrollEnd();
                advance();
                return;
            }
            p.out = true; p.why = why; p.outAt = ++G.outN;
            api.outP(pid, true); api.subP(pid, '出局');
            box.appendChild(api.el(`<div class="cy-sep out">${esc(pid === 'me' ? '你' : nm(pid))} ${esc(why)} · 出局</div>`));
            scrollEnd();
            const al = alive();
            if (al.length > 1 || (pid !== 'me' && al.length === 1 && false)) {
                // 还有人在：插一句台词（只有关键时刻调 AI）
                const sp = al.find(id => id !== 'me') || null;
                if (sp) taunt(sp, pid === 'me' ? `你们在玩成语接龙，${api.me.name}接不上「${D.W[prev]}」出局了。用你的口吻说一句，15字以内。` : `你们在玩成语接龙，${nm(pid)}接不上「${D.W[prev]}」出局了。用你的口吻说一句，15字以内。`, api.rnd(L.out));
                if (pid === 'me') { setBar(false); el.querySelector('[data-dock]').classList.add('watch'); tipb('你出局了，看 TA 们接完'); }
                taTimer = setTimeout(advance, 700);
                return;
            }
            finish();
        }
        async function taunt(pid, task, fb) {
            if (G.aiN >= 2) { api.sayAs(pid, fb); return; }
            G.aiN++;
            api.thinkAs(pid);
            const t = await api.aiAs(pid, task, { maxTokens: 60, quiet: true });
            if (!api.alive()) return;
            api.sayAs(pid, t || fb);
        }
        function timeUp() {
            if (!G || G.over || G.turn !== 'me') return;
            api.sayAs(chars[0].id, api.rnd(L.timeout));
            G.turn = '';
            fail('me', '超时');
        }
        function arm(key, b, label) {
            if (armKey === key) { clearArm(); return true; }
            clearArm();
            armKey = key; b.classList.add('arm'); const sp = b.querySelector('span'); sp.dataset.t = sp.textContent; sp.textContent = label;
            armT = setTimeout(clearArm, 3000);
            return false;
        }
        function clearArm() {
            clearTimeout(armT); armKey = '';
            el.querySelectorAll('.cy-act.arm').forEach(b => { b.classList.remove('arm'); const sp = b.querySelector('span'); if (sp && sp.dataset.t) sp.textContent = sp.dataset.t; });
        }
        function finish() {
            if (!G || G.over) return;
            stopTimers(); clearArm();
            G.over = true;
            const P = G.ps;
            const ids = api.players.map(p => p.id);
            let ranked, winners;
            if (G.play === 'endless') {
                ranked = ids.slice().sort((a, b) => P[b].score - P[a].score || P[b].n - P[a].n);
                const top = P[ranked[0]].score;
                winners = ranked.filter(id => P[id].score === top && top > 0);
            } else {
                const al = ids.filter(id => !P[id].out).sort((a, b) => P[b].score - P[a].score);
                const outs = ids.filter(id => P[id].out).sort((a, b) => P[b].outAt - P[a].outAt);
                ranked = [...al, ...outs];
                winners = al;
            }
            const win = winners.includes('me');
            const rounds = Math.floor(G.chain.length / Math.max(1, api.players.length));
            if (win) st.win++; else st.lose++;
            const best = G.chain.length > st.best;
            if (best) st.best = G.chain.length;
            api.players.forEach(p => {
                const k = pKey(p), s = st.ps[k] || (st.ps[k] = { g: 0, w: 0, n: 0, b: 0 });
                s.g++; if (winners.includes(p.id)) s.w++; s.n += P[p.id].n; s.b = Math.max(s.b, P[p.id].best);
            });
            saveSt();
            api.turnP(null);
            setBar(false);
            el.querySelector('[data-dock]').hidden = true;
            el.querySelectorAll('.cy-row.new').forEach(r => r.classList.remove('new'));
            const prev = G.chain[G.chain.length - 1];
            const meOut = P.me.out;
            const cand = meOut ? nextOf(D, prev, G.homo, G.used, null) : [];
            const why = G.play === 'endless' ? '无尽模式结束' : meOut ? `你${P.me.why}出局` : `${winners.length ? '坚持到了最后' : ''}`;
            const me = P.me;
            api.result({
                win, winners,
                ranking: api.multi || G.play === 'endless' ? ranked.map(id => ({ id, text: `${P[id].score} 分 · ${P[id].n} 个${P[id].best >= 2 ? ' · 连' + P[id].best : ''}${P[id].out ? ' · 出局' : ''}` })) : undefined,
                title: win ? (winners.length > 1 ? '并列第一' : '你赢了') : winners.length ? `${winners.map(nm).join('、')} 赢了` : '结束',
                sub: `${why ? why + ' · ' : ''}接了 ${G.chain.length} 个成语`,
                html: `<div class="ga-g-idiom cy-rs"><div><b>${me.score}</b><small>你的得分</small></div><div><b>${me.best}</b><small>最高连击</small></div><div><b>${G.chain.length}</b><small>本局${best ? ' · 新纪录' : '成语'}</small></div></div>${cand.length ? `<div class="ga-g-idiom cy-could">其实可以接 ${[...D.W[cand[0]]].map(c => `<span>${esc(c)}</span>`).join('')}</div>` : ''}`,
                again: start, againText: '再来一局',
            });
            const sp = winners.find(id => id !== 'me') || chars[0].id;
            taunt(sp, win ? `你们在玩成语接龙，${api.me.name}赢了你。用你的口吻说一句（可以不服气、撒娇或夸对方），20字以内。` : `你们在玩成语接龙，你${winners.includes(sp) ? '赢了' : '输了'}。用你的口吻说一句，20字以内。`, api.rnd(win ? L.fail : L.gloat));
            void rounds;
        }

        const onClick = e => {
            const b = e.target.closest('[data-cy]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.cy;
            if (a === 'mode') { cfg.mode = b.dataset.v; saveCfg(); home(true); }
            else if (a === 'play') {
                const v = b.dataset.v;
                if (v === 'time' && cfg.play === 'time') cfg.time = TIMES[(TIMES.indexOf(cfg.time) + 1) % TIMES.length];
                cfg.play = v; saveCfg(); home(true);
            }
            else if (a === 'time') { cfg.play = 'time'; cfg.time = TIMES[(TIMES.indexOf(cfg.time) + 1) % TIMES.length]; saveCfg(); home(true); }
            else if (a === 'level') { const ks = Object.keys(LEVELS); cfg.level = ks[(ks.indexOf(cfg.level) + 1) % ks.length]; saveCfg(); home(true); }
            else if (a === 'rules' || a === 'stats') {
                const r = el.querySelector('[data-rules]'); const was = b.classList.contains('on');
                el.querySelectorAll('.cy-rb').forEach(x => x.classList.remove('on'));
                r.innerHTML = a === 'rules' ? rulesHtml() : statsHtml();
                r.hidden = was; b.classList.toggle('on', !was); if (!was) requestAnimationFrame(() => r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
            }
            else if (a === 'start') start();
            else if (a === 'send') submit();
            else if (a === 'hint') hint();
            else if (a === 'quit') { if (G && !G.over && G.turn === 'me' && arm('quit', b, '确定认输？')) { G.turn = ''; fail('me', '认输'); } }
            else if (a === 'skip') { if (G && !G.over && G.turn === 'me') { clearInterval(timer); timer = 0; G.turn = ''; fail('me', '跳过'); } }
            else if (a === 'end') { if (G && !G.over && arm('end', b, '确定结束？')) finish(); }
        };
        el.addEventListener('click', onClick);
        home();
        return () => { stopTimers(); clearArm(); el.removeEventListener('click', onClick); G = null; };
    },
});
})();
