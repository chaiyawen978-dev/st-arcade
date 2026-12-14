// 游戏厅 · 狼人杀：你和角色们（不足 5 人用路人补位）。夜里狼人刀人、预言家查验、女巫用药；白天发言、投票。
(function () {
'use strict';
if (!window.GA) return;

const ROLES = {
    5: ['狼人', '预言家', '女巫', '村民', '村民'],
    6: ['狼人', '狼人', '预言家', '女巫', '猎人', '村民'],
    7: ['狼人', '狼人', '预言家', '女巫', '猎人', '村民', '村民'],
    8: ['狼人', '狼人', '预言家', '女巫', '猎人', '村民', '村民', '村民'],
    9: ['狼人', '狼人', '狼人', '预言家', '女巫', '猎人', '村民', '村民', '村民'],
};
const RDESC = {
    '狼人': '每晚和队友一起刀一个人。白天藏好身份，把好人投出去。',
    '预言家': '每晚查验一个人是好人还是狼人。',
    '女巫': '一瓶解药、一瓶毒药，各用一次；同一晚只能用一瓶。',
    '猎人': '出局时（被毒除外）可以开枪带走一个人。',
    '村民': '没有技能，靠发言和投票找出狼人。',
};
const NPC_NAMES = ['路人甲', '路人乙', '路人丙', '路人丁'];
const IC = {
    moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
};

GA.reg({
    id: 'werewolf', name: '狼人杀', desc: '天黑请闭眼，找出狼人', order: 52, group: 'party',
    players: { min: 2, max: 9, note: '5–9 人局；不足 5 人时用路人补位' }, badge: '5–9人',
    icon: '<path d="M5 19l2-9 3 3 2-6 2 6 3-3 2 9z"/><circle cx="10" cy="15" r=".8"/><circle cx="14" cy="15" r=".8"/>',
    mount(el, api) {
        const ME = 'me';
        let G = null, pend = null;
        const wait = () => new Promise(r => { pend = r; });
        const fire = v => { const f = pend; pend = null; if (f) f(v); };
        const Q = s => el.querySelector(s);
        const chk = () => { if (!api.alive()) throw 'x'; };
        const sleep = async ms => { await api.sleep(G && G.ff ? Math.min(ms, 120) : ms); chk(); };
        const rnd = api.rnd, esc = api.esc;

        /* ---------------- 菜单 ---------------- */
        function menu() {
            G = null;
            api.turnP(null); api.hideSay(); el.classList.remove('night', 'day');
            api.players.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); api.outP(p.id, false); });
            const n = Math.max(5, api.players.length), npc = n - api.players.length;
            const st = api.store.get('stats', { n: 0, w: 0 });
            const roles = ROLES[n];
            const cnt = {}; roles.forEach(r => { cnt[r] = (cnt[r] || 0) + 1; });
            el.innerHTML = `<div class="ww-menu">
  <div class="ww-hero"><div class="ww-moon">${api.svg(IC.moon)}</div><div class="ga-big">狼人杀</div>
   <div class="ga-sub">${n} 人局 · ${api.players.length - 1} 位角色${npc ? ` + ${npc} 位路人` : ''}</div></div>
  <div class="ww-roles">${Object.keys(cnt).map(r => `<div class="ww-rc"><b>${r}</b><em>×${cnt[r]}</em><span>${RDESC[r]}</span></div>`).join('')}</div>
  <div class="ww-note">狼人全部出局 → 好人胜；存活狼人数 ≥ 好人数 → 狼人胜。出局不公开身份。</div>
  <div class="ww-go"><span class="ga-sub">战绩 ${st.w} 胜 / ${st.n} 局</span><button type="button" class="ga-btn" data-a="start">发身份</button></div>
</div>`;
        }

        /* ---------------- 工具 ---------------- */
        const S = i => G.seats[i];
        const tag = i => `${i + 1}号`;
        const label = i => `${i + 1}号${S(i).kind === 'user' ? '（你）' : S(i).name}`;
        const isWolf = i => S(i).role === '狼人';
        const aliveIdx = () => G.seats.map((s, i) => (s.alive ? i : -1)).filter(i => i >= 0);
        const meIdx = () => G.seats.findIndex(s => s.kind === 'user');
        const goodAlive = () => aliveIdx().filter(i => !isWolf(i));
        const wolvesAlive = () => aliveIdx().filter(isWolf);
        const pidOf = i => S(i).pid;
        function avatar(i) { const s = S(i); return s.kind === 'npc' ? `<i class="ga-av ww-npc"><span>${esc(s.name.slice(-1))}</span></i>` : api.avatarP(s.pid); }
        function log(t, cls) { G.log.push({ t, cls: cls || '', d: G.day }); drawLog(); }
        function mod(t) { const m = Q('.ww-mod-t'); if (m) m.textContent = t; }
        function phase(night) {
            el.classList.toggle('night', night); el.classList.toggle('day', !night);
            const p = Q('.ww-ph'); if (p) p.innerHTML = `${api.svg(night ? IC.moon : IC.sun)}<b>${night ? '第 ' + G.day + ' 夜' : '第 ' + G.day + ' 天'}</b>`;
        }
        function frame() {
            el.innerHTML = `<div class="ww-bar"><span class="ww-ph"></span><span class="ww-mod-t"></span><button type="button" class="ga-btn ghost sm" data-a="ff">快进</button></div>
<div class="ww-stage"><div class="ww-seats"></div><div class="ww-say" hidden></div></div>
<div class="ww-ctl"></div>
<div class="ww-me"><div class="ww-card"></div><div class="ww-mine"></div></div>
<div class="ww-logw"><button type="button" class="ww-logt" data-a="log">记录<span></span></button><div class="ww-log"></div></div>`;
        }
        function drawSeats() {
            const box = Q('.ww-seats'); if (!box || !G) return;
            const me = meIdx(), myRole = S(me).role;
            box.classList.toggle('n9', G.seats.length >= 8);
            box.innerHTML = G.seats.map((s, i) => {
                let mark = '';
                if (i === me) mark = s.role;
                else if (myRole === '狼人' && isWolf(i)) mark = '狼队友';
                else if (G.seerKnow[i] != null && myRole === '预言家') mark = G.seerKnow[i] ? '查验：狼' : '查验：好人';
                if (G.over) mark = s.role;
                const can = G.pick && G.pick.ok(i);
                const v = G.tally && G.tally[i] ? `<span class="ww-vt">${G.tally[i]} 票</span>` : '';
                return `<button type="button" class="ww-seat${s.alive ? '' : ' dead'}${can ? ' can' : ''}${G.pick && G.pick.sel === i ? ' sel' : ''}${G.speaking === i ? ' talk' : ''}${i === me ? ' me' : ''}" data-seat="${i}">
  <span class="ww-no">${i + 1}</span>${avatar(i)}<b>${esc(i === me ? '你' : s.name)}</b><em>${s.alive ? esc(mark) || '&nbsp;' : '出局' + (G.over || mark ? ' · ' + esc(mark) : '')}</em>${v}</button>`;
            }).join('');
        }
        function drawLog() {
            const b = Q('.ww-log'); if (!b) return;
            b.innerHTML = G.log.slice(-60).map(l => `<div class="ww-l ${l.cls}">${esc(l.t)}</div>`).join('');
            b.scrollTop = b.scrollHeight;
            const c = Q('.ww-logt span'); if (c) c.textContent = G.log.length;
        }
        function drawMine() {
            const m = Q('.ww-mine'); if (!m) return;
            const me = meIdx(), r = S(me).role, notes = G.notes;
            let h = '';
            if (r === '狼人') h = `狼队友：${wolfTeam().filter(i => i !== me).map(label).join('、') || '无'}`;
            if (notes.length) h += (h ? ' · ' : '') + notes.join(' · ');
            if (r === '女巫') h += (h ? ' · ' : '') + `解药${G.witch.save ? '可用' : '已用'}，毒药${G.witch.poison ? '可用' : '已用'}`;
            m.innerHTML = h ? `<span>我的信息</span>${esc(h)}` : '';
        }
        const wolfTeam = () => G.seats.map((s, i) => (s.role === '狼人' ? i : -1)).filter(i => i >= 0);
        function ctl(h) { const c = Q('.ww-ctl'); if (c) c.innerHTML = h || ''; const inp = c && c.querySelector('input'); if (inp) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) { /* */ } }, 50); }
        function showSay(i, t) {
            const b = Q('.ww-say'); if (!b) return;
            b.hidden = false; b.innerHTML = `${avatar(i)}<div><b>${esc(label(i))}</b><p>${t == null ? '<span class="ww-dots"><i></i><i></i><i></i></span>' : esc(t)}</p></div>`;
            if (S(i).kind === 'char') { if (t == null) api.thinkAs(pidOf(i)); else api.sayAs(pidOf(i), t); }
        }
        /* 让你点一个座位 */
        async function pickSeat(ok, tip, okText, skipText) {
            G.pick = { ok, sel: null }; drawSeats();
            ctl(`<div class="ww-tip">${esc(tip)}</div><div class="ga-actions">${skipText ? `<button type="button" class="ga-btn ghost" data-a="skip">${esc(skipText)}</button>` : ''}<button type="button" class="ga-btn" data-a="ok" disabled>${esc(okText || '确定')}</button></div>`);
            for (;;) {
                const v = await wait(); chk();
                if (v === 'skip') { G.pick = null; drawSeats(); ctl(''); return null; }
                if (v === 'ok' && G.pick.sel != null) { const s = G.pick.sel; G.pick = null; drawSeats(); ctl(''); return s; }
            }
        }
        async function choose(tip, btns) {
            ctl(`<div class="ww-tip">${esc(tip)}</div><div class="ga-actions">${btns.map(([k, t, g]) => `<button type="button" class="ga-btn${g ? ' ghost' : ''}" data-a="${k}">${esc(t)}</button>`).join('')}</div>`);
            for (;;) { const v = await wait(); chk(); if (btns.some(b => b[0] === v)) { ctl(''); return v; } }
        }
        async function userText(tip, ph) {
            ctl(`<div class="ww-tip">${esc(tip)}</div><div class="ga-in"><input class="ww-in" maxlength="80" placeholder="${esc(ph || '说点什么……')}"><button type="button" class="ga-btn" data-a="say">发言</button></div><div class="ga-actions"><button type="button" class="ga-btn ghost" data-a="pass">过</button></div>`);
            for (;;) {
                const v = await wait(); chk();
                if (v === 'pass') { ctl(''); return ''; }
                if (v === 'say') { const t = String(Q('.ww-in')?.value || '').trim(); if (t) { ctl(''); return t.slice(0, 80); } api.toast('写点什么，或者点「过」'); }
            }
        }
        async function cont(text) {
            if (!S(meIdx()).alive || G.ff) { await sleep(900); return; }
            ctl(`<div class="ga-actions"><button type="button" class="ga-btn" data-a="go">${esc(text || '继续')}</button></div>`);
            for (;;) { const v = await wait(); chk(); if (v === 'go') { ctl(''); return; } }
        }

        /* ---------------- 怀疑度 ---------------- */
        function bump(L, j, v) { if (L === j) return; const s = G.susp[L]; s[j] = (s[j] || 0) + v; }
        function known(L, j) { // L 确定知道 j 的阵营？ 返回 true=狼 false=好 null=不知
            if (isWolf(L)) return isWolf(j);
            if (S(L).role === '预言家' && G.checks[L] && j in G.checks[L]) return G.checks[L][j];
            return null;
        }
        function suspicion(L, j) { const k = known(L, j); if (k === true) return 50; if (k === false) return -50; return G.susp[L][j] || 0; }
        function topSuspect(L, pool) {
            let best = null, bs = -1e9;
            pool.forEach(j => { if (j === L) return; const s = suspicion(L, j) + Math.random() * 0.3; if (s > bs) { bs = s; best = j; } });
            return best;
        }
        /* 一段发言（结构化）会如何影响每个听众 */
        function hear(sp, plan) {
            const claims = G.seerClaims;
            if (plan.claim === '预言家' && !claims.includes(sp)) claims.push(sp);
            G.seats.forEach((s, L) => {
                if (L === sp || s.kind === 'user') return;
                if (plan.claim === '预言家') {
                    if (S(L).role === '预言家') bump(L, sp, 20);
                    else if (claims.length === 1) bump(L, sp, -1.5);
                    else claims.forEach(c => bump(L, c, 0.6));
                    if (plan.check != null) {
                        const w = claims.length === 1 ? 1 : 0.5;
                        if (plan.check === L && plan.wolf && !isWolf(L)) bump(L, sp, 20);
                        else bump(L, plan.check, (plan.wolf ? 3 : -2) * w);
                    }
                }
                if (plan.claim === '猎人' || plan.claim === '女巫') bump(L, sp, -1);
                if (plan.accuse != null) {
                    bump(L, plan.accuse, 0.7);
                    if (plan.accuse === L && !isWolf(L)) bump(L, sp, 1.6);
                    if (known(L, plan.accuse) === false) bump(L, sp, 1);
                }
                if (plan.trust != null) { bump(L, plan.trust, -0.5); if (known(L, plan.trust) === true) bump(L, sp, 1.5); }
            });
        }
        /* 你说的话 → 结构化 */
        function parseUser(t, me) {
            const nums = [...t.matchAll(/(\d)\s*号/g)].map(m => +m[1] - 1).filter(i => i >= 0 && i < G.seats.length && i !== me);
            G.seats.forEach((s, i) => { if (i !== me && s.name && t.includes(s.name) && !nums.includes(i)) nums.push(i); });
            const p = {};
            if (/我(是|就是)?预言家|我是真预言家/.test(t)) { p.claim = '预言家'; if (nums.length) { p.check = nums[0]; p.wolf = /查杀|是狼|狼人|狼/.test(t) && !/金水|好人/.test(t); } }
            else if (/我是猎人/.test(t)) p.claim = '猎人';
            else if (/我是女巫/.test(t)) p.claim = '女巫';
            if (nums.length && p.check == null) { if (/好人|金水|信|不是狼/.test(t) && !/狼人|查杀|怀疑|投/.test(t)) p.trust = nums[0]; else p.accuse = nums[0]; }
            return p;
        }

        /* ---------------- 角色发言计划 ---------------- */
        function planFor(i) {
            const role = S(i).role, live = aliveIdx(), p = {};
            const others = live.filter(j => j !== i);
            if (role === '预言家') {
                const ck = G.checks[i] || {}, keys = Object.keys(ck).map(Number);
                const wolfFound = keys.find(j => ck[j] && S(j).alive);
                if (G.claimed[i] || wolfFound != null || G.day >= 2 || G.seerClaims.length) {
                    G.claimed[i] = true; p.claim = '预言家';
                    const last = G.lastCheck[i];
                    if (last != null) { p.check = last; p.wolf = ck[last]; }
                    if (wolfFound != null) p.accuse = wolfFound;
                    else if (last != null && !ck[last]) p.trust = last;
                } else p.accuse = topSuspect(i, others);
            } else if (role === '狼人') {
                const realSeer = G.seerClaims.find(c => S(c).role === '预言家' && S(c).alive);
                const exposed = realSeer != null && G.checks[realSeer] && Object.keys(G.checks[realSeer]).some(k => G.checks[realSeer][k] && isWolf(+k) && S(+k).alive);
                if (exposed && !G.fakeClaim && Math.random() < 0.6) {
                    G.fakeClaim = i; p.claim = '预言家'; p.check = realSeer; p.wolf = true; p.accuse = realSeer;
                } else if (G.fakeClaim === i) { p.claim = '预言家'; const t = rnd(others.filter(j => !isWolf(j))); p.check = t; p.wolf = true; p.accuse = t; }
                else {
                    const goods = others.filter(j => !isWolf(j));
                    // 跟着大家怀疑好人，但别踩队友
                    let best = goods[0], bs = -1e9;
                    goods.forEach(j => { const s = pubSusp(j) + (realSeer === j ? 2 : 0) + Math.random() * 0.8; if (s > bs) { bs = s; best = j; } });
                    p.accuse = best;
                }
            } else {
                const t = topSuspect(i, others);
                if (role === '猎人' && G.heat && G.heat[i] >= 2) p.claim = '猎人';
                if (role === '女巫' && G.poisoned != null && Math.random() < 0.5) { p.claim = '女巫'; p.accuse = G.poisoned; }
                else if (t != null && suspicion(i, t) > 0.4) p.accuse = t;
                else if (Math.random() < 0.5 && t != null) p.accuse = t;
            }
            return p;
        }
        function pubSusp(j) { let s = 0, n = 0; aliveIdx().forEach(L => { if (L !== j && S(L).kind !== 'user' && !isWolf(L)) { s += G.susp[L][j] || 0; n++; } }); return n ? s / n : 0; }
        function planText(i, p) {
            const parts = [];
            if (p.claim === '预言家') {
                parts.push(rnd(['我是预言家。', '我跳预言家。', '预言家在这，听我说。']));
                if (p.check != null) parts.push(`昨晚查了${tag(p.check)}，${p.wolf ? '是狼人，查杀！' : '是好人，金水。'}`);
            }
            if (p.claim === '猎人') parts.push('我是猎人，投我的话我会开枪带走一个。');
            if (p.claim === '女巫') parts.push(p.accuse != null ? `我是女巫，毒药已经交了，${tag(p.accuse)}。` : '我是女巫。');
            if (p.accuse != null && !(p.claim === '预言家' && p.check === p.accuse) && p.claim !== '女巫')
                parts.push(rnd([`我觉得${tag(p.accuse)}有问题，`, `${tag(p.accuse)}的发言不太对劲，`, `我比较怀疑${tag(p.accuse)}，`]) + rnd(['今天先出 TA。', '大家看着点。', '我这票给 TA。']));
            if (p.trust != null && p.claim !== '预言家') parts.push(`${tag(p.trust)}我觉得是好人。`);
            if (!parts.length) parts.push(rnd(['我没什么信息，先听后面的。', '目前看不出来，我再观察一下。', '过，等投票再说。']));
            return parts.join('');
        }
        function planBrief(p) {
            const a = [];
            if (p.claim === '预言家') a.push(`公开宣称自己是预言家${p.check != null ? `，说昨晚查验了${tag(p.check)}，结果是${p.wolf ? '狼人' : '好人'}` : ''}`);
            if (p.claim === '猎人') a.push('公开自己是猎人，警告别投你');
            if (p.claim === '女巫') a.push('公开自己是女巫' + (p.accuse != null ? `，说毒了${tag(p.accuse)}` : ''));
            if (p.accuse != null && p.claim !== '女巫') a.push(`表示怀疑${tag(p.accuse)}，建议投 TA`);
            if (p.trust != null) a.push(`表示${tag(p.trust)}像好人`);
            if (!a.length) a.push('说自己暂时没信息，先观察');
            return a.join('；');
        }
        function knowledge(i) {
            const r = S(i).role, k = [];
            if (r === '狼人') k.push(`你的狼队友：${wolfTeam().filter(j => j !== i).map(tag).join('、') || '无'}。你要伪装成好人`);
            if (r === '预言家') { const ck = G.checks[i] || {}; const ks = Object.keys(ck); if (ks.length) k.push('你的查验：' + ks.map(j => `${tag(+j)}是${ck[j] ? '狼人' : '好人'}`).join('，')); }
            if (r === '女巫' && G.witchSaw != null) k.push(`你知道第 1 夜被刀的是${tag(G.witchSaw)}`);
            return k.join('；');
        }

        async function aiSpeak(i, p, kind) {
            let t = '';
            const s = S(i);
            if (s.kind === 'char' && !G.ff && G.aiDay[i] !== G.day) {
                G.aiDay[i] = G.day;
                showSay(i, null);
                const today = G.log.filter(l => l.d === G.day && l.cls === 'sp').slice(-5).map(l => l.t.slice(0, 50)).join('\n');
                t = await api.aiAs(s.pid, `${kind === 'last' ? '你出局了，说一句遗言' : '轮到你发言'}。按「发言要点」用你的口吻说 1–2 句，40 字内，提到玩家用「N号」。只输出你说的话。`, {
                    ctx: `你是 ${tag(i)}，身份「${s.role}」（${s.role === '狼人' ? '绝不能暴露' : '除非要点里公开，否则保密'}）。${knowledge(i)}。\n存活：${aliveIdx().map(label).join('、')}。\n今天已有发言：\n${today || '（你第一个说）'}\n发言要点：${planBrief(p)}。`, maxTokens: 90,
                });
                chk();
                t = String(t || '').replace(/\n+/g, ' ').trim().slice(0, 90);
            }
            return t || planText(i, p);
        }

        /* ================= 主流程 ================= */
        async function start() {
            const n = Math.max(5, api.players.length);
            const roles = api.shuffle(ROLES[n].slice());
            const seats = api.players.map(p => ({ pid: p.id, name: p.name, kind: p.kind }));
            for (let k = 0; seats.length < n; k++) seats.push({ pid: 'npc' + k, name: NPC_NAMES[k], kind: 'npc' });
            const order = api.shuffle(seats.slice());
            G = { seats: order.map((s, i) => ({ ...s, role: roles[i], alive: true })), day: 1, log: [], notes: [], susp: {}, checks: {}, lastCheck: {}, claimed: {}, seerClaims: [], seerKnow: {},
                witch: { save: true, poison: true }, aiDay: {}, ff: false, over: false, pick: null, tally: null, heat: {}, poisoned: null, witchSaw: null, fakeClaim: null };
            G.seats.forEach((_, i) => { G.susp[i] = {}; G.seats.forEach((__, j) => { if (j !== i) G.susp[i][j] = Math.random() * 0.4; }); });
            frame(); phase(true); drawSeats(); drawLog();
            G.seats.forEach((s, i) => { if (s.kind !== 'npc') { api.infoP(s.pid, String(i + 1)); api.subP(s.pid, ''); } });
            const me = meIdx(), r = S(me).role;
            const card = api.secretFor(ME, `<div class="ww-rolec"><b>${r}</b><span>${RDESC[r]}</span>${r === '狼人' ? `<em>队友：${wolfTeam().filter(i => i !== me).map(label).join('、')}</em>` : ''}</div>`, { title: `你是 ${tag(me)} · 身份牌`, hint: '点一下查看身份，别让别人看到' });
            G.seats.forEach((s, i) => { if (s.kind === 'char') api.secretFor(s.pid, s.role); });
            Q('.ww-card').appendChild(card);
            mod('看看你的身份');
            log(`本局 ${n} 人：${Object.entries(ROLES[n].reduce((o, x) => { o[x] = (o[x] || 0) + 1; return o; }, {})).map(([k, v]) => k + v).join('、')}`, 'sys');
            ctl(`<div class="ga-actions"><button type="button" class="ga-btn" data-a="go">天黑请闭眼</button></div>`);
            for (;;) { const v = await wait(); chk(); if (v === 'go') break; }
            ctl(''); drawMine();
            for (;;) {
                await night(); if (await over()) return;
                await day(); if (await over()) return;
                G.day++;
                if (G.day > 14) { finish('狼人'); return; }
            }
        }

        async function night() {
            phase(true); G.speaking = null; G.tally = null; drawSeats(); Q('.ww-say').hidden = true; api.hideSay(); api.turnP(null);
            mod('天黑请闭眼'); log(`—— 第 ${G.day} 夜 ——`, 'ph');
            await sleep(700);
            const me = meIdx(), myRole = S(me).role, meAlive = S(me).alive;
            /* 狼人 */
            mod('狼人请睁眼');
            const wolves = wolvesAlive();
            const aiTarget = wolfChoice();
            let target = aiTarget;
            if (myRole === '狼人' && meAlive) {
                const mates = wolves.filter(i => i !== me);
                const sug = mates.length ? `队友 ${mates.map(tag).join('、')} 建议刀 ${tag(aiTarget)}` : `建议刀 ${tag(aiTarget)}`;
                const t = await pickSeat(i => S(i).alive && !isWolf(i), `${sug}。点一个人，今晚刀 TA`, '刀 TA', '听队友的');
                target = t == null ? aiTarget : t;
                if (mates.length) mates.forEach(w => { if (S(w).kind === 'char') api.subP(S(w).pid, ''); });
            } else await sleep(900);
            G.notes = G.notes.filter(x => !x.startsWith('今晚'));
            if (myRole === '狼人' && meAlive) G.notes.push(`今晚刀了${tag(target)}`);
            /* 预言家 */
            const seer = G.seats.findIndex(s => s.role === '预言家' && s.alive);
            if (seer >= 0) {
                mod('预言家请睁眼');
                let t;
                if (seer === me) {
                    t = await pickSeat(i => S(i).alive && i !== me && G.seerKnow[i] == null, '点一个人，查验 TA 的身份', '查验');
                    if (t != null) { G.seerKnow[t] = isWolf(t); G.notes.push(`${tag(t)}是${isWolf(t) ? '狼人' : '好人'}`); drawSeats(); drawMine(); await cont(`${tag(t)} 是${isWolf(t) ? '狼人' : '好人'}，知道了`); }
                } else {
                    const ck = G.checks[seer] = G.checks[seer] || {};
                    const pool = aliveIdx().filter(i => i !== seer && !(i in ck));
                    t = pool.length ? topSuspect(seer, pool) : null;
                    if (t != null) { ck[t] = isWolf(t); G.lastCheck[seer] = t; }
                    await sleep(800);
                }
            }
            /* 女巫 */
            let saved = false, poison = null;
            const witch = G.seats.findIndex(s => s.role === '女巫' && s.alive);
            if (witch >= 0) {
                mod('女巫请睁眼');
                if (G.day === 1) G.witchSaw = target;
                if (witch === me) {
                    if (G.witch.save) {
                        const v = await choose(`今晚 ${label(target)} 被刀了，用解药吗？`, [['no', '不救', 1], ['save', '用解药']]);
                        if (v === 'save') { saved = true; G.witch.save = false; G.notes.push(`第${G.day}夜救了${tag(target)}`); }
                    } else await cont('今晚有人被刀，你的解药已经用过了');
                    if (!saved && G.witch.poison) {
                        const p = await pickSeat(i => S(i).alive && i !== me, '要用毒药吗？点一个人毒 TA', '毒 TA', '不用');
                        if (p != null) { poison = p; G.witch.poison = false; G.notes.push(`第${G.day}夜毒了${tag(p)}`); }
                    }
                    drawMine();
                } else {
                    if (G.witch.save && (G.day === 1 || G.seerClaims.includes(target) && !isWolf(target)) && target !== witch) { saved = true; G.witch.save = false; }
                    else if (G.witch.save && target === witch && G.day === 1) { saved = true; G.witch.save = false; }
                    if (!saved && G.witch.poison) {
                        const pool = aliveIdx().filter(i => i !== witch);
                        const t = topSuspect(witch, pool);
                        if (t != null && suspicion(witch, t) >= 3.5) { poison = t; G.witch.poison = false; G.poisoned = t; }
                    }
                    await sleep(700);
                }
            }
            G.dead = [];
            if (target != null && !saved) G.dead.push({ i: target, how: 'wolf' });
            if (poison != null && !G.dead.some(d => d.i === poison)) G.dead.push({ i: poison, how: 'poison' });
            drawMine(); mod('天快亮了');
            await sleep(600);
        }
        function wolfChoice() {
            const goods = goodAlive();
            const realSeer = G.seerClaims.find(c => S(c).alive && !isWolf(c));
            if (realSeer != null) return realSeer;
            const claimed = goods.filter(i => G.claimedRole && G.claimedRole[i]);
            if (claimed.length) return rnd(claimed);
            // 刀大家都信任的好人（怀疑度低），带点随机
            let best = goods[0], bs = -1e9;
            goods.forEach(j => { const s = -pubSusp(j) + Math.random() * 1.2; if (s > bs) { bs = s; best = j; } });
            return best;
        }
        function kill(i) { S(i).alive = false; if (S(i).kind !== 'npc') { api.outP(S(i).pid, true); api.subP(S(i).pid, '出局'); } drawSeats(); }

        async function hunterShot(i, how) {
            if (S(i).role !== '猎人' || how === 'poison') return;
            const me = meIdx();
            let t;
            if (i === me) t = await pickSeat(j => S(j).alive && j !== me, '你是猎人，开枪带走一个人吗？', '开枪', '不开枪');
            else { t = topSuspect(i, aliveIdx().filter(j => j !== i)); if (t != null && suspicion(i, t) < 0.2 && Math.random() < 0.3) t = null; }
            if (t == null) { log(`${label(i)} 是猎人，没有开枪`, 'sys'); return; }
            showSay(i, `我是猎人，我带走${tag(t)}！`);
            log(`${label(i)} 亮出猎人身份，开枪带走了 ${label(t)}`, 'death');
            mod(`猎人开枪：${label(t)} 出局`);
            kill(t);
            await sleep(1000);
            await lastWords(t);
        }
        async function lastWords(i) {
            const me = meIdx();
            G.speaking = i; drawSeats();
            if (i === me) {
                const t = await userText('你出局了，留下遗言吧', '比如：我是好人，3号很可疑');
                if (t) { log(`${label(i)}（遗言）：${t}`, 'sp'); hear(i, parseUser(t, i)); }
            } else {
                const p = planFor(i);
                const t = await aiSpeak(i, p, 'last');
                showSay(i, t); log(`${label(i)}（遗言）：${t}`, 'sp'); hear(i, p);
                await sleep(1400);
            }
            G.speaking = null; drawSeats();
        }

        async function day() {
            phase(false);
            const ds = G.dead;
            if (!ds.length) { mod('天亮了，昨晚是平安夜'); log('天亮了，昨晚是平安夜', 'ph'); }
            else {
                mod(`天亮了，昨晚 ${ds.map(d => tag(d.i)).join('、')} 倒下了`);
                log(`天亮了，昨晚 ${ds.map(d => label(d.i)).join('、')} 倒下了`, 'death');
                ds.forEach(d => kill(d.i));
            }
            await sleep(900);
            for (const d of ds) { await hunterShot(d.i, d.how); if (checkWin()) return; }
            if (checkWin()) return;
            if (G.day === 1) for (const d of ds) await lastWords(d.i);
            /* 发言 */
            const live = aliveIdx();
            const startAt = ds.length ? (ds[0].i + 1) : Math.floor(Math.random() * G.seats.length);
            const order = live.slice().sort((a, b) => ((a - startAt + 99) % G.seats.length) - ((b - startAt + 99) % G.seats.length));
            mod(`从 ${tag(order[0])} 开始发言`);
            const me = meIdx();
            for (const i of order) {
                if (!S(i).alive) continue;
                G.speaking = i; drawSeats();
                if (S(i).kind !== 'npc') api.turnP(S(i).pid);
                if (i === me) {
                    mod('轮到你发言');
                    const t = await userText('轮到你发言（可以说「我是预言家，3号查杀」「我怀疑2号」）', '你的发言');
                    log(`${label(i)}：${t || '（过）'}`, 'sp');
                    if (t) { const p = parseUser(t, i); hear(i, p); if (p.accuse != null) G.heat[p.accuse] = (G.heat[p.accuse] || 0) + 1; }
                } else {
                    mod(`${label(i)} 发言`);
                    const p = planFor(i);
                    if (p.claim && p.claim !== '预言家') (G.claimedRole = G.claimedRole || {})[i] = p.claim;
                    const t = await aiSpeak(i, p, 'speak');
                    showSay(i, t); log(`${label(i)}：${t}`, 'sp'); hear(i, p);
                    if (p.accuse != null) G.heat[p.accuse] = (G.heat[p.accuse] || 0) + 1;
                    await sleep(G.ff ? 200 : 1500);
                }
            }
            G.speaking = null; api.turnP(null); drawSeats();
            /* 投票 */
            mod('请投票');
            const votes = {};
            G.seats.forEach((s, L) => {
                if (!s.alive || L === me) return;
                const pool = aliveIdx().filter(j => j !== L);
                if (isWolf(L)) {
                    const rs = G.seerClaims.find(c => S(c).alive && !isWolf(c));
                    const goods = pool.filter(j => !isWolf(j));
                    let best = goods[0], bs = -1e9;
                    goods.forEach(j => { const v = pubSusp(j) + (j === rs ? 3 : 0) + (G.heat[j] || 0) * 0.4 + Math.random() * 0.5; if (v > bs) { bs = v; best = j; } });
                    votes[L] = best;
                } else votes[L] = topSuspect(L, pool);
            });
            if (S(me).alive) {
                const t = await pickSeat(i => S(i).alive && i !== me, '点一个人投出去', '投 TA', '弃票');
                if (t != null) votes[me] = t;
            } else await sleep(600);
            G.tally = {};
            Object.values(votes).forEach(t => { if (t != null) G.tally[t] = (G.tally[t] || 0) + 1; });
            drawSeats();
            const detail = {};
            Object.entries(votes).forEach(([v, t]) => { if (t != null) (detail[t] = detail[t] || []).push(tag(+v)); });
            log('投票：' + Object.keys(detail).map(t => `${tag(+t)} ← ${detail[t].join(' ')}`).join('；'), 'vote');
            const mx = Math.max(0, ...Object.values(G.tally));
            const tops = Object.keys(G.tally).filter(k => G.tally[k] === mx).map(Number);
            G.heat = {};
            if (!mx || tops.length > 1) {
                mod('平票，今天没有人出局'); log('平票，没有人出局', 'sys');
                await cont('进入黑夜');
                return;
            }
            const out = tops[0];
            mod(`${label(out)} 被投出局`); log(`${label(out)} 被投票出局`, 'death');
            // 投错人的会被怀疑（之后才知道，这里不公开身份，只让看过发言的人稍微更信任投出者的对手）
            kill(out);
            await sleep(800);
            await lastWords(out);
            await hunterShot(out, 'vote');
            if (!checkWin()) await cont('进入黑夜');
        }

        function checkWin() { const w = wolvesAlive().length, g = goodAlive().length; return !w ? '好人' : w >= g ? '狼人' : null; }
        async function over() { const w = checkWin(); if (!w) return false; finish(w); return true; }
        function finish(side) {
            G.over = true; G.pick = null; G.tally = null; drawSeats(); api.turnP(null);
            const me = meIdx(), myWin = (side === '狼人') === isWolf(me);
            const winners = G.seats.filter(s => s.kind !== 'npc' && ((side === '狼人') === (s.role === '狼人'))).map(s => s.pid);
            const st = api.store.get('stats', { n: 0, w: 0 }); st.n++; if (myWin) st.w++; api.store.set('stats', st);
            log(`游戏结束：${side}阵营胜利`, 'ph');
            mod(`${side}阵营胜利`);
            const sp = G.seats.find(s => s.kind === 'char' && s.alive) || G.seats.find(s => s.kind === 'char');
            if (sp) api.sayAs(sp.pid, (side === '狼人') === (sp.role === '狼人') ? rnd(['赢了，配合得不错。', '这局是我们的。']) : rnd(['下一局我一定认出来。', '藏得真好……']));
            const order = [...G.seats.keys()].sort((a, b) => ((side === '狼人') !== isWolf(a)) - ((side === '狼人') !== isWolf(b)) || a - b);
            api.result({
                winners, win: myWin,
                title: `${side}阵营胜利`, sub: `你是 ${tag(me)} ${S(me).role} · ${myWin ? '你赢了' : '你输了'} · 共 ${G.day} 天`,
                ranking: order.filter(i => S(i).kind !== 'npc').map(i => ({ id: S(i).pid, text: `${tag(i)} ${S(i).role}${S(i).alive ? '' : ' · 出局'}` })),
                html: `<div class="ww-sum">${G.seats.map((s, i) => `<span class="${s.alive ? '' : 'd'}${s.role === '狼人' ? ' w' : ''}"><i>${i + 1}</i>${esc(s.kind === 'user' ? '你' : s.name)}<b>${s.role}</b></span>`).join('')}</div>
<details class="ww-full"><summary>本局记录</summary>${G.log.map(l => `<div class="ww-l ${l.cls}">${esc(l.t)}</div>`).join('')}</details>`,
                again: () => menu(), againText: '再来一局',
            });
        }

        el.addEventListener('click', e => {
            const t = e.target;
            const seat = t.closest('[data-seat]');
            if (seat && G && G.pick) { const i = +seat.dataset.seat; if (G.pick.ok(i)) { G.pick.sel = i; drawSeats(); const b = Q('[data-a=ok]'); if (b) b.disabled = false; } return; }
            const a = t.closest('[data-a]'); if (!a || a.disabled) return;
            const k = a.dataset.a;
            if (k === 'start') { start().catch(err => { if (err !== 'x') console.error('[狼人杀]', err); }); return; }
            if (k === 'ff') { if (G) { G.ff = !G.ff; a.classList.toggle('on', G.ff); a.textContent = G.ff ? '快进中' : '快进'; } return; }
            if (k === 'log') { el.classList.toggle('ww-logopen'); return; }
            fire(k);
        });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('.ww-in')) { e.preventDefault(); fire('say'); } });
        menu();
        return () => { pend = null; };
    },
});
})();
