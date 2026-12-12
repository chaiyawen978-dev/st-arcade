// 游戏厅 · 占卜抽签：摇签筒，上上签 ~ 下下签，角色解签；每个角色每天一次
(function () {
'use strict';
if (!window.GA) return;

const LV = [['上上签', 8, 'top'], ['上吉签', 20, 'good'], ['中吉签', 26, 'mid'], ['中平签', 24, 'mid'], ['下签', 14, 'low'], ['下下签', 8, 'low']];
// [等级下标, 签名, 签诗(四句用，分隔), 白话]
const STICKS = [
    [0, '鹏程万里', '春风得意马蹄轻，万里晴空一鹤鸣，莫问前程多少事，花开自有好音声', '运势正旺。想做的事可以大胆去做，好消息会自己找上门。'],
    [0, '云开见月', '云开月出照前川，一叶轻舟到岸边，昨日愁思今已散，良缘佳信喜相连', '烦恼即将散去，心里挂念的事会有好结果，感情和消息都顺。'],
    [0, '鱼跃龙门', '金鳞出水跃龙门，紫气东来满院春，所求诸事皆如意，贵人相助福星临', '有贵人相助，考试、求职、升迁都有好机会，要把握住。'],
    [0, '桃李成蹊', '桃李无言自成蹊，枝头喜鹊报佳期，心诚所愿终能遂，莫负春光好景时', '踏实的付出会被看见，愿望能成，别辜负眼下的好时机。'],
    [0, '旭日东升', '一轮红日出东山，照彻千峰万壑间，旧日阴霾都散尽，前程锦绣在眼前', '低谷已经过去，新的开始非常明亮，适合开启新计划。'],
    [0, '双喜临门', '门前喜鹊叫双双，好事成双福满堂，行人归来财亦至，家和事顺乐无疆', '好事接连而来，家人、财运、出行都吉利。'],
    [1, '细雨耕耘', '细雨春风润物新，耕耘自有满仓春，只须守得心中定，不怕前途少故人', '持续努力就会有收成。心定下来，身边自然有人相伴。'],
    [1, '渐入佳境', '山前路转见青松，渐入佳境步步通，小有波折休挂念，回头一笑月明中', '事情越来越顺，中间的小波折不用放在心上。'],
    [1, '清茶慢斟', '一盏清茶慢慢斟，窗前梅蕊吐芳心，今朝种下真心意，他日花开自有音', '真心付出不会白费，耐心等一等，会有回应。'],
    [1, '顺风行舟', '舟行水阔趁东风，前路虽遥势可通，且把烦忧都放下，好音多在不言中', '大势对你有利，路虽然远但走得通，放下多余的担心。'],
    [1, '梅开二度', '寒梅数点报春回，旧事重提喜自来，莫道当初多错过，今番缘分又重开', '错过的事有机会重来，旧缘、旧计划都值得再试一次。'],
    [1, '灯下读书', '十年灯火伴书声，一举成名天下惊，功夫不负勤学子，莫因小挫废前程', '利于学业和考试，之前的积累会兑现，别因一时失利泄气。'],
    [1, '春燕归巢', '春燕衔泥绕画梁，归来旧垒好安藏，家中自有温存在，何必他乡觅暖阳', '身边的人是你最大的依靠，回到熟悉的地方就能安稳。'],
    [2, '守得云开', '半阴半晴天未定，行人莫急且安心，守得云开终见日，平常心里有黄金', '局势还没定，别着急，保持平常心，终会转晴。'],
    [2, '莲叶田田', '池中莲叶正田田，花未开时且耐闲，凡事三思方落子，静中自得一分天', '时机未到，先沉住气，想清楚再出手。'],
    [2, '秋水长天', '秋水长天一色同，欲行还止意朦胧，且将心事交明月，缓步徐行路自通', '心里有些犹豫，不用逼自己马上决定，慢慢走路会清晰。'],
    [2, '一灯在心', '门前小径草青青，得失由来未可评，莫向他方寻答案，一灯常在此心明', '答案不在别人那里，相信自己的判断。'],
    [2, '种瓜得瓜', '种瓜得瓜豆得豆，此中道理最分明，眼前收获虽然小，日积月累自成林', '回报和付出相当。眼下收获不大，但方向对了，慢慢积累。'],
    [2, '半山听泉', '登山才到半山腰，忽听清泉响石桥，歇脚喝茶休嫌慢，山顶风光自不遥', '事情进行到一半，可以稍作休息，不必急于求成。'],
    [2, '风筝借力', '纸鸢欲上碧云霄，全凭东风一线牵，手中线索休放松，高低进退在心田', '可以借别人或时机的力，但主导权要握在自己手里。'],
    [3, '平湖无波', '平湖如镜不生波，日日寻常奈若何，无忧无喜皆是福，粗茶淡饭也安和', '近来平淡无大事。平安就是福，不必强求起伏。'],
    [3, '雾里看花', '雾里看花花未真，隔窗听雨雨难分，且等日出雾消散，是非真假自然闻', '眼前看不清，先别下判断，等信息明朗再决定。'],
    [3, '老马徐行', '老马徐行过小桥，不疾不徐路迢迢，前头未必多风雨，只是归期稍嫌遥', '进展慢但稳当，结果会来，只是比预期晚一些。'],
    [3, '歧路相望', '路逢歧口两相望，东也茫茫西也茫，问取心中真所愿，莫随旁人乱商量', '面临选择，别被别人的意见左右，问问自己真正想要什么。'],
    [3, '月有圆缺', '月到十五方才圆，十六清辉已半残，得意之时须谨慎，失意之时莫心寒', '起伏是常态，顺的时候别骄傲，低的时候别灰心。'],
    [3, '闲庭信步', '庭前花开又花落，天上云卷复云舒，凡事随缘休执念，心宽何处不安居', '不必太执着，放宽心，事情自有安排。'],
    [4, '逆水行舟', '风急天高雁影斜，小舟逆水暂停槎，且收锋芒藏心事，待到春来再看花', '眼下阻力大，先收一收，等时机好转再行动。'],
    [4, '乌云遮月', '乌云遮月夜沉沉，莫把闲言挂在心，今日宜静不宜动，添衣早睡养精神', '今天宜静不宜动，别被闲话影响，好好休息。'],
    [4, '枯枝待春', '枯枝犹待雪消融，此刻艰难莫怨风，退一步时天地阔，否极终有泰来逢', '现在比较难，但退一步会轻松很多，坏运总会到头。'],
    [4, '雨中暂歇', '路遇泥泞步难行，不如暂歇听雨声，凡事慢些休强求，下签亦是转运灵', '路不好走就先歇一歇，不要强求，慢下来反而是转机。'],
    [4, '画饼充饥', '画饼原来不充饥，空谈万事总成虚，不如脚下行一步，胜过空想十年余', '想得多、做得少，容易落空。从一件小事开始落实。'],
    [4, '口舌是非', '闲言碎语满街头，是是非非莫强求，少说多听心自静，风波过后自然休', '容易有口舌和误会，少争辩，事情会自己过去。'],
    [5, '竹篮打水', '竹篮打水一场空，费尽心机总不同，莫怨天公不作美，回头检点在心中', '方法不对会白费力气，停下来想想方向，比硬撑重要。'],
    [5, '夜行无灯', '夜行山路月无光，荆棘丛中步步伤，且住且停休冒进，天明自有好时光', '近期诸事不宜冒进，先保护好自己，等天亮。'],
    [5, '船漏逢风', '船漏偏逢打头风，屋漏偏遇雨连宵，莫慌莫乱先补漏，雨过天晴浪自消', '麻烦可能接连来，先处理最要紧的，稳住就能渡过。'],
    [5, '镜花水月', '镜里看花水底月，看来分明摸却无，劝君早把痴心放，换个方向好前途', '所求的可能只是空想，早点放下、换个方向反而更好。'],
];
const TOPICS = ['综合', '感情', '学业', '事业', '财运', '健康'];
const JIE = {
    top: ['是支好签！想做的事放心去做，好运要你自己伸手去接。', '上上签哎，今天的你运气很好，记得分我一点。'],
    good: ['挺好的签，大方向是对的，小坎别慌，慢慢走就到了。', '吉签，说明你最近的努力没白费，继续保持。'],
    mid: ['不好不坏，说明主动权在你手里。别急着要结果，先把眼前的事做好。', '中签最实在，平平稳稳也是一种福气。'],
    low: ['下签别怕，只是提醒你最近慢一点、多休息。坏运气会过去的，有我在。', '签只是提醒，不是定数。这几天小心一点，我陪着你。'],
};

const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const lvOf = i => LV[STICKS[i][0]];

const CN = n => { const d = '零一二三四五六七八九'; if (n < 10) return d[n]; if (n < 20) return '十' + (n % 10 ? d[n % 10] : ''); return d[Math.floor(n / 10)] + '十' + (n % 10 ? d[n % 10] : ''); };
const SHAKE_NEED = 1400; // 拖动摇签需要的「力气」（像素累计）

GA.reg({
    id: 'fortune',
    name: '占卜抽签',
    desc: '摇签筒，请 TA 解签',
    icon: '<path d="M6.5 10h11l-1.3 10.2a1.5 1.5 0 0 1-1.5 1.3H9.3a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M9 10L8 3.5M11.5 10V2.5M14 10l1.5-6"/>',
    order: 31,
    meSeat: false,
    mount(el, api) {
        const { esc, svg } = api;
        const C = api.char.name, U = api.user.name, cid = api.char.id || C;
        el.style.setProperty('--ga-tint', api.tint || '#ede5dc'); // 外壳切全屏会清掉根上的变量，这里自己挂一份
        let topic = '综合', busy = false, dead = false, ro = null, energy = 0, drag = null, showHist = false;
        const ok = () => api.alive() && !dead;

        const days = () => api.store.get('days', {});
        const todayRec = () => { const r = days()[cid]; return r && r.d === today() ? r : null; };
        const saveRec = r => { const all = days(); all[cid] = r; api.store.set('days', all); };
        const hist = () => api.store.get('hist', []).filter(x => x.cid === cid);

        function seat(drawn) {
            api.sub('ta', drawn ? '今天已解签' : '帮你解签');
            const n = hist().length;
            api.info('ta', n ? `求过 ${n} 次` : '');
        }

        const STK = [[18, 9, -9], [28, 2, -5], [39, 8, -2], [50, 0, 1], [61, 7, 4], [72, 3, 8], [33, 16, -6], [56, 15, 5], [45, 21, 0]];
        const tubeHtml = () => `<div class="ft-tube" data-tube>
  <div class="ft-sticks">${STK.map(([l, t, r], i) => `<i style="left:${l}%;top:${t}%;--r:${r}deg;--d:${(i * 0.07).toFixed(2)}s"></i>`).join('')}</div>
  <div class="ft-cup"><i class="ft-rim"></i><i class="ft-band"></i><span class="ft-lab">灵签</span><i class="ft-band b2"></i></div>
</div>`;

        /* ---------- 摇签页 ---------- */
        function home() {
            const r = todayRec();
            if (r) { result(r, false); return; }
            energy = 0;
            el.innerHTML = `<div class="ft-wrap">
  <div class="ft-topics" role="tablist"><div class="ft-tin"><span class="ft-tq">问</span>${TOPICS.map(t => `<button type="button" data-tp="${t}" class="${t === topic ? 'on' : ''}">${t}</button>`).join('')}</div></div>
  <div class="ft-stage" data-stage>
    <div class="ft-floor"></div>
    <div class="ft-shadow" data-shadow></div>
    ${tubeHtml()}
    <div class="ft-fly" data-fly hidden><i><b></b></i></div>
    <div class="ft-meter"><i data-meter></i></div>
    <div class="ft-tip" data-tip>按住签筒左右摇</div>
  </div>
  <div class="ft-bar"><button type="button" class="ga-btn ft-go" data-act="shake">摇 签</button></div>
</div>`;
            bindFit();
            seat(false);
            api.say(api.rnd(['心里想着要问的事，然后摇一摇。', '来，我陪你求一支。', '别紧张，好签坏签我都在。']));
        }

        function fit() {
            const sg = el.querySelector('[data-stage]');
            if (!sg) return;
            const W = sg.clientWidth, H = sg.clientHeight;
            const th = Math.max(140, Math.min((H - 42) * 0.84, W * 1.1, 440));
            sg.style.setProperty('--th', Math.round(th) + 'px');
        }
        function bindFit() {
            if (ro) ro.disconnect();
            const sg = el.querySelector('[data-stage]');
            if (!sg) return;
            fit();
            if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (ok()) fit(); }); ro.observe(sg); }
        }

        function setEnergy(v) {
            energy = Math.min(SHAKE_NEED, v);
            const m = el.querySelector('[data-meter]');
            if (m) m.style.width = (energy / SHAKE_NEED * 100) + '%';
        }

        /* 拖动签筒：跟手倾斜，摇够了掉签 */
        function onDown(e) {
            if (busy || todayRec()) return;
            const tb = e.target.closest('[data-stage]');
            if (!tb || e.target.closest('button')) return;
            e.preventDefault();
            drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId };
            try { tb.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
            const tube = el.querySelector('[data-tube]');
            if (tube) tube.classList.add('hold');
            const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '用力摇……';
        }
        function onMove(e) {
            if (!drag || e.pointerId !== drag.id) return;
            const tube = el.querySelector('[data-tube]');
            if (!tube) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            const mv = Math.abs(e.clientX - drag.lx) + Math.abs(e.clientY - drag.ly);
            drag.lx = e.clientX; drag.ly = e.clientY;
            tube.style.transform = `translate(${api.clamp(dx * 0.35, -30, 30)}px,${api.clamp(dy * 0.25, -16, 16)}px) rotate(${api.clamp(dx * 0.22, -20, 20)}deg)`;
            if (mv > 2) {
                tube.classList.add('jig');
                clearTimeout(drag.t); drag.t = setTimeout(() => tube.classList.remove('jig'), 140);
            }
            setEnergy(energy + mv);
            if (energy >= SHAKE_NEED) { endDrag(); draw(); }
        }
        function endDrag() {
            if (!drag) return;
            clearTimeout(drag.t); drag = null;
            const tube = el.querySelector('[data-tube]');
            if (tube) { tube.classList.remove('hold', 'jig'); tube.style.transform = ''; }
            const tip = el.querySelector('[data-tip]');
            if (tip && !busy) tip.textContent = energy > 0 ? '再摇一会儿' : '按住签筒左右摇';
        }

        function pick() {
            let r = Math.random() * 100, li = 2;
            for (let i = 0; i < LV.length; i++) { r -= LV[i][1]; if (r < 0) { li = i; break; } }
            const pool = STICKS.map((s, i) => [s, i]).filter(x => x[0][0] === li);
            return api.rnd(pool)[1];
        }

        async function autoShake() {
            if (busy || todayRec()) return;
            busy = true;
            const tube = el.querySelector('[data-tube]');
            const btn = el.querySelector('[data-act=shake]'); if (btn) btn.disabled = true;
            const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '哗啦哗啦……';
            if (tube) tube.classList.add('shk', 'jig');
            const t0 = Date.now(), from = energy;
            while (Date.now() - t0 < 1500) {
                setEnergy(from + (SHAKE_NEED - from) * ((Date.now() - t0) / 1500));
                await api.sleep(50);
                if (!ok()) return;
            }
            if (tube) tube.classList.remove('shk', 'jig');
            busy = false;
            draw();
        }

        async function draw() {
            if (busy || todayRec()) return;
            busy = true;
            setEnergy(SHAKE_NEED);
            const btn = el.querySelector('[data-act=shake]'); if (btn) btn.disabled = true;
            el.querySelectorAll('[data-tp]').forEach(b => { b.disabled = true; });
            const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '';
            api.say('……');
            const i = pick();
            const tube = el.querySelector('[data-tube]');
            if (tube) { tube.style.transform = ''; tube.classList.add('tilt'); }
            await api.sleep(260);
            if (!ok()) return;
            el.querySelector('[data-stage]')?.classList.add('drawn');
            const fly = el.querySelector('[data-fly]');
            if (fly) { fly.hidden = false; fly.querySelector('b').textContent = CN(i + 1); void fly.offsetWidth; fly.classList.add('go'); }
            await api.sleep(1150);
            if (!ok()) return;
            if (tube) tube.classList.remove('tilt');
            if (fly) fly.classList.add('show');
            api.say(`第${CN(i + 1)}签。`);
            await api.sleep(900);
            if (!ok()) return;
            const rec = { d: today(), i, topic, jie: '', t: Date.now() };
            saveRec(rec);
            const h = api.store.get('hist', []);
            h.unshift({ cid, d: rec.d, i, topic });
            api.store.set('hist', h.slice(0, 60));
            busy = false;
            result(rec, true);
        }

        /* ---------- 签文 ---------- */
        function slipHtml(r, fresh) {
            const s = STICKS[r.i] || STICKS[0], l = LV[s[0]];
            const lines = s[2].split('，');
            return `<div class="ft-slip ${l[2]}${fresh ? ' in' : ''}">
  <div class="ft-sl-hd"><span class="ft-stamp">${esc(l[0].replace('签', ''))}</span></div>
  <div class="ft-sl-body">
    <div class="ft-col no">第${esc(CN(r.i + 1))}签</div>
    <div class="ft-col nm">${esc(s[1])}</div>
    ${lines.map(x => `<div class="ft-col pm">${esc(x)}</div>`).join('')}
    <div class="ft-col tp">问${esc(r.topic)}</div>
  </div>
</div>`;
        }
        function result(r, fresh) {
            const s = STICKS[r.i] || STICKS[0], l = LV[s[0]];
            if (ro) { ro.disconnect(); ro = null; }
            el.innerHTML = `<div class="ft-wrap res">
  <div class="ft-rstage">
    <div class="ft-rs-slip">${slipHtml(r, fresh)}</div>
    <div class="ft-rs-txt">
      <div class="ft-lvbig ${l[2]}"><b>${esc(l[0])}</b><span>第 ${r.i + 1} 签 · ${esc(s[1])}</span></div>
      <div class="ft-plain"><em>白话</em><p>${esc(s[3])}</p></div>
      <div class="ft-jie"><div class="ft-jh">${svg('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/>')}<b>${esc(C)} 解签</b></div><div class="ft-jt" data-jie>${r.jie ? esc(r.jie) : '<span class="ga-dots"><i></i><i></i><i></i></span>'}</div></div>
    </div>
  </div>
  <div class="ft-done">${svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')}<span>今天的签已经求过了，明天再来</span></div>
  ${histHtml()}
</div>`;
            seat(true);
            if (!r.jie) loadJie(r);
            else api.say(api.rnd(['今天的签在这里，忘了就回来看看。', '签我已经解过啦，再看一遍？', '明天再来，我还在这儿。']));
        }
        function histHtml() {
            const h = hist().filter(x => x.d !== today()).slice(0, 10);
            if (!h.length) return '';
            return `<div class="ft-hist${showHist ? ' open' : ''}"><button type="button" class="ft-hbtn" data-act="hist">往日签文 · ${h.length}${svg('<path d="M7 10l5 5 5-5"/>')}</button>
  <div class="ft-hl">${h.map(x => { const s = STICKS[x.i] || STICKS[0]; const l = LV[s[0]]; return `<div class="ft-hrow"><span class="ft-dot ${l[2]}">${esc(l[0].replace('签', ''))}</span><b>第 ${x.i + 1} 签 · ${esc(s[1])}</b><em>${esc(x.topic)} · ${esc(String(x.d).slice(5))}</em></div>`; }).join('')}</div></div>`;
        }

        async function loadJie(r) {
            const s = STICKS[r.i], l = LV[s[0]];
            api.think();
            const task = `${U}在签筒前求了一支签，问的是「${r.topic}」：第${r.i + 1}签「${s[1]}」，${l[0]}。签诗：${s[2]}。白话：${s[3]}\n` +
                `请你用自己的身份和说话方式给${U}解签：先用一两句结合「${r.topic}」说说签意，再说点贴心的话或叮嘱。80 到 130 字，纯文字，不要 markdown，不要动作描写。`;
            let t = await api.ai(task, { maxTokens: 500 });
            if (!ok()) return;
            t = (t || '').replace(/[*#>`]/g, '').trim();
            if (!t) t = `${s[3]}${r.topic === '综合' ? '' : `问${r.topic}的话，`}${api.rnd(JIE[l[2]])}`;
            r.jie = t;
            const cur = todayRec();
            if (cur && cur.t === r.t) saveRec(r);
            const n = el.querySelector('[data-jie]');
            if (n) { n.textContent = t; n.classList.add('in'); }
            api.say(l[2] === 'low' ? api.rnd(['别往心里去，签而已。', '有我在呢。']) : api.rnd(['好签就要好好收着。', '今天会是不错的一天。', '记住我说的话哦。']));
        }

        el.addEventListener('click', e => {
            const tp = e.target.closest('[data-tp]');
            if (tp) { if (busy) return; topic = tp.dataset.tp; el.querySelectorAll('[data-tp]').forEach(x => x.classList.toggle('on', x === tp)); return; }
            const a = e.target.closest('[data-act]')?.dataset.act;
            if (a === 'shake') autoShake();
            else if (a === 'hist') { showHist = !showHist; el.querySelector('.ft-hist')?.classList.toggle('open', showHist); }
        });
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', endDrag);
        el.addEventListener('pointercancel', endDrag);
        el.addEventListener('lostpointercapture', endDrag);

        home();
        return () => { dead = true; busy = false; if (ro) ro.disconnect(); };
    },
});
})();
