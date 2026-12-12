// 游戏厅 · 海龟汤：角色出题，你只能问「是不是」，TA 只答 是 / 不是 / 无关 / 接近了。
(function () {
'use strict';
if (!window.GA) return;

/* 内置题：温和、不血腥。k = 猜中真相要说到的关键点（每组同义词）；y / n = 没有 AI 时按关键词判断「是 / 不是」 */
const SOUPS = [
    { id: 'lift', t: '电梯', q: '一个人住在 20 楼。每天出门坐电梯直接到 1 楼；回家却只坐到 12 楼，再爬楼梯上去。只有下雨天，他才会直接坐到 20 楼。为什么？', a: '他个子很矮，只够得到 12 楼的按钮。下雨天他带着伞，可以用伞去按 20 楼的按钮。',
      k: [['矮', '个子', '身高', '小孩', '够不着', '够不到'], ['按钮', '按', '够'], ['伞']], y: ['矮', '个子', '身高', '高度', '够', '按', '按钮', '伞', '手', '小孩'], n: ['锻炼', '减肥', '运动', '坏', '鬼', '怕', '邻居', '钱'] },
    { id: 'call', t: '深夜的电话', q: '男人住进一家酒店，半夜给隔壁房间打了个电话，接通后一句话没说就挂了，然后安心地睡着了。为什么？', a: '隔壁的人打呼噜太响，吵得他睡不着。他打电话把隔壁的人吵醒，呼噜声停了，他趁机赶紧睡着。',
      k: [['呼噜', '打鼾', '鼾'], ['吵', '声音', '噪音', '响'], ['醒', '吵醒', '叫醒']], y: ['吵', '声音', '噪音', '响', '呼噜', '鼾', '睡不着', '醒', '隔壁', '打扰', '安静'], n: ['鬼', '认识', '朋友', '情人', '害怕', '钱', '恶作剧'] },
    { id: 'water', t: '一杯水', q: '一个男人走进店里，向老板要一杯水。老板却突然大叫一声吓唬他。男人说了声「谢谢」，就走了。为什么？', a: '男人一直在打嗝，想喝水止嗝。老板吓了他一跳，打嗝就好了，所以他道谢离开。',
      k: [['打嗝', '嗝'], ['吓', '惊吓', '吓一跳']], y: ['嗝', '打嗝', '吓', '惊', '治', '好了', '止', '身体', '不舒服', '帮'], n: ['抢', '认识', '仇', '钱', '渴', '喝醉', '警察'] },
    { id: 'twins', t: '不是双胞胎', q: '两个女孩同一年、同一天、同一个时辰出生，父母也是同一对，可她们却说自己不是双胞胎。为什么？', a: '她们是三胞胎里的两个。',
      k: [['三胞胎', '三个', '多胞胎', '还有一个']], y: ['三', '多胞胎', '还有', '姐妹', '另一个', '其他'], n: ['领养', '骗', '假', '撒谎', '不同父母', '克隆'] },
    { id: 'snow', t: '雪地脚印', q: '雪地中间有一间小木屋。早上大家发现，雪地上只有一串走进木屋的脚印，没有走出来的，可屋里一个人也没有。为什么？', a: '那个人是倒着走出来的，脚印看起来像是走进去的。',
      k: [['倒着', '倒退', '后退', '反着', '背着'], ['走出', '出来', '离开']], y: ['倒', '退', '反', '背', '出来', '走了', '离开', '脚印', '方向'], n: ['飞', '鬼', '消失', '藏', '地道', '雪化', '直升机'] },
    { id: 'hair', t: '没湿的头发', q: '两个人一起在大雨里走了很久，一个撑着伞，一个什么都没带，也没戴帽子。回到家，没带伞的那个人头发一点都没湿。为什么？', a: '没带伞的那个人是光头，根本没有头发。',
      k: [['光头', '秃', '没有头发', '没头发', '剃']], y: ['光头', '秃', '头发', '没有', '剃', '和尚'], n: ['伞', '帽子', '躲', '车', '雨停', '雨衣', '屋檐'] },
    { id: 'window', t: '二十楼的窗', q: '一个人从 20 楼的窗户跳了下去，却一点伤都没有。为什么？', a: '他是擦玻璃的工人，站在窗外的吊篮上，是从窗外跳进了屋里。',
      k: [['擦窗', '擦玻璃', '清洁', '吊篮', '工人', '窗外'], ['跳进', '屋里', '里面', '往里', '室内']], y: ['擦', '玻璃', '清洁', '工作', '吊篮', '外面', '窗外', '屋里', '里面', '进'], n: ['气垫', '降落伞', '超人', '摔', '梦', '游泳池', '一楼'] },
    { id: 'doctor', t: '医生的儿子', q: '爸爸带着儿子去医院看病，走进诊室，医生一看就说：「这是我儿子。」爸爸却一点也不惊讶。为什么？', a: '医生是男孩的妈妈。',
      k: [['妈妈', '母亲', '妻子', '老婆', '女的', '女医生']], y: ['妈', '母亲', '女', '妻子', '老婆', '家人', '认识'], n: ['继父', '亲爹', '骗', '偷', '收养', '叔叔', '两个爸爸'] },
    { id: 'light', t: '闯红灯', q: '一个卡车司机在单行道上逆行，还闯了好几个红灯，旁边的交警看见了却没有拦他。为什么？', a: '因为他那时是在走路，没有开车。',
      k: [['走路', '步行', '没开车', '走着', '行人', '没开']], y: ['走', '步行', '没开', '行人', '下班', '人行道'], n: ['认识', '警车', '救护', '急事', '贿赂', '没看见', '交警睡'] },
    { id: 'barber', t: '两个理发师', q: '小镇只有两家理发店。一家的理发师头发乱糟糟，另一家的理发师发型特别整齐。镇上的人都去找头发乱的那位。为什么？', a: '镇上只有这两个理发师，他们互相给对方理发。头发整齐的那位，发型是乱发那位剪的，所以乱发那位手艺更好。',
      k: [['互相', '对方', '彼此', '给对方'], ['剪的', '理的', '手艺']], y: ['互相', '对方', '彼此', '剪', '手艺', '技术', '只有两'], n: ['便宜', '价格', '亲戚', '帅', '近', '朋友'] },
    { id: 'three', t: '三个人', q: '两个妈妈和两个女儿一起去吃饭，点了三份甜品，结果每人刚好一份。为什么？', a: '她们是外婆、妈妈和女儿三个人。妈妈既是外婆的女儿，又是女儿的妈妈。',
      k: [['外婆', '奶奶', '姥姥', '三代', '祖孙'], ['三个人', '只有三', '既是']], y: ['三个', '三代', '外婆', '奶奶', '姥姥', '既是', '一家', '同时', '亲戚'], n: ['不吃', '减肥', '分', '饱', '多点', '服务员'] },
    { id: 'bday', t: '四个生日', q: '有个人已经十八岁了，可他说自己只过过四个真正的生日。为什么？', a: '他是 2 月 29 日出生的，四年才有一次这一天。',
      k: [['2月29', '二月二十九', '29号', '闰年', '四年一次', '闰']], y: ['日期', '二月', '2月', '闰', '29', '四年', '特殊', '日子'], n: ['病', '国外', '忘', '穷', '不过', '孤儿', '没钱'] },
    { id: 'chess', t: '下棋', q: '两个人下了十盘棋，每人都赢了五盘，没有一盘平局。可他们一盘都没跟对方下过。为什么？', a: '他们各自在和别的人下棋，并不是互相对弈。',
      k: [['别人', '其他人', '不同的对手', '各自'], ['不是互相', '没跟对方', '不是对手']], y: ['别人', '其他', '各自', '对手', '不同', '分别'], n: ['电脑', '作弊', '平局', '时间', '网上', '规则'] },
    { id: 'ladder', t: '涨潮', q: '一条船停在港口，船边挂着一副绳梯，露出水面的有 10 级。涨潮后水面升高了 1 米，露出水面的还是 10 级。为什么？', a: '船也会随着水面一起浮上来，所以绳梯露出水面的部分不变。',
      k: [['船', '浮', '漂'], ['一起', '跟着', '随着', '也升']], y: ['浮', '漂', '船也', '一起', '跟着', '随', '上升'], n: ['收', '剪', '绳子长', '拉', '没涨', '假'] },
    { id: 'fridge', t: '冰箱', q: '住在冰天雪地里的人，家里外面到处都是冰，可他们还是很愿意买冰箱。为什么？', a: '外面太冷了，东西放在外面会冻成冰块。冰箱里反而比外面暖和，用来保鲜、防止食物冻住。',
      k: [['冻', '结冰', '冻住', '冻硬'], ['暖', '保温', '温度高', '比外面暖']], y: ['冻', '冰', '暖', '温度', '保', '冷', '食物', '外面太冷'], n: ['钱', '面子', '装饰', '送人', '电', '夏天'] },
    { id: 'dark', t: '停电', q: '晚上家里停电了，一点光都没有。小姑娘却照样在房间里把一本书读完了。为什么？', a: '她看不见，读的是盲文书，用手指摸着读，不需要光。',
      k: [['盲文', '摸', '手指'], ['看不见', '盲', '眼睛']], y: ['盲', '摸', '手', '眼睛', '看不见', '特殊的书', '凸'], n: ['手电', '蜡烛', '手机', '月光', '背', '听书', '夜视'] },
    { id: 'goal', t: '三比零', q: '一场足球比赛结束，比分是 3 比 0，可是整场比赛没有一个男人进球。为什么？', a: '这是一场女子足球比赛，进球的都是女球员。',
      k: [['女', '女足', '女子', '女生']], y: ['女', '女生', '女足', '女子', '球员', '性别'], n: ['乌龙', '弃权', '机器人', '小孩', '判', '点球'] },
    { id: 'hand', t: '写不完的信', q: '她每天都给同一个人写信，写完却从不寄出去，对方却每天都能读到。为什么？', a: '她写给的是同桌（或家里的人），每天直接把信放进对方的书包里，根本不用邮寄。',
      k: [['同桌', '同学', '家人', '身边', '住一起', '室友'], ['直接', '亲手', '放进', '递', '书包']], y: ['同桌', '同学', '身边', '旁边', '直接', '给', '放', '书包', '认识', '天天见'], n: ['邮', '网', '手机', '鬼', '日记', '自己'] },
];

const ANS = ['是', '不是', '无关', '接近了'];
const L = {
    open: ['我这有一碗汤，你来尝尝？', '准备好了吗？只能问是不是哦。', '这碗汤我熬了好久，猜猜看。'],
    是: ['嗯，方向对了。', '是的，继续。', '有点意思。', '对。'],
    不是: ['想歪了。', '不对哦。', '不是这样。', '换个方向。'],
    无关: ['这个不重要。', '跟这个没关系。', '别在这上面纠结。'],
    接近了: ['哎，很接近了！', '快摸到边了。', '再大胆一点。'],
    win: ['……被你猜到了。', '对，就是这样！你好厉害。', '答对了，这碗汤你喝明白了。'],
    miss: ['还差一点，再问问看？', '不太对，关键的地方没说到。', '不是这样哦。'],
    close: ['沾边了，但还差关键的一块。', '方向对了，再具体一点。'],
    peek: ['这就放弃啦？汤底给你。', '好吧好吧，揭晓答案。', '下次再坚持一下嘛。'],
};

/* 判定的规范化 */
function normA(a) {
    a = String(a || '').trim();
    if (/接近|差不多|快了|是也不是|部分/.test(a)) return '接近了';
    if (/^(不是|否|不对|错)/.test(a)) return '不是';
    if (/无关|不重要|没关系|不相关/.test(a)) return '无关';
    if (/^(是|对|yes)/i.test(a)) return '是';
    return '';
}
const hasAny = (t, arr) => (arr || []).some(w => w && t.includes(w));
function localAsk(s, q) {
    const keyHits = (s.k || []).filter(g => hasAny(q, g)).length;
    const hy = hasAny(q, s.y), hn = hasAny(q, s.n);
    if (keyHits >= 2) return '接近了';
    if (hy && !hn) return '是';
    if (hn && !hy) return '不是';
    if (hy && hn) return '接近了';
    if (keyHits) return '是';
    return '无关';
}
function localGuess(s, t) {
    const k = s.k || [];
    const hit = k.filter(g => hasAny(t, g)).length;
    if (!k.length) return { ok: false, close: false };
    const need = Math.max(1, Math.ceil(k.length * 0.6));
    return { ok: hit >= need, close: hit > 0 && hit < need };
}
function keyList(k) {
    if (!Array.isArray(k)) return [];
    return k.map(x => Array.isArray(x) ? x.map(String).filter(Boolean) : [String(x)]).filter(x => x.length).slice(0, 5);
}

const ICON = '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 20.5h8"/><path d="M9 7.5c0-1.2 1.2-1.6 1.2-2.8M13.2 7.5c0-1.2 1.2-1.6 1.2-2.8"/>';
const IC = {
    spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15.5H5.5A1.5 1.5 0 0 1 4 18z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15.5h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
};
/* 开始页舞台：一碗冒热气的汤 */
const STAGE = `<svg viewBox="0 0 240 150" class="sp-art" aria-hidden="true">
  <ellipse cx="120" cy="132" rx="78" ry="8" fill="#d3dbd9"/>
  <path d="M174 70l34-30" stroke="#b9a27a" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="210" cy="38" rx="9" ry="6" fill="#c9b48c" transform="rotate(-40 210 38)"/>
  <path d="M52 78h136a68 52 0 0 1-136 0z" fill="#fff" stroke="#c6d0cd" stroke-width="2"/>
  <path d="M70 112h100" stroke="#e3e8e6" stroke-width="2"/>
  <ellipse cx="120" cy="78" rx="68" ry="12" fill="#9fb5b0"/>
  <ellipse cx="120" cy="80" rx="58" ry="8" fill="#8fa8a2"/>
  <g class="sp-turtle"><ellipse cx="146" cy="78" rx="10" ry="4.5" fill="#6f8f86"/><circle cx="158" cy="76.5" r="3" fill="#6f8f86"/></g>
  <circle cx="98" cy="79" r="2" fill="#c8d6d2"/><circle cx="110" cy="83" r="1.4" fill="#c8d6d2"/>
  <g class="sp-steam" stroke="#a9b6b3" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M96 58c-7-8 7-12 0-22s6-12 0-20"/><path d="M120 54c-7-8 7-12 0-22s6-12 0-20"/><path d="M144 58c-7-8 7-12 0-22s6-12 0-20"/>
  </g>
  <g class="sp-qm"><circle cx="186" cy="20" r="13" fill="#2b2b2e"/><text x="186" y="25.5" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">?</text></g>
</svg>`;

GA.reg({
    id: 'soup', name: '海龟汤', desc: 'TA 出题，你问是不是', icon: ICON, order: 20,
    mount(el, api) {
        const { esc, svg } = api;
        const ch = api.char.name;
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { play: 0, win: 0, peek: 0, done: [] };
        if (!Array.isArray(st.done)) st.done = [];
        const saveSt = () => api.store.set('st', st);
        let quiet = false; // AI 失败过一次后，后面的兜底不再反复弹提示
        let g = null;      // 当前这碗汤 { s, log, asked, over, guessMode, busy }
        let last = 'bank'; // 上一碗是怎么来的，「再来一碗」沿用
        let peekArm = 0, peekTimer = 0, making = false;
        const solved = () => SOUPS.filter(s => st.done.includes(s.id)).length;

        const aiJ = async (task, max) => {
            const r = await api.aiJSON(task, null, { maxTokens: max, quiet });
            if (r == null) quiet = true;
            return r;
        };
        const seats = () => {
            api.sub('ta', g ? '出题人' : '');
            api.sub('me', g ? '' : `猜中 ${st.win} 碗`);
            api.info('me', g ? `已问 ${g.asked}` : '');
        };

        /* ---------- 开始页 ---------- */
        function home() {
            g = null; making = false;
            el.classList.add('sp-fit');
            api.turn(null); seats();
            el.innerHTML = `<div class="sp-menu">
  <div class="sp-stage">${STAGE}<span class="sp-chip">已解开 ${solved()} / ${SOUPS.length}</span></div>
  <div class="sp-mcs">
    <button type="button" class="sp-mc dark" data-sp="ai"><i>${svg(IC.spark)}</i><b>现熬一碗</b><span>现编一道新题</span></button>
    <button type="button" class="sp-mc" data-sp="bank"><i>${svg(IC.book)}</i><b>题库来一碗</b><span>${SOUPS.length} 道经典题</span></button>
  </div>
  <div class="sp-rule"><span>只能问「是 / 不是」的问题</span><button type="button" data-sp="rules">规则</button></div>
  <div class="sp-rules" data-rules hidden><p>${esc(ch)} 出一碗汤（一个离奇的小故事），你来提问，TA 只会回答 <em>是</em><em>不是</em><em>无关</em><em>接近了</em>。想通了就点「猜汤底」说出真相，实在不行可以「看汤底」。</p></div>
  <div class="sp-rec">喝过 ${st.play} 碗 · 猜中 ${st.win} · 看汤底 ${st.peek}</div>
</div>`;
            api.say(api.rnd(L.open));
        }

        function bankSoup() {
            const left = SOUPS.filter(s => !st.done.includes(s.id));
            return api.rnd(left.length ? left : SOUPS);
        }

        async function makeAI() {
            if (making) return;
            making = true; last = 'ai';
            const btn = el.querySelector('[data-sp=ai]');
            if (btn) { el.querySelectorAll('.sp-mc').forEach(b => { b.disabled = true; }); btn.classList.add('busy'); btn.querySelector('b').textContent = '熬汤中'; btn.querySelector('span').innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>'; }
            api.think(); api.turn('ta');
            const o = await aiJ(`你要给对方出一道原创的「海龟汤」推理题：汤面是一个离奇但温和的小故事，汤底是合理又出人意料的真相。不要血腥、不要死亡和暴力，可以温馨、好笑或有点小悬疑。再列出猜中真相必须说到的 2~4 个关键点，每个关键点给几个同义词。
输出 JSON：{"t":"题目名，2~6字","q":"汤面，70字以内，以问句结尾","a":"汤底，100字以内","k":[["关键点","同义词","同义词"]]}`, 700);
            if (!api.alive()) return;
            making = false;
            let s = null;
            if (o && typeof o.q === 'string' && typeof o.a === 'string' && o.q.trim().length > 6 && o.a.trim().length > 4) {
                const k = keyList(o.k);
                s = { id: 'ai', t: String(o.t || '新汤').slice(0, 10), q: o.q.trim().slice(0, 160), a: o.a.trim().slice(0, 240), k, y: k.flat(), n: [], ai: 1 };
            } else {
                api.toast('TA 没编出来，先从题库来一碗');
                s = bankSoup();
            }
            play(s);
        }

        /* ---------- 对局 ---------- */
        function play(s) {
            g = { s, log: [], asked: 0, over: '', guessMode: false, busy: false };
            st.play++; saveSt();
            el.classList.remove('sp-fit');
            el.innerHTML = `<div class="sp-play">
  <div class="sp-tkw"><div class="sp-tk" data-tk>
    <div class="sp-tk-h"><span class="sp-tag">汤面</span><b>${esc(s.t)}</b>${s.ai ? '<em>现编</em>' : ''}<span class="sp-gap"></span><span class="sp-fold" data-foldtxt></span></div>
    <p>${esc(s.q)}</p>
  </div></div>
  <div class="sp-log" data-log><div class="sp-tipline">${esc(ch)} 只答：<b>是</b> · <b>不是</b> · <b>无关</b> · <b>接近了</b></div></div>
  <div class="sp-bar" data-bar>
    <div class="sp-mode" data-modetip hidden><span>${svg(IC.bulb)}猜汤底：把你想到的真相写出来</span><button type="button" data-sp="cancel">取消</button></div>
    <div class="sp-in"><input type="text" maxlength="80" enterkeyhint="send" autocomplete="off" data-q placeholder="问一个是不是的问题"><button type="button" class="ga-btn sp-send" data-sp="send" aria-label="发送">问</button></div>
    <div class="sp-acts"><button type="button" class="sp-act" data-sp="guess">${svg(IC.bulb)}猜汤底</button><button type="button" class="sp-act ghost" data-sp="peek">${svg(IC.eye)}<span>看汤底</span></button></div>
  </div>
</div>`;
            fold(false);
            seats(); api.turn('me');
            api.say(s.ai ? api.rnd(['这碗是我刚熬的，猜猜看？', '新鲜出锅，问吧。']) : api.rnd(L.open));
            const inp = el.querySelector('[data-q]');
            inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
        }
        function fold(on) {
            const tk = el.querySelector('[data-tk]'); if (!tk) return;
            tk.classList.toggle('fold', on);
            const t = el.querySelector('[data-foldtxt]'); if (t) t.textContent = g && g.log.length ? (on ? '展开' : '收起') : '';
        }

        function addRow(html) {
            const box = el.querySelector('[data-log]');
            if (!box) return null;
            const n = api.el(html);
            box.appendChild(n);
            scrollEnd();
            return n;
        }
        const qRow = q => addRow(`<div class="sp-q"><div class="sp-qb">${esc(q)}</div></div>`);
        const aRow = () => addRow(`<div class="sp-a"><span class="sp-stamp wait"><span class="ga-dots"><i></i><i></i><i></i></span></span><span class="sp-say"></span></div>`);
        function fillA(row, label, cls, say) {
            row.querySelector('.sp-stamp').className = 'sp-stamp ' + cls;
            row.querySelector('.sp-stamp').textContent = label;
            row.querySelector('.sp-say').textContent = say || '';
        }
        function scrollEnd() {
            const body = el.closest('.ga-body');
            if (body) requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
        }
        function setBusy(b) {
            if (!g) return;
            g.busy = b;
            api.turn(b ? 'ta' : 'me');
            el.querySelectorAll('[data-bar] button, [data-bar] input').forEach(x => { x.disabled = b; });
        }
        function setGuessMode(on) {
            g.guessMode = on;
            const inp = el.querySelector('[data-q]');
            el.querySelector('[data-modetip]').hidden = !on;
            el.querySelector('[data-bar]').classList.toggle('guess', on);
            inp.placeholder = on ? '真相是……' : '问一个是不是的问题';
            el.querySelector('[data-sp=send]').textContent = on ? '猜' : '问';
            el.querySelector('[data-sp=guess]').hidden = on;
            inp.focus();
        }

        function submit() {
            if (!g || g.over || g.busy) return;
            const inp = el.querySelector('[data-q]');
            const t = inp.value.trim();
            if (!t) { inp.focus(); return; }
            inp.value = '';
            if (g.guessMode) guess(t); else ask(t);
            fold(true);
        }

        async function ask(q) {
            const s = g.s;
            g.asked++;
            seats();
            qRow(q);
            setBusy(true); api.think();
            const row = aRow();
            const recent = g.log.slice(-6).map(x => `问：${x.q} 答：${x.a}`).join('\n');
            const o = await aiJ(`你在主持「海龟汤」。\n汤面：${s.q}\n汤底（绝对不能透露）：${s.a}\n${recent ? '之前的问答：\n' + recent + '\n' : ''}对方现在问：「${q}」\n请根据汤底如实判断，a 只能是「是」「不是」「无关」「接近了」之一（问到了关键点附近但不完全对时用「接近了」；问题不是是非题也答「无关」）。再用你的口吻补一句很短的话（15字以内，可以逗对方，但不能泄露汤底）。\n输出 JSON：{"a":"是","say":"..."}`, 160);
            if (!api.alive() || !g) return;
            let a = o && normA(o.a), say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 40) : '';
            if (!a) { a = localAsk(s, q); say = api.rnd(L[a]); }
            g.log.push({ q, a });
            fillA(row, a, 'a' + ANS.indexOf(a), say);
            api.say(a + (say ? '。' + say.replace(/^[，。,\s]+/, '') : ''));
            setBusy(false); fold(true); scrollEnd();
            el.querySelector('[data-q]')?.focus();
        }

        async function guess(t) {
            const s = g.s;
            qRow('我猜：' + t).classList.add('guess');
            setBusy(true); api.think();
            const row = aRow();
            const o = await aiJ(`「海龟汤」\n汤面：${s.q}\n汤底：${s.a}\n对方猜的真相：「${t}」\n判断对方是否说中了汤底的核心（关键点基本说到就算对，不要求字字相同）。没说中但有一部分对时 close 为 true。say 用你的口吻评价一句（25字以内）；没说中时可以暗示还差哪一块，但绝不能直接说出答案。\n输出 JSON：{"ok":false,"close":false,"say":"..."}`, 200);
            if (!api.alive() || !g) return;
            let ok, close, say;
            if (o && typeof o.ok === 'boolean') { ok = o.ok; close = !!o.close; say = String(o.say || '').trim().slice(0, 60); }
            else { const r = localGuess(s, t); ok = r.ok; close = r.close; say = ''; }
            if (!say) say = api.rnd(ok ? L.win : close ? L.close : L.miss);
            g.log.push({ q: '猜：' + t, a: ok ? '猜中' : close ? '接近' : '不对' });
            fillA(row, ok ? '猜中' : close ? '接近' : '不对', ok ? 'a0 big' : close ? 'a3 big' : 'a1 big', say);
            api.say(say);
            setBusy(false);
            if (ok) { finish('win'); return; }
            setGuessMode(false);
            scrollEnd();
        }

        async function peek() {
            if (!g || g.over || g.busy) return;
            const b = el.querySelector('[data-sp=peek]');
            if (!peekArm) {
                peekArm = 1; b.querySelector('span').textContent = '确定看？'; b.classList.add('arm');
                clearTimeout(peekTimer);
                peekTimer = setTimeout(() => { peekArm = 0; if (b.isConnected) { b.querySelector('span').textContent = '看汤底'; b.classList.remove('arm'); } }, 3000);
                return;
            }
            peekArm = 0; clearTimeout(peekTimer);
            finish('peek');
            api.think();
            const t = await api.ai(`对方放弃了，你揭晓了海龟汤的汤底（${g.s.a}）。用你的口吻说一句，可以小小得意或安慰，20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.peek));
        }

        function finish(kind) {
            const s = g.s;
            g.over = kind;
            if (kind === 'win') { st.win++; if (!s.ai && !st.done.includes(s.id)) st.done.push(s.id); }
            else st.peek++;
            saveSt();
            api.turn(null);
            el.querySelector('[data-bar]').hidden = true;
            fold(false);
            addRow(`<div class="sp-bottom"><span class="sp-tag dark">汤底</span><p>${esc(s.a)}</p></div>`);
            api.result({
                win: kind === 'win' ? true : false,
                title: kind === 'win' ? '猜中了！' : '汤底揭晓',
                sub: `${kind === 'win' ? '' : '这碗没喝明白 · '}一共问了 ${g.asked} 个问题`,
                html: `<div class="ga-g-soup sp-rs"><span class="sp-tag dark">汤底 · ${esc(s.t)}</span><p>${esc(s.a)}</p></div>`,
                again: () => { if (last === 'ai') { home(); makeAI(); } else { last = 'bank'; play(bankSoup()); } },
                againText: '再来一碗',
            });
        }

        /* ---------- 事件 ---------- */
        const onClick = e => {
            const tk = e.target.closest('[data-tk]');
            if (tk && g && g.log.length && el.contains(tk)) { fold(!tk.classList.contains('fold')); return; }
            const b = e.target.closest('[data-sp]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.sp;
            if (a === 'ai') makeAI();
            else if (a === 'bank') { last = 'bank'; play(bankSoup()); }
            else if (a === 'rules') { const r = el.querySelector('[data-rules]'); r.hidden = !r.hidden; b.classList.toggle('on', !r.hidden); }
            else if (a === 'send') submit();
            else if (a === 'guess') { if (g && !g.over && !g.busy) setGuessMode(true); }
            else if (a === 'cancel') { if (g && !g.busy) setGuessMode(false); }
            else if (a === 'peek') peek();
        };
        el.addEventListener('click', onClick);
        home();
        return () => { clearTimeout(peekTimer); el.removeEventListener('click', onClick); g = null; };
    },
});
})();
