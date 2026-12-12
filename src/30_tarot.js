// 游戏厅 · 塔罗：78 张牌，单张 / 三张牌阵，正逆位，角色用自己口吻解牌
(function () {
'use strict';
if (!window.GA) return;

/* ---------- 大阿卡纳：名、关键词、正位、逆位、图形 ---------- */
const MAJOR = [
    ['愚者', '开始·自由·冒险', '新的旅程刚刚开始。带着好奇和单纯出发，不必把一切想清楚，勇敢迈出第一步就好。', '冲动、轻率或者迟迟不敢开始。看清脚下再走，别把天真当成理由。', '<circle cx="12" cy="7" r="2.5"/><path d="M12 9.5V15M8 21l4-6 4 6M7.5 12.5h9"/><path d="M3 21h18"/>'],
    ['魔术师', '创造·行动·资源', '你手里的资源已经够用了。把想法变成行动，专注、自信，就能把事情做成。', '能力没有用对地方，或者有人在耍小聪明。小心空谈和操控。', '<path d="M12 12c-2-3-6.5-3-6.5 0s4.5 3 6.5 0 6.5-3 6.5 0-4.5 3-6.5 0z"/><path d="M12 15.5V21M9 21h6"/>'],
    ['女祭司', '直觉·静默·秘密', '答案藏在安静里。少说多看，相信你的第一感觉，时机到了真相自然浮现。', '忽视了直觉，或者被表面信息迷惑。有些事被藏着，需要你更诚实地面对自己。', '<path d="M6 3.5v17M18 3.5v17"/><path d="M13.5 8.5a3.5 3.5 0 1 0 0 7 4.5 4.5 0 0 1 0-7z"/>'],
    ['皇后', '丰盛·滋养·美', '生活正在变得丰盛。适合照顾自己、照顾所爱，也适合创作和孕育新的东西。', '过度付出或者过度依赖，忘了自己的需要。先把自己照顾好。', '<circle cx="12" cy="8.5" r="4.5"/><path d="M12 13v8M8.5 17.5h7"/>'],
    ['皇帝', '秩序·掌控·责任', '需要建立规则和结构。理性、有担当，用稳定的方式把局面掌控住。', '控制欲太强或者太固执，也可能是缺乏方向。刚柔要并济。', '<rect x="5" y="5" width="14" height="14" rx="1"/><path d="M8.5 15.5L12 8.5l3.5 7"/>'],
    ['教皇', '传统·指引·信念', '向有经验的人请教，遵循可靠的方法。也可能有一段需要承诺的关系或学习。', '被规矩束缚，或者盲从权威。可以按自己的方式来。', '<path d="M12 3v18M7.5 7h9M8.5 10.5h7M9.5 14h5"/>'],
    ['恋人', '选择·契合·爱', '一段真诚的联结，或者一个需要用心做的选择。跟随真正的价值观，而不只是一时心动。', '关系失衡、价值观不合，或者在选择前犹豫不决。', '<circle cx="9.5" cy="12" r="4.5"/><circle cx="14.5" cy="12" r="4.5"/>'],
    ['战车', '意志·前进·胜利', '目标明确就全速前进。控制好互相拉扯的力量，你能赢。', '方向混乱、用力过猛或者失去控制。先停下来校准。', '<rect x="5" y="7.5" width="14" height="8" rx="1"/><circle cx="8" cy="18" r="2"/><circle cx="16" cy="18" r="2"/><path d="M12 3.5v4"/>'],
    ['力量', '勇气·温柔·耐心', '真正的力量是温柔的。用耐心和包容去面对困难，而不是硬碰硬。', '自我怀疑、缺乏底气，或者情绪压不住。给自己多一点信心。', '<path d="M12 7.5c-2-3-6.5-3-6.5 0s4.5 3 6.5 0 6.5-3 6.5 0-4.5 3-6.5 0z"/><circle cx="12" cy="16" r="3.5"/>'],
    ['隐士', '独处·内省·寻找', '需要一点独处的时间。往内看，你要找的灯其实就在自己手里。', '过度孤立，或者逃避和别人交流。也可能是不肯听内心的声音。', '<path d="M12 3v3M9 6h6l-1 7h-4z"/><path d="M10.5 13l-.5 3h4l-.5-3"/><path d="M7 21h10"/>'],
    ['命运之轮', '转折·周期·机遇', '运势在转动，变化正在到来。顺势而为，抓住出现的机会。', '暂时的低谷或者不顺。周期总会过去，别和潮水对着干。', '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 4v5.8M12 14.2V20M4 12h5.8M14.2 12H20"/>'],
    ['正义', '公平·因果·决断', '事情会按它该有的方式得到结果。诚实、公正地做决定，种什么因得什么果。', '不公平、偏见，或者在逃避责任。重新审视自己的立场。', '<path d="M12 3.5v16M8 20.5h8M5 7.5h14"/><path d="M5 7.5l-2.5 5h5zM19 7.5l-2.5 5h5z"/>'],
    ['倒吊人', '暂停·换位·牺牲', '换个角度看问题。暂时停下来、放下执念，反而会有新的领悟。', '无意义的拖延和牺牲，或者不肯改变视角。该动了。', '<path d="M5 3.5h14M12 3.5v6"/><path d="M12 9.5l-4.5 9h9z"/>'],
    ['死神', '结束·转化·新生', '一段旧的东西要结束了。放手不是失去，是为新的开始腾出地方。', '害怕改变、紧抓着该结束的东西不放。拖着只会更累。', '<path d="M7 21L16.5 4"/><path d="M16.5 4C12 4 8 6.5 7 11"/>'],
    ['节制', '平衡·调和·耐心', '找到中间的平衡点。慢一点、调和各方，事情会自然流动起来。', '失衡、过度或者急躁。哪里用力过头了，就收一收。', '<path d="M4.5 5h6l-1 5.5h-4zM13.5 13.5h6l-1 5.5h-4z"/><path d="M8 10.5c1 3.5 5 4 8 3"/>'],
    ['恶魔', '欲望·束缚·执着', '看见那些让你上瘾或被困住的东西。锁链其实是松的，你可以自己解开。', '正在挣脱束缚，或者终于看清了某种执念。是好转的信号。', '<path d="M6.5 3.5c0 4.5 2.5 7 5.5 7s5.5-2.5 5.5-7"/><circle cx="12" cy="15.5" r="4.5"/>'],
    ['高塔', '突变·崩塌·觉醒', '突如其来的变化会打破旧局面。虽然震动，但不稳的东西本来就该倒。', '躲过了一次危机，或者变化被推迟。与其等它塌，不如主动修。', '<path d="M9 21V8.5h6V21M8 8.5l1-3h6l1 3"/><path d="M18.5 2.5l-2 4h3l-2 4"/>'],
    ['星星', '希望·疗愈·灵感', '风雨过后的平静和希望。相信未来，慢慢疗愈，愿望会被听见。', '暂时失去信心，觉得前路渺茫。星星还在，只是被云遮住了。', '<path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.3L12 17l-5.6 3.2 1.4-6.3L3 9.6 9.4 9z"/>'],
    ['月亮', '迷惘·幻象·潜意识', '事情还看不清，有不安和猜疑。别急着下结论，留意梦和直觉给的提示。', '迷雾正在散去，误会慢慢解开。真相会比你想的简单。', '<path d="M15 3.5a8.5 8.5 0 1 0 5.5 14 7 7 0 0 1-5.5-14z"/>'],
    ['太阳', '成功·快乐·坦诚', '明亮、温暖、一切顺利。大方地展现自己，快乐会传染给身边的人。', '快乐打了折扣，或者有点过于乐观。但底色仍然是好的。', '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'],
    ['审判', '召唤·复苏·反思', '一个重新开始的机会在召唤你。回顾过去、原谅自己，然后回应它。', '自我批判太重，或者对召唤充耳不闻。别再拿过去惩罚自己。', '<path d="M4 9.5v5l10 4V5.5z"/><path d="M14 8.5c3 0 5 1.5 5 3.5s-2 3.5-5 3.5"/>'],
    ['世界', '完成·圆满·整合', '一个阶段圆满完成。你走完了一整圈，可以好好庆祝，然后迎接下一程。', '还差最后一步，或者迟迟不肯结束。把尾巴收好。', '<ellipse cx="12" cy="12" rx="6.5" ry="8.5"/><circle cx="12" cy="12" r="2"/>'],
];
const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

/* ---------- 小阿卡纳：花色 × 点数 ---------- */
const SUITS = [
    { n: '权杖', d: '行动和热情', g: '<path d="M7 20.5L17 3.5"/><path d="M15.2 6.6c1.6-.6 2.8-.1 3.4 1M11.4 13c-1.6.3-2.6 1.2-2.8 2.4"/>' },
    { n: '圣杯', d: '感情和关系', g: '<path d="M6 4h12c0 6-3 9-6 9s-6-3-6-9z"/><path d="M12 13v5M8 20.5h8"/>' },
    { n: '宝剑', d: '想法和沟通', g: '<path d="M12 2.5l1.6 3V16h-3.2V5.5z"/><path d="M7.5 16h9M12 16v5"/>' },
    { n: '星币', d: '金钱和现实', g: '<circle cx="12" cy="12" r="8.5"/><path d="M12 5.5l1.9 4.2 4.4.4-3.4 2.9 1 4.4L12 15.1l-3.9 2.3 1-4.4-3.4-2.9 4.4-.4z"/>' },
];
const RANKS = [
    ['王牌', '开端', '新的机会和源头正在出现', '机会还没成熟，开局受阻'],
    ['二', '抉择', '需要在两者之间找到平衡', '犹豫不决，难以取舍'],
    ['三', '合作', '合作带来初步的成果', '配合不顺，进展被耽搁'],
    ['四', '稳定', '可以稍作休整，享受安稳', '停滞不前，或者守得太紧'],
    ['五', '冲突', '有摩擦和失去，要学会面对', '矛盾渐渐平息，开始放下'],
    ['六', '和解', '关系缓和，事情往前走', '回头看太多，前进变慢'],
    ['七', '坚持', '会有考验，守住立场就好', '信心动摇，想要放弃'],
    ['八', '变化', '节奏加快，变化来得很快', '节奏被打乱，进退两难'],
    ['九', '临近', '快要收获了，再撑一下', '疲惫或焦虑到了临界点'],
    ['十', '终章', '一个循环走到了尽头', '负担太重，该卸下一些了'],
    ['侍从', '消息', '新的消息，和一颗想学习的心', '消息延误，或者有点孩子气'],
    ['骑士', '行动', '主动出击，去追求目标', '冲得太快，或者半途而废'],
    ['王后', '体贴', '成熟、体贴地照顾局面', '情绪化，过度保护或依赖'],
    ['国王', '掌控', '有权威，能做出稳妥的决定', '固执专断，或者失去分寸'],
];

const DECK = [];
MAJOR.forEach((m, i) => DECK.push({ id: 'M' + i, major: true, name: m[0], no: ROMAN[i], kw: m[1], up: m[2], rev: m[3], g: m[4] }));
SUITS.forEach((s, si) => RANKS.forEach((r, ri) => DECK.push({
    id: 'S' + si + '_' + ri, major: false, suit: si,
    name: s.n + r[0], no: ri < 10 ? (ri === 0 ? 'A' : String(ri + 1)) : ['侍', '骑', '后', '王'][ri - 10],
    kw: `${s.d.replace('和', ' · ')} · ${r[1]}`, up: `${r[2]}。这股力量主要落在${s.d}上。`, rev: `${r[3]}。要多留意${s.d}方面。`, g: s.g,
})));

const SPREADS = {
    one: { n: '单张指引', pos: ['指引'] },
    three: { n: '过去 · 现在 · 未来', pos: ['过去', '现在', '未来'] },
};
const OPEN_LINES = ['我来看看牌怎么说。', '别紧张，我陪你一起看。', '想问什么，心里默念一下。', '牌已经准备好了。'];

GA.reg({
    id: 'tarot',
    name: '塔罗',
    desc: '抽牌，让 TA 为你解读',
    icon: '<rect x="4" y="3.5" width="11" height="16" rx="1.8"/><path d="M9 20.5h8.2a1.8 1.8 0 0 0 1.8-1.8V7"/><path d="M9.5 8.5l1 2.2 2.2.2-1.7 1.5.5 2.2-2-1.2-2 1.2.5-2.2-1.7-1.5 2.2-.2z"/>',
    order: 30,
    meSeat: false,
    mount(el, api) {
        const { esc, svg } = api;
        const C = api.char.name, U = api.user.name;
        el.style.setProperty('--ga-tint', api.tint || '#ede5dc'); // 外壳切全屏会清掉根上的变量，这里自己挂一份
        // phase: idle（等洗牌）/ shuffle / deal / flip（等翻牌）/ read（解读）
        let st = { q: '', sp: api.store.get('sp', 'three'), cards: [], phase: 'idle', reading: '' };
        let dead = false, ro = null, fullH = 0;
        const ok = () => api.alive() && !dead;

        const BACK = `<div class="tr-back"><div class="tr-bin">${svg('<path d="M12 2.5l9.5 9.5-9.5 9.5L2.5 12z"/><path d="M12 7.5l4.5 4.5-4.5 4.5L7.5 12z"/><circle cx="12" cy="12" r="1.2"/>')}</div></div>`;
        const EMB = `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="80"/><circle cx="100" cy="100" r="34"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); return `<line x1="${100 + c * 80}" y1="${100 + s * 80}" x2="${100 + c * (i % 3 ? 88 : 96)}" y2="${100 + s * (i % 3 ? 88 : 96)}"/>`; }).join('')}<path d="M100 40l14 46 46 14-46 14-14 46-14-46-46-14 46-14z"/></svg>`;
        const face = c => `<div class="tr-face"><div class="tr-in${c.rev ? ' rev' : ''}${c.card.major ? ' major' : ''}">
  <span class="tr-no">${esc(c.card.no)}</span>
  <i class="tr-g">${svg(c.card.g)}</i>
  <b class="tr-nm">${esc(c.card.name)}</b>
</div></div>`;
        const ori = c => `<span class="tr-ori${c.rev ? ' r' : ''}">${c.rev ? '逆位' : '正位'}</span>`;

        function infos() {
            const n = api.store.get('count', 0);
            api.sub('ta', '占卜师');
            api.info('ta', n ? `第 ${n + (st.phase === 'read' ? 0 : 1)} 次` : '');
        }

        function render() {
            const pos = SPREADS[st.sp].pos;
            el.innerHTML = `<div class="tr-wrap ph-${st.phase}">
  <div class="tr-qrow">
    <label class="tr-qin">${svg('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="16.6" r=".5" fill="currentColor"/>')}<input type="text" maxlength="60" placeholder="心里想问的事（可不写）" data-q value="${esc(st.q)}"${st.phase === 'idle' ? '' : ' disabled'}></label>
    <div class="tr-seg">${Object.keys(SPREADS).map(k => `<button type="button" data-sp="${k}" class="${st.sp === k ? 'on' : ''}"${st.phase === 'idle' ? '' : ' disabled'}>${k === 'one' ? '单张' : '三张'}</button>`).join('')}</div>
  </div>
  <div class="tr-table n${pos.length}" data-table>
    <div class="tr-cloth"></div>
    <div class="tr-emb">${EMB}</div>
    <div class="tr-slots" data-slots>${pos.map((p, i) => slotHtml(p, i)).join('')}</div>
    <div class="tr-deck" data-deck>${st.phase === 'idle' || st.phase === 'shuffle' ? [0, 1, 2, 3, 4, 5].map(i => `<div class="tr-dc" style="--i:${i}">${BACK}</div>`).join('') : ''}</div>
    <div class="tr-tip" data-tip>${tipText()}</div>
  </div>
  <div class="tr-bar" data-bar>${barHtml()}</div>
  <div class="tr-read" data-read></div>
</div>`;
            bindFit();
            infos();
        }
        function slotHtml(p, i) {
            const c = st.cards[i];
            return `<div class="tr-slot" data-slot="${i}">
  <div class="tr-pos">${esc(p)}</div>
  <div class="tr-frame">${c ? `<button type="button" class="tr-card${c.open ? ' open' : ''}" data-flip="${i}" aria-label="翻开${esc(p)}"><div class="tr-flip">${BACK}${face(c)}</div></button>` : ''}</div>
  <div class="tr-cap" data-cap="${i}">${c && c.open ? `<b>${esc(c.card.name)}</b>${ori(c)}` : ''}</div>
</div>`;
        }
        function tipText() {
            if (st.phase === 'idle') return '78 张牌 · 正逆位随机';
            if (st.phase === 'flip') return st.cards.length > 1 ? '点牌翻开' : '点牌翻开';
            return '';
        }
        function barHtml() {
            if (st.phase === 'idle') return `<button type="button" class="ga-btn tr-go" data-act="shuffle">洗牌 · 抽${st.sp === 'one' ? '一' : '三'}张</button>`;
            if (st.phase === 'flip') return st.cards.length > 1 ? '<button type="button" class="ga-btn ghost tr-go" data-act="all">全部翻开</button>' : '';
            return '';
        }

        /* 牌的尺寸跟着牌桌大小走 */
        function fit() {
            const t = el.querySelector('[data-table]');
            if (!t) return;
            const n = SPREADS[st.sp].pos.length;
            const W = t.clientWidth, H = t.clientHeight;
            const pad = Math.max(12, Math.min(W, H) * 0.06);
            const gap = Math.max(10, W * 0.045);
            const lab = 46; // 上面位置名 + 下面牌名
            let cw = Math.min((W - pad * 2 - gap * (n - 1)) / n, (H - pad * 2 - lab) / 1.68, n === 1 ? 190 : 170);
            cw = Math.max(48, Math.floor(cw));
            t.style.setProperty('--cw', cw + 'px');
            t.style.setProperty('--gap', gap + 'px');
        }
        function bindFit() {
            if (ro) ro.disconnect();
            const t = el.querySelector('[data-table]');
            if (!t) return;
            if (st.phase === 'read' && fullH) t.style.height = Math.max(200, Math.round(fullH * 0.62)) + 'px';
            fit();
            if (window.ResizeObserver) { ro = new ResizeObserver(() => { if (ok()) fit(); }); ro.observe(t); }
        }

        async function doShuffle() {
            if (st.phase !== 'idle') return;
            const qi = el.querySelector('[data-q]');
            st.q = qi ? qi.value.trim() : '';
            st.phase = 'shuffle';
            el.querySelectorAll('[data-q],[data-sp]').forEach(x => { x.disabled = true; });
            const bar = el.querySelector('[data-bar]'); if (bar) bar.innerHTML = '<button type="button" class="ga-btn tr-go" disabled>洗牌中…</button>';
            const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '';
            const deck = el.querySelector('[data-deck]');
            if (deck) deck.classList.add('shuf');
            api.say(st.q ? '想着你的问题……' : '洗牌中，心里默念就好。');
            await api.sleep(1300);
            if (!ok()) return;
            const pos = SPREADS[st.sp].pos;
            st.cards = api.shuffle(DECK).slice(0, pos.length).map((card, i) => ({ card, rev: Math.random() < 0.38, pos: pos[i], open: false }));
            st.phase = 'deal';
            await deal();
            if (!ok()) return;
            st.phase = 'flip';
            const b2 = el.querySelector('[data-bar]'); if (b2) b2.innerHTML = barHtml();
            const t2 = el.querySelector('[data-tip]'); if (t2) t2.textContent = tipText();
            el.querySelector('[data-table]')?.classList.add('ready');
            api.say(pos.length > 1 ? '三张牌，一张一张翻开吧。' : '就是这张了，翻开看看。');
        }

        // 牌从牌堆飞到牌阵的虚线框里
        async function deal() {
            const deck = el.querySelector('[data-deck]');
            const dr = deck ? deck.getBoundingClientRect() : null;
            deck?.classList.remove('shuf');
            for (let i = 0; i < st.cards.length; i++) {
                const fr = el.querySelector(`[data-slot="${i}"] .tr-frame`);
                if (!fr) continue;
                fr.innerHTML = `<button type="button" class="tr-card" data-flip="${i}" aria-label="翻开${esc(st.cards[i].pos)}"><div class="tr-flip">${BACK}${face(st.cards[i])}</div></button>`;
                const card = fr.firstElementChild;
                if (dr) {
                    const r = fr.getBoundingClientRect();
                    card.style.setProperty('--dx', (dr.left + dr.width / 2 - r.left - r.width / 2) + 'px');
                    card.style.setProperty('--dy', (dr.top + dr.height / 2 - r.top - r.height / 2) + 'px');
                }
                card.classList.add('deal');
                const top = deck && deck.lastElementChild; if (top) top.remove();
                await api.sleep(230);
                if (!ok()) return;
            }
            if (deck) { deck.classList.add('gone'); }
            await api.sleep(320);
            if (deck && ok()) deck.innerHTML = '';
        }

        async function flip(i) {
            if (st.phase !== 'flip') return;
            const c = st.cards[i];
            if (!c || c.open) return;
            c.open = true;
            const b = el.querySelector(`[data-flip="${i}"]`);
            if (b) { b.classList.remove('deal'); b.classList.add('open'); }
            const cap = el.querySelector(`[data-cap="${i}"]`);
            setTimeout(() => { if (ok() && cap) cap.innerHTML = `<b>${esc(c.card.name)}</b>${ori(c)}`; }, 380);
            if (st.cards.every(x => x.open)) {
                st.phase = 'reveal';
                const bar = el.querySelector('[data-bar]'); if (bar) bar.innerHTML = '';
                const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = '';
                el.querySelector('[data-table]')?.classList.remove('ready');
                await api.sleep(900);
                if (!ok()) return;
                read();
            } else if (st.cards.length > 1) {
                const left = st.cards.filter(x => !x.open).length;
                const tip = el.querySelector('[data-tip]'); if (tip) tip.textContent = `还有 ${left} 张`;
            }
        }

        function fallbackReading() {
            const parts = st.cards.map(c => `${st.cards.length > 1 ? c.pos + '是' : '这张是'}「${c.card.name}」${c.rev ? '逆位' : '正位'}——${c.rev ? c.card.rev : c.card.up}`);
            const ups = st.cards.filter(c => !c.rev).length;
            const end = ups * 2 >= st.cards.length
                ? api.rnd(['整体是往好的方向走的，放心去做吧。', '牌面挺温柔的，别太担心。', '大方向没问题，照着自己的节奏来。'])
                : api.rnd(['有点小阻力，但不是坏事，慢一点就好。', '牌在提醒你先照顾好自己，再去解决问题。', '别着急，逆位多只是说时机还没到。']);
            return parts.join('\n') + '\n' + end;
        }

        async function read() {
            const t0 = el.querySelector('[data-table]');
            fullH = t0 ? t0.clientHeight : 0;
            st.phase = 'read';
            const wrap = el.querySelector('.tr-wrap');
            if (wrap) { wrap.classList.remove('ph-reveal', 'ph-flip'); wrap.classList.add('ph-read'); }
            bindFit();
            const box = el.querySelector('[data-read]');
            if (!box) return;
            box.innerHTML = `<div class="tr-rcard">
  ${st.q ? `<div class="tr-rq">「${esc(st.q)}」</div>` : ''}
  <div class="tr-rows">${st.cards.map(c => `<div class="tr-mrow"><i class="tr-th${c.rev ? ' rev' : ''}">${svg(c.card.g)}</i><div class="tr-mb">
    <div class="tr-mh"><em>${esc(c.pos)}</em><b>${esc(c.card.name)}</b>${ori(c)}</div>
    <div class="tr-kw">${esc(c.card.kw)}</div>
    <p>${esc(c.rev ? c.card.rev : c.card.up)}</p>
  </div></div>`).join('')}</div>
  <div class="tr-say"><div class="tr-sh">${svg('<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/>')}<b>${esc(C)} 的解读</b></div><div class="tr-rt" data-rt><span class="ga-dots"><i></i><i></i><i></i></span></div></div>
  <button type="button" class="ga-btn tr-go" data-act="again">再抽一次</button>
</div>`;
            setTimeout(() => { if (ok()) box.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
            api.think();
            const desc = st.cards.map(c => `${c.pos}：${c.card.name}（${c.rev ? '逆位' : '正位'}，${c.card.kw}；牌义：${c.rev ? c.card.rev : c.card.up}）`).join('\n');
            const task = `${U}请你帮忙看塔罗。${st.q ? `问题是：「${st.q}」。` : '没有具体问题，想看看最近的运势。'}\n用的是「${SPREADS[st.sp].n}」牌阵，抽到：\n${desc}\n` +
                `请用你自己的口吻和性格给${U}解牌：${st.cards.length > 1 ? '按顺序每张牌说一两句，再把三张串起来' : '说说这张牌对这个问题意味着什么'}，最后给一句贴心的建议。总共 150 字以内，纯文字，不要标题、列表符号和 markdown。`;
            let t = await api.ai(task, { maxTokens: 600 });
            if (!ok()) return;
            t = (t || '').replace(/[*#>`]/g, '').trim();
            if (!t) t = fallbackReading();
            st.reading = t;
            const rt = el.querySelector('[data-rt]');
            if (rt) { rt.textContent = t; rt.classList.add('in'); }
            api.say(api.rnd(['解好了，你看看。', '这就是牌想告诉你的。', '我说的你要记住哦。']));
            const h = api.store.get('hist', []);
            h.unshift({ q: st.q, cards: st.cards.map(c => c.card.name + (c.rev ? '(逆)' : '')).join(' · '), t: Date.now() });
            api.store.set('hist', h.slice(0, 20));
            api.store.set('count', api.store.get('count', 0) + 1);
            infos();
        }

        function again() {
            st.cards = []; st.phase = 'idle'; st.reading = ''; fullH = 0;
            render();
            const b = el.closest('.ga-body'); if (b) b.scrollTop = 0;
            api.say(api.rnd(['再来一次？洗牌吧。', '换个问题也可以。', '牌重新准备好了。']));
        }

        el.addEventListener('click', e => {
            const sp = e.target.closest('[data-sp]');
            if (sp) {
                if (st.phase !== 'idle' || sp.dataset.sp === st.sp) return;
                const qi = el.querySelector('[data-q]'); st.q = qi ? qi.value.trim() : st.q;
                st.sp = sp.dataset.sp; api.store.set('sp', st.sp); render(); return;
            }
            const f = e.target.closest('[data-flip]');
            if (f) { flip(+f.dataset.flip); return; }
            const a = e.target.closest('[data-act]')?.dataset.act;
            if (a === 'shuffle') doShuffle();
            else if (a === 'all') st.cards.forEach((c, i) => { if (!c.open) setTimeout(() => ok() && flip(i), i * 260); });
            else if (a === 'again') again();
        });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-q]')) doShuffle(); });

        render();
        api.say(api.rnd(OPEN_LINES));
        return () => { dead = true; if (ro) ro.disconnect(); };
    },
});
})();
