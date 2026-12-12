// 游戏厅 · 你画我猜：①你画 TA 猜（画板 + 你给提示词，TA 一步步猜）②TA 出题你猜（TA 想一个词，一条条给描述）。
(function () {
'use strict';
if (!window.GA) return;

/* 词库：词|关键词（第一个是类别）|三条由模糊到具体的描述 */
const RAW = `苹果|水果,红,圆,甜,果|一种水果;红红的，也有青的;一天一个，医生远离我
香蕉|水果,黄,弯,长,猴子|一种水果;弯弯的，黄色;猴子最爱吃
西瓜|水果,绿,圆,夏天,红瓤|一种水果;外面绿里面红;夏天切开吃最爽
葡萄|水果,紫,一串,酸,酒|一种水果;一串一串的;可以酿成酒
草莓|水果,红,小,籽,甜|一种水果;表面有很多小籽;红红的，常放在蛋糕上
菠萝|水果,黄,刺,叶子,酸甜|一种水果;外皮扎手，头上有叶子;吃之前要泡盐水
樱桃|水果,红,小,两个,梗|一种水果;小小的、红红的;常常两颗连在一起
柠檬|水果,黄,酸,泡水|一种水果;黄色，特别酸;切片泡水喝
猫|动物,宠物,喵,胡子,毛|一种动物;很多人家里养;喵～
狗|动物,宠物,汪,尾巴,忠诚|一种动物;人类最好的朋友;汪汪叫
兔子|动物,耳朵,长,胡萝卜,跳|一种动物;耳朵很长;爱吃胡萝卜
鱼|动物,水,游,鳞,鳍|一种动物;住在水里;会吐泡泡
大象|动物,鼻子,长,大,耳朵|一种动物;个子特别大;鼻子很长
长颈鹿|动物,脖子,长,高,斑点|一种动物;身上有斑点;脖子特别长
熊猫|动物,黑白,竹子,国宝,圆|一种动物;黑白两色;爱吃竹子
企鹅|动物,黑白,南极,冰,走|一种动物;住在很冷的地方;走路摇摇摆摆
蝴蝶|动物,翅膀,花,飞,虫|一种小虫子;翅膀很漂亮;在花丛里飞
蜗牛|动物,壳,慢,爬,触角|一种小动物;背着一个壳;爬得特别慢
蛇|动物,长,爬,舌头,鳞|一种动物;没有腿;身体很长，会吐信子
鸭子|动物,嘎,水,黄,嘴|一种动物;会游泳;嘎嘎叫
猪|动物,胖,鼻子,粉,哼|一种动物;胖胖的;鼻子大大的，哼哼叫
老虎|动物,条纹,王,森林,凶|一种动物;身上有条纹;额头上有个王字
狮子|动物,鬃毛,草原,吼,王|一种动物;草原之王;脖子上一圈鬃毛
鸟|动物,飞,翅膀,羽毛,巢|一种动物;有翅膀;在树上做窝
螃蟹|动物,钳子,横着,海,壳|一种动物;有两个大钳子;横着走
章鱼|动物,海,触手,八,墨|一种海里的动物;有很多条腿;会喷墨
蛋糕|食物,甜,生日,奶油,蜡烛|一种吃的;很甜，有奶油;过生日一定有
冰淇淋|食物,冰,甜,夏天,凉,甜筒|一种吃的;夏天最爱;放久了会化
汉堡|食物,面包,肉,快餐,夹|一种吃的;快餐店里有;两片面包夹着肉
披萨|食物,饼,圆,芝士,切|一种吃的;圆圆的，切成一块一块;上面有芝士
面条|食物,长,碗,筷子,煮|一种吃的;长长的;用筷子吸溜吸溜
饺子|食物,包,馅,过年,皮|一种吃的;皮里包着馅;过年常吃
鸡蛋|食物,蛋,圆,壳,蛋黄|一种吃的;外面有壳;里面有蛋黄
棒棒糖|食物,糖,甜,圆,棍|一种零食;很甜;一个圆圆的糖插在棍子上
寿司|食物,米饭,日本,鱼,卷|一种吃的;用米饭做的;日本料理
包子|食物,包,馅,蒸,早餐|一种吃的;蒸出来的;早餐常见，有肉馅菜馅
咖啡|饮料,杯,苦,提神,喝|一种饮料;有点苦;早上喝提神
奶茶|饮料,杯,珍珠,甜,吸管|一种饮料;甜甜的;里面有珍珠
雨伞|物品,下雨,撑,雨,伞|出门可能要带;可以撑开;下雨天用
眼镜|物品,眼,戴,近视,镜片|戴在脸上的东西;有两个圈;近视的人需要
手机|物品,电话,屏幕,打,玩|每天都离不开;长方形，有屏幕;能打电话
杯子|物品,喝,水,装,把手|用来装东西的;喝水用;有的有把手
钥匙|物品,开,锁,门,串|很小的东西;常常一串一串;用来开锁
台灯|物品,灯,亮,书桌,开关|放在桌子上的;晚上用;一按就亮
椅子|家具,坐,腿,靠背|一种家具;有四条腿;用来坐的
床|家具,睡,枕头,被子|一种家具;每天都要用;晚上躺在上面睡觉
电视|电器,看,屏幕,遥控,节目|一种电器;客厅里常有;用遥控器换台
冰箱|电器,冷,食物,门,厨房|一种电器;放在厨房;里面冷冷的，放食物
书|物品,读,页,字,学习|一种东西;一页一页的;用来读的
铅笔|文具,写,画,橡皮,削|一种文具;用来写字画画;写错了可以擦
剪刀|文具,剪,刀,纸,两个圈|一种工具;有两个圈套手指;用来剪东西
时钟|物品,时间,指针,圆,滴答|挂在墙上的;有指针;看时间用
气球|物品,吹,飞,绳,圆|很轻的东西;要吹气;一松手就飞走
礼物|物品,盒子,蝴蝶结,送,惊喜|一个盒子;外面有蝴蝶结;送给别人的
帽子|衣物,戴,头,遮阳|穿戴的东西;戴在头上;可以遮太阳
袜子|衣物,脚,穿,双|穿戴的东西;一双一双的;穿在脚上
裙子|衣物,穿,女生,夏天|穿戴的东西;夏天常穿;女生穿得多
围巾|衣物,脖子,冬天,暖,长|穿戴的东西;冬天用;围在脖子上
鞋子|衣物,脚,穿,鞋带,走路|穿戴的东西;穿在脚上;有的有鞋带
口罩|物品,嘴,鼻子,戴,脸|戴在脸上的;遮住嘴和鼻子;感冒时要戴
牙刷|物品,牙,刷,早晚,牙膏|每天都要用;早晚各一次;挤上牙膏用
镜子|物品,照,脸,反射|挂在墙上或放在桌上;能看见自己;出门前照一照
吉他|乐器,弹,弦,音乐|一种乐器;有六根弦;抱在怀里弹
钢琴|乐器,琴键,黑白,弹|一种乐器;有黑白键;用手指弹
相机|物品,拍照,咔嚓,镜头|一种东西;有镜头;咔嚓一下拍照
耳机|物品,耳朵,听,音乐,线|一种东西;戴在耳朵上;听音乐用
信封|物品,信,邮票,寄|装东西的;里面放信;贴上邮票寄出去
蜡烛|物品,火,光,生日,烧|一种东西;点着会发光;生日蛋糕上会插
风筝|玩具,飞,线,天空,放|一种玩具;要有风;用线放到天上
足球|运动,踢,球,门,圆|一种球;用脚踢;球场上二十二个人抢
篮球|运动,投,球,篮筐,橙|一种球;橙色的;往篮筐里投
自行车|交通,骑,轮子,两个轮,蹬|一种交通工具;有两个轮子;用脚蹬着走
汽车|交通,车,开,轮子,四个轮|一种交通工具;有四个轮子;要考驾照才能开
飞机|交通,飞,天空,机场,翅膀|一种交通工具;在天上飞;从机场起飞
火车|交通,铁轨,车厢,长,站|一种交通工具;很长，有很多节;在铁轨上跑
轮船|交通,船,海,水,航行|一种交通工具;在水上走;能开到海对面
公交车|交通,站,大巴,乘客,路线|一种交通工具;有固定的站;很多人一起坐
火箭|交通,太空,发射,飞,宇航|一种飞行器;往天上冲;把人送进太空
太阳|自然,天,热,圆,光|在天上;白天才能看见;很热很亮
月亮|自然,晚上,圆,弯,中秋|在天上;晚上才有;会从弯变圆
星星|自然,天,晚上,闪,五角|在天上;晚上一闪一闪;常画成五个角
云|自然,天,白,飘,棉花|在天上;白白的;像棉花糖一样飘
彩虹|自然,七色,雨后,天,桥|在天上;下完雨才可能出现;有七种颜色
雪人|自然,雪,冬天,胡萝卜,堆|冬天才有;用雪堆起来的;鼻子是胡萝卜
山|自然,高,爬,石头,顶|很大很高;可以去爬;顶上可能有雪
树|植物,绿,叶子,木,高|一种植物;很高;有很多叶子
花|植物,香,花瓣,送,开|一种植物;有很多花瓣;可以送人
仙人掌|植物,刺,沙漠,绿,扎|一种植物;长在沙漠里;浑身是刺
蘑菇|植物,伞,森林,雨后,菌|长在森林里;像一把小伞;下完雨冒出来
向日葵|植物,黄,太阳,瓜子,花|一种花;黄色的，很大;总是朝着太阳
闪电|自然,雷,天,亮,雨|在天上;一闪而过;后面跟着打雷
火|自然,热,烧,红,烫|很烫;红红的，会跳动;可以用来做饭取暖
房子|建筑,家,住,屋顶,窗|人住在里面;有门有窗;三角形屋顶
城堡|建筑,公主,王子,塔,大|一种很大的建筑;童话里常有;公主住在里面
桥|建筑,河,过,连接|一种建筑;架在河上;让人从这边走到那边
灯塔|建筑,海边,光,船,高|一种建筑;在海边;晚上给船指路
帐篷|物品,露营,睡,野外,三角|一种东西;去野外用;搭起来睡在里面
医生|职业,病,医院,白大褂,听诊器|一种职业;穿白大褂;生病了去找他
警察|职业,抓,坏人,制服,警车|一种职业;穿制服;抓坏人
厨师|职业,做饭,帽子,厨房,菜|一种职业;戴高高的白帽子;在厨房里做菜
老师|职业,学校,上课,黑板,学生|一种职业;在学校里;站在讲台上讲课
宇航员|职业,太空,头盔,火箭,月球|一种职业;穿着厚厚的衣服戴头盔;去太空
小丑|职业,马戏,红鼻子,笑,化妆|一种人;在马戏团;红鼻子，逗人笑
机器人|物品,机器,铁,电,人|像人又不是人;铁做的;用电，会动会说话
外星人|幻想,太空,飞碟,绿,眼睛|不是地球上的;坐飞碟来的;常被画成大眼睛
天使|幻想,翅膀,光环,白,善良|不是人间的;背上有翅膀;头上有光环
美人鱼|幻想,海,尾巴,公主,鱼|童话里的;住在海里;上半身是人，下半身是鱼
鬼|幻想,吓,白,飘,夜|让人害怕;晚上出来;白白的，飘来飘去
爱心|形状,心,爱,喜欢,红|一个形状;代表喜欢;常是红色的
皇冠|物品,国王,头,金,戴|戴在头上的;金灿灿的;国王和公主戴
眼睛|身体,看,两个,眨|身体的一部分;有两个;用来看东西
手|身体,五指,拿,握|身体的一部分;有五根指头;用来拿东西
牙齿|身体,嘴,咬,白,刷|身体的一部分;在嘴里;白白的，要每天刷
`;
const WORDS = RAW.trim().split('\n').map(l => { const [w, k, c] = l.split('|'); return { w, k: k.split(','), c: c.split(';') }; });

const L = {
    drawStart: ['画吧，我看着呢。', '你画，我来猜！', '画得抽象一点我也能猜到。'],
    guessRight: ['猜对了！我们果然有默契。', '哈，我就知道！', '这都被我猜到了。'],
    guessLost: ['我认输……到底是什么呀？', '太难了，下次画清楚点嘛。', '完全没猜到，好吧。'],
    think: ['让我想想……', '嗯……'],
    clueStart: ['我想好了一个词，你猜猜？', '想好啦，听提示。', '这个词你肯定知道。'],
    wrong: ['不对哦。', '差一点？不对。', '再想想。', '不是这个。'],
    youWin: ['你怎么这么快就猜到了！', '对啦！', '答对了，厉害。'],
    youLose: ['哈哈，是「{w}」啦。', '没猜到吧，答案是「{w}」。'],
};

/* ---------- 本地「猜」：按提示词在词库里找最像的 ---------- */
function localGuess(hints, wrong, answer) {
    const pool = WORDS.filter(x => !wrong.includes(x.w));
    const score = x => hints.reduce((s, h) => s + (x.k.some(k => h.includes(k) || k.includes(h)) ? 2 : 0) + (x.c.some(c => c.includes(h)) ? 1 : 0), 0);
    const ranked = pool.map(x => ({ x, s: score(x) })).filter(o => o.s > 0).sort((a, b) => b.s - a.s);
    const ans = pool.find(x => x.w === answer);
    // 提示越多越可能猜中答案（答案在词库里时）
    if (ans) {
        const as = score(ans);
        const top = ranked[0] ? ranked[0].s : 0;
        const p = as <= 0 ? 0.08 * hints.length : as >= top ? 0.55 + 0.15 * hints.length : 0.25 + 0.1 * hints.length;
        if (Math.random() < p) return ans.w;
    }
    const cand = ranked.filter(o => o.x.w !== answer).slice(0, 4);
    if (cand.length) return cand[Math.floor(Math.random() * cand.length)].x.w;
    const rest = pool.filter(x => x.w !== answer);
    return rest.length ? rest[Math.floor(Math.random() * rest.length)].w : '不知道';
}
const norm = s => String(s || '').replace(/[\s「」『』"'“”。，,.!！?？、]/g, '').toLowerCase();
const same = (g, w) => { g = norm(g); w = norm(w); return !!g && (g === w || (g.includes(w) && g.length - w.length <= 1)); };

const ICON = '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/><path d="M14.5 6.5l3 3"/>';
const IC = {
    pen: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/>',
    eraser: '<path d="M8.5 19.5h11"/><path d="M4.6 14.6l9-9a2 2 0 0 1 2.8 0l2 2a2 2 0 0 1 0 2.8l-8.3 8.3a2.6 2.6 0 0 1-1.8.8H7.6L4.6 17.4a2 2 0 0 1 0-2.8z"/><path d="M9 10.2l4.8 4.8"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    clear: '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
};

GA.reg({
    id: 'draw', name: '你画我猜', desc: '你画 TA 猜，或 TA 描述你猜', icon: ICON, order: 22,
    mount(el, api) {
        const { esc, svg } = api;
        const ch = api.char.name;
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { drawWin: 0, drawPlay: 0, guessWin: 0, guessPlay: 0, score: 0, seen: [] };
        if (!Array.isArray(st.seen)) st.seen = [];
        const saveSt = () => api.store.set('st', st);
        let quiet = false;
        let mode = api.store.get('mode', 'draw');
        let G = null;          // 当前一局
        let offs = [];         // 画板的事件解绑

        const unbind = () => { offs.forEach(f => f()); offs = []; };
        const scrollEnd = () => { const body = el.closest('.ga-body'); if (body) requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; }); };
        const pick = n => {
            let pool = WORDS.filter(x => !st.seen.includes(x.w));
            if (pool.length < n) { st.seen = []; pool = WORDS.slice(); }
            return api.shuffle(pool).slice(0, n);
        };
        const markSeen = w => { st.seen.push(w); if (st.seen.length > 90) st.seen = st.seen.slice(-90); saveSt(); };

        /* ---------- 首页 ---------- */
        function home() {
            unbind(); G = null;
            el.innerHTML = `<div class="dw-wrap">
  <div class="dw-seg"><button type="button" data-dw="mode" data-m="draw" class="${mode === 'draw' ? 'on' : ''}">你画 TA 猜</button><button type="button" data-dw="mode" data-m="guess" class="${mode === 'guess' ? 'on' : ''}">TA 出题你猜</button></div>
  <div data-pane></div>
</div>`;
            pane();
        }
        function pane() {
            const p = el.querySelector('[data-pane]');
            if (mode === 'draw') {
                const ws = pick(3);
                p.innerHTML = `<div class="ga-card dw-intro"><b>选一个词画给 ${esc(ch)}</b><p>画完以后给 TA 提示词（最多 3 个，不能写答案），TA 会一步步猜，你来说对不对。</p></div>
<div class="dw-words">${ws.map(x => `<button type="button" data-dw="word" data-w="${esc(x.w)}"><b>${esc(x.w)}</b><span>${esc(x.k[0])}</span></button>`).join('')}</div>
<div class="dw-row"><button type="button" class="ga-btn ghost" data-dw="shuffle">换一批</button></div>
<div class="dw-stat"><span class="ga-pill">TA 猜中 ${st.drawWin} / ${st.drawPlay}</span></div>`;
                api.say(api.rnd(['画什么好呢？挑一个吧。', '我准备好猜了。']));
            } else {
                p.innerHTML = `<div class="ga-card dw-intro"><b>${esc(ch)} 想一个词，你来猜</b><p>TA 会一条条给描述，越早猜中分越高（第 1 条就猜中得 5 分）。猜错一次就多给一条。</p></div>
<div class="dw-row"><button type="button" class="ga-btn" data-dw="gstart">开始</button></div>
<div class="dw-stat"><span class="ga-pill">猜中 ${st.guessWin} / ${st.guessPlay}</span><span class="ga-pill">总分 ${st.score}</span></div>`;
                api.say(api.rnd(['我出题，你敢接吗？', '我想的词可不好猜。']));
            }
        }

        /* ================= ① 你画 TA 猜 ================= */
        function drawStart(w) {
            const word = WORDS.find(x => x.w === w) || { w, k: [], c: [] };
            G = { m: 'draw', word, strokes: [], tool: 'pen', hints: [], wrong: [], tries: 0, over: false, busy: false, png: '' };
            el.innerHTML = `<div class="dw-wrap">
  <div class="dw-top"><span class="ga-sub">你要画</span><b>${esc(word.w)}</b><span class="dw-gap"></span><span class="ga-sub" data-tip>不要写字哦</span></div>
  <div class="dw-board" data-board><canvas data-cv></canvas></div>
  <div class="dw-tools" data-tools>
    <button type="button" class="dw-tb on" data-dw="tool" data-t="pen" aria-label="笔">${svg(IC.pen)}</button>
    <button type="button" class="dw-tb" data-dw="tool" data-t="eraser" aria-label="橡皮">${svg(IC.eraser)}</button>
    <button type="button" class="dw-tb" data-dw="undo" aria-label="撤销">${svg(IC.undo)}</button>
    <button type="button" class="dw-tb" data-dw="clear" aria-label="清空">${svg(IC.clear)}</button>
    <span class="dw-gap"></span>
    <button type="button" class="ga-btn dw-done" data-dw="done">画好了</button>
  </div>
  <div class="ga-log dw-log" data-log></div>
  <div class="dw-bar" data-bar hidden></div>
</div>`;
            api.say(api.rnd(L.drawStart));
            setupCanvas();
        }

        function setupCanvas() {
            const cv = el.querySelector('[data-cv]');
            const box = el.querySelector('[data-board]');
            const ctx = cv.getContext('2d');
            const size = () => {
                const r = box.getBoundingClientRect();
                const d = Math.min(2, window.devicePixelRatio || 1);
                const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
                if (cv.width === Math.round(w * d) && cv.height === Math.round(h * d)) return;
                cv.width = Math.round(w * d); cv.height = Math.round(h * d);
                redraw();
            };
            // 笔画用 0~1 坐标存，换尺寸也能重画
            const redraw = () => {
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
                for (const s of G.strokes) paint(s);
            };
            const paint = s => {
                const W = cv.width, H = cv.height, base = Math.min(W, H);
                ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.strokeStyle = s.e ? '#fff' : '#1d1d1f';
                ctx.lineWidth = s.e ? 0.06 * base : Math.max(2.5, 0.0075 * base);
                ctx.beginPath();
                s.p.forEach(([x, y], i) => { if (i) ctx.lineTo(x * W, y * H); else ctx.moveTo(x * W, y * H); });
                if (s.p.length === 1) ctx.lineTo(s.p[0][0] * W + 0.1, s.p[0][1] * H + 0.1);
                ctx.stroke();
            };
            G.redraw = redraw;
            G.cv = cv;
            let cur = null;
            const pt = e => { const r = cv.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
            const down = e => {
                if (!G || G.m !== 'draw' || G.locked) return;
                e.preventDefault();
                try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
                cur = { e: G.tool === 'eraser', p: [pt(e)] };
                G.strokes.push(cur);
                paint(cur);
            };
            const move = e => {
                if (!cur) return;
                e.preventDefault();
                const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
                for (const ev of (evs.length ? evs : [e])) cur.p.push(pt(ev));
                const n = cur.p.length;
                const W = cv.width, H = cv.height, base = Math.min(W, H);
                ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.strokeStyle = cur.e ? '#fff' : '#1d1d1f';
                ctx.lineWidth = cur.e ? 0.06 * base : Math.max(2.5, 0.0075 * base);
                ctx.beginPath();
                const from = cur.p[Math.max(0, n - evs.length - 1)];
                ctx.moveTo(from[0] * W, from[1] * H);
                for (let i = Math.max(0, n - evs.length); i < n; i++) ctx.lineTo(cur.p[i][0] * W, cur.p[i][1] * H);
                ctx.stroke();
            };
            const up = () => { cur = null; };
            cv.addEventListener('pointerdown', down);
            cv.addEventListener('pointermove', move);
            cv.addEventListener('pointerup', up);
            cv.addEventListener('pointercancel', up);
            // 画板尽量大，但整块（标题 + 画板 + 工具）要放得进窗口
            const body = el.closest('.ga-body');
            const fit = () => {
                if (!box.isConnected) return;
                if (box.classList.contains('small')) { box.style.width = box.style.height = ''; return; }
                const wrap = el.querySelector('.dw-wrap'), top = el.querySelector('.dw-top'), tools = el.querySelector('[data-tools]');
                const avail = (body ? body.clientHeight : 600) - 28 - (top ? top.offsetHeight : 24) - (tools ? tools.offsetHeight : 40) - 26;
                const sz = Math.round(Math.max(180, Math.min(wrap ? wrap.clientWidth : 300, 440, avail)));
                box.style.width = sz + 'px'; box.style.height = sz + 'px';
            };
            G.fit = fit;
            const ro = new ResizeObserver(() => size());
            ro.observe(box);
            const ro2 = new ResizeObserver(() => fit());
            if (body) ro2.observe(body);
            ro2.observe(el);
            offs.push(() => ro2.disconnect());
            fit();
            offs.push(() => ro.disconnect());
            size();
        }

        function toPNG() {
            // 缩成 192px 的小图（dataURL）
            const s = document.createElement('canvas');
            const W = 192, src = G.cv;
            const h = Math.round(W * src.height / src.width);
            s.width = W; s.height = h;
            const c = s.getContext('2d');
            c.fillStyle = '#fff'; c.fillRect(0, 0, W, h);
            c.drawImage(src, 0, 0, W, h);
            try { return s.toDataURL('image/png'); } catch (e) { return ''; }
        }

        function drawDone() {
            if (!G.strokes.some(s => !s.e && s.p.length)) { api.toast('先画点什么吧'); return; }
            G.locked = true;
            G.png = toPNG();
            G.small = true;
            el.querySelector('[data-tools]').hidden = true;
            el.querySelector('[data-board]').classList.add('small');
            G.fit();
            el.querySelector('[data-tip]').textContent = '画好了';
            log('sys', `给 ${ch} 一个提示词吧（最多 3 个，不能直接写答案）`);
            showHintBar();
            api.say(api.rnd(['嗯……这画的是啥？给个提示嘛。', '让我仔细看看……给点提示？']));
        }
        function log(kind, text, html) {
            const box = el.querySelector('[data-log]');
            if (!box) return null;
            const n = api.el(`<div class="ga-msg ${kind}">${html ? text : esc(text)}</div>`);
            box.appendChild(n); scrollEnd();
            return n;
        }
        function showHintBar() {
            const bar = el.querySelector('[data-bar]');
            bar.hidden = false;
            bar.innerHTML = `<div class="ga-in"><input type="text" maxlength="12" enterkeyhint="send" autocomplete="off" data-q placeholder="第 ${G.hints.length + 1} 个提示词，比如：${esc(G.word.k[1] || '颜色')}"><button type="button" class="ga-btn" data-dw="hint">提示</button></div>
<div class="dw-acts"><span class="ga-sub">还能给 ${3 - G.hints.length} 个</span><span class="dw-gap"></span><button type="button" class="dw-link" data-dw="giveup">揭晓答案</button></div>`;
            const inp = bar.querySelector('[data-q]');
            inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sendHint(); } });
        }
        function showJudgeBar() {
            const bar = el.querySelector('[data-bar]');
            bar.innerHTML = `<div class="dw-judge"><span>${esc(ch)} 猜得对吗？</span><button type="button" class="ga-btn" data-dw="yes">对</button><button type="button" class="ga-btn ghost" data-dw="no">不对</button></div>`;
        }
        async function sendHint() {
            if (G.busy || G.over) return;
            const inp = el.querySelector('[data-q]');
            const h = (inp.value || '').trim();
            if (!h) { inp.focus(); return; }
            if (norm(h).includes(norm(G.word.w)) || (G.word.w.length >= 2 && [...G.word.w].filter(c => h.includes(c)).length >= Math.min(2, G.word.w.length))) { api.toast('提示里不能有答案的字'); return; }
            inp.value = '';
            G.hints.push(h);
            log('me', '提示：' + h);
            G.busy = true;
            el.querySelector('[data-bar]').innerHTML = '';
            api.think();
            const row = log('ta', '<span class="ga-dots"><i></i><i></i><i></i></span>', true);
            const o = await api.aiJSON(`你们在玩「你画我猜」。你看不清对方的画，只能根据对方陆续给的提示词猜一个常见的词（物品、动物、食物、自然、职业等）。\n对方给的提示词：${G.hints.map(x => '「' + x + '」').join('、')}。${G.wrong.length ? '你已经猜错过：' + G.wrong.join('、') + '，不要再猜这些。' : ''}\n猜一个词，再用你的口吻说一句（20字以内）。\n输出 JSON：{"guess":"词","say":"..."}`, null, { maxTokens: 140, quiet });
            if (!api.alive() || !G) return;
            G.busy = false;
            let g = o && typeof o.guess === 'string' ? o.guess.trim().replace(/[「」"]/g, '').slice(0, 10) : '';
            let say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 50) : '';
            if (!g || G.wrong.includes(g)) { if (o == null) quiet = true; g = localGuess(G.hints, G.wrong, G.word.w); say = ''; }
            if (!say) say = api.rnd([`是「${g}」吗？`, `我猜……「${g}」！`, `这个……「${g}」？`]);
            G.tries++; G.last = g;
            row.innerHTML = `<span class="dw-guess">${esc(g)}</span><span>${esc(say)}</span>`;
            api.say(say);
            showJudgeBar();
            scrollEnd();
        }
        async function judge(ok) {
            if (G.busy || G.over) return;
            if (ok) {
                log('sys', `猜中了！用了 ${G.hints.length} 个提示`);
                endDraw(true);
                return;
            }
            G.wrong.push(G.last);
            log('sys', '不对');
            if (G.hints.length >= 3) { endDraw(false); return; }
            api.say(api.rnd(['啊？不是吗……再给个提示！', '可恶，再来。', '那你再提示一下嘛。']));
            showHintBar();
        }
        async function endDraw(win) {
            G.over = true;
            st.drawPlay++; if (win) st.drawWin++;
            markSeen(G.word.w); saveSt();
            const bar = el.querySelector('[data-bar]');
            bar.hidden = false;
            bar.innerHTML = `<div class="dw-end">${G.png ? `<img src="${G.png}" alt="">` : ''}<div><b>${win ? esc(ch) + ' 猜中了' : '没猜中'}</b><span class="ga-sub">答案：${esc(G.word.w)}</span></div></div>
<div class="ga-actions"><button type="button" class="ga-btn" data-dw="again">再画一题</button><button type="button" class="ga-btn ghost" data-dw="home">换个玩法</button></div>`;
            scrollEnd();
            api.think();
            const t = await api.ai(win ? `你们在玩你画我猜，对方画了「${G.word.w}」，你猜中了。开心地说一句，20字以内。` : `你们在玩你画我猜，对方画的是「${G.word.w}」，你给了 3 次都没猜中。用你的口吻说一句（可以撒娇或吐槽画得太抽象），20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(win ? L.guessRight : L.guessLost));
        }

        /* ================= ② TA 出题你猜 ================= */
        async function guessStart() {
            unbind();
            const word = pick(1)[0];
            G = { m: 'guess', word, clues: [], shown: 0, tries: 0, over: false, busy: true };
            el.innerHTML = `<div class="dw-wrap">
  <div class="dw-top"><span class="ga-sub">${esc(ch)} 想了一个</span><b>${word.w.length} 个字</b><span class="ga-sub">的词</span><span class="dw-gap"></span><span class="ga-sub" data-pts></span></div>
  <div class="ga-log dw-log" data-log></div>
  <div class="dw-bar" data-bar></div>
</div>`;
            api.think();
            const row = log('ta', '<span class="ga-dots"><i></i><i></i><i></i></span>', true);
            const o = await api.aiJSON(`你们在玩「你画我猜」的猜词环节。你心里想的词是「${word.w}」（对方不知道）。请给出 4 条描述提示，从很模糊到比较明显，每条 20 字以内，用你的口吻，绝对不能出现「${word.w}」这个词或其中的字。\n输出 JSON：{"clues":["...","...","...","..."]}`, null, { maxTokens: 300, quiet });
            if (!api.alive() || !G || G.m !== 'guess') return;
            let clues = o && Array.isArray(o.clues) ? o.clues.map(x => String(x || '').trim().slice(0, 40)).filter(x => x && ![...word.w].some(c => x.includes(c))) : [];
            if (clues.length < 3) { if (o == null) quiet = true; clues = word.c.slice(); }
            G.clues = clues.slice(0, 4);
            if (G.clues.length < 4) G.clues.push(`最后一条：第一个字是「${word.w[0]}」`);
            G.busy = false;
            row.remove();
            api.say(api.rnd(L.clueStart));
            nextClue();
            const bar = el.querySelector('[data-bar]');
            bar.innerHTML = `<div class="ga-in"><input type="text" maxlength="12" enterkeyhint="send" autocomplete="off" data-q placeholder="你猜是……"><button type="button" class="ga-btn" data-dw="gsend">猜</button></div>
<div class="dw-acts"><span class="ga-sub" data-left></span><span class="dw-gap"></span><button type="button" class="dw-link" data-dw="more">再给条提示</button><button type="button" class="dw-link" data-dw="gquit">不猜了</button></div>`;
            bar.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sendGuess(); } });
            updLeft();
        }
        const pts = () => Math.max(1, 6 - G.shown);
        function updLeft() {
            const l = el.querySelector('[data-left]'); if (l) l.textContent = `提示 ${G.shown}/${G.clues.length}`;
            const p = el.querySelector('[data-pts]'); if (p) p.textContent = `猜中得 ${pts()} 分`;
            const m = el.querySelector('[data-dw=more]'); if (m) m.disabled = G.shown >= G.clues.length;
        }
        function nextClue() {
            if (G.shown >= G.clues.length) return false;
            const c = G.clues[G.shown++];
            log('ta', `<small class="dw-n">提示 ${G.shown}</small>${esc(c)}`, true);
            updLeft();
            return true;
        }
        function sendGuess() {
            if (!G || G.over || G.busy) return;
            const inp = el.querySelector('[data-q]');
            const g = inp.value.trim();
            if (!g) { inp.focus(); return; }
            inp.value = '';
            G.tries++;
            log('me', g);
            if (same(g, G.word.w)) { endGuess(true); return; }
            if (G.shown >= G.clues.length) { endGuess(false); return; }
            api.say(api.rnd(L.wrong));
            nextClue();
            inp.focus();
        }
        async function endGuess(win) {
            G.over = true;
            const p = win ? pts() : 0;
            st.guessPlay++; if (win) { st.guessWin++; st.score += p; }
            markSeen(G.word.w); saveSt();
            const bar = el.querySelector('[data-bar]');
            bar.innerHTML = `<div class="dw-end"><div><b>${win ? '猜中了 · +' + p + ' 分' : '没猜中'}</b><span class="ga-sub">答案：${esc(G.word.w)} · 总分 ${st.score}</span></div></div>
<div class="ga-actions"><button type="button" class="ga-btn" data-dw="gstart">再来一题</button><button type="button" class="ga-btn ghost" data-dw="home">换个玩法</button></div>`;
            const pe = el.querySelector('[data-pts]'); if (pe) pe.textContent = '';
            scrollEnd();
            api.think();
            const t = await api.ai(win ? `你们在玩猜词，你想的词是「${G.word.w}」，对方看了 ${G.shown} 条提示就猜中了。用你的口吻夸一句或假装不服气，20字以内。` : `你们在玩猜词，你想的词是「${G.word.w}」，对方没猜中。用你的口吻公布答案并说一句，20字以内。`, { maxTokens: 80, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(win ? L.youWin : L.youLose).replace('{w}', G.word.w));
        }

        /* ---------- 事件 ---------- */
        const onClick = e => {
            const b = e.target.closest('[data-dw]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.dw;
            if (a === 'mode') { mode = b.dataset.m; api.store.set('mode', mode); el.querySelectorAll('[data-dw=mode]').forEach(x => x.classList.toggle('on', x === b)); pane(); }
            else if (a === 'shuffle') pane();
            else if (a === 'word') drawStart(b.dataset.w);
            else if (a === 'gstart') guessStart();
            else if (a === 'home') home();
            else if (!G) return;
            else if (a === 'tool') { G.tool = b.dataset.t; el.querySelectorAll('[data-dw=tool]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (a === 'undo') { G.strokes.pop(); G.redraw(); }
            else if (a === 'clear') { G.strokes = []; G.redraw(); }
            else if (a === 'done') drawDone();
            else if (a === 'hint') sendHint();
            else if (a === 'yes') judge(true);
            else if (a === 'no') judge(false);
            else if (a === 'giveup') { if (!G.busy && !G.over) { log('sys', '你揭晓了答案'); endDraw(false); } }
            else if (a === 'again') { mode = 'draw'; home(); }
            else if (a === 'gsend') sendGuess();
            else if (a === 'more') { if (!G.over && !G.busy && nextClue()) api.say(api.rnd(['好吧，再给你一条。', '这都猜不到？'])); }
            else if (a === 'gquit') { if (!G.over && !G.busy) endGuess(false); }
        };
        el.addEventListener('click', onClick);
        home();
        return () => { unbind(); el.removeEventListener('click', onClick); G = null; };
    },
});
})();
