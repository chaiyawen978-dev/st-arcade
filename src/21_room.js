// 游戏厅 · 密室逃脱：AI 现编一个小密室（或用内置的），你点物件 / 输入行动，和角色一起找线索、开锁、逃出去。
(function () {
'use strict';
if (!window.GA) return;

/* 密室格式：
   { n 名字, intro 开场, door 门的描述, code 门的密码 或 needDoor 开门要的道具, win 逃出时的描述,
     o: [{ id, n 名字, t 调查结果, give 得到的道具, f 得到的线索标记, need 需要的道具, nt 缺道具时的描述,
           lock 物件自己的密码, lt 上锁时的描述, ta 角色看到后说的话 }],
     hints: [[条件, 提示]]   条件 '!x'：还没有 x（线索标记 / 道具 / 看过的物件 id）时给这条；'' 为最后一条 } */
const ROOMS = [
    { id: 'study', n: '旧书房', intro: '你和 TA 醒来时，被锁在一间满是灰尘的旧书房里。', code: '749', door: '门上有一把三位数的密码锁。', win: '咔哒——门开了！走廊的风吹进来。',
      o: [{ id: 'clock', n: '挂钟', t: '挂钟早就停了，指针停在 7 点整。钟的背面用小刀刻着一个「一」字。', f: 'clock', ta: '7 点……这个钟背后怎么刻了个「一」？' },
          { id: 'photo', n: '相框', t: '一张泛黄的全家福，照片里有 4 个人。相框背面写着一个「二」字。', f: 'photo', ta: '四个人……背面又是一个数字，「二」。' },
          { id: 'rug', n: '地毯', t: '你掀开地毯，地板上用粉笔写着一个 9，旁边写着「三」。', f: 'rug', ta: '一、二、三……我好像懂了点什么。' },
          { id: 'lamp', n: '台灯', t: '台灯的底座松了，你拧开它，里面掉出一把小钥匙。', give: '小钥匙', ta: '钥匙！肯定能开什么东西。' },
          { id: 'desk', n: '书桌抽屉', need: '小钥匙', nt: '抽屉锁着，需要一把小钥匙。', t: '用小钥匙打开抽屉，里面有张纸条：「密码按 一、二、三 的顺序，数字藏在它们身上。」', f: 'note', ta: '一二三……钟、相框、地毯！' },
          { id: 'shelf', n: '书架', t: '书架上的书都很旧，有一本《时间简史》被翻得很烂，但里面什么也没有。', ta: '这个好像只是摆设。' }],
      hints: [['!lamp', '先看看台灯，底座好像松了。'], ['!note', '钥匙能开书桌的抽屉。'], ['!clock', '挂钟背面好像刻着字。'], ['!photo', '相框背面也有字，数数照片里有几个人。'], ['!rug', '地毯下面是不是藏了东西？'], ['', '按纸条说的：一是钟的 7，二是照片的 4，三是地毯的 9。']] },
    { id: 'store', n: '雨夜便利店仓库', intro: '雨夜，你和 TA 在便利店躲雨，回过神来发现被锁在了后面的仓库。', door: '卷帘门紧闭，旁边写着：遥控器在储物柜里。', needDoor: '遥控器', win: '嘀——卷帘门缓缓升起，外面的雨停了。',
      o: [{ id: 'box', n: '纸箱', t: '一堆纸箱里翻出一个手电筒，还有电。', give: '手电筒', ta: '有手电了，那边那个角落好黑。' },
          { id: 'dark', n: '黑暗的角落', need: '手电筒', nt: '太黑了，什么都看不见。', t: '手电照过去，墙上贴着一张便利贴：「储物柜密码 = 最后一笔交易的时间」。', f: 'memo', ta: '最后一笔交易……收银台会有记录吧？' },
          { id: 'till', n: '收银台', t: '收银机吐出一张小票，最后一笔交易时间：23:05。', f: 'receipt', ta: '23:05，这么晚还有人来买东西。' },
          { id: 'locker', n: '储物柜', lock: '2305', lt: '储物柜上有一把四位数的密码锁。', t: '储物柜打开了，里面放着卷帘门的遥控器。', give: '遥控器', ta: '遥控器！我们可以出去了。' },
          { id: 'fridge', n: '冰柜', t: '冰柜里全是冰淇淋，冷气扑面而来。', ta: '出去之后我请你吃一根。' }],
      hints: [['!手电筒', '纸箱里说不定有能用的东西。'], ['!memo', '有手电了，去照照那个黑角落。'], ['!receipt', '收银台会记录最后一笔交易的时间。'], ['!遥控器', '储物柜的密码就是小票上的时间，四位数。'], ['', '用遥控器开卷帘门。']] },
    { id: 'green', n: '天台花房', intro: '你们在天台的玻璃花房里看星星，门却自己锁上了。', code: '251', door: '玻璃门上有一把三位数的密码锁。', win: '门开了，夜风很凉，星星还在。',
      o: [{ id: 'bench', n: '长椅', t: '长椅下面有个工具箱，里面有一副园艺手套。', give: '手套', ta: '手套，拨花的时候用得上吧。' },
          { id: 'rose', n: '红玫瑰', need: '手套', nt: '玫瑰的刺太多了，不戴手套没法拨开数。', t: '戴上手套拨开叶子，红玫瑰一共开了 2 朵。', f: 'red', ta: '红的 2 朵。' },
          { id: 'daisy', n: '黄雏菊', t: '黄雏菊开了 5 朵。', f: 'yellow', ta: '黄的 5 朵。' },
          { id: 'hya', n: '蓝风信子', t: '蓝风信子只开了 1 朵。', f: 'blue', ta: '蓝的只有 1 朵，好可怜。' },
          { id: 'can', n: '喷壶', t: '喷壶是空的，壶底贴着一张字条：「按彩虹的颜色顺序」。', f: 'rainbow', ta: '彩虹的顺序……红、橙、黄、绿、蓝？' },
          { id: 'tele', n: '望远镜', t: '望远镜对着一颗很亮的星星。', ta: '那颗星星，好像一直在看着我们。' }],
      hints: [['!rainbow', '喷壶底下好像贴着东西。'], ['!手套', '长椅下面的工具箱看过了吗？'], ['!red', '有手套就能去数玫瑰了。'], ['!yellow', '数数雏菊开了几朵。'], ['!blue', '风信子也要数。'], ['', '彩虹顺序是红、黄、蓝：2、5、1。']] },
    { id: 'cabin', n: '雪夜小木屋', intro: '大雪封山，你们躲进一间小木屋取暖，醒来时门被人从里面挂上了锁。', door: '木门上挂着一把铜锁，需要钥匙。', needDoor: '铜钥匙', win: '铜锁「咔」地弹开，门外的雪地亮得晃眼。',
      o: [{ id: 'cal', n: '日历', t: '墙上的日历停在 12 月，24 日被红笔圈了起来，旁边写着「她的生日」。', f: 'date', ta: '平安夜生日，好浪漫。' },
          { id: 'album', n: '相册', t: '相册最后一页写着：「铁盒的密码是她的生日，月在前，日在后。」', f: 'rule', ta: '她的生日……刚才好像在哪儿看到过。' },
          { id: 'tin', n: '铁盒', lock: '1224', lt: '壁炉边有个铁盒，挂着一把四位数的密码锁。', t: '铁盒打开了，里面有一把铜钥匙，还有一张写着「生日快乐」的卡片。', give: '铜钥匙', ta: '铜钥匙！门上的锁也是铜的。' },
          { id: 'window', n: '窗户', t: '窗外大雪纷飞，窗框被冻住了，怎么也推不开。', ta: '从窗户出去是没戏了。' },
          { id: 'pot', n: '茶壶', t: '茶壶里的茶还温着，好像主人刚离开不久。', ta: '……有点怪，但茶挺香的。' }],
      hints: [['!date', '墙上的日历好像圈了什么日子。'], ['!rule', '翻翻相册，也许写着密码的规则。'], ['!铜钥匙', '铁盒密码：月在前日在后，12 月 24 日。'], ['', '用铜钥匙开门。']] },
];

const L = {
    open: ['别慌，我们一起找找。', '先四处看看吧，线索肯定就在这屋里。', '好吧，看来得动动脑子了。'],
    need: ['好像缺点什么东西。', '这个得先找到别的东西才行。', '打不开……先去别处看看？'],
    bad: ['不对，锁没动。', '嗯……不是这个数。', '错了，再想想。'],
    nothing: ['好像没什么发现。', '这个……没什么用吧？', '我觉得线索不在这儿。'],
    seen: ['这个刚才看过了。', '还是老样子。'],
    hint: ['我觉得……', '给你个提示：', '要不试试这个：'],
    win: ['出来了！跟你一起，好像也没那么可怕。', '我们逃出来啦！', '搞定！下次换我带路。'],
    quit: ['我们……还是先放弃吧。', '算了，下次一定能出去。'],
};

/* 校验 AI 编的密室能不能玩通 */
function sanitize(o) {
    if (!o || typeof o !== 'object') return null;
    const s = v => typeof v === 'string' ? v.trim() : (typeof v === 'number' ? String(v) : '');
    const objs = Array.isArray(o.o) ? o.o : Array.isArray(o.objects) ? o.objects : null;
    if (!objs || objs.length < 3) return null;
    const out = { id: 'ai', ai: 1, n: s(o.n || o.name).slice(0, 14) || '神秘房间', intro: s(o.intro).slice(0, 160), door: s(o.door).slice(0, 80) || '门锁着。', win: s(o.win).slice(0, 80) || '门开了，我们出来了！', say: s(o.say).slice(0, 40), o: [], hints: [] };
    const ids = new Set();
    objs.slice(0, 6).forEach((x, i) => {
        if (!x || typeof x !== 'object') return;
        let id = s(x.id).replace(/[^\w\u4e00-\u9fff]/g, '') || 'o' + i;
        if (ids.has(id)) id += i;
        ids.add(id);
        const it = { id, n: s(x.n || x.name).slice(0, 8), t: s(x.t || x.text).slice(0, 140) };
        if (!it.n || !it.t) return;
        for (const k of ['give', 'f', 'need', 'nt', 'lock', 'lt', 'ta']) { const v = s(x[k]); if (v) it[k] = v.slice(0, k === 'nt' || k === 'lt' || k === 'ta' ? 60 : 16); }
        if (it.lock) it.lock = it.lock.replace(/\s/g, '');
        out.o.push(it);
    });
    if (out.o.length < 3) return null;
    const code = s(o.code).replace(/\s/g, ''), need = s(o.needDoor);
    if (code && /^[0-9A-Za-z]{2,8}$/.test(code)) out.code = code;
    else if (need) out.needDoor = need.slice(0, 16);
    else return null;
    // 模拟一遍：能拿到的道具 / 能打开的物件
    const have = new Set();
    let grow = true, n = 0;
    while (grow && n++ < 10) {
        grow = false;
        for (const x of out.o) {
            if (x.need && !have.has(x.need)) continue;
            if (x.give && !have.has(x.give)) { have.add(x.give); grow = true; }
        }
    }
    if (out.needDoor && !have.has(out.needDoor)) return null;
    if (out.o.some(x => x.need && !have.has(x.need))) return null;
    // 密码要在线索里出现（整串或每一位数字）
    const allText = out.o.map(x => x.t).join(' ');
    const numTexts = out.o.filter(x => /[0-9零一二三四五六七八九十两]/.test(x.t)).length;
    const codeOk = c => allText.includes(c) || [...c].every(d => allText.includes(d)) || numTexts >= 2;
    if (out.code && !codeOk(out.code)) return null;
    if (out.o.some(x => x.lock && !codeOk(x.lock))) return null;
    if (Array.isArray(o.hints)) {
        o.hints.slice(0, 8).forEach(h => {
            if (Array.isArray(h) && h.length >= 2) out.hints.push([s(h[0]), s(h[1]).slice(0, 80)]);
            else if (typeof h === 'string') out.hints.push(['', h.slice(0, 80)]);
        });
    }
    out.hints = out.hints.filter(h => h[1]);
    if (!out.hints.length) {
        out.o.filter(x => x.f || x.give).forEach(x => out.hints.push(['!' + x.id, `仔细看看「${x.n}」。`]));
        out.hints.push(['', out.code ? `把找到的线索拼起来，门的密码是 ${out.code.length} 位。` : `用「${out.needDoor}」开门。`]);
    }
    return out;
}

const ICON = '<path d="M6 21V4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21"/><path d="M3.5 21h17"/><circle cx="14.5" cy="12.5" r=".9"/>';

GA.reg({
    id: 'room', name: '密室逃脱', desc: '一起找线索逃出去', icon: ICON, order: 21,
    mount(el, api) {
        const { esc } = api;
        const ch = api.char.name;
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { play: 0, win: 0, hints: 0, done: [] };
        if (!Array.isArray(st.done)) st.done = [];
        const saveSt = () => api.store.set('st', st);
        let quiet = false;
        let R = null; // 当前对局
        let quitArm = 0, quitTimer = 0;

        /* ---------- 开始页 ---------- */
        function home() {
            R = null;
            el.innerHTML = `<div class="rm-wrap">
  <div class="ga-card rm-intro"><b>和 ${esc(ch)} 被困在一个房间里</b>
    <p>点房间里的东西调查，找到道具和线索，解开门锁逃出去。也可以直接打字行动，比如「翻翻抽屉」「输入密码 123」。卡住了就点「提示」。</p></div>
  <div class="rm-stat"><span class="ga-pill">进过 ${st.play}</span><span class="ga-pill">逃出 ${st.win}</span><span class="ga-pill">用过提示 ${st.hints}</span></div>
  <div class="rm-go">
    <button type="button" class="ga-btn" data-rm="ai">让 ${esc(ch)} 设计一个密室</button>
    <button type="button" class="ga-btn ghost" data-rm="bank">随机一个内置密室</button>
  </div>
  <div class="rm-list">${ROOMS.map(r => `<button type="button" class="rm-li" data-rm="pick" data-id="${r.id}"><b>${esc(r.n)}</b><span>${st.done.includes(r.id) ? '已逃出' : ''}</span></button>`).join('')}</div>
</div>`;
            api.say(api.rnd(['今天想被关在哪儿？', '我设计了几个房间，敢不敢进？', '密室嘛，我可不怕。']));
        }

        async function makeAI(btn) {
            btn.disabled = true; btn.textContent = `${ch} 正在设计…`;
            api.think();
            const o = await api.aiJSON(`请设计一个能在几分钟内解开的小密室，你和对方一起被关在里面。场景温和有趣，不要血腥恐怖。要求：
1. 4~5 个可调查的物件，每个物件 t 是调查后看到的内容（要写出具体的数字或文字线索）。
2. 线索链：至少一个物件给出道具（give），另一个物件需要这个道具才能调查（need，nt 是缺道具时的描述）；可以有一个物件带自己的密码锁（lock 为密码，lt 为上锁时的描述），开了以后给出道具或线索。
3. 出口：要么门是密码锁（code，3~4 位数字，必须能从物件的线索里推出来），要么需要某个道具开门（needDoor，必须是某个物件 give 的道具）。
4. ta 是你看到这个物件时说的一句话（15字内，用你的口吻，可以吐槽）。hints 是由浅到深的提示，条件写 "!物件id" 表示还没看过这个物件时给这条，最后一条条件为空、直接点破答案。
输出 JSON：{"n":"房间名","intro":"开场描述，60字内","say":"你的开场白，20字内","door":"门的样子","code":"749","needDoor":"","win":"开门那一刻的描述","o":[{"id":"英文短id","n":"物件名","t":"调查结果","give":"","f":"","need":"","nt":"","lock":"","lt":"","ta":""}],"hints":[["!clock","提示"],["","最后的提示"]]}`, null, { maxTokens: 1400, quiet });
            if (!api.alive()) return;
            const r = sanitize(o);
            if (!r) { if (o == null) quiet = true; api.toast('这个密室没设计好，先进一个内置的'); }
            play(r || bankRoom());
        }
        function bankRoom() {
            const left = ROOMS.filter(r => !st.done.includes(r.id));
            return api.rnd(left.length ? left : ROOMS);
        }

        /* ---------- 对局 ---------- */
        function play(room) {
            R = { r: room, items: [], flags: new Set(), seen: new Set(), open: new Set(), steps: 0, hints: 0, wrong: 0, over: false, busy: false, mode: null, t0: Date.now() };
            st.play++; saveSt();
            el.innerHTML = `<div class="rm-wrap rm-playing">
  <div class="ga-card rm-scene"><small>${esc(room.n)}${room.ai ? ' · 现编' : ''}</small><p>${esc(room.intro || '你们被锁在了这个房间里。')}</p></div>
  <div class="ga-log rm-log" data-log></div>
  <div class="rm-end" data-end hidden></div>
  <div class="rm-bar" data-bar>
    <div class="rm-grid" data-grid></div>
    <div class="rm-mode" data-mtip hidden><span data-mtxt></span><button type="button" data-rm="cancel">取消</button></div>
    <div class="ga-in"><input type="text" maxlength="60" enterkeyhint="send" autocomplete="off" data-q placeholder="想做什么？比如：翻翻抽屉"><button type="button" class="ga-btn" data-rm="send">行动</button></div>
    <div class="rm-acts"><div class="rm-bag" data-bag></div><button type="button" class="rm-link" data-rm="hint">提示</button><button type="button" class="rm-link" data-rm="quit">放弃</button></div>
  </div>
</div>`;
            drawGrid(); drawBag();
            log('sys', '点下面的东西调查，或者直接打字行动。');
            api.say(room.say || api.rnd(L.open));
            el.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
        }
        const has = x => !!x && (R.flags.has(x) || R.items.includes(x) || R.seen.has(x));
        function drawGrid() {
            const g = el.querySelector('[data-grid]');
            if (!g) return;
            g.innerHTML = `<button type="button" class="rm-obj rm-door" data-rm="door">门</button>` + R.r.o.map(x => {
                const lockd = x.lock && !R.open.has(x.id);
                const cls = R.seen.has(x.id) ? ' seen' : '';
                return `<button type="button" class="rm-obj${cls}${lockd ? ' lock' : ''}" data-rm="obj" data-id="${esc(x.id)}">${esc(x.n)}</button>`;
            }).join('');
        }
        function drawBag() {
            const b = el.querySelector('[data-bag]');
            if (!b) return;
            b.innerHTML = R.items.length ? `<span class="ga-sub">道具</span>${R.items.map(i => `<span class="rm-it">${esc(i)}</span>`).join('')}` : '<span class="ga-sub">还没有道具</span>';
        }
        function log(kind, text) {
            const box = el.querySelector('[data-log]');
            if (!box) return;
            box.appendChild(api.el(`<div class="ga-msg ${kind}">${esc(text)}</div>`));
            scrollEnd();
        }
        function scrollEnd() { const body = el.closest('.ga-body'); if (body) requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; }); }
        function step() { R.steps++; }
        function setMode(m) {
            R.mode = m;
            const tip = el.querySelector('[data-mtip]'), inp = el.querySelector('[data-q]');
            tip.hidden = !m;
            if (m) {
                el.querySelector('[data-mtxt]').textContent = m === 'door' ? '输入门的密码' : `输入「${R.r.o.find(x => x.id === m)?.n || ''}」的密码`;
                inp.placeholder = '密码'; inp.setAttribute('inputmode', 'text');
                el.querySelector('[data-rm=send]').textContent = '开锁';
                inp.focus();
            } else {
                inp.placeholder = '想做什么？比如：翻翻抽屉';
                el.querySelector('[data-rm=send]').textContent = '行动';
            }
        }
        function setBusy(b) { R.busy = b; el.querySelectorAll('[data-bar] button,[data-bar] input,[data-grid] button').forEach(x => { x.disabled = b; }); }

        function examine(id) {
            const x = R.r.o.find(o => o.id === id);
            if (!x || R.over) return;
            step();
            log('me', '调查「' + x.n + '」');
            if (x.need && !R.items.includes(x.need)) { log('sys', x.nt || `需要「${x.need}」。`); api.say(api.rnd(L.need)); return; }
            if (x.lock && !R.open.has(x.id)) { log('sys', x.lt || `「${x.n}」上了锁。`); api.say(`这个要密码，${R.flags.size ? '线索里找找？' : '先找找线索吧。'}`); setMode(x.id); return; }
            if (R.seen.has(x.id) && !x.give) { log('sys', x.t); api.say(api.rnd(L.seen)); return; }
            reveal(x);
        }
        function reveal(x) {
            const first = !R.seen.has(x.id);
            R.seen.add(x.id);
            log('sys', x.t);
            if (x.f) R.flags.add(x.f);
            if (x.give && !R.items.includes(x.give)) { R.items.push(x.give); log('sys', `得到道具「${x.give}」`); drawBag(); }
            api.say(first && x.ta ? x.ta : api.rnd(L.seen));
            drawGrid();
        }
        function door() {
            if (R.over) return;
            step();
            log('me', '去开门');
            if (R.r.code) { log('sys', R.r.door); setMode('door'); api.say('密码是多少来着？'); return; }
            if (R.items.includes(R.r.needDoor)) { log('sys', `用「${R.r.needDoor}」开门……`); win(); return; }
            log('sys', R.r.door || `需要「${R.r.needDoor}」。`);
            api.say(api.rnd(L.need));
        }
        function tryCode(code) {
            code = String(code).replace(/\s/g, '');
            const target = R.mode;
            setMode(null);
            step();
            log('me', '输入密码 ' + code);
            if (target === 'door') {
                if (code.toLowerCase() === String(R.r.code).toLowerCase()) { win(); return; }
            } else {
                const x = R.r.o.find(o => o.id === target);
                if (x && code.toLowerCase() === String(x.lock).toLowerCase()) { R.open.add(x.id); log('sys', '咔哒，锁开了。'); reveal(x); return; }
            }
            R.wrong++;
            log('sys', '密码不对，锁纹丝不动。');
            api.say(R.wrong >= 3 ? '要不……点一下提示？' : api.rnd(L.bad));
        }

        async function action(t) {
            step();
            // 直接说密码
            const m = t.match(/([0-9]{2,8})/);
            if (m) {
                const code = m[1];
                R.steps--;
                if (R.r.code && code === R.r.code) { R.mode = 'door'; tryCode(code); return; }
                const lockObj = R.r.o.find(x => x.lock && !R.open.has(x.id) && code === x.lock);
                if (lockObj) { R.mode = lockObj.id; tryCode(code); return; }
                const locked = R.r.o.find(x => x.lock && !R.open.has(x.id) && R.seen.has(x.id)) || R.r.o.find(x => x.lock && !R.open.has(x.id));
                if (!R.r.code && !locked) { step(); log('me', t); log('sys', '这里好像没有要输密码的地方。'); return; }
                R.mode = R.r.code ? 'door' : locked.id;
                tryCode(code); return;
            }
            // 提到了物件或门
            const hit = R.r.o.find(x => t.includes(x.n) || (x.n.length >= 2 && t.includes(x.n.slice(-2))) || (x.n.length >= 2 && t.includes(x.n.slice(0, 2))));
            if (hit) { R.steps--; examine(hit.id); return; }
            if (/门|出口|出去/.test(t)) { R.steps--; door(); return; }
            // 交给 TA 说一句
            log('me', t);
            setBusy(true); api.think();
            const state = `房间：${R.r.n}。物件：${R.r.o.map(x => x.n + (R.seen.has(x.id) ? '(已看：' + x.t + ')' : '')).join('；')}。门：${R.r.door}。已有道具：${R.items.join('、') || '无'}。`;
            const o = await api.aiJSON(`你们在玩密室逃脱。${state}\n对方想：「${t}」。如果这个行动其实是在调查某个物件，obj 填那个物件名，否则留空。say 用你的口吻回应一句（25字内，可以吐槽或给点方向，但不要直接说出密码）。\n输出 JSON：{"obj":"","say":"..."}`, null, { maxTokens: 160, quiet });
            if (!api.alive() || !R) return;
            setBusy(false);
            if (o == null) quiet = true;
            const obj = o && typeof o.obj === 'string' && o.obj.trim() ? R.r.o.find(x => x.n === o.obj.trim() || o.obj.includes(x.n)) : null;
            const say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 60) : '';
            if (obj) { R.steps--; examine(obj.id); return; }
            log('sys', '没有什么特别的发现。');
            api.say(say || api.rnd(L.nothing));
        }

        function hint() {
            if (!R || R.over) return;
            const h = R.r.hints.find(([c]) => !c || (c[0] === '!' ? !has(c.slice(1)) : false));
            const text = h ? h[1] : R.r.hints[R.r.hints.length - 1]?.[1] || '再四处看看吧。';
            R.hints++; st.hints++; saveSt();
            log('sys', '提示：' + text);
            api.say(api.rnd(L.hint) + text);
        }

        function submit() {
            if (!R || R.over || R.busy) return;
            const inp = el.querySelector('[data-q]');
            const t = inp.value.trim();
            if (!t) { inp.focus(); return; }
            inp.value = '';
            if (R.mode) tryCode(t); else action(t);
        }

        async function win() {
            R.over = true;
            st.win++; if (!R.r.ai && !st.done.includes(R.r.id)) st.done.push(R.r.id);
            saveSt();
            log('sys', R.r.win);
            end(true);
            api.think();
            const t = await api.ai(`你们刚刚一起逃出了密室「${R.r.n}」，一共 ${R.steps} 步，用了 ${R.hints} 次提示。用你的口吻说一句庆祝或调侃对方的话，25字以内。`, { maxTokens: 90, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.win));
        }
        function quit() {
            const b = el.querySelector('[data-rm=quit]');
            if (!quitArm) {
                quitArm = 1; b.textContent = '确定放弃？'; b.classList.add('arm');
                clearTimeout(quitTimer);
                quitTimer = setTimeout(() => { quitArm = 0; if (b.isConnected) { b.textContent = '放弃'; b.classList.remove('arm'); } }, 3000);
                return;
            }
            quitArm = 0; clearTimeout(quitTimer);
            R.over = true;
            const ans = R.r.hints[R.r.hints.length - 1]?.[1] || '';
            log('sys', '答案：' + ans);
            end(false);
            api.say(api.rnd(L.quit));
        }
        function end(ok) {
            el.querySelector('[data-bar]').hidden = true;
            el.querySelectorAll('[data-grid] button').forEach(x => { x.disabled = true; });
            const sec = Math.round((Date.now() - R.t0) / 1000);
            const e = el.querySelector('[data-end]');
            e.hidden = false;
            e.innerHTML = `<div class="rm-res"><b>${ok ? '逃出来了' : '这次没逃出去'}</b><span class="ga-sub">${R.steps} 步 · ${R.hints} 次提示 · ${sec >= 60 ? Math.floor(sec / 60) + ' 分 ' : ''}${sec % 60} 秒</span></div>
<div class="ga-actions"><button type="button" class="ga-btn" data-rm="again">再来一局</button></div>`;
            scrollEnd();
        }

        const onClick = e => {
            const b = e.target.closest('[data-rm]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.rm;
            if (a === 'ai') makeAI(b);
            else if (a === 'bank') play(bankRoom());
            else if (a === 'pick') play(ROOMS.find(r => r.id === b.dataset.id) || bankRoom());
            else if (!R) return;
            else if (a === 'obj') { if (!R.busy) { setMode(null); examine(b.dataset.id); } }
            else if (a === 'door') { if (!R.busy) { setMode(null); door(); } }
            else if (a === 'send') submit();
            else if (a === 'cancel') setMode(null);
            else if (a === 'hint') hint();
            else if (a === 'quit') quit();
            else if (a === 'again') home();
        };
        el.addEventListener('click', onClick);
        home();
        return () => { clearTimeout(quitTimer); el.removeEventListener('click', onClick); R = null; };
    },
});
})();
