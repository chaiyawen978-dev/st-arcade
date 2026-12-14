// 游戏厅 · 默契大考验：同一道题大家各自作答，同时揭晓，看看谁和你最合拍
(function () {
'use strict';
if (!window.GA) return;

/* 题库：「题目|A/B/C」单选；「*题目|A/B/C」多选；「题目|=候选/候选」填空（候选是没有 AI 时角色的答案池） */
const BANK = {
    '日常生活': `周末早上你通常几点起床？|8 点前/8–10 点/10–12 点/睡到中午以后
洗澡你更喜欢？|早上洗/晚上洗/想起来就洗
你的手机电量低于多少会开始焦虑？|50%/30%/10%/关机了都不慌
你出门最不能忘带的是？|手机/钥匙/耳机/充电宝
你更常用的社交方式？|打字/语音/视频/当面聊
你的房间一般是？|整整齐齐/乱中有序/乱但我找得到东西/一言难尽
下雨天你最想做什么？|睡觉/看剧/听雨发呆/出门踩水
*你睡前常做的事（可多选）|刷手机/看书/听音乐/想东想西/护肤
你的闹钟习惯？|一个就起/定好几个/从来不定闹钟/闹钟响了继续睡
你更喜欢哪种天气？|晴天/阴天/雨天/下雪天
早餐你通常？|认真吃一顿/随便买点/经常不吃/早午饭一起解决
你会给自己的东西起名字吗？|会/不会/偶尔会
最能让你放松的声音是？|雨声/海浪声/猫咪呼噜/喜欢的歌
用一个词形容你理想的周末|=睡觉/宅家/出去玩/约朋友/看电影
你最常用的手机 App 是哪一类？|聊天/视频/音乐/购物/游戏
你更喜欢哪个季节？|春/夏/秋/冬
你洗碗的态度是？|吃完马上洗/放一会儿再洗/能不洗就不洗/有洗碗机
你的消费习惯？|精打细算/想买就买/攒钱买大件/看心情`,
    '食物偏好': `火锅你选哪个锅底？|麻辣/番茄/菌汤/鸳鸯都要
甜豆花还是咸豆花？|甜/咸/都可以/都不吃
吃粽子你喜欢？|甜粽/咸粽/都爱/不爱吃
香菜你怎么看？|超爱/还行/讨厌/看菜
奶茶甜度选？|全糖/七分糖/三分糖/无糖
*你会被哪些零食吸引（可多选）|薯片/巧克力/辣条/坚果/果冻
夜宵首选？|烧烤/泡面/炸鸡/不吃夜宵
吃饭时你会？|先吃喜欢的/最后吃喜欢的/一起混着吃
你最想天天吃的一道菜是？|=红烧肉/火锅/糖醋排骨/番茄炒蛋/麻辣烫
你能吃多辣？|不吃辣/微辣/中辣/越辣越好
你更爱哪种水果？|草莓/西瓜/芒果/葡萄
咖啡你喝什么？|美式/拿铁/不喝咖啡/只喝速溶
吃饺子蘸什么？|醋/酱油/辣椒油/什么都不蘸
你最常点的外卖是？|快餐/面食/轻食沙拉/奶茶甜品
螺蛳粉你怎么看？|超爱/想试试/闻到就跑/吃过不爱
一个人吃饭你会？|认真做饭/点外卖/去店里吃/随便对付
你更偏爱的口味？|甜/咸/酸/辣
你最喜欢的甜点是？|=蛋糕/冰淇淋/布丁/提拉米苏/蛋挞`,
    '旅行': `旅行你更喜欢？|做好详细攻略/大致规划/说走就走
理想的旅行目的地？|海边/雪山/古城/大城市
*旅行必带（可多选）|相机/充电宝/零食/小说/防晒霜
你更喜欢的交通方式？|飞机/高铁/自驾/慢慢的绿皮火车
住宿你会选？|酒店/民宿/青旅/朋友家
旅行中最重要的是？|美食/风景/拍照/放松
你最想去的国家或城市是？|=日本/冰岛/巴黎/成都/云南
跟团还是自由行？|跟团/自由行/都行
旅行时你负责？|做攻略/拍照/找好吃的/跟着走就好
飞机上你选？|靠窗/过道/中间也无所谓
你更想看哪种景色？|日出/日落/星空/极光
旅行打卡你会？|每个景点都打卡/挑重点/拍风景不拍人/不怎么拍照
行李你一般？|收拾得很满/轻装上阵/出门前一晚才收拾
下雨打乱行程你会？|改室内行程/冒雨也要去/干脆在酒店休息
你会买纪念品吗？|一定会/只买冰箱贴/不买/给别人买
旅行最想和谁一起？|朋友/恋人/家人/一个人
最想体验哪种旅行？|房车旅行/邮轮/徒步/穷游
旅行回来第一件事？|睡觉/整理照片/发朋友圈/吃家里的饭`,
    '趣味联想': `听到「夏天」，你第一个想到？|=西瓜/冰淇淋/空调/蝉/海边
「猫」让你想到什么颜色？|=橘色/黑色/白色/灰色
如果你是一种动物？|猫/狗/鸟/鱼
说一个代表「幸福」的东西|=热饭/阳光/拥抱/被窝/家
如果有超能力你想要？|瞬间移动/读心术/隐身/时间暂停
看到「星星」想到？|=夜晚/许愿/月亮/宇宙
如果你是一种天气？|晴天/阵雨/大雾/彩虹
用一种颜色形容你自己？|=蓝色/白色/黑色/黄色/绿色
听到「下雪」第一反应？|=堆雪人/冷/好美/打雪仗
如果把心情比作饮料？|热可可/冰美式/汽水/白开水
提到「童年」你想到？|=动画片/零食/外婆家/玩具/暑假
你觉得自己像哪种花？|向日葵/玫瑰/雏菊/仙人掌
说一个让你想到「家」的味道|=饭菜香/米饭/妈妈做的菜/洗衣粉味
如果你是一首歌，你是？|欢快的流行歌/安静的轻音乐/热血的摇滚/老情歌
想到「深夜」你会想到什么？|=失眠/泡面/星空/安静
如果可以变成一样东西一天？|一只猫/一朵云/一本书/一棵树
「月亮」让你联想到？|=中秋/月饼/思念/嫦娥/晚上
用一个字形容今天|=累/好/困/甜/忙`,
    '性格偏好': `在聚会上你通常是？|气氛担当/安静听着/和熟人聊/想早点回家
你做决定靠？|理性分析/直觉/问朋友/抛硬币
生气的时候你会？|直接说出来/冷战/自己消化/吃东西
你觉得自己是？|内向/外向/看场合
*你最看重朋友的哪些品质（可多选）|真诚/有趣/靠谱/懂我/大方
被夸的时候你会？|开心地说谢谢/不好意思/怀疑是不是客套/夸回去
你是计划型还是随性型？|计划型/随性型/一半一半
遇到困难你会？|自己扛/找人倾诉/先睡一觉/转移注意力
你更在意？|过程/结果/都在意
对于迟到你？|总是提前到/准时/偶尔迟到/经常迟到
你更喜欢什么样的相处？|天天黏在一起/各有空间/偶尔见面但很聊得来
你哭点高还是低？|很低，看广告都会哭/一般/很高，很少哭
吵架后谁先道歉？|我先/对方先/谁错谁道歉/假装没发生
你更像哪种人？|说到做到/想到再说/边想边做
一个人的时候你更喜欢？|安静待着/找事情做/找人聊天
你觉得自己最大的优点是？|=善良/靠谱/有趣/耐心/温柔
你会记仇吗？|会/不会/记性不好，记不住
你更享受？|热闹/安静/都行`,
    '情景选择': `中了 100 万你先做什么？|存起来/去旅行/买房/请大家吃饭
在路上捡到钱包你会？|交给警察/原地等失主/按证件联系/发朋友圈找人
朋友深夜打电话哭诉，你会？|陪着聊到天亮/马上去找 TA/安慰几句让 TA 先睡
被困在荒岛上只能带一样东西？|刀/打火机/一本书/手机
世界末日前最后一天你会？|和家人在一起/吃顿最好的/去看海/照常生活
如果能回到过去，你想回到？|童年/学生时代/昨天/不想回去
排队时有人插队，你会？|直接提醒/小声嘀咕/算了不说/让工作人员处理
收到不喜欢的礼物你会？|开心收下/委婉说出来/转送别人/默默收好
餐厅上错菜你会？|直接吃/让服务员换/看情况
朋友让你评价 TA 不好看的新发型？|说实话/说好看/委婉建议
如果明天放一周假，你会？|宅家/出去旅行/见朋友/学点新东西
同时收到两个邀约你会？|先答应谁就去谁/选更想去的/都推掉在家
电梯里只有你和陌生人，你会？|看手机/盯着楼层数字/打个招呼
如果可以和一个动物说话，你选？|猫/狗/海豚/鹦鹉
停电一整晚你会？|早早睡觉/点蜡烛聊天/出门逛逛/抱着充电宝刷手机
在网上和人吵架你会？|据理力争/直接拉黑/懒得回/截图发给朋友
你被大雨困在店里会？|等雨停/冒雨跑回去/买把伞/叫车
如果能实现一个愿望？|=永远开心/家人健康/有很多钱/世界和平/环游世界`,
    '二选一': `猫还是狗？|猫/狗
早起还是熬夜？|早起/熬夜
海边还是山里？|海边/山里
电影院还是在家看？|电影院/在家看
夏天还是冬天？|夏天/冬天
甜还是咸？|甜/咸
打电话还是发消息？|打电话/发消息
日出还是日落？|日出/日落
书还是电影？|书/电影
城市还是乡村？|城市/乡村
米饭还是面条？|米饭/面条
可乐还是雪碧？|可乐/雪碧
白天还是夜晚？|白天/夜晚
冰淇淋还是热可可？|冰淇淋/热可可
计划还是惊喜？|计划/惊喜
被窝还是户外？|被窝/户外
听歌还是看剧？|听歌/看剧
长发还是短发？|长发/短发`,
};
const CATS = Object.keys(BANK);
const QS = [];
CATS.forEach(c => BANK[c].split('\n').forEach((l, i) => {
    let [q, o] = l.split('|'); const multi = q[0] === '*'; if (multi) q = q.slice(1);
    const free = o[0] === '=';
    QS.push({ id: c + i, c, q, multi, free, o: (free ? o.slice(1) : o).split('/') });
}));

const norm = s => String(s || '').toLowerCase().replace(/[\s，。！？、,.!?~…“”"'‘’（）()：:；;「」\-—的了吧啊呀呢嘛]/g, '');
function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function seeded(s) { let a = hash(s); return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const TRAITS = [
    [/安静|内向|害羞|冷淡|高冷|沉默|孤僻|社恐|宅/, /宅|在家|安静|一个人|书|睡|被窝|轻音乐|自己|内向|发呆|听着|靠窗|雨/],
    [/活泼|开朗|热情|外向|阳光|元气|吵|话多|社牛/, /聚会|朋友|出去|热闹|外向|气氛|旅行|派对|户外|夏天|晴天|狗|汽水|摇滚/],
    [/温柔|体贴|善良|治愈|母性|照顾/, /温柔|陪着|善良|家人|拥抱|热可可|安慰|开心收下|真诚|守护/],
    [/理性|冷静|聪明|严谨|学霸|精英|理智/, /理性|计划|攻略|存起来|准时|提前|美式|结果|分析|整整齐齐/],
    [/懒|慵懒|随性|佛系|散漫/, /睡|随便|随性|说走就走|外卖|不定闹钟|中午|懒|算了/],
    [/甜|可爱|撒娇|少女/, /甜|草莓|奶茶|蛋糕|全糖|可爱|猫|冰淇淋|粉/],
    [/魔法|森林|自然|精灵|守护/, /森林|自然|树|花|星空|山里|月亮|雨声|晴天/],
];

GA.reg({
    id: 'tacit', name: '默契大考验', desc: '同题作答，看看谁最懂你', order: 51, group: 'party',
    players: { min: 2, max: 6, note: '每题大家各自作答，同时揭晓' },
    icon: '<circle cx="8.5" cy="12" r="5"/><circle cx="15.5" cy="12" r="5"/>',
    mount(el, api) {
        const ME = 'me', CH = api.chars.map(c => c.id);
        const nm = id => (id === ME ? '你' : (api.player(id) || {}).name || '?');
        const cfg = Object.assign({ n: 10, cat: '全部' }, api.store.get('cfg', {}));
        let custom = api.store.get('custom', []);
        let pend = null, G = null, cusOpen = false;
        const wait = () => new Promise(r => { pend = r; });
        const fire = v => { const f = pend; pend = null; if (f) f(v); };
        const Q = s => el.querySelector(s);
        const allQs = () => [...QS, ...custom.map((x, i) => ({ id: 'u' + i + x.q, c: '自定义', q: x.q, multi: !!x.multi, free: !x.o.length, o: x.o.length ? x.o : [] }))];

        function menu() {
            api.turnP(null); api.hideSay();
            api.players.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); });
            const hist = api.store.get('hist', []);
            const best = hist.reduce((m, h) => Math.max(m, h.pct), 0);
            const cats = ['全部', ...CATS, ...(custom.length ? ['自定义'] : [])];
            el.innerHTML = `<div class="tc-menu">
  <div class="tc-hero"><div class="tc-rings"><span></span><span></span></div><div class="ga-big">默契大考验</div><div class="ga-sub">${CH.length > 1 ? `你和 ${CH.length} 位角色同题作答，看谁最懂你` : `你和 ${api.esc(nm(CH[0]))} 同题作答，看看你们有多合拍`}</div></div>
  <div class="tc-t">题数</div>
  <div class="tc-seg">${[10, 20, 30].map(n => `<button type="button" data-n="${n}" class="${cfg.n === n ? 'on' : ''}">${n} 题</button>`).join('')}</div>
  <div class="tc-t">题目范围</div>
  <div class="tc-pills">${cats.map(c => `<button type="button" class="tc-pl${cfg.cat === c ? ' on' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
  <button type="button" class="tc-cus-t" data-a="cus">自定义题目 · ${custom.length}<span>${cusOpen ? '收起' : '添加'}</span></button>
  <div class="tc-cus"${cusOpen ? '' : ' hidden'}>
    <input class="tc-cq" maxlength="40" placeholder="题目，例如：最想养什么宠物？">
    <div class="ga-in"><input class="tc-co" maxlength="60" placeholder="选项用 / 隔开；不填就是自由作答"><button type="button" class="ga-btn sm" data-a="add">添加</button></div>
    <label class="tc-mul"><input type="checkbox" class="tc-cm"> 多选题</label>
    <div class="tc-cl">${custom.map((x, i) => `<div class="tc-cw"><span>${api.esc(x.q)}<em>${x.o.length ? (x.multi ? '多选 · ' : '') + api.esc(x.o.join(' / ')) : '自由作答'}</em></span><button type="button" data-del="${i}" aria-label="删除">×</button></div>`).join('')}</div>
  </div>
  ${hist.length ? `<div class="tc-t">最近</div><div class="tc-hist">${hist.slice(-3).reverse().map(h => `<div><b>${h.pct}%</b><span>${api.esc(h.names)}</span><em>${h.d}</em></div>`).join('')}</div>` : ''}
  <div class="tc-go"><span class="ga-sub">${hist.length ? `最高默契 ${best}% · 共 ${hist.length} 次` : '每题同时揭晓，连续默契有加分'}</span><button type="button" class="ga-btn" data-a="start">开始答题</button></div>
</div>`;
        }

        /* 角色兜底作答：同一角色同一题固定（种子），并受人设关键词影响 */
        function localAns(cid, q) {
            const p = api.player(cid) || {}, persona = (p.persona || '') + (p.name || '');
            const r = seeded(cid + p.name + q.q);
            if (q.free) return { t: q.o.length ? q.o[Math.floor(r() * q.o.length)] : api.rnd(['不知道', '随便', '都行']) };
            const sc = q.o.map(o => {
                let s = r();
                TRAITS.forEach(([a, b]) => { if (a.test(persona) && b.test(o)) s += 0.9; });
                for (let i = 0; i < o.length - 1; i++) if (persona.includes(o.slice(i, i + 2))) { s += 0.6; break; }
                return s;
            });
            const idx = sc.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]);
            if (q.multi) { const k = 1 + Math.floor(r() * 2.2); return { i: idx.slice(0, Math.min(k, q.o.length)).map(x => x[1]).sort() }; }
            return { i: idx[0][1] };
        }
        async function charAns(cid, q) {
            const fb = localAns(cid, q);
            const opts = q.o.map((o, i) => `${i}.${o}`).join('  ');
            const task = q.free ? `默契题：「${q.q}」。以你自己的真实喜好回答，答案 8 字以内。只输出JSON：{"a":"答案","why":"一句话理由，15字内"}`
                : q.multi ? `默契题（多选）：「${q.q}」 选项：${opts}。按你的性格选一个或几个。只输出JSON：{"i":[序号],"why":"一句话理由，15字内"}`
                    : `默契题：「${q.q}」 选项：${opts}。按你的性格真实地选一个。只输出JSON：{"i":序号,"why":"一句话理由，15字内"}`;
            const j = await api.aiJSONAs(cid, task, fb, { maxTokens: 80 });
            const why = j && typeof j.why === 'string' ? j.why.slice(0, 30) : '';
            if (q.free) { const t = j && typeof j.a === 'string' && j.a.trim() ? j.a.trim().slice(0, 12) : fb.t; return { t, why }; }
            const ok = v => Number.isInteger(+v) && +v >= 0 && +v < q.o.length;
            if (q.multi) { let a = Array.isArray(j?.i) ? j.i.filter(ok).map(Number) : ok(j?.i) ? [+j.i] : null; if (!a || !a.length) a = fb.i; return { i: [...new Set(a)].sort(), why }; }
            return { i: ok(j?.i) ? +j.i : (Array.isArray(j?.i) && ok(j.i[0]) ? +j.i[0] : fb.i), why };
        }
        const txt = (q, a) => !a ? '—' : q.free ? a.t : q.multi ? a.i.map(i => q.o[i]).join('、') : q.o[a.i];
        function localSame(x, y) { x = norm(x); y = norm(y); return !!x && !!y && (x === y || (Math.min(x.length, y.length) >= 2 && (x.includes(y) || y.includes(x)))); }
        function match(q, a, b) {
            if (q.free) return localSame(a.t, b.t) ? 1 : 0;
            if (q.multi) { const A = new Set(a.i), B = new Set(b.i); let n = 0; A.forEach(v => { if (B.has(v)) n++; }); const u = new Set([...A, ...B]).size; return u ? (n / u >= 0.5 ? 1 : 0) : 0; }
            return a.i === b.i ? 1 : 0;
        }

        /* ---------------- 答题 ---------------- */
        function frame() {
            el.innerHTML = `<div class="tc-top"></div><div class="tc-stage"><div class="tc-q"></div><div class="tc-ans"></div></div><div class="tc-ctl"></div>`;
        }
        function top() {
            const t = Q('.tc-top'); if (!t) return;
            t.innerHTML = `<span class="ga-pill">第 ${G.k + 1} / ${G.qs.length} 题</span><span class="ga-pill">${api.esc(G.qs[G.k].c)}</span><span class="tc-sc">默契分 <b>${G.score}</b></span>
<div class="tc-prog"><i style="width:${(G.k / G.qs.length) * 100}%"></i></div>`;
        }
        function drawQ(q, sel) {
            const b = Q('.tc-q');
            b.innerHTML = `<div class="tc-qt">${q.multi ? '<em>多选</em>' : q.free ? '<em>自由作答</em>' : ''}${api.esc(q.q)}</div>` +
                (q.free ? `<div class="ga-in tc-free"><input class="tc-in" maxlength="16" placeholder="写下你的答案"></div>` :
                    `<div class="tc-opts${q.o.length === 2 ? ' two' : ''}">${q.o.map((o, i) => `<button type="button" class="tc-o${sel.includes(i) ? ' on' : ''}" data-o="${i}"><span>${'ABCDEFG'[i]}</span>${api.esc(o)}</button>`).join('')}</div>`);
        }
        async function play() {
            const pool = allQs().filter(q => cfg.cat === '全部' || q.c === cfg.cat);
            const seen = api.store.get('seen', []);
            let fresh = api.shuffle(pool.filter(q => !seen.includes(q.id)));
            if (fresh.length < cfg.n) fresh = fresh.concat(api.shuffle(pool.filter(q => seen.includes(q.id))));
            const qs = fresh.slice(0, Math.min(cfg.n, pool.length));
            api.store.set('seen', [...seen, ...qs.map(q => q.id)].slice(-160));
            G = { qs, k: 0, score: 0, rec: [], streak: {}, per: {} };
            CH.forEach(c => { G.streak[c] = 0; G.per[c] = { m: 0, n: 0, pts: 0 }; });
            frame();
            const greet = api.rnd(CH);
            api.sayAs(greet, '来吧，看看我们有多默契。');
            for (G.k = 0; G.k < qs.length; G.k++) {
                const q = qs[G.k]; top();
                let sel = [];
                drawQ(q, sel);
                Q('.tc-ans').innerHTML = `<div class="tc-wait">${CH.map(c => `<span class="tc-w" data-w="${c}">${api.avatarP(c)}<em>思考中</em></span>`).join('')}</div>`;
                CH.forEach(c => api.subP(c, '思考中…')); api.subP(ME, '作答中'); api.turnP(ME);
                const ans = {};
                const ps = CH.map(c => charAns(c, q).then(a => { ans[c] = a; if (!api.alive()) return; api.subP(c, '已锁定'); const w = el.querySelector(`[data-w="${c}"]`); if (w) { w.classList.add('lock'); w.querySelector('em').textContent = '已锁定'; } }));
                const lockBtn = () => `<div class="ga-actions"><button type="button" class="ga-btn" data-a="lock"${q.free ? '' : ' disabled'}>锁定答案</button></div>`;
                Q('.tc-ctl').innerHTML = lockBtn();
                let mine;
                for (;;) {
                    const v = await wait();
                    if (typeof v === 'number') {
                        if (q.multi) sel = sel.includes(v) ? sel.filter(x => x !== v) : [...sel, v].sort(); else sel = [v];
                        drawQ(q, sel); const lb = Q('[data-a=lock]'); if (lb) lb.disabled = !sel.length; continue;
                    }
                    if (v === 'lock') {
                        if (q.free) { const t = String(Q('.tc-in')?.value || '').trim(); if (!t) { api.toast('先写下答案'); continue; } mine = { t: t.slice(0, 16) }; }
                        else { if (!sel.length) continue; mine = q.multi ? { i: sel.slice() } : { i: sel[0] }; }
                        break;
                    }
                }
                api.subP(ME, '已锁定'); api.turnP(null);
                Q('.tc-ctl').innerHTML = '<div class="tc-tip">等大家锁定……</div>';
                Q('.tc-q').querySelectorAll('button,input').forEach(x => { x.disabled = true; });
                await Promise.all(ps); if (!api.alive()) return;
                /* 判断是否一致 */
                const res = {};
                CH.forEach(c => { res[c] = match(q, mine, ans[c]); });
                if (q.free) {
                    const miss = CH.filter(c => !res[c]);
                    if (miss.length) {
                        const fb = {}; miss.forEach(c => { fb[c] = false; });
                        const j = await api.aiJSON(`判断下面几组答案是不是同一个意思（同义、同一事物算一样）。题目：「${q.q}」。基准答案：「${mine.t}」。${miss.map(c => `${c}：「${ans[c].t}」`).join('；')}。只输出JSON，键是编号，值是true或false，例如 {"${miss[0]}":true}`, fb, { maxTokens: 80 });
                        if (!api.alive()) return;
                        miss.forEach(c => { if (j && j[c] === true) res[c] = 1; });
                    }
                }
                /* 揭晓 */
                let gain = 0;
                CH.forEach(c => {
                    const P = G.per[c]; P.n++;
                    if (res[c]) { G.streak[c]++; const pts = 10 + Math.min(20, 5 * (G.streak[c] - 1)); P.m++; P.pts += pts; gain += pts; res[c] = pts; }
                    else G.streak[c] = 0;
                    api.infoP(c, `${Math.round(P.m / P.n * 100)}%`);
                    api.subP(c, res[c] ? (G.streak[c] > 1 ? `连中 ${G.streak[c]}` : '默契') : '不一样');
                });
                G.score += gain;
                G.rec.push({ q, mine, ans: { ...ans }, res: { ...res } });
                Q('.tc-ans').innerHTML = `<div class="tc-rev">${[ME, ...CH].map((id, i) => {
                    const a = id === ME ? mine : ans[id]; const ok = id !== ME && res[id];
                    return `<div class="tc-card${id === ME ? ' me' : ok ? ' ok' : ' no'}" style="--d:${i * 0.12}s">
  <div class="tc-ch">${api.avatarP(id)}<b>${api.esc(nm(id))}</b>${id === ME ? '' : ok ? `<span class="tc-pt">+${res[id]}</span>` : '<span class="tc-x">不同</span>'}</div>
  <div class="tc-a">${api.esc(txt(q, a))}</div></div>`;
                }).join('')}</div>`;
                top();
                const talk = CH.filter(c => ans[c].why);
                const sp = talk.length ? api.rnd(talk) : api.rnd(CH);
                const allOK = CH.every(c => res[c]);
                api.sayAs(sp, ans[sp].why || (res[sp] ? api.rnd(['果然！', '我就知道你会选这个。', '心有灵犀～']) : api.rnd(['诶？你居然选这个。', '下一题一定对上。', '原来你是这样想的。'])));
                const last = G.k === qs.length - 1;
                Q('.tc-ctl').innerHTML = `<div class="tc-tip">${allOK ? (CH.length > 1 ? '全员一致！' : '完全一致！') : CH.some(c => res[c]) ? '有人和你对上了' : '这题没对上'}${gain ? ` · +${gain}` : ''}</div><div class="ga-actions"><button type="button" class="ga-btn" data-a="next">${last ? '看默契报告' : '下一题'}</button></div>`;
                await wait();
            }
            report();
        }

        function report() {
            const tot = CH.reduce((s, c) => s + G.per[c].n, 0), m = CH.reduce((s, c) => s + G.per[c].m, 0);
            const pct = tot ? Math.round(m / tot * 100) : 0;
            const cat = {};
            G.rec.forEach(r => { const x = cat[r.q.c] = cat[r.q.c] || { m: 0, n: 0 }; CH.forEach(c => { x.n++; if (r.res[c]) x.m++; }); });
            const cs = Object.keys(cat).map(k => ({ k, p: Math.round(cat[k].m / cat[k].n * 100), n: cat[k].n })).sort((a, b) => b.p - a.p);
            const hi = cs[0], lo = cs[cs.length - 1];
            const matches = G.rec.filter(r => CH.some(c => r.res[c])), misses = G.rec.filter(r => CH.every(c => !r.res[c]));
            const lvl = pct >= 85 ? '灵魂伴侣' : pct >= 70 ? '心有灵犀' : pct >= 50 ? '默契不错' : pct >= 30 ? '还在磨合' : '各有想法';
            const names = CH.map(nm).join('、');
            const hist = api.store.get('hist', []);
            const dt = new Date(); hist.push({ pct, names, n: G.qs.length, d: `${dt.getMonth() + 1}/${dt.getDate()}` }); api.store.set('hist', hist.slice(-30));
            const per = CH.map(c => ({ c, p: Math.round(G.per[c].m / G.per[c].n * 100), pts: G.per[c].pts })).sort((a, b) => b.p - a.p || b.pts - a.pts);
            const html = `<div class="tc-rep">
  <div class="tc-rh"><span>COMPATIBILITY REPORT</span><b>${pct}<i>%</i></b><em>${lvl} · 对上 ${m} / ${tot} · 默契分 ${G.score}</em><div class="tc-bar"><i style="width:${pct}%"></i></div></div>
  ${CH.length > 1 ? `<div class="tc-rs"><div class="tc-rt">每位角色</div>${per.map(x => `<div class="tc-rr">${api.avatarP(x.c)}<b>${api.esc(nm(x.c))}</b><div class="tc-bar sm"><i style="width:${x.p}%"></i></div><em>${x.p}%</em></div>`).join('')}</div>` : ''}
  <div class="tc-rs"><div class="tc-rt">分类默契</div>${cs.map(x => `<div class="tc-rr cat"><b>${api.esc(x.k)}</b><div class="tc-bar sm"><i style="width:${x.p}%"></i></div><em>${x.p}%</em></div>`).join('')}
   <div class="tc-hl"><span>最默契 <b>${api.esc(hi.k)}</b></span>${cs.length > 1 ? `<span>最不默契 <b>${api.esc(lo.k)}</b></span>` : ''}</div></div>
  ${matches.length ? `<div class="tc-rs"><div class="tc-rt">对上的</div>${matches.slice(0, 3).map(r => `<div class="tc-li ok"><span>${api.esc(r.q.q)}</span><b>${api.esc(txt(r.q, r.mine))}</b></div>`).join('')}</div>` : ''}
  ${misses.length ? `<div class="tc-rs"><div class="tc-rt">没对上的</div>${misses.slice(0, 3).map(r => `<div class="tc-li"><span>${api.esc(r.q.q)}</span><b>你：${api.esc(txt(r.q, r.mine))}</b><em>${CH.map(c => `${api.esc(nm(c))}：${api.esc(txt(r.q, r.ans[c]))}`).join('　')}</em></div>`).join('')}</div>` : ''}
</div>`;
            const best = per[0];
            api.sayAs(best.c, pct >= 70 ? '我们果然很合拍。' : pct >= 40 ? '还不错嘛，再多了解一点就更好了。' : '看来我还得多了解你一点。');
            api.result({
                winners: pct >= 50 ? [ME, ...CH] : [], win: pct >= 50 ? true : null,
                title: `默契度 ${pct}%`, sub: CH.length > 1 ? `最懂你的是 ${nm(best.c)}（${best.p}%）` : lvl,
                ranking: CH.length > 1 ? per.map(x => ({ id: x.c, text: `${x.p}% · ${x.pts} 分` })) : null,
                html, again: () => menu(), againText: '再来一轮',
            });
        }

        el.addEventListener('click', e => {
            const t = e.target;
            const o = t.closest('[data-o]'); if (o && !o.disabled) { fire(+o.dataset.o); return; }
            const n = t.closest('[data-n]'); if (n) { cfg.n = +n.dataset.n; api.store.set('cfg', cfg); menu(); return; }
            const c = t.closest('[data-cat]'); if (c) { cfg.cat = c.dataset.cat; api.store.set('cfg', cfg); menu(); return; }
            const d = t.closest('[data-del]'); if (d) { custom.splice(+d.dataset.del, 1); api.store.set('custom', custom); if (!custom.length && cfg.cat === '自定义') cfg.cat = '全部'; menu(); return; }
            const a = t.closest('[data-a]'); if (!a || a.disabled) return;
            const k = a.dataset.a;
            if (k === 'cus') { cusOpen = !cusOpen; menu(); return; }
            if (k === 'add') {
                const q = String(Q('.tc-cq').value || '').trim(); const os = String(Q('.tc-co').value || '').split(/[/／|]/).map(s => s.trim()).filter(Boolean).slice(0, 6);
                if (!q) { api.toast('先写题目'); return; }
                if (os.length === 1) { api.toast('选项至少两个，或者留空'); return; }
                custom.push({ q: q.slice(0, 40), o: os.map(s => s.slice(0, 12)), multi: !!Q('.tc-cm').checked && os.length > 1 }); api.store.set('custom', custom); cusOpen = true; menu(); return;
            }
            if (k === 'start') { play().catch(err => console.error('[默契]', err)); return; }
            fire(k);
        });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.matches('.tc-in')) { e.preventDefault(); fire('lock'); } });
        menu();
        return () => { pend = null; };
    },
});
})();
