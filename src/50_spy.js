// 游戏厅 · 谁是卧底：2 人对决（同词 / 异词判断，三局两胜）；3–8 人经典（描述 → 投票 → 找出卧底）
(function () {
'use strict';
if (!window.GA) return;

/* 词库：A,B,难度(1 简单 2 普通 3 困难)|A 的提示/…|B 的提示/… */
const RAW = {
    '食物': `饺子,馄饨,2|过年必吃/捏出褶子|汤里漂着/皮很薄
汉堡,三明治,1|快餐店招牌/圆圆的面包夹着|切成三角形/早餐常见
火锅,麻辣烫,2|一大锅涮着吃/适合聚会|一个人也能吃/按重量算钱
面条,米粉,2|长长的一根根/小麦做的|米做的/南方常见
蛋糕,面包,1|过生日要有/上面有奶油|每天早上吃/烤箱里出来
薯条,薯片,1|蘸番茄酱/炸得金黄一根根|袋装零食/咔嚓咔嚓脆
粽子,月饼,1|端午节/用叶子包着|中秋节/圆圆的有馅
寿司,饭团,2|日料店/上面放生鱼片|三角形的/便利店常有`,
    '饮品': `可乐,雪碧,1|黑色带气/冰的最好喝|透明带气/柠檬味
奶茶,咖啡,1|里面有珍珠/甜甜的|提神/有点苦
豆浆,牛奶,2|早餐摊/黄豆磨的|补钙/奶牛产的
啤酒,香槟,2|撸串配它/有泡沫|庆祝时开瓶/会喷出来
绿茶,红茶,2|颜色清亮/春天的新叶|颜色深/可以加奶
果汁,汽水,1|新鲜榨的/维生素多|一开就呲的一声/冒气泡
酸奶,牛奶,2|酸酸的/要放冰箱|白白的/早餐配面包`,
    '水果': `苹果,梨,1|红红的/一天一个|水分很多/不能分着吃
西瓜,哈密瓜,2|夏天必备/黑籽绿皮|新疆特产/皮上有网纹
草莓,樱桃,2|表面有小籽/做蛋糕装饰|有长长的梗/一颗一颗的
橙子,橘子,2|适合榨汁/皮比较难剥|一剥就开/冬天边烤火边吃
香蕉,芒果,1|弯弯的/猴子爱吃|黄色果肉/很香很甜
葡萄,提子,3|一串一串/可以酿酒|个头更大/皮比较脆
榴莲,菠萝蜜,2|味道冲/外壳有刺|一瓣一瓣的/一个特别大
柠檬,青柠,3|很酸/切片泡水喝|绿色小小的/常用来调酒`,
    '日用品': `牙刷,牙膏,1|每天早晚用/有刷毛|挤出来用/薄荷味
枕头,抱枕,2|睡觉垫在头下/在床上|在沙发上/抱在怀里
雨伞,雨衣,1|要撑开/下雨天|穿在身上/骑车时用
镜子,玻璃,2|照自己/洗手间里有|窗户上/透明的
毛巾,浴巾,2|擦脸/挂在架子上|洗完澡/裹在身上
台灯,手电筒,2|放在书桌上/晚上看书|拿在手里/停电时
口红,唇膏,2|涂在嘴上/颜色很多|防干裂/冬天必备
拖鞋,凉鞋,1|在家穿/踢踏踢踏|夏天出门穿/露脚趾`,
    '动物': `猫,狗,1|喵喵叫/爱抓沙发|汪汪叫/会看家
老虎,狮子,2|额头上有花纹/森林之王|有一圈鬃毛/草原上
蝴蝶,蜜蜂,1|翅膀很漂亮/毛毛虫变的|嗡嗡嗡/会采蜜
企鹅,北极熊,2|在南极/走路摇摇摆摆|白色毛/在北极
兔子,仓鼠,2|长耳朵/爱吃胡萝卜|腮帮子塞满/爱跑轮子
鹦鹉,八哥,3|学人说话/羽毛五颜六色|也会说话/黑色的鸟
海豚,鲸鱼,2|很聪明/会表演|最大的动物/会喷水
熊猫,考拉,2|黑白配色/吃竹子|抱着树睡/澳大利亚`,
    '地点': `图书馆,书店,2|很安静/可以借|可以买/有的带咖啡角
医院,诊所,2|要挂号/穿白大褂的人很多|规模小一点/社区里
电影院,剧院,2|爆米花/大银幕|看话剧/现场演出
超市,便利店,1|推着购物车/东西特别多|二十四小时/就在楼下
公园,广场,2|有树有湖/散步|跳广场舞/很空旷
机场,火车站,1|起飞/要过安检|铁轨/检票进站
学校,幼儿园,1|上课/考试|小朋友/有滑梯
海边,湖边,2|沙滩/咸咸的风|很平静/淡水`,
    '职业': `医生,护士,2|看病/开药|打针/照顾病人
老师,教授,2|讲课/批作业|在大学/做研究
警察,保安,2|抓坏人/打一一零|守大门/小区里
厨师,面包师,2|炒菜/在后厨|守着烤箱/凌晨就起床
演员,歌手,1|拍戏/讲究演技|唱歌/开演唱会
司机,飞行员,1|开车/握方向盘|开飞机/叫机长
画家,摄影师,2|画笔/颜料|相机/按快门
律师,法官,2|辩护/打官司|宣判/敲法槌`,
    '交通': `地铁,公交,1|在地下跑/刷卡进站|在站台等/在路上开
自行车,电动车,1|用脚蹬/顺便锻炼|要充电/不用费力
飞机,火箭,1|坐着去旅行/有空乘|发射/去太空
出租车,网约车,3|路边招手/车顶有灯|手机下单/走平台
轮船,游艇,2|海上航行/很大一艘|有钱人的/海上派对
高铁,动车,3|特别快/复兴号|车次字母不一样/也挺快`,
    '娱乐': `麻将,扑克,1|四个人一桌/胡了|五十四张/斗地主
钢琴,吉他,1|黑白键/很大一台|六根弦/抱着弹
篮球,排球,2|运球/投篮|网前扣球/垫球
足球,橄榄球,2|世界杯/用脚踢|椭圆的/抱着跑
跳舞,唱歌,1|跟着节奏动/舞台上|拿话筒/去KTV
围棋,象棋,2|黑白子/围地盘|楚河汉界/将军
电影,电视剧,1|两个小时左右/去影院|好多集/追着看
魔术,杂技,2|凭空变出东西/手很快|高难度动作/马戏团`,
    '学习办公': `铅笔,钢笔,2|可以擦掉/要削|要灌墨水/写字好看
橡皮,修正带,2|擦掉/会掉屑|白色的带子/盖住错字
书包,行李箱,1|背在背上/上学用|有轮子/出远门
笔记本,日记本,2|上课用/记重点|每天写/有的带锁
键盘,鼠标,1|敲字/很多按键|点来点去/有滚轮
手机,平板,1|随身带/打电话|屏幕更大/看视频
微信,QQ,2|绿色的/朋友圈|企鹅头像/空间`,
    '自然天气': `太阳,月亮,1|白天/很热|晚上/形状会变
雨,雪,1|要打伞/滴答滴答|白色的/可以堆人
彩虹,极光,2|雨后出现/七种颜色|在很北的地方/会飘的光
星星,流星,2|一闪一闪/晚上很多|对着它许愿/一下就没了
大海,湖泊,2|一望无际/咸的|比较平静/看得到岸
春天,秋天,1|花开了/暖和|落叶/凉爽
台风,龙卷风,2|从海上来/每个都有名字|像一根柱子/能卷走东西
沙漠,戈壁,3|骆驼/全是沙子|石头比较多/西北常见`,
    '生活': `婚礼,生日,1|新娘/交换戒指|蛋糕/许愿
情人节,七夕,2|玫瑰/二月里|牛郎织女/鹊桥
男朋友,前男友,3|现在的/正在恋爱|过去的/已经分手
姐姐,妹妹,2|比你大/会照顾你|比你小/总跟着你
早餐,夜宵,2|早上吃/豆浆油条|深夜吃/撸串
红包,压岁钱,2|过年发/群里抢|长辈给的/小孩最开心
自拍,合照,2|自己拍自己/开美颜|好几个人/一起拍
闹钟,手表,2|早上叫醒你/很响|戴在手腕上/看时间`,
};
const CAT_HINT = {
    '食物': ['是吃的', '饿的时候会想'], '饮品': ['是喝的', '渴了会想到'], '水果': ['是水果', '洗干净就能吃'], '日用品': ['家里一般都有', '每天都可能用到'],
    '动物': ['是活的', '动物园可能见到'], '地点': ['是个地方', '我最近还去过'], '职业': ['是一种工作', '身边就有人干这个'], '交通': ['能载人', '出门可能用得上'],
    '娱乐': ['玩的时候很开心', '周末会想起它'], '学习办公': ['上学上班都可能用', '桌上常见'], '自然天气': ['跟大自然有关', '抬头可能看到'], '生活': ['生活里常见', '跟人有关'],
};
const ANY_HINT = ['生活里挺常见的', '我还挺喜欢的', '这个你肯定见过', '说多了就暴露了', '跟心情有点关系', '大部分人都接触过'];
const PAIRS = [];
Object.keys(RAW).forEach(c => RAW[c].split('\n').forEach(l => {
    const [h, ha, hb] = l.split('|'); const [a, b, d] = h.split(',');
    PAIRS.push({ a, b, d: +d || 2, c, ha: (ha || '').split('/'), hb: (hb || '').split('/') });
}));
const CATS = Object.keys(RAW);

/* 文字工具 */
const norm = s => String(s || '').toLowerCase().replace(/[\s，。！？、,.!?~…“”"'‘’（）()：:；;「」\-—]/g, '');
const bg = s => { s = norm(s); const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); if (s.length === 1) o.add(s); return o; };
function overlap(a, b) { const A = bg(a), B = bg(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return n / Math.min(A.size, B.size); }

GA.reg({
    id: 'spy', name: '谁是卧底', desc: '一句话描述，找出不同词的人', order: 50, group: 'party',
    players: { min: 2, max: 8, note: '2 人是对决模式；3 人以上经典模式' },
    icon: '<rect x="3.5" y="5" width="7.5" height="11" rx="1.6"/><rect x="13" y="8" width="7.5" height="11" rx="1.6"/><path d="M6 9.5h2.5M15.5 12.5h2.5"/>',
    mount(el, api) {
        const P = api.players, ME = 'me', duel = P.length === 2;
        const name = id => (id === ME ? '你' : (api.player(id) || {}).name || '?');
        const cfg = Object.assign({ cat: '全部', diff: 0 }, api.store.get('cfg', {}));
        let custom = api.store.get('custom', []);
        let pend = null;
        const wait = () => new Promise(r => { pend = r; });
        const fire = v => { const f = pend; pend = null; if (f) f(v); };
        const Q = s => el.querySelector(s);
        const alive = () => api.alive();
        const sleep = ms => api.sleep(ms);
        const hintsFor = (pair, w) => {
            const own = pair.a === w ? pair.ha : pair.b === w ? pair.hb : [];
            return { own: own.filter(Boolean), gen: [...(CAT_HINT[pair.c] || []), ...ANY_HINT, `${w.length} 个字`] };
        };
        let G = null; // 当前局

        /* ---------------- 菜单 ---------------- */
        function menu() {
            api.turnP(null); api.hideSay();
            P.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); api.outP(p.id, false); });
            const st = api.store.get('stats', { n: 0, w: 0 });
            const cats = ['全部', ...CATS, ...(custom.length ? ['自定义'] : [])];
            el.innerHTML = `<div class="sp-menu">
  <div class="sp-hero"><div class="sp-cards"><span class="sp-cd">?</span><span class="sp-cd b">?</span></div>
   <div class="ga-big">谁是卧底</div><div class="ga-sub">${duel ? '对决：你们的词一样还是不一样？三局两胜' : `${P.length} 人经典：${P.length >= 6 ? '两' : '一'}个卧底拿着相近的词，描述、投票、把卧底找出来`}</div></div>
  <div class="sp-sec-t">词库</div>
  <div class="sp-pills">${cats.map(c => `<button type="button" class="sp-pl${cfg.cat === c ? ' on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
  <div class="sp-sec-t">难度</div>
  <div class="sp-seg">${['混合', '简单', '普通', '困难'].map((t, i) => `<button type="button" data-diff="${i}" class="${cfg.diff === i ? 'on' : ''}">${t}</button>`).join('')}</div>
  <button type="button" class="sp-cus-t" data-a="cus">自定义词对 · ${custom.length}<span>${G && G.cusOpen ? '收起' : '添加'}</span></button>
  <div class="sp-cus"${G && G.cusOpen ? '' : ' hidden'}>
   <div class="ga-in"><input class="sp-ci" maxlength="20" placeholder="两个相近的词，空格隔开，如：牛奶 豆浆"><button type="button" class="ga-btn sm" data-a="add">添加</button></div>
   <div class="sp-cl">${custom.map((x, i) => `<span class="sp-cw">${api.esc(x.a)} / ${api.esc(x.b)}<button type="button" data-del="${i}" aria-label="删除">×</button></span>`).join('') || '<span class="ga-sub">还没有自定义词对</span>'}</div>
  </div>
  <div class="sp-go"><span class="ga-sub">战绩 ${st.w} 胜 / ${st.n} 局</span><button type="button" class="ga-btn" data-a="start">开始游戏</button></div>
</div>`;
        }
        function pickPair() {
            let pool = cfg.cat === '自定义' ? custom.map(x => ({ a: x.a, b: x.b, d: 2, c: '自定义', ha: [], hb: [] })) : PAIRS.filter(p => cfg.cat === '全部' || p.c === cfg.cat);
            if (cfg.diff && cfg.cat !== '自定义') { const f = pool.filter(p => p.d === cfg.diff); if (f.length) pool = f; }
            if (!pool.length) pool = PAIRS;
            const used = G && G.used || [];
            const fresh = pool.filter(p => !used.includes(p.a + p.b));
            const p = api.rnd(fresh.length ? fresh : pool);
            if (G) G.used.push(p.a + p.b);
            return Math.random() < 0.5 ? { ...p } : { ...p, a: p.b, b: p.a, ha: p.hb, hb: p.ha };
        }

        /* ---------------- 游戏界面 ---------------- */
        function frame(top) {
            el.innerHTML = `<div class="sp-top">${top}</div><div class="sp-secw"></div><div class="ga-card sp-board"></div><div class="sp-ctl"></div>`;
        }
        function setTop(h) { const t = Q('.sp-top'); if (t) t.innerHTML = h; }
        function board() {
            const b = Q('.sp-board'); if (!b || !G) return;
            const ids = G.order;
            b.innerHTML = ids.map(id => {
                const ds = G.desc[id] || [], out = G.out && G.out[id];
                const vt = G.votes ? Object.values(G.votes).filter(v => v === id).length : 0;
                const sel = G.pick === id;
                return `<button type="button" class="sp-row${out ? ' out' : ''}${sel ? ' sel' : ''}${G.voting && !out && id !== ME ? ' can' : ''}" data-pid="${id}">
  ${api.avatarP(id)}<span class="sp-rb"><b>${api.esc(name(id))}${out ? `<em>出局 · ${api.esc(out)}</em>` : ''}</b>
  <span class="sp-ds">${ds.length ? ds.map((d, i) => `<span class="sp-d${i === ds.length - 1 ? ' last' : ''}">${api.esc(d)}</span>`).join('') : '<span class="sp-d none">还没发言</span>'}</span></span>
  ${vt ? `<span class="sp-vt">${vt} 票</span>` : ''}${sel ? '<span class="sp-vt me">投 TA</span>' : ''}</button>`;
            }).join('') + (G.qa && G.qa.length ? `<div class="sp-qa">${G.qa.map(m => `<div class="ga-msg ${m.me ? 'me' : 'ta'}">${api.esc(m.t)}</div>`).join('')}</div>` : '');
            b.scrollTop = b.scrollHeight;
        }
        function ctl(h) { const c = Q('.sp-ctl'); if (c) c.innerHTML = h; const i = c && c.querySelector('input'); if (i) setTimeout(() => { try { i.focus({ preventScroll: true }); } catch (e) { /* */ } }, 50); }
        function wordOf(id) { return G.word[id]; }

        /* 角色描述：AI 优先，兜底用词语提示 */
        async function charDesc(id, extra) {
            const w = wordOf(id), h = hintsFor(G.pair, w);
            api.turnP(id); api.thinkAs(id); api.subP(id, '描述中…');
            const said = Object.keys(G.desc).map(k => (G.desc[k] || []).map(d => `${name(k)}：${d}`).join('；')).filter(Boolean).join('；');
            let t = await api.aiAs(id, '轮到你描述自己的词：一句话暗示，不能说出词本身，也别太直白，15 字内。只输出这句话。', {
                ctx: `你的词是「${w}」。${extra || '其中有人拿到的是一个相近但不同的词，你不知道自己是不是那个人。'}${said ? `已有描述：${said.slice(-240)}` : ''}`, maxTokens: 60,
            });
            if (!alive()) throw 'x';
            t = String(t || '').replace(/^["“「]|["”」]$/g, '').split('\n')[0].slice(0, 30);
            if (!t || t.includes(w)) {
                const usedAll = Object.values(G.desc).flat();
                const c = h.own.filter(x => !usedAll.includes(x));
                t = c.length ? c[0] : api.rnd(h.gen.filter(x => !usedAll.includes(x)).concat(h.gen[0]));
            }
            (G.desc[id] = G.desc[id] || []).push(t);
            api.sayAs(id, t); api.subP(id, '已描述'); board();
            await sleep(G.ff ? 200 : 900);
        }
        async function userDesc(label) {
            api.turnP(ME); api.subP(ME, '轮到你描述');
            ctl(`<div class="sp-tip">${label || '轮到你了：一句话描述你的词，别说出词本身'}</div><div class="ga-in"><input class="sp-in" maxlength="30" placeholder="比如：早上经常见到它"><button type="button" class="ga-btn" data-a="desc">描述</button></div>`);
            for (;;) {
                const t = String(await wait() || '').trim();
                if (!t) { api.toast('先写一句描述'); continue; }
                if (t.includes(wordOf(ME))) { api.toast('不能直接说出你的词'); continue; }
                (G.desc[ME] = G.desc[ME] || []).push(t.slice(0, 30));
                api.subP(ME, '已描述'); board(); ctl(''); return;
            }
        }
        /* 一个人的描述和某个词的吻合度（角色只知道自己的词） */
        function fit(id, w) {
            const h = hintsFor(G.pair, w);
            return (G.desc[id] || []).reduce((s, d) => {
                let v = 0;
                h.own.forEach(x => { v += overlap(d, x) >= 0.5 ? 2 : overlap(d, x) * 1.5; });
                [...w].forEach(ch => { if (d.includes(ch)) v += 0.8; });
                if (h.gen.includes(d)) v += 0.2;
                return s + v;
            }, 0);
        }

        /* ======================= 2 人对决 ======================= */
        async function playDuel() {
            const C = api.chars[0].id;
            G.score = { me: 0, [C]: 0 }; G.rounds = [];
            for (let r = 1; r <= 3; r++) {
                const pair = pickPair(), same = Math.random() < 0.5;
                const flip = Math.random() < 0.5;
                G.pair = pair; G.same = same; G.desc = {}; G.qa = []; G.order = [ME, C];
                G.word = { me: flip ? pair.a : pair.b, [C]: same ? (flip ? pair.a : pair.b) : (flip ? pair.b : pair.a) };
                frame('');
                const top = ph => setTop(`<span class="ga-pill">第 ${r} / 3 局</span><span class="ga-pill">${ph}</span><span class="sp-sc">你 <b>${G.score.me}</b> : <b>${G.score[C]}</b> ${api.esc(name(C))}</span>`);
                top('看词');
                Q('.sp-secw').appendChild(api.secretFor(ME, `你的词：<b class="sp-w">${api.esc(G.word.me)}</b>`, { title: '你的词', hint: '点一下查看；对方的词可能一样，也可能不一样' }));
                api.secretFor(C, G.word[C]);
                api.infoP(ME, String(G.score.me)); api.infoP(C, String(G.score[C]));
                board();
                ctl(`<div class="sp-tip">记住你的词。轮流描述两轮，然后判断：你们的词一样吗？</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="go">开始描述</button></div>`);
                await wait();
                top('描述');
                const first = r % 2 ? ME : C, second = first === ME ? C : ME;
                for (let k = 0; k < 2; k++) for (const id of [first, second]) {
                    if (id === ME) await userDesc(k ? '第二轮：再描述一句' : null);
                    else await charDesc(id, '对方的词可能和你一样，也可能是一个相近但不同的词。');
                }
                api.turnP(null);
                top('提问');
                let asks = 0;
                const qctl = () => ctl(`<div class="sp-tip">可以问 ${api.esc(name(C))} 问题（还能问 ${2 - asks} 个），或者直接判断</div>
<div class="ga-in"><input class="sp-in" maxlength="30" placeholder="比如：它一般在哪儿？"${asks >= 2 ? ' disabled' : ''}><button type="button" class="ga-btn ghost" data-a="ask"${asks >= 2 ? ' disabled' : ''}>问</button></div>
<div class="ga-actions"><button type="button" class="ga-btn" data-a="judge">去判断</button></div>`);
                qctl();
                for (;;) {
                    const v = await wait();
                    if (v === 'judge') break;
                    const q = String(v || '').trim(); if (!q || asks >= 2) continue;
                    asks++; G.qa.push({ me: 1, t: q }); board(); ctl('<div class="sp-tip">…</div>');
                    api.thinkAs(C);
                    let a = await api.aiAs(C, `对方问你：「${q}」。按你的词诚实但含糊地回答，不能说出词本身，20 字内。`, { ctx: `你的词是「${G.word[C]}」。对方的词可能一样也可能不同。`, maxTokens: 60 });
                    if (!alive()) throw 'x';
                    a = String(a || '').split('\n')[0].slice(0, 40);
                    if (!a || a.includes(G.word[C])) { const h = hintsFor(pair, G.word[C]); a = '嗯……我只能说，' + api.rnd(h.own.length ? h.own : h.gen); }
                    G.qa.push({ t: a }); api.sayAs(C, a); board(); qctl();
                }
                /* 角色先锁定判断（本地逻辑；有 AI 时让 TA 自己判断） */
                const f = fit(ME, G.word[C]);
                const local = Math.random() < 0.72 ? f >= 1 : f < 1;
                ctl('<div class="sp-tip">你们同时提交判断</div><div class="ga-actions sp-judge"><button type="button" class="ga-btn ghost" data-a="same">一样</button><button type="button" class="ga-btn ghost" data-a="diff">不一样</button></div>');
                top('判断'); api.subP(C, '判断中…'); api.thinkAs(C);
                const aiP = api.aiJSONAs(C, '根据对方的描述和回答，判断对方的词和你的是否相同。只输出JSON：{"same":true或false}', { same: local }, {
                    ctx: `你的词是「${G.word[C]}」。对方的描述：${(G.desc.me || []).join('；')}。`, maxTokens: 40,
                });
                const mine = await wait();
                api.subP(ME, '已提交');
                const rj = await aiP; if (!alive()) throw 'x';
                const cSame = typeof rj?.same === 'boolean' ? rj.same : local;
                const meOK = (mine === 'same') === same, cOK = cSame === same;
                if (meOK) G.score.me++;
                if (cOK) G.score[C]++;
                G.rounds.push({ r, same, a: G.word.me, b: G.word[C], meOK, cOK });
                api.infoP(ME, String(G.score.me)); api.infoP(C, String(G.score[C]));
                api.subP(C, cSame ? '判断：一样' : '判断：不一样'); api.subP(ME, mine === 'same' ? '判断：一样' : '判断：不一样');
                top('揭晓');
                const s = Q('.sp-secw'); s.innerHTML = `<div class="sp-rev ${same ? 'same' : 'diff'}">
  <div class="sp-rc"><em>你的词</em><b>${api.esc(G.word.me)}</b><span class="${meOK ? 'ok' : 'no'}">${meOK ? '判断对了 +1' : '判断错了'}</span></div>
  <div class="sp-rm">${same ? '一样' : '不一样'}</div>
  <div class="sp-rc"><em>${api.esc(name(C))}的词</em><b>${api.esc(G.word[C])}</b><span class="${cOK ? 'ok' : 'no'}">${cOK ? '判断对了 +1' : '判断错了'}</span></div></div>`;
                const line = meOK && cOK ? '我们都猜对了，这局算平手。' : cOK ? '嘿嘿，这局我看穿你了。' : meOK ? '可恶，被你看穿了……' : '我们俩都猜错了，哈哈。';
                api.sayAs(C, line);
                const left = 3 - r, diff = Math.abs(G.score.me - G.score[C]);
                const done = r === 3 || diff > left;
                ctl(`<div class="ga-actions"><button type="button" class="ga-btn" data-a="next">${done ? '看结果' : '下一局'}</button></div>`);
                await wait();
                if (done) break;
            }
            const a = G.score.me, b = G.score[C];
            const winners = a > b ? [ME] : b > a ? [C] : [];
            finish(winners, {
                title: a > b ? '你赢了' : b > a ? `${name(C)} 赢了` : '平局',
                sub: `比分 ${a} : ${b}`,
                ranking: [ME, C].sort((x, y) => G.score[y] - G.score[x]).map(id => ({ id, text: G.score[id] + ' 分' })),
                html: `<div class="sp-sum">${G.rounds.map(x => `<div><span>第 ${x.r} 局 · ${x.same ? '同词' : '异词'}</span><b>${api.esc(x.a)} / ${api.esc(x.b)}</b><em>${x.meOK ? '你对' : '你错'} · ${x.cOK ? 'TA对' : 'TA错'}</em></div>`).join('')}</div>`,
            });
        }

        /* ======================= 3+ 人经典 ======================= */
        async function playClassic() {
            const pair = pickPair(); G.pair = pair;
            const nSpy = P.length >= 6 ? 2 : 1;
            const ids = P.map(p => p.id);
            const spies = api.shuffle(ids.slice()).slice(0, nSpy);
            G.spies = spies; G.word = {}; G.desc = {}; G.out = {}; G.order = ids; G.hist = [];
            ids.forEach(id => { G.word[id] = spies.includes(id) ? pair.b : pair.a; });
            frame('');
            const top = (r, ph) => setTop(`<span class="ga-pill">第 ${r} 轮</span><span class="ga-pill">${ph}</span><span class="sp-sc">卧底 ${nSpy} · 存活 ${ids.filter(i => !G.out[i]).length}</span><button type="button" class="ga-btn ghost sm" data-a="ff">${G.ff ? '快进中' : '快进'}</button>`);
            top(1, '看词');
            Q('.sp-secw').appendChild(api.secretFor(ME, `你的词：<b class="sp-w">${api.esc(G.word.me)}</b>`, { title: '你的词', hint: '点一下查看；你可能就是卧底' }));
            api.chars.forEach(c => api.secretFor(c.id, G.word[c.id]));
            board();
            ctl(`<div class="sp-tip">每轮每人描述一句，然后投票。卧底全部出局平民胜；卧底人数追平平民则卧底胜。</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="go">开始描述</button></div>`);
            await wait();
            let start = Math.floor(Math.random() * ids.length);
            for (let r = 1; r <= ids.length + 1; r++) {
                top(r, '描述');
                const live = ids.filter(i => !G.out[i]);
                const order = live.map((_, k) => live[(k + start) % live.length]);
                start++;
                ids.forEach(i => { if (!G.out[i]) api.subP(i, ''); });
                for (const id of order) {
                    if (id === ME) await userDesc(); else await charDesc(id);
                }
                /* 投票 */
                top(r, '投票'); api.turnP(null); G.votes = {}; G.voting = true; G.pick = null; board();
                const voters = order.slice();
                const cvP = voters.filter(v => v !== ME).map(async v => {
                    const fb = { vote: localVote(v) };
                    const cand = live.filter(x => x !== v);
                    const j = await api.aiJSONAs(v, `投票选出你认为拿着不同词的卧底（不能投自己）。候选：${cand.map(name).join('、')}。只输出JSON：{"vote":"名字"}`, fb, {
                        ctx: `你的词是「${G.word[v]}」（你不知道自己是不是卧底）。本局描述：${live.map(k => `${name(k)}：${(G.desc[k] || []).join('／')}`).join('；')}`.slice(0, 600), maxTokens: 40,
                    });
                    const hit = cand.find(x => j && typeof j.vote === 'string' && (name(x) === j.vote.trim() || j.vote.includes(name(x))));
                    return [v, hit || fb.vote];
                });
                if (!G.out.me) {
                    ctl('<div class="sp-tip">点上面的一位玩家，投给你怀疑的卧底</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="vote" disabled>投票</button></div>');
                    for (;;) { const v = await wait(); if (v === 'vote' && G.pick) break; }
                    G.votes.me = G.pick; api.subP(ME, '已投票');
                } else ctl('<div class="sp-tip">你已出局，看看大家怎么投……</div>');
                const cv = await Promise.all(cvP); if (!alive()) throw 'x';
                for (const [v, t] of cv) { G.votes[v] = t; api.subP(v, '投 ' + name(t)); board(); await sleep(G.ff ? 80 : 350); }
                G.voting = false; G.pick = null;
                const tally = {}; Object.values(G.votes).forEach(t => { tally[t] = (tally[t] || 0) + 1; });
                const mx = Math.max(...Object.values(tally));
                const top1 = Object.keys(tally).filter(k => tally[k] === mx);
                board();
                if (top1.length > 1) {
                    G.hist.push({ r, t: '平票，无人出局' });
                    ctl(`<div class="sp-tip">${top1.map(name).join('、')} 平票，本轮无人出局</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="next">下一轮</button></div>`);
                    api.sayAs(api.chars[0].id, '平票了……下一轮说清楚点。');
                    await waitNext();
                } else {
                    const o = top1[0], isSpy = spies.includes(o);
                    G.hist.push({ r, t: `${name(o)} 出局（${isSpy ? '卧底' : '平民'}）` });
                    G.out[o] = `第 ${r} 轮 · ${isSpy ? '卧底' : '平民'}`; api.outP(o, true); api.subP(o, isSpy ? '卧底' : '平民');
                    board();
                    if (o !== ME) api.sayAs(o, isSpy ? api.rnd(['被你们发现了……', '唉，还是没藏住。', '我的词是「' + G.word[o] + '」，你们好厉害。']) : api.rnd(['我是平民啊！投错了！', '冤枉……我真的不是卧底。', '你们会后悔的。']));
                    ctl(`<div class="sp-tip"><b>${api.esc(name(o))}</b> 出局，身份是 <b>${isSpy ? '卧底' : '平民'}</b></div><div class="ga-actions"><button type="button" class="ga-btn" data-a="next">继续</button></div>`);
                    await waitNext();
                }
                G.votes = null;
                const sa = spies.filter(s => !G.out[s]).length, ca = ids.filter(i => !G.out[i] && !spies.includes(i)).length;
                if (!sa || sa >= ca) return endClassic(!sa);
            }
            endClassic(false);
        }
        function waitNext() { return G.out.me || G.ff ? Promise.race([wait(), sleep(G.ff ? 300 : 1600)]).then(() => { pend = null; }) : wait(); }
        function localVote(v) {
            const live = G.order.filter(i => !G.out[i] && i !== v);
            const w = G.word[v];
            let best = live[0], bs = -1e9;
            live.forEach(j => { const s = -fit(j, w) + Math.random() * 1.4 + ((G.desc[j] || []).length ? 0 : 0.5); if (s > bs) { bs = s; best = j; } });
            return best;
        }
        function endClassic(civWin) {
            const ids = G.order, sp = G.spies;
            const winners = ids.filter(i => civWin ? !sp.includes(i) : sp.includes(i));
            finish(winners, {
                title: civWin ? '平民胜利' : '卧底胜利',
                sub: `平民词「${G.pair.a}」 · 卧底词「${G.pair.b}」`,
                ranking: [...winners, ...ids.filter(i => !winners.includes(i))].map(id => ({ id, text: `${sp.includes(id) ? '卧底' : '平民'}${G.out[id] ? ' · 出局' : ' · 存活'}` })),
                html: `<div class="sp-sum">${G.hist.map(h => `<div><span>第 ${h.r} 轮</span><b>${api.esc(h.t)}</b></div>`).join('')}</div>`,
            });
        }
        function finish(winners, o) {
            api.turnP(null);
            const st = api.store.get('stats', { n: 0, w: 0 }); st.n++; if (winners.includes(ME)) st.w++; api.store.set('stats', st);
            const C = api.chars[0].id;
            if (winners.includes(C) && !winners.includes(ME)) api.sayAs(C, '这局是我赢啦。'); else if (winners.includes(ME)) api.sayAs(C, '你也太会猜了吧。');
            api.result({ winners, ...o, again: () => { G = null; menu(); }, againText: '再来一局' });
        }

        async function run() {
            G = { used: (G && G.used) || [], ff: false };
            try { if (duel) await playDuel(); else await playClassic(); } catch (e) { if (e !== 'x') console.error('[谁是卧底]', e); }
        }

        el.addEventListener('click', e => {
            const t = e.target;
            const cat = t.closest('[data-cat]'); if (cat) { cfg.cat = cat.dataset.cat; api.store.set('cfg', cfg); menu(); return; }
            const df = t.closest('[data-diff]'); if (df) { cfg.diff = +df.dataset.diff; api.store.set('cfg', cfg); menu(); return; }
            const del = t.closest('[data-del]'); if (del) { custom.splice(+del.dataset.del, 1); api.store.set('custom', custom); if (!custom.length && cfg.cat === '自定义') cfg.cat = '全部'; menu(); return; }
            const row = t.closest('.sp-row');
            if (row && G && G.voting && !G.out.me) { const id = row.dataset.pid; if (id === ME || G.out[id]) return; G.pick = id; board(); const b = Q('[data-a=vote]'); if (b) b.disabled = false; return; }
            const a = t.closest('[data-a]'); if (!a || a.disabled) return;
            const k = a.dataset.a;
            if (k === 'cus') { G = G || { used: [] }; G.cusOpen = !G.cusOpen; menu(); return; }
            if (k === 'add') {
                const v = String(Q('.sp-ci').value || '').trim().split(/[\s/,，、]+/).filter(Boolean);
                if (v.length !== 2 || v[0] === v[1]) { api.toast('写两个不同的词，用空格隔开'); return; }
                custom.push({ a: v[0].slice(0, 8), b: v[1].slice(0, 8) }); api.store.set('custom', custom); G = G || { used: [] }; G.cusOpen = true; menu(); return;
            }
            if (k === 'start') { run(); return; }
            if (k === 'ff') { if (G) { G.ff = !G.ff; a.textContent = G.ff ? '快进中' : '快进'; a.classList.toggle('on', G.ff); if (G.ff && G.out && G.out.me) fire('next'); } return; }
            if (k === 'desc' || k === 'ask') { const i = Q('.sp-in'); const v = i ? i.value : ''; fire(v); return; }
            fire(k);
        });
        el.addEventListener('keydown', e => {
            if (e.key !== 'Enter' || e.isComposing) return;
            if (e.target.matches('.sp-in')) { e.preventDefault(); fire(e.target.value); }
            if (e.target.matches('.sp-ci')) { e.preventDefault(); Q('[data-a=add]').click(); }
        });
        menu();
        return () => { pend = null; };
    },
});
})();
