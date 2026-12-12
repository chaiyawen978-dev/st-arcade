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

/* 物件 / 道具的小图标（按名字里的关键字挑，挑不到就用放大镜） */
const OBJ = [
    [/钟|表/, '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'],
    [/相册|日记|本子|笔记|信封|书信/, '<path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6z"/><path d="M6 3.5v17M9.5 8h5.5M9.5 11h4"/>'],
    [/相框|照片|画像|海报|挂画|油画/, '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.5 16l5-5 4 4 2.5-2.5 5.5 5"/><circle cx="15.5" cy="9.5" r="1.3"/>'],
    [/毯|垫/, '<rect x="5" y="4" width="14" height="16" rx="1"/><path d="M5 2.5v1.5M9 2.5v1.5M13 2.5v1.5M17 2.5v1.5M5 20v1.5M9 20v1.5M13 20v1.5M17 20v1.5M8.5 12l3.5-4 3.5 4-3.5 4z"/>'],
    [/灯|蜡烛/, '<path d="M8 3.5h8l3 7H5z"/><path d="M12 10.5V19M8 20.5h8"/>'],
    [/抽屉|桌/, '<rect x="3.5" y="6" width="17" height="5" rx="1"/><path d="M5 11v8.5M19 11v8.5M8 11v4h8v-4M11 13h2"/>'],
    [/书架|书/, '<path d="M4 20.5h16M5 4h3v16.5H5zM9.5 6h3v14.5h-3zM14 5.5l2.8-.8 3.4 15-2.8.8z"/>'],
    [/保险|铁盒|密码箱|宝箱/, '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="12" cy="12" r="3.2"/><path d="M12 8.8v1M12 14.2v1M8.8 12h1M14.2 12h1M6.5 19v1.5M17.5 19v1.5"/>'],
    [/箱|盒|袋|包裹/, '<path d="M3.5 8l8.5-4 8.5 4v9l-8.5 4-8.5-4z"/><path d="M3.5 8l8.5 4 8.5-4M12 12v9"/>'],
    [/角落|黑暗|阴影|暗处|床底/, '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'],
    [/收银|机器|电脑|终端/, '<rect x="4" y="11" width="16" height="9" rx="1.5"/><path d="M6.5 11V6.5h7V11M9 3.5h5M8 14.5h1M11.5 14.5h1M15 14.5h1M8 17h8"/>'],
    [/冰柜|冰箱/, '<rect x="5.5" y="3" width="13" height="18" rx="2"/><path d="M5.5 10h13M8.5 6v2M8.5 13v3"/>'],
    [/柜|橱/, '<rect x="5" y="3.5" width="14" height="17" rx="1.5"/><path d="M12 3.5v17M9.5 11v2M14.5 11v2"/>'],
    [/椅|凳|沙发/, '<path d="M4 11h16M5 11V7.5h14V11M5.5 11l-1 7M18.5 11l1 7M4.5 15h15"/>'],
    [/床/, '<path d="M3.5 18.5V7M3.5 14h17v4.5M20.5 14v-2.5a2.5 2.5 0 0 0-2.5-2.5h-7v5M6.5 11.5h2.5"/>'],
    [/花|玫瑰|菊|风信子|草|植|树|盆栽/, '<circle cx="12" cy="7.6" r="2"/><circle cx="12" cy="4.2" r="1.7"/><circle cx="15.2" cy="7" r="1.7"/><circle cx="8.8" cy="7" r="1.7"/><circle cx="13.9" cy="10.6" r="1.7"/><circle cx="10.1" cy="10.6" r="1.7"/><path d="M12 12.5v8M12 17c-1.6-.2-3-1.2-3.5-2.8M12 16c1.6-.2 3-1.2 3.5-2.8"/>'],
    [/喷壶|水壶/, '<path d="M6 9.5h9v9a1.5 1.5 0 0 1-1.5 1.5h-6A1.5 1.5 0 0 1 6 18.5z"/><path d="M15 12l5-4M6 11.5H4.5a1.5 1.5 0 0 0 0 3H6M8 9.5V7.5h5v2"/>'],
    [/茶|杯|咖啡|碗/, '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H15.5M9 3.5c0 1.5 1.5 1.5 1.5 3M12.5 3.5c0 1.5 1.5 1.5 1.5 3"/>'],
    [/瓶|罐/, '<path d="M9 3.5h6M10 3.5v3c-2.5 1.5-4 3.8-4 6.8A6 6 0 0 0 12 20.5a6 6 0 0 0 6-7.2c0-3-1.5-5.3-4-6.8v-3"/>'],
    [/望远镜/, '<path d="M4 13.5l12-6 1.8 3.6-12 6z"/><path d="M16 7.5l2.6-1.3 1.8 3.6-2.6 1.3M11 14.5l-3 6M11 14.5l3 6"/>'],
    [/镜/, '<ellipse cx="12" cy="10" rx="6" ry="7.5"/><path d="M12 17.5v3M9 20.5h6M9.5 7.5l2-2"/>'],
    [/日历|月历/, '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4M9 14h2v2H9z"/>'],
    [/窗/, '<rect x="5" y="3.5" width="14" height="17" rx="1"/><path d="M12 3.5v17M5 12h14"/>'],
    [/画架/, '<path d="M12 3v2M5 5h14v10H5zM8 15l-2.5 6M16 15l2.5 6M12 15v4"/>'],
    [/黑板|白板|板/, '<rect x="3.5" y="4.5" width="17" height="12" rx="1"/><path d="M8 20.5l2-4M16 20.5l-2-4M7 9h6M7 12h9"/>'],
    [/琴|钢琴/, '<rect x="3.5" y="7" width="17" height="10" rx="1"/><path d="M7.5 7v6M11 7v6M14.5 7v6M18 7v6"/>'],
    [/电话|手机/, '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>'],
];
const ITEM = [
    [/钥匙|钥/, '<circle cx="7.5" cy="12" r="3.5"/><path d="M11 12h9.5M17.5 12v3M20 12v2.5"/>'],
    [/手电|电筒/, '<path d="M7 3.5h10l-2 5v11.5h-6V8.5z"/><path d="M12 12.5v2"/>'],
    [/遥控/, '<rect x="8" y="3" width="8" height="18" rx="2.5"/><circle cx="12" cy="8" r="1.6"/><path d="M10.5 13h3M10.5 16h3"/>'],
    [/手套/, '<path d="M8 21v-4l-2.6-4.4a1.4 1.4 0 0 1 2.5-1.4L9 13V5.3a1.3 1.3 0 0 1 2.6 0V10V4.3a1.3 1.3 0 0 1 2.6 0V10V5.3a1.3 1.3 0 0 1 2.6 0V14c0 2.6-.9 4.5-2 5.5V21z"/>'],
    [/纸|条|信|卡|地图|照片/, '<path d="M6 3.5h8.5L18 7v13.5H6z"/><path d="M14 3.5V7.5h4M9 12h6M9 15.5h6"/>'],
    [/刀|剪/, '<circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/><path d="M8.3 15.7L18 4M15.7 15.7L6 4"/>'],
    [/电池/, '<rect x="4" y="8" width="15" height="8" rx="1.5"/><path d="M19 10.5h1.5v3H19M8 12h4M10 10v4"/>'],
];
const ICO = {
    look: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    box: '<path d="M3.5 8l8.5-4 8.5 4v9l-8.5 4-8.5-4z"/><path d="M3.5 8l8.5 4 8.5-4M12 12v9"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h11l-2 4 2 4h-11"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/>',
    back: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    list: '<path d="M8 6.5h12M8 12h12M8 17.5h12M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    del: '<path d="M9 5.5h10.5a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9L3 12z"/><path d="M11.5 9.5l5 5M16.5 9.5l-5 5"/>',
    kbd: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7.5 14h9"/>',
    gift: '<rect x="4" y="9" width="16" height="11.5" rx="1.5"/><path d="M3 9h18M12 9v11.5M12 9c-1.5-4-6-4-5-1.5.5 1.2 3 1.5 5 1.5zM12 9c1.5-4 6-4 5-1.5-.5 1.2-3 1.5-5 1.5z"/>',
};
const pickIco = (list, name, def) => (list.find(([re]) => re.test(name || '')) || [0, def])[1];
const ROOM_ICO = { study: OBJ[6][1], store: OBJ[10][1], green: OBJ[15][1], cabin: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5"/>' };

/* 开始页舞台：一面墙、一扇锁着的门、一把钥匙 */
const STAGE = `<svg viewBox="0 0 240 150" class="rm-art" aria-hidden="true">
  <rect x="0" y="120" width="240" height="30" fill="#ddd6ca"/>
  <path d="M0 120h240" stroke="#cfc6b6" stroke-width="2"/>
  <rect x="86" y="22" width="68" height="100" rx="4" fill="#fff" stroke="#d6cec0" stroke-width="2"/>
  <rect x="94" y="30" width="52" height="92" rx="2" fill="#bfae94"/>
  <rect x="100" y="38" width="40" height="34" rx="2" fill="none" stroke="#ad9a7e" stroke-width="2"/>
  <rect x="100" y="80" width="40" height="34" rx="2" fill="none" stroke="#ad9a7e" stroke-width="2"/>
  <circle cx="136" cy="78" r="3.6" fill="#2b2b2e"/>
  <rect x="152" y="66" width="16" height="22" rx="3" fill="#2b2b2e"/>
  <g fill="#fff"><circle cx="157" cy="72" r="1.3"/><circle cx="163" cy="72" r="1.3"/><circle cx="157" cy="77" r="1.3"/><circle cx="163" cy="77" r="1.3"/><circle cx="157" cy="82" r="1.3"/><circle cx="163" cy="82" r="1.3"/></g>
  <g class="rm-clock"><circle cx="44" cy="44" r="15" fill="#fff" stroke="#cfc6b6" stroke-width="2"/><path d="M44 35v9l6 4" stroke="#2b2b2e" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  <rect x="24" y="76" width="34" height="26" rx="2" fill="#fff" stroke="#cfc6b6" stroke-width="2"/><path d="M27 99l9-9 7 6 5-4 8 7" stroke="#b8ad9a" stroke-width="2" fill="none"/>
  <rect x="182" y="40" width="38" height="80" rx="2" fill="#fff" stroke="#d6cec0" stroke-width="2"/><path d="M182 66h38M182 92h38" stroke="#d6cec0" stroke-width="2"/>
  <rect x="188" y="48" width="6" height="18" fill="#a8b9b2"/><rect x="196" y="52" width="5" height="14" fill="#c9a27e"/><rect x="203" y="46" width="7" height="20" fill="#9aa7c4"/>
  <rect x="190" y="76" width="16" height="16" rx="2" fill="#e6dccb"/>
  <g class="rm-key"><circle cx="70" cy="132" r="6" fill="none" stroke="#b08a4e" stroke-width="3.4"/><path d="M76 132h18M89 132v5M93 132v4" stroke="#b08a4e" stroke-width="3.4" stroke-linecap="round"/></g>
</svg>`;
function doorSvg(code, open) {
    return `<svg viewBox="0 0 60 92" class="rm-dsvg${open ? ' open' : ''}" aria-hidden="true">
  <rect x="3" y="3" width="54" height="86" rx="3" fill="#fff" stroke="#d6cec0" stroke-width="2"/>
  <rect x="9" y="9" width="42" height="80" fill="#fff4d6"/>
  <g class="rm-leaf"><rect x="9" y="9" width="42" height="80" rx="1.5" fill="#bfae94"/>
  <rect x="14" y="15" width="32" height="28" rx="1.5" fill="none" stroke="#ad9a7e" stroke-width="1.6"/><rect x="14" y="49" width="32" height="34" rx="1.5" fill="none" stroke="#ad9a7e" stroke-width="1.6"/>
  <circle cx="44" cy="47" r="2.6" fill="#2b2b2e"/>
  ${code ? '<rect x="36" y="53" width="11" height="15" rx="2" fill="#2b2b2e"/><g fill="#fff"><circle cx="39.5" cy="57" r=".9"/><circle cx="43.5" cy="57" r=".9"/><circle cx="39.5" cy="60.5" r=".9"/><circle cx="43.5" cy="60.5" r=".9"/><circle cx="39.5" cy="64" r=".9"/><circle cx="43.5" cy="64" r=".9"/></g>'
        : '<circle cx="44" cy="56" r="3.4" fill="#2b2b2e"/><path d="M44 57v5" stroke="#2b2b2e" stroke-width="2.4" stroke-linecap="round"/>'}</g>
</svg>`;
}

GA.reg({
    id: 'room', name: '密室逃脱', desc: '一起找线索逃出去', icon: ICON, order: 21,
    mount(el, api) {
        const { esc, svg } = api;
        const ch = api.char.name;
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { play: 0, win: 0, hints: 0, done: [] };
        if (!Array.isArray(st.done)) st.done = [];
        const saveSt = () => api.store.set('st', st);
        let quiet = false, making = false;
        let R = null; // 当前对局
        let quitArm = 0, quitTimer = 0, winTimer = 0;

        /* ---------- 开始页 ---------- */
        function home() {
            R = null; making = false;
            el.classList.add('rm-fit');
            api.turn(null); api.sub('ta', ''); api.info('me', ''); api.sub('me', `逃出 ${st.win} 次`);
            el.innerHTML = `<div class="rm-menu">
  <div class="rm-stage">${STAGE}<span class="rm-chip">逃出 ${st.win} / 进过 ${st.play}</span></div>
  <button type="button" class="ga-btn rm-go" data-rm="ai">${svg(ICO.spark)}<span>让 ${esc(ch)} 设计一间密室</span></button>
  <div class="rm-rooms">${ROOMS.map(r => `<button type="button" class="rm-rc${st.done.includes(r.id) ? ' done' : ''}" data-rm="pick" data-id="${r.id}"><i>${svg(ROOM_ICO[r.id] || ICO.box)}</i><b>${esc(r.n)}</b>${st.done.includes(r.id) ? `<em>${svg(ICO.check)}</em>` : ''}</button>`).join('')}</div>
  <div class="rm-rule"><span>点房间里的东西调查，拿道具、找密码</span><button type="button" data-rm="rules">规则</button></div>
  <div class="rm-rules" data-rules hidden><p>你和 ${esc(ch)} 被关在一个房间里。点物件调查，有的会给你道具（进背包），有的要用道具或密码才能打开。凑齐线索后点门开锁。也可以打字行动，比如「翻翻抽屉」「输入密码 123」。卡住了就点「提示」。</p></div>
</div>`;
            api.say(api.rnd(['今天想被关在哪儿？', '我设计了几个房间，敢不敢进？', '密室嘛，我可不怕。']));
        }

        async function makeAI() {
            if (making) return;
            making = true;
            const btn = el.querySelector('[data-rm=ai]');
            if (btn) { el.querySelectorAll('.rm-go,.rm-rc').forEach(b => { b.disabled = true; }); btn.classList.add('busy'); btn.innerHTML = `<span class="ga-dots"><i></i><i></i><i></i></span><span>${esc(ch)} 正在布置房间</span>`; }
            api.think(); api.turn('ta');
            const o = await api.aiJSON(`请设计一个能在几分钟内解开的小密室，你和对方一起被关在里面。场景温和有趣，不要血腥恐怖。要求：
1. 4~5 个可调查的物件，每个物件 t 是调查后看到的内容（要写出具体的数字或文字线索）。
2. 线索链：至少一个物件给出道具（give），另一个物件需要这个道具才能调查（need，nt 是缺道具时的描述）；可以有一个物件带自己的密码锁（lock 为密码，lt 为上锁时的描述），开了以后给出道具或线索。
3. 出口：要么门是密码锁（code，3~4 位数字，必须能从物件的线索里推出来），要么需要某个道具开门（needDoor，必须是某个物件 give 的道具）。
4. ta 是你看到这个物件时说的一句话（15字内，用你的口吻，可以吐槽）。hints 是由浅到深的提示，条件写 "!物件id" 表示还没看过这个物件时给这条，最后一条条件为空、直接点破答案。
输出 JSON：{"n":"房间名","intro":"开场描述，60字内","say":"你的开场白，20字内","door":"门的样子","code":"749","needDoor":"","win":"开门那一刻的描述","o":[{"id":"英文短id","n":"物件名","t":"调查结果","give":"","f":"","need":"","nt":"","lock":"","lt":"","ta":""}],"hints":[["!clock","提示"],["","最后的提示"]]}`, null, { maxTokens: 1400, quiet });
            if (!api.alive()) return;
            making = false;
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
            clearTimeout(winTimer);
            R = { r: room, items: [], flags: new Set(), seen: new Set(), open: new Set(), tried: new Set(), steps: 0, hints: 0, wrong: 0, over: false, busy: false, mode: null, code: '', t0: Date.now(), log: [], fresh: '' };
            st.play++; saveSt();
            el.classList.add('rm-fit');
            el.innerHTML = `<div class="rm-play">
  <div class="rm-note" data-note></div>
  <div class="rm-scene" data-scene></div>
  <div class="rm-dock" data-dock>
    <div class="rm-bagrow"><span class="rm-baglab">背包</span><div class="rm-bag" data-bag></div>
      <button type="button" class="rm-ib" data-rm="type" aria-label="打字行动">${svg(ICO.kbd)}<span>打字</span></button>
      <button type="button" class="rm-ib" data-rm="hint" aria-label="提示">${svg(ICO.bulb)}<span>提示</span></button>
      <button type="button" class="rm-ib ghost" data-rm="quit" aria-label="放弃">${svg(ICO.flag)}<span>放弃</span></button></div>
    <div class="rm-in" data-inrow hidden><input type="text" maxlength="60" enterkeyhint="send" autocomplete="off" data-q placeholder="想做什么？比如：翻翻抽屉"><button type="button" class="ga-btn rm-send" data-rm="send">行动</button></div>
  </div>
</div>`;
            api.sub('ta', room.n + (room.ai ? ' · 现编' : ''));
            api.sub('me', '');
            api.turn('me');
            note('scene', room.intro || '你们被锁在了这个房间里。');
            drawScene(); drawBag(); stepInfo();
            api.say(room.say || api.rnd(L.open));
            const body = el.closest('.ga-body');
            if (body && body.clientHeight > 600) showType(true);
            el.querySelector('[data-q]').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
        }
        const has = x => !!x && (R.flags.has(x) || R.items.includes(x) || R.seen.has(x));
        const stepInfo = () => api.info('me', `第 ${R.steps} 步`);

        /* 场景：门 + 物件卡片 */
        function drawScene() {
            const sc = el.querySelector('[data-scene]');
            if (!sc || !R) return;
            if (R.mode) { drawLock(sc); return; }
            sc.classList.remove('locking');
            el.querySelector('.rm-play')?.classList.remove('locking');
            sc.innerHTML = `<div class="rm-grid">
  <button type="button" class="rm-door${R.over ? ' opened' : ''}" data-rm="door"><span class="rm-dimg">${doorSvg(!!R.r.code, R.over)}</span><b>门</b><small>${R.over ? '打开了' : R.r.code ? `${R.r.code.length} 位密码` : '要钥匙'}</small></button>
  ${R.r.o.map(x => {
                const locked = x.lock && !R.open.has(x.id);
                const needs = x.need && !R.items.includes(x.need) && R.tried.has(x.id);
                const seen = R.seen.has(x.id);
                return `<button type="button" class="rm-obj${seen ? ' seen' : ''}${R.fresh === x.id ? ' fresh' : ''}" data-rm="obj" data-id="${esc(x.id)}">
    <i>${svg(pickIco(OBJ, x.n, ICO.look))}</i><b>${esc(x.n)}</b>
    ${locked ? `<em class="rm-badge lk">${svg(ICO.lock)}</em>` : needs ? `<em class="rm-badge nd">${svg(ICO.lock)}</em>` : seen ? `<em class="rm-badge ok">${svg(ICO.check)}</em>` : '<em class="rm-badge q">?</em>'}
  </button>`;
            }).join('')}
</div>`;
            R.fresh = '';
        }
        /* 密码锁面板 */
        function drawLock(sc) {
            const isDoor = R.mode === 'door';
            const x = isDoor ? null : R.r.o.find(o => o.id === R.mode);
            const code = String(isDoor ? R.r.code : (x && x.lock) || '');
            const digits = /^\d+$/.test(code);
            const n = code.length || 4;
            sc.classList.add('locking');
            el.querySelector('.rm-play')?.classList.add('locking');
            sc.innerHTML = `<div class="rm-lock">
  <div class="rm-lk-h">${svg(ICO.lock)}<b>${esc(isDoor ? '门' : (x ? x.n : ''))} · ${n} 位密码</b><button type="button" class="rm-lk-x" data-rm="cancel" aria-label="取消">${svg(ICO.close)}</button></div>
  <div class="rm-slots" data-slots>${Array.from({ length: n }, (_, i) => `<span class="${R.code[i] ? 'on' : ''}">${esc(R.code[i] || '')}</span>`).join('')}</div>
  ${digits ? `<div class="rm-pad">${[1, 2, 3, 4, 5].map(d => `<button type="button" data-rm="key" data-k="${d}">${d}</button>`).join('')}<button type="button" class="fn" data-rm="del" aria-label="删除">${svg(ICO.del)}</button>${[6, 7, 8, 9, 0].map(d => `<button type="button" data-rm="key" data-k="${d}">${d}</button>`).join('')}<button type="button" class="go" data-rm="unlock">开</button></div>`
                : '<div class="rm-sub">在下面输入密码，点「开锁」</div>'}
</div>`;
            const row = el.querySelector('[data-inrow]');
            if (row) row.hidden = digits ? true : false;
        }
        function drawBag() {
            const b = el.querySelector('[data-bag]');
            if (!b) return;
            const slots = Math.max(3, R.items.length);
            b.innerHTML = Array.from({ length: slots }, (_, i) => {
                const it = R.items[i];
                return it ? `<span class="rm-it${R.newItem === it ? ' new' : ''}" title="${esc(it)}">${svg(pickIco(ITEM, it, ICO.box))}<small>${esc(it)}</small></span>` : '<span class="rm-it empty"></span>';
            }).join('');
            R.newItem = '';
        }
        /* 旁白卡：显示最新发现；点「记录」可以看全部 */
        const NOTE_IC = { scene: ICO.look, find: ICO.look, item: ICO.gift, lock: ICO.lock, hint: ICO.bulb, sys: ICO.look, bad: ICO.lock, win: ICO.check };
        function note(kind, text, act) {
            R.log.push({ kind, text, act: act || '' });
            const n = el.querySelector('[data-note]');
            if (!n) return;
            n.className = 'rm-note k-' + kind;
            void n.offsetWidth;
            n.classList.add('pop');
            n.innerHTML = `<i>${svg(NOTE_IC[kind] || ICO.look)}</i><div class="rm-nt">${act ? `<small>${esc(act)}</small>` : ''}<p>${esc(text)}</p></div>${R.log.length > 1 ? `<button type="button" class="rm-logb" data-rm="log" aria-label="记录">${svg(ICO.list)}</button>` : ''}`;
        }
        function showLog() {
            const n = el.querySelector('[data-note]');
            if (!n || !R) return;
            if (n.classList.contains('all')) { const l = R.log[R.log.length - 1]; R.log.pop(); note(l.kind, l.text, l.act); return; }
            n.className = 'rm-note all';
            n.innerHTML = `<div class="rm-hist">${R.log.map(l => `<div class="k-${l.kind}">${l.act ? `<small>${esc(l.act)}</small>` : ''}${esc(l.text)}</div>`).join('')}</div><button type="button" class="rm-logb on" data-rm="log" aria-label="收起记录">${svg(ICO.close)}</button>`;
            const h = n.querySelector('.rm-hist'); h.scrollTop = h.scrollHeight;
        }
        function step() { R.steps++; stepInfo(); }
        function showType(on) {
            R.typing = on;
            const row = el.querySelector('[data-inrow]'), b = el.querySelector('[data-rm=type]');
            if (row) row.hidden = !on;
            if (b) b.classList.toggle('on', on);
        }
        function setMode(m) {
            R.mode = m; R.code = '';
            const inp = el.querySelector('[data-q]'), row = el.querySelector('[data-inrow]');
            if (row) row.hidden = !R.typing;
            if (m) { inp.placeholder = '输入密码'; el.querySelector('[data-rm=send]').textContent = '开锁'; }
            else { inp.placeholder = '想做什么？比如：翻翻抽屉'; el.querySelector('[data-rm=send]').textContent = '行动'; }
            drawScene();
        }
        function setBusy(b) { R.busy = b; api.turn(b ? 'ta' : 'me'); el.querySelectorAll('[data-dock] button,[data-dock] input,[data-scene] button').forEach(x => { x.disabled = b; }); }
        function flash(id) { const b = el.querySelector(`[data-rm=obj][data-id="${id}"]`) || (id === 'door' && el.querySelector('[data-rm=door]')); if (b) { b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); } }
        function shake() { const s = el.querySelector('[data-slots]'); if (s) { s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); } }

        function examine(id) {
            const x = R.r.o.find(o => o.id === id);
            if (!x || R.over) return;
            step(); flash(id);
            const act = '调查「' + x.n + '」';
            if (x.need && !R.items.includes(x.need)) { R.tried.add(x.id); note('bad', x.nt || `需要「${x.need}」。`, act); api.say(api.rnd(L.need)); drawScene(); return; }
            if (x.lock && !R.open.has(x.id)) { note('lock', x.lt || `「${x.n}」上了锁。`, act); api.say(`这个要密码，${R.flags.size ? '线索里找找？' : '先找找线索吧。'}`); setMode(x.id); return; }
            if (R.seen.has(x.id) && !x.give) { note('find', x.t, act); api.say(api.rnd(L.seen)); return; }
            reveal(x, act);
        }
        function reveal(x, act) {
            const first = !R.seen.has(x.id);
            R.seen.add(x.id);
            if (x.f) R.flags.add(x.f);
            let t = x.t;
            if (x.give && !R.items.includes(x.give)) { R.items.push(x.give); R.newItem = x.give; t += `\n得到道具「${x.give}」`; drawBag(); note('item', t, act); }
            else note('find', t, act);
            api.say(first && x.ta ? x.ta : api.rnd(L.seen));
            R.fresh = x.id;
            if (R.mode) { R.mode = null; setMode(null); } else drawScene();
        }
        function door() {
            if (R.over) return;
            step(); flash('door');
            if (R.r.code) { note('lock', R.r.door, '去开门'); setMode('door'); api.say('密码是多少来着？'); return; }
            if (R.items.includes(R.r.needDoor)) { note('win', `用「${R.r.needDoor}」开门……`, '去开门'); win(); return; }
            note('bad', R.r.door || `需要「${R.r.needDoor}」。`, '去开门');
            api.say(api.rnd(L.need));
        }
        function tryCode(code) {
            code = String(code).replace(/\s/g, '');
            const target = R.mode;
            step();
            const act = '输入密码 ' + code;
            if (target === 'door') {
                if (code.toLowerCase() === String(R.r.code).toLowerCase()) { R.mode = null; setMode(null); note('win', '咔哒——密码对了！', act); win(); return; }
            } else {
                const x = R.r.o.find(o => o.id === target);
                if (x && code.toLowerCase() === String(x.lock).toLowerCase()) { R.open.add(x.id); R.mode = null; setMode(null); reveal(x, act + ' · 锁开了'); return; }
            }
            R.wrong++;
            note('bad', '密码不对，锁纹丝不动。', act);
            api.say(R.wrong >= 3 ? '要不……点一下提示？' : api.rnd(L.bad));
            R.code = '';
            if (R.mode) { drawScene(); shake(); }
        }
        function key(k) {
            if (!R || !R.mode) return;
            const code = String(R.mode === 'door' ? R.r.code : R.r.o.find(o => o.id === R.mode)?.lock || '');
            if (R.code.length >= code.length) return;
            R.code += k;
            const sl = el.querySelectorAll('[data-slots] span');
            sl.forEach((s, i) => { s.textContent = R.code[i] || ''; s.classList.toggle('on', !!R.code[i]); });
            if (R.code.length === code.length) setTimeout(() => { if (R && R.mode && R.code.length === code.length) tryCode(R.code); }, 220);
        }

        async function action(t) {
            // 直接说密码
            const m = t.match(/([0-9]{2,8})/);
            if (m) {
                const code = m[1];
                if (R.r.code && code === R.r.code) { R.mode = 'door'; tryCode(code); return; }
                const lockObj = R.r.o.find(x => x.lock && !R.open.has(x.id) && code === x.lock);
                if (lockObj) { R.mode = lockObj.id; tryCode(code); return; }
                const locked = R.r.o.find(x => x.lock && !R.open.has(x.id) && R.seen.has(x.id)) || R.r.o.find(x => x.lock && !R.open.has(x.id));
                if (!R.r.code && !locked) { step(); note('sys', '这里好像没有要输密码的地方。', t); return; }
                R.mode = R.r.code ? 'door' : locked.id;
                tryCode(code); return;
            }
            // 提到了物件或门
            const hit = R.r.o.find(x => t.includes(x.n) || (x.n.length >= 2 && t.includes(x.n.slice(-2))) || (x.n.length >= 2 && t.includes(x.n.slice(0, 2))));
            if (hit) { examine(hit.id); return; }
            if (/门|出口|出去/.test(t)) { door(); return; }
            // 交给 TA 说一句
            step();
            setBusy(true); api.think();
            const state = `房间：${R.r.n}。物件：${R.r.o.map(x => x.n + (R.seen.has(x.id) ? '(已看：' + x.t + ')' : '')).join('；')}。门：${R.r.door}。已有道具：${R.items.join('、') || '无'}。`;
            const o = await api.aiJSON(`你们在玩密室逃脱。${state}\n对方想：「${t}」。如果这个行动其实是在调查某个物件，obj 填那个物件名，否则留空。say 用你的口吻回应一句（25字内，可以吐槽或给点方向，但不要直接说出密码）。\n输出 JSON：{"obj":"","say":"..."}`, null, { maxTokens: 160, quiet });
            if (!api.alive() || !R) return;
            setBusy(false);
            if (o == null) quiet = true;
            const obj = o && typeof o.obj === 'string' && o.obj.trim() ? R.r.o.find(x => x.n === o.obj.trim() || o.obj.includes(x.n)) : null;
            const say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 60) : '';
            if (obj) { R.steps--; examine(obj.id); return; }
            note('sys', '没有什么特别的发现。', t);
            api.say(say || api.rnd(L.nothing));
        }

        function hint() {
            if (!R || R.over) return;
            const h = R.r.hints.find(([c]) => !c || (c[0] === '!' ? !has(c.slice(1)) : false));
            const text = h ? h[1] : R.r.hints[R.r.hints.length - 1]?.[1] || '再四处看看吧。';
            R.hints++; st.hints++; saveSt();
            note('hint', text, `提示 · 第 ${R.hints} 次`);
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

        const timeStr = () => { const sec = Math.round((Date.now() - R.t0) / 1000); return (sec >= 60 ? Math.floor(sec / 60) + ' 分 ' : '') + (sec % 60) + ' 秒'; };
        async function win() {
            R.over = true;
            st.win++; if (!R.r.ai && !st.done.includes(R.r.id)) st.done.push(R.r.id);
            saveSt();
            api.turn(null);
            lockAll();
            drawScene();
            const r = R.r, steps = R.steps, hints = R.hints, ts = timeStr();
            winTimer = setTimeout(() => {
                if (!api.alive()) return;
                api.result({ win: true, title: '逃出来了！', sub: `${steps} 步 · ${hints} 次提示 · ${ts}`, html: `<div class="ga-g-room rm-rs"><i>${svg(ICO.check)}</i><p>${esc(r.win)}</p></div>`, again: home, againText: '再来一间' });
            }, 900);
            api.think();
            const t = await api.ai(`你们刚刚一起逃出了密室「${r.n}」，一共 ${steps} 步，用了 ${hints} 次提示。用你的口吻说一句庆祝或调侃对方的话，25字以内。`, { maxTokens: 90, quiet: true });
            if (!api.alive()) return;
            api.say(t || api.rnd(L.win));
        }
        function lockAll() { const row = el.querySelector('[data-dock]'); if (row) row.hidden = true; }
        function quit() {
            const b = el.querySelector('[data-rm=quit]');
            if (!quitArm) {
                quitArm = 1; b.classList.add('arm'); b.querySelector('span').textContent = '确定？';
                clearTimeout(quitTimer);
                quitTimer = setTimeout(() => { quitArm = 0; if (b.isConnected) { b.classList.remove('arm'); b.querySelector('span').textContent = '放弃'; } }, 3000);
                return;
            }
            quitArm = 0; clearTimeout(quitTimer);
            R.over = true; R.mode = null;
            const ans = R.r.hints.slice(-2).map(h => h[1]).join(' ');
            note('sys', '答案：' + ans, '放弃');
            api.turn(null); lockAll(); drawScene();
            el.querySelectorAll('[data-scene] button').forEach(x => { x.disabled = true; });
            api.result({ win: false, title: '没逃出去', sub: `${R.steps} 步 · ${R.hints} 次提示 · ${timeStr()}`, html: `<div class="ga-g-room rm-rs"><i>${svg(ICO.bulb)}</i><p>${esc(ans)}</p></div>`, again: home, againText: '再来一间' });
            api.say(api.rnd(L.quit));
        }

        const onClick = e => {
            const b = e.target.closest('[data-rm]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.rm;
            if (a === 'ai') makeAI();
            else if (a === 'pick') play(ROOMS.find(r => r.id === b.dataset.id) || bankRoom());
            else if (a === 'rules') { const r = el.querySelector('[data-rules]'); r.hidden = !r.hidden; b.classList.toggle('on', !r.hidden); }
            else if (!R) return;
            else if (a === 'log') showLog();
            else if (R.over || R.busy) return;
            else if (a === 'obj') { if (R.mode) setMode(null); examine(b.dataset.id); }
            else if (a === 'door') { if (R.mode) setMode(null); door(); }
            else if (a === 'key') key(b.dataset.k);
            else if (a === 'del') { R.code = R.code.slice(0, -1); key(''); }
            else if (a === 'unlock') { if (R.code) tryCode(R.code); else shake(); }
            else if (a === 'send') submit();
            else if (a === 'type') { showType(!R.typing); if (R.typing) el.querySelector('[data-q]').focus(); }
            else if (a === 'cancel') setMode(null);
            else if (a === 'hint') hint();
            else if (a === 'quit') quit();
        };
        el.addEventListener('click', onClick);
        home();
        return () => { clearTimeout(quitTimer); clearTimeout(winTimer); el.removeEventListener('click', onClick); R = null; };
    },
});
})();
