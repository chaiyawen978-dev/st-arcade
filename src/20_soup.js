// 游戏厅 · 海龟汤（v1.2 多人）：单人挑战（角色出题你猜）/ 你出题（角色们轮流问你）/ 多人合作（一位角色出题，你和其他角色一起猜）。
// 汤底只交给出题人：角色出题时汤底只在 JS 里，揭晓前从不渲染。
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
/* 每道题的分类和三级提示（方向 / 关键线索 / 接近答案） */
const CH = {
    lift: ['普通', ['和他的身体有关', '和电梯按钮的位置有关', '他太矮，只够得到 12 楼的按钮；下雨天可以用伞去按']],
    call: ['简单', ['他打电话是为了解决一个困扰', '和声音有关', '隔壁在打呼噜，他打电话把人吵醒，好趁安静先睡']],
    water: ['简单', ['男人身体有点小状况', '要水和被吓一跳，目的是一样的', '他在打嗝，被吓一下就好了']],
    twins: ['简单', ['双胞胎指的是两个人', '她们家那天出生的不止两个', '她们是三胞胎里的两个']],
    snow: ['普通', ['脚印的方向会骗人', '和他走路的方式有关', '他是倒着走出去的']],
    hair: ['简单', ['问题不在雨，也不在伞', '和他的头有关', '他是光头']],
    window: ['普通', ['他不是往楼下跳', '和他的职业有关', '他是擦窗工人，从窗外的吊篮跳进了屋里']],
    doctor: ['简单', ['医生和孩子是一家人', '医生不是爸爸', '医生是孩子的妈妈']],
    light: ['简单', ['司机这时没在工作', '他没有开车', '他是走路的行人']],
    barber: ['普通', ['镇上只有这两位理发师', '理发师自己也要理发', '他们互相剪头，整齐的发型出自乱发那位之手']],
    three: ['普通', ['人数没你想的那么多', '有人既是妈妈又是女儿', '外婆、妈妈、女儿三代人，一共三个']],
    bday: ['普通', ['和他出生的日子有关', '那一天不是每年都有', '他生在 2 月 29 日']],
    chess: ['普通', ['他们没有互相下', '他们的对手是别人', '两人各自和不同的人下棋']],
    ladder: ['普通', ['想想船会不会动', '船和水面的关系', '船随着水一起浮上来了']],
    fridge: ['普通', ['冰箱在这里不是用来降温的', '外面实在太冷了', '冰箱比外面暖和，防止食物冻住']],
    dark: ['普通', ['她不需要光', '她用别的方式读书', '她看不见，读的是盲文书']],
    goal: ['简单', ['进球的人确实不是男人', '和比赛的性质有关', '这是一场女子足球比赛']],
    hand: ['普通', ['她们离得很近', '信根本不需要邮寄', '她直接把信放进身边那个人的书包里']],
};
const MORE = [
    { id: 'bus', c: '简单', t: '让座', q: '公交车上，小李看到一位女士站着，赶紧起身让座，女士却生气地瞪了他一眼。为什么？', a: '那位女士并没有怀孕，只是有点胖。小李把她当成孕妇让座，让她很尴尬。',
      k: [['怀孕', '孕妇'], ['胖', '没怀孕', '误会']], h: ['想想小李为什么特意给她让座', '小李把她当成了需要照顾的人', '他以为她怀孕了，其实她没有'] },
    { id: 'sleep', c: '简单', t: '七天没睡', q: '一个人整整七天没有睡觉，却一点也不困，精神特别好。为什么？', a: '他晚上都睡了，只是白天没睡而已。',
      k: [['晚上', '夜里', '夜间', '夜晚']], h: ['注意「没有睡觉」说的是什么时候', '他的作息很正常', '他只是白天不睡，晚上照常睡'] },
    { id: 'tea', c: '简单', t: '一杯茶', q: '男人发现茶里有只苍蝇，让服务员换一杯。新茶端来，他尝了一口就说：「这还是刚才那杯！」他怎么知道的？', a: '他之前已经往茶里加了糖。服务员只是捞掉苍蝇端回来，他一尝是甜的就知道了。',
      k: [['糖', '甜']], h: ['和味道有关', '发现苍蝇之前，他对茶做过一件事', '他早就加了糖，「新茶」却是甜的'] },
    { id: 'truck', c: '简单', t: '卡住的卡车', q: '一辆大卡车卡在桥洞下面，进退不得，大人们想了半天办法。路过的小孩说了一句话，问题马上解决了。他说了什么？', a: '「把轮胎放掉一点气。」轮胎瘪一点，车就矮了，可以开出来。',
      k: [['轮胎', '车胎', '轮子'], ['气', '放气', '漏气']], h: ['想想怎么让卡车变矮', '办法和轮子有关', '给轮胎放掉一点气'] },
    { id: 'letter', c: '普通', t: '空白信', q: '每个月她都会收到一封远方寄来的信，信里只有一张白纸，一个字都没有。可她每次收到都很开心。为什么？', a: '她和远方的家人约好：寄来一张白纸，就代表「我一切都好」，不用写字也能报平安。',
      k: [['平安', '都好', '没事', '安全'], ['约好', '约定', '暗号', '代表']], h: ['信的内容不重要，重要的是什么', '这是她们之间的约定', '白纸就代表「我一切平安」'] },
    { id: 'shoe', c: '普通', t: '一只鞋', q: '火车开动时，女人的一只新鞋掉出了窗外。她想了想，把另一只也扔了出去。为什么？', a: '只剩一只鞋对她没用了。把另一只也扔下去，捡到的人就能凑成一双穿。',
      k: [['一双', '凑', '成对', '配'], ['捡', '别人', '路人']], h: ['她是在为别人着想', '只有一只鞋是没用的', '让捡到的人能凑成一双'] },
    { id: 'gas', c: '普通', t: '砸窗的奶奶', q: '半夜，一位老奶奶拿砖头砸碎了邻居家的窗户。第二天，邻居一家却提着礼物来感谢她。为什么？', a: '她闻到邻居家煤气泄漏，敲门没人应，就砸窗通风、把人叫醒，救了一家人。',
      k: [['煤气', '燃气', '泄漏', '中毒'], ['救', '通风', '叫醒']], h: ['老奶奶是在帮忙', '她闻到了奇怪的味道', '邻居家煤气泄漏，砸窗是为了救人'] },
    { id: 'bridge', c: '普通', t: '过桥', q: '桥中间有个哨兵，每 5 分钟出来看一次，看到有人过桥就赶回去。走完这座桥要 6 分钟，可还是有人顺利过去了。怎么做到的？', a: '他先往前走将近 5 分钟，在哨兵出来前转身往回走。哨兵以为他是从对面来的，就把他「赶回」了对面——正是他要去的方向。',
      k: [['转身', '往回', '回头', '反方向', '倒着'], ['赶回', '赶走', '对面', '以为']], h: ['利用哨兵的规则', '让哨兵以为他在往反方向走', '走到快一半时转身，被哨兵「赶回」了对岸'] },
    { id: 'monopoly', c: '普通', t: '破产', q: '一个男人把他的车推到一家酒店门口，马上就知道自己破产了。为什么？', a: '他在玩大富翁，他的棋子是一辆小车，停在了别人盖了酒店的格子上，付不起钱就破产了。',
      k: [['大富翁', '游戏', '桌游', '棋盘', '地产'], ['棋子', '格子', '玩']], h: ['这件事没发生在真的马路上', '他在玩一个游戏', '大富翁：小车棋子停在了别人的酒店上'] },
    { id: 'stamp', c: '普通', t: '烧邮票', q: '一个收藏家花大价钱买下一枚珍贵的邮票，当场就把它烧了，还很高兴。为什么？', a: '这种邮票世上只有两枚，他手里已经有一枚。烧掉另一枚，他那枚就成了独一无二的，价值翻了好几倍。',
      k: [['两枚', '另一枚', '已经有', '一对'], ['唯一', '独一无二', '孤品', '值钱', '升值']], h: ['他算的是一笔账', '他手里还有一枚一样的', '世上只剩他那一枚，更值钱了'] },
    { id: 'fish', c: '困难', t: '罗密欧与朱丽叶', q: '罗密欧和朱丽叶一动不动地躺在地上，旁边是一滩水和一地碎玻璃，屋里的猫正舔着爪子。发生了什么？', a: '罗密欧和朱丽叶是两条金鱼。猫打翻了鱼缸，鱼缸摔碎，金鱼离开了水。',
      k: [['鱼', '金鱼'], ['鱼缸', '打翻', '撞翻', '碰倒']], h: ['罗密欧和朱丽叶不是人', '碎玻璃原来是一个容器', '它们是金鱼，猫打翻了鱼缸'] },
    { id: 'diver', c: '困难', t: '山火里的潜水员', q: '一场山火被扑灭后，人们在烧焦的树林里发现一个穿着潜水服的人。附近根本没有海。怎么回事？', a: '救火飞机去湖里取水时，把正在湖里潜水的人一起兜了上来，倒在了火场上。',
      k: [['飞机', '直升机', '取水', '吊桶', '水桶'], ['湖', '水库', '潜水', '兜']], h: ['他是从天上来的', '和灭火的方式有关', '救火飞机从湖里取水，把潜水员也兜了上来'] },
    { id: 'ward', c: '困难', t: '周五的病房', q: '医院里有一间病房，每周五早上都会有病人突然去世，医生查了很久也找不到原因。最后发现了什么？', a: '每周五早上清洁工来打扫，会拔掉呼吸机的插头，插上吸尘器。',
      k: [['清洁工', '保洁', '打扫', '吸尘'], ['插头', '拔', '电源', '呼吸机']], h: ['和每周固定出现的人有关', '问题出在电上', '清洁工拔了呼吸机的插头去插吸尘器'] },
    { id: 'match', c: '困难', t: '半根火柴', q: '沙漠里，一个男人倒在地上，手里紧紧握着半根火柴，四周没有任何脚印。为什么？', a: '他和同伴乘热气球遇险，必须有人跳下去减轻重量。大家用火柴抽签，他抽到了短的那根。',
      k: [['热气球', '气球', '飞'], ['抽签', '短', '减重', '跳下']], h: ['他是从空中下来的', '火柴是用来做决定的', '热气球超重，用火柴抽签，他抽中了短的'] },
    { id: 'pack', c: '困难', t: '背包', q: '荒野里有个人死了，背上背着一个没打开的包，周围什么都没有。发生了什么？', a: '他在跳伞，背上的包是降落伞，没有打开。',
      k: [['降落伞', '跳伞', '伞包', '伞'], ['没打开', '打不开', '失灵', '没开']], h: ['他是从高处下来的', '包里的东西本来能救他', '那个包是降落伞，没打开'] },
    { id: 'music', c: '困难', t: '音乐停了', q: '音乐停了，女人也死了。为什么？', a: '她是马戏团里蒙着眼走钢丝的演员，靠音乐判断走到了哪里。音乐提前停了，她以为到头了，一步踩空。',
      k: [['钢丝', '走钢丝', '杂技', '马戏'], ['蒙眼', '看不见', '靠音乐', '判断']], h: ['她在表演', '她看不见，全靠音乐判断位置', '蒙眼走钢丝，音乐提前停了，她踩空了'] },
    { id: 'turtle', c: '恐怖', t: '海龟汤', q: '男人在海边的餐厅点了一碗海龟汤，只喝了一口就放下勺子，哭了起来。那天晚上，他再也没有回家。为什么？', a: '多年前他遭遇海难，漂在荒岛上快饿死时，同伴端给他一碗「海龟汤」。如今尝到真正的海龟汤，他才明白当年喝的根本不是海龟……也明白了那位没能回来的同伴去了哪里。',
      k: [['海难', '荒岛', '漂流', '遇难'], ['不是海龟', '味道不一样', '当年', '以前喝过'], ['同伴', '人肉', '人']], h: ['他以前喝过「海龟汤」', '当年那碗汤的味道和这碗不一样', '海难时同伴给他喝的「海龟汤」根本不是海龟'] },
    { id: 'lighthouse', c: '恐怖', t: '灯塔', q: '灯塔看守人晚上早早关了灯去睡觉。第二天早上看到报纸，他整个人都崩溃了。为什么？', a: '他关灯之后，夜里一艘船看不到灯塔，撞上礁石沉了，报纸登的就是这条新闻。',
      k: [['灯塔', '关灯', '灯'], ['船', '沉', '撞', '触礁']], h: ['和他的工作有关', '他关掉的那盏灯很重要', '没有灯塔的光，一艘船撞上礁石沉了'] },
    { id: 'lick', c: '恐怖', t: '舔手', q: '女孩一个人在家，夜里害怕，就把手垂到床边，感觉到熟悉的舌头舔了舔她的手，她安心睡着了。第二天早上，她在浴室镜子上看到一行字。写的是什么？', a: '「人也会舔手。」昨晚舔她手的根本不是她的狗，而是藏在床底下的人。',
      k: [['人也会', '不是狗', '人舔'], ['床底', '床下', '藏']], h: ['她以为舔手的是她养的宠物', '屋里还有别人', '镜子上写着「人也会舔手」——床下藏着人'] },
    { id: 'clown', c: '恐怖', t: '小丑雕像', q: '保姆给孩子的父母打电话：「孩子睡了。我能把客厅那个小丑雕像用布盖上吗？它一直盯着我。」父母一听，让她马上抱着孩子出门报警。为什么？', a: '家里根本没有小丑雕像。那是一个打扮成小丑、一动不动站在客厅里的陌生人。',
      k: [['没有雕像', '没有小丑', '不是雕像', '根本没有'], ['人', '陌生人', '活的', '真人']], h: ['父母很清楚家里有什么', '家里根本没有这件东西', '那个「雕像」是一个站着不动的活人'] },
    { id: 'corners', c: '恐怖', t: '四个角', q: '暴风雪夜，四个登山队员躲进一间空木屋。为了不睡着，每人站一个墙角，轮流沿墙跑到下一个角拍醒下一个人，一整夜都没断过。天亮后，他们却吓坏了。为什么？', a: '四个人这样轮流跑，第四个人跑到下一个角时那里是空的，游戏本该停下。一整夜都没断，说明那个空角落里一直有「第五个人」。',
      k: [['五个', '第五', '多一个', '多了一个'], ['空', '停', '不可能', '没人']], h: ['算一算这个游戏需要几个人', '四个人不可能一直不断', '必须有第五个人，可屋里只有他们四个'] },
    { id: 'windows', c: '恐怖', t: '画像', q: '一个人在山里迷路，找到一间小屋过夜。墙上挂满了人像画，画里的人好像都在盯着他，他一夜没睡好。天亮后他才发现，那些根本不是画。是什么？', a: '那些是窗户。昨晚盯着他看的，是窗外一张张真实的脸。',
      k: [['窗户', '窗'], ['外面', '窗外', '真人', '脸', '人']], h: ['那些「画」白天看起来不一样', '它们能让人看到外面', '都是窗户，昨晚是窗外的人在看他'] },
    { id: 'backseat', c: '恐怖', t: '闪灯的卡车', q: '深夜，女人独自开车回家。后面一辆卡车一直跟着她，还不停闪大灯，她吓坏了。到家后卡车司机冲过来，她却连声向司机道谢。为什么？', a: '卡车司机从高处看到她车后座藏着一个拿刀的人。每次那人要起身，他就闪大灯照过去吓住他，一路护送她到家。',
      k: [['后座', '车里', '藏', '后面有人'], ['闪', '照', '吓', '保护', '提醒']], h: ['卡车司机是好人', '危险就在她自己的车上', '后座藏着人，司机闪灯是为了吓住他'] },
];
SOUPS.forEach(s => { const x = CH[s.id]; if (x) { s.c = x[0]; s.h = x[1]; } });
SOUPS.push(...MORE);

const CATS = ['简单', '普通', '困难', '恐怖'];
const HL = ['方向', '关键线索', '接近答案'];
const MODES = { solo: '单人挑战', host: '你出题', coop: '多人合作' };
const ANS4 = ['是', '不是', '不重要', '无法确定'];
const STAMP = { 是: 'a0', 不是: 'a1', 不重要: 'a2', 接近了: 'a3', 无法确定: 'a4' };
const L = {
    open: ['我这有一碗汤，你来尝尝？', '准备好了吗？只能问是不是哦。', '这碗汤我熬了好久，猜猜看。'],
    是: ['嗯，方向对了。', '是的，继续。', '有点意思。', '对。'],
    不是: ['想歪了。', '不对哦。', '不是这样。', '换个方向。'],
    不重要: ['这个不重要。', '跟这个没关系。', '别在这上面纠结。'],
    无法确定: ['这个说不准。', '汤底里没提到这个。', '不好说，换个问法？'],
    接近了: ['哎，很接近了！', '快摸到边了。', '再大胆一点。'],
    win: ['……被你猜到了。', '对，就是这样！你好厉害。', '答对了，这碗汤你喝明白了。'],
    miss: ['还差一点，再问问看？', '不太对，关键的地方没说到。', '不是这样哦。'],
    close: ['沾边了，但还差关键的一块。', '方向对了，再具体一点。'],
    peek: ['这就放弃啦？汤底给你。', '好吧好吧，揭晓答案。', '下次再坚持一下嘛。'],
    ask: ['让我想想……', '我来问一个。', '嗯……'],
    got: ['我猜到了！', '是不是这样？', '我有个大胆的想法。'],
    solved: ['嘿嘿，被我猜中了吧。', '这碗汤我喝明白了。', '不难嘛。'],
    lost: ['好吧，这碗我认输。', '原来是这样！想不到。', '你这题出得也太刁钻了。'],
};
const GENQ = ['这件事和钱有关吗？', '有人受伤或者去世了吗？', '主角是故意这么做的吗？', '这件事发生在晚上吗？', '还有别的人参与吗？', '和主角的职业有关吗？', '主角身体有什么特殊情况吗？', '汤面里有东西不是它看起来的样子吗？', '和天气有关吗？', '有动物参与吗？', '主角事后后悔了吗？', '和时间有关吗？', '是一场误会吗？', '主角认识对方吗？', '这件事发生在室内吗？', '有人在说谎吗？'];

/* 判定的规范化 */
function normA(a) {
    a = String(a || '').trim();
    if (/接近|差不多|快了|是也不是|部分/.test(a)) return '接近了';
    if (/无法确定|不确定|不知道|说不准|不好说|无法判断/.test(a)) return '无法确定';
    if (/^(不是|否|不对|错)/.test(a)) return '不是';
    if (/无关|不重要|没关系|不相关/.test(a)) return '不重要';
    if (/^(是|对|yes)/i.test(a)) return '是';
    return '';
}
const hasAny = (t, arr) => (arr || []).some(w => w && t.includes(w));
const STOPB = new Set(['什么', '为什么', '是不', '不是', '是因', '因为', '有关', '关吗', '这个', '那个', '他们', '她们', '一个', '是否', '是吗', '了吗', '的吗', '他是', '她是', '这件', '件事', '没有', '有没', '可以']);
function bigrams(t) {
    const s = String(t || '').replace(/[^\u3400-\u9fffA-Za-z0-9]/g, ' ');
    const out = new Set();
    s.split(/\s+/).forEach(w => { for (let i = 0; i + 1 < w.length; i++) { const b = w.substr(i, 2); if (!STOPB.has(b)) out.add(b); } });
    return out;
}
const overlap = (a, b) => { let n = 0; a.forEach(x => { if (b.has(x)) n++; }); return n; };
/* 没有 AI 时：按关键词判断 */
function localAsk(s, q) {
    const keyHits = (s.k || []).filter(g => hasAny(q, g)).length;
    const hy = hasAny(q, s.y || (s.k || []).flat()), hn = hasAny(q, s.n);
    if (keyHits >= 2) return '接近了';
    if (hy && !hn) return '是';
    if (hn && !hy) return '不是';
    if (hy && hn) return '接近了';
    const qb = bigrams(q), inA = overlap(qb, bigrams(s.a)), inQ = overlap(qb, bigrams(s.q));
    if (inA >= 2 && inA > inQ) return '接近了';
    if (inA >= 1 && inA > inQ) return '是';
    if (inQ) return '无法确定';
    return '不重要';
}
function localGuess(s, t) {
    const k = s.k || [];
    if (k.length) {
        const hit = k.filter(g => hasAny(t, g)).length;
        const need = Math.max(1, Math.ceil(k.length * 0.6));
        return { ok: hit >= need, close: hit > 0 && hit < need };
    }
    const ab = bigrams(s.a), n = overlap(bigrams(t), ab), r = n / Math.max(4, Math.min(ab.size, 14));
    return { ok: r >= 0.45, close: r >= 0.18 };
}
function keyList(k) {
    if (!Array.isArray(k)) return [];
    return k.map(x => Array.isArray(x) ? x.map(String).filter(Boolean) : [String(x)]).filter(x => x.length).slice(0, 5);
}
/* 没写提示的题（自制 / 现编）：从汤底自动生成三级提示 */
function autoHints(s) {
    const k = s.k || [];
    const a = String(s.a || '');
    const cut = Math.max(6, Math.round([...a].length * 0.45));
    return [
        k.length ? `真相里有 ${k.length} 个关键点，先想想故事里最反常的地方` : '先想想故事里最反常的地方，它为什么会发生',
        k.length ? `关键词：${k[0][0]}` : `汤底开头：「${[...a].slice(0, 4).join('')}…」`,
        [...a].slice(0, cut).join('') + '……',
    ];
}
const hintsOf = s => (Array.isArray(s.h) && s.h.length >= 3 ? s.h : autoHints(s)).slice(0, 3);

const ICON = '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 20.5h8"/><path d="M9 7.5c0-1.2 1.2-1.6 1.2-2.8M13.2 7.5c0-1.2 1.2-1.6 1.2-2.8"/>';
const IC = {
    spark: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15.5H5.5A1.5 1.5 0 0 1 4 18z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15.5h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.6.5 1 1.2 1 2v.5h4.4V15.5c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    pen: '<path d="M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16 4 20z"/><path d="M14 7l3 3"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
    chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4V16A2.5 2.5 0 0 1 4 13.5z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
};
/* 开始页舞台：一碗冒热气的汤（银灰） */
const STAGE = `<svg viewBox="0 0 240 150" class="sp-art" aria-hidden="true">
  <ellipse cx="120" cy="132" rx="78" ry="8" fill="#d9dbe1"/>
  <path d="M174 70l34-30" stroke="#b7bac3" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="210" cy="38" rx="9" ry="6" fill="#c9ccd3" transform="rotate(-40 210 38)"/>
  <path d="M52 78h136a68 52 0 0 1-136 0z" fill="#fff" stroke="#cfd2d9" stroke-width="2"/>
  <path d="M70 112h100" stroke="#eceef2" stroke-width="2"/>
  <ellipse cx="120" cy="78" rx="68" ry="12" fill="#b9bdc7"/>
  <ellipse cx="120" cy="80" rx="58" ry="8" fill="#a9aeb9"/>
  <g class="sp-turtle"><ellipse cx="146" cy="78" rx="10" ry="4.5" fill="#7d828e"/><circle cx="158" cy="76.5" r="3" fill="#7d828e"/></g>
  <circle cx="98" cy="79" r="2" fill="#d6d9df"/><circle cx="110" cy="83" r="1.4" fill="#d6d9df"/>
  <g class="sp-steam" stroke="#b4b8c1" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M96 58c-7-8 7-12 0-22s6-12 0-20"/><path d="M120 54c-7-8 7-12 0-22s6-12 0-20"/><path d="M144 58c-7-8 7-12 0-22s6-12 0-20"/>
  </g>
  <g class="sp-qm"><circle cx="186" cy="20" r="13" fill="#2a2b30"/><text x="186" y="25.5" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">?</text></g>
</svg>`;

GA.reg({
    id: 'soup', name: '海龟汤', desc: '出题、提问、猜真相', icon: ICON, order: 20, group: 'words',
    players: { min: 2, max: 6, note: '多人合作需要至少 2 位角色' },
    mount(el, api) {
        const { esc, svg } = api;
        const chars = api.chars;
        const P = id => api.player(id) || (id === 'me' ? api.me : chars[0]);
        const nm = id => (P(id) || {}).name || 'TA';
        let st = api.store.get('st', null);
        if (!st || typeof st !== 'object') st = { play: 0, win: 0, peek: 0, done: [] };
        if (!Array.isArray(st.done)) st.done = [];
        if (!Array.isArray(st.hist)) st.hist = [];
        st.rot = st.rot | 0; st.hostN = st.hostN | 0; st.hostKeep = st.hostKeep | 0;
        let custom = api.store.get('custom', []);
        if (!Array.isArray(custom)) custom = [];
        const saveSt = () => api.store.set('st', st);
        const cfg = Object.assign({ mode: 'solo', cat: '全部' }, api.store.get('cfg', {}));
        if (!MODES[cfg.mode] || (cfg.mode === 'coop' && chars.length < 2)) cfg.mode = 'solo';
        const saveCfg = () => api.store.set('cfg', cfg);
        let quiet = false; // AI 失败过一次后，兜底不再反复弹提示
        let g = null;      // 当前这碗汤
        let last = 'bank'; // 上一碗怎么来的，「再来一碗」沿用
        let armKey = '', armT = 0, making = false, timers = [];
        const later = (fn, ms) => { const t = setTimeout(() => { timers = timers.filter(x => x !== t); fn(); }, ms); timers.push(t); };
        const solved = () => SOUPS.filter(s => st.done.includes(s.id)).length;
        const pool = () => {
            if (cfg.cat === '自制') return custom;
            return cfg.cat === '全部' ? SOUPS : SOUPS.filter(s => s.c === cfg.cat);
        };
        const aiJ = async (pid, task, ctx, max) => {
            const r = await api.aiJSONAs(pid, task, null, { maxTokens: max, quiet, ctx });
            if (r == null) quiet = true;
            return r;
        };
        const hostOf = mode => mode === 'host' ? 'me' : chars[st.rot % chars.length].id;
        const guessersOf = (mode, host) => mode === 'host' ? chars.map(p => p.id) : mode === 'coop' ? ['me', ...chars.filter(p => p.id !== host).map(p => p.id)] : ['me'];

        function seatsIdle() {
            api.turnP(null);
            api.players.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, ''); api.outP(p.id, false); });
            api.subP('me', `猜中 ${st.win} 碗`);
        }
        function seats() {
            if (!g) return seatsIdle();
            api.players.forEach(p => {
                if (p.id === g.host) { api.subP(p.id, '出题人'); api.infoP(p.id, ''); }
                else if (g.guessers.includes(p.id)) { const n = g.asked[p.id] || 0; api.subP(p.id, n ? `问了 ${n}` : '猜题'); api.infoP(p.id, ''); }
                else { api.subP(p.id, '旁观'); api.infoP(p.id, ''); }
            });
            const c = el.querySelector('[data-cnt]'); if (c) c.textContent = `第 ${g.total} 问`;
        }

        /* ---------- 开始页 ---------- */
        function home(noSay) {
            g = null; making = false; clearArm(); timers.forEach(clearTimeout); timers = [];
            el.classList.add('sp-fit');
            seatsIdle();
            const m = cfg.mode;
            const p = pool();
            const nCat = c => c === '全部' ? SOUPS.length : c === '自制' ? custom.length : SOUPS.filter(s => s.c === c).length;
            el.innerHTML = `<div class="sp-menu">
  <div class="sp-seg" role="tablist">${Object.keys(MODES).map(k => `<button type="button" class="${m === k ? 'on' : ''}${k === 'coop' && chars.length < 2 ? ' lock' : ''}" data-sp="mode" data-v="${k}">${MODES[k]}</button>`).join('')}</div>
  <div class="sp-stage">${STAGE}<span class="sp-chip">已解开 ${solved()} / ${SOUPS.length}</span><span class="sp-chip r">${esc(modeLine(m))}</span></div>
  <div class="sp-cats">${['全部', ...CATS, '自制'].map(c => `<button type="button" class="${cfg.cat === c ? 'on' : ''}" data-sp="cat" data-v="${c}">${c}<small>${nCat(c)}</small></button>`).join('')}</div>
  <div class="sp-mcs">
    ${m === 'host'
        ? `<button type="button" class="sp-mc dark" data-sp="write"><i>${svg(IC.pen)}</i><b>自己写一碗</b><span>写好汤面汤底</span></button>`
        : `<button type="button" class="sp-mc dark" data-sp="ai"><i>${svg(IC.spark)}</i><b>现熬一碗</b><span>${esc(nm(hostOf(m)))} 现编新题</span></button>`}
    <button type="button" class="sp-mc" data-sp="bank"><i>${svg(IC.book)}</i><b>${m === 'host' ? '题库挑一碗' : '题库来一碗'}</b><span>${cfg.cat === '全部' ? '' : esc(cfg.cat) + ' · '}${p.length} 道题</span></button>
  </div>
  <div class="sp-rule"><button type="button" data-sp="rules">规则</button><button type="button" data-sp="hist">记录</button><button type="button" data-sp="write">自制题 ${custom.length}</button></div>
  <div class="sp-rules" data-rules hidden><p>${rulesText(m)}</p></div>
  <div class="sp-rec">喝过 ${st.play} 碗 · 猜中 ${st.win} · 看汤底 ${st.peek} · 出题 ${st.hostN}</div>
</div>`;
            if (!noSay) api.sayAs(chars[0].id, api.rnd(L.open));
        }
        function modeLine(m) {
            if (m === 'host') return `你出题 · ${chars.length} 人来猜`;
            if (m === 'coop') return `${nm(hostOf(m))} 出题 · ${chars.length} 人一起猜`;
            return `${nm(hostOf(m))} 出题`;
        }
        function rulesText(m) {
            const a = '<em>是</em><em>不是</em><em>不重要</em><em>无法确定</em>';
            if (m === 'host') return `你来当出题人：你能看到汤面和汤底，角色们轮流提问，你用 ${a} 回答。TA 们想通了会直接猜真相，由你判定对不对。可以给提示，也可以随时公布汤底。`;
            if (m === 'coop') return `一位角色出题，你和其他角色一起猜。你问完一个问题，别的角色也会接着问；谁先说出真相，大家一起赢。每轮换一位出题人。`;
            return `${esc(nm(hostOf('solo')))} 出一碗汤（一个离奇的小故事），你来提问，TA 回答 ${a}（问到点子上会说<em>接近了</em>）。想通了点「猜汤底」，卡住了可以要三级提示，实在不行就「看汤底」。`;
        }
        function histView() {
            const r = el.querySelector('[data-rules]');
            if (!r) return;
            const rows = st.hist.slice(0, 20).map(h => `<li><b>${esc(h.t)}</b><span>${esc(h.m)} · ${esc(h.h)} 出题 · ${h.n} 问</span><em class="${h.ok ? 'ok' : ''}">${esc(h.r)}</em></li>`).join('');
            r.innerHTML = rows ? `<ul class="sp-hist">${rows}</ul>` : '<p>还没有记录，先喝一碗吧。</p>';
        }

        /* ---------- 自制题 ---------- */
        function writeView() {
            g = null; clearArm();
            el.classList.remove('sp-fit');
            el.innerHTML = `<div class="sp-menu sp-write">
  <div class="sp-fh"><b>自制海龟汤</b><span>只存在本地，出题时可以用</span></div>
  <div class="ga-card sp-form">
    <input type="text" maxlength="12" data-f="t" placeholder="题目名（可不填）">
    <textarea maxlength="200" rows="3" data-f="q" placeholder="汤面：一个离奇的小故事，以问句结尾"></textarea>
    <textarea maxlength="300" rows="3" data-f="a" placeholder="汤底：真相是什么"></textarea>
    <div class="sp-f3">${HL.map((x, i) => `<input type="text" maxlength="60" data-f="h${i}" placeholder="提示 ${i + 1} · ${x}（可不填）">`).join('')}</div>
    <div class="sp-ferr" data-ferr></div>
  </div>
  <div class="sp-fa"><button type="button" class="ga-btn ghost" data-sp="back">返回</button><button type="button" class="ga-btn" data-sp="save">保存</button></div>
  ${custom.length ? `<div class="sp-cl">${custom.map((s, i) => `<div class="sp-ci"><b>${esc(s.t)}</b><span>${esc(s.q)}</span><button type="button" class="ga-btn sm" data-sp="usec" data-i="${i}">出这碗</button><button type="button" class="sp-x" data-sp="delc" data-i="${i}" aria-label="删除">×</button></div>`).join('')}</div>` : ''}
</div>`;
        }
        function saveCustom() {
            const v = k => (el.querySelector(`[data-f=${k}]`)?.value || '').trim();
            const q = v('q'), a = v('a');
            const err = el.querySelector('[data-ferr]');
            if (q.length < 6 || a.length < 4) { err.textContent = '汤面和汤底都要写（汤面至少 6 个字）'; return; }
            const h = [v('h0'), v('h1'), v('h2')];
            const s = { id: 'u' + Date.now().toString(36), c: '自制', t: v('t') || q.replace(/[，。？！,.?!].*$/, '').slice(0, 6) || '自制汤', q, a, u: 1 };
            if (h.every(Boolean)) s.h = h;
            custom.unshift(s); custom = custom.slice(0, 50);
            api.store.set('custom', custom);
            api.toast('已保存');
            writeView();
        }

        function pickSoup() {
            const p = pool();
            if (!p.length) return null;
            const left = p.filter(s => !st.done.includes(s.id));
            return api.rnd(left.length ? left : p);
        }

        async function makeAI() {
            if (making) return;
            making = true; last = 'ai';
            const host = hostOf(cfg.mode === 'host' ? 'solo' : cfg.mode);
            const btn = el.querySelector('[data-sp=ai]');
            if (btn) { el.querySelectorAll('.sp-mc').forEach(b => { b.disabled = true; }); btn.classList.add('busy'); btn.querySelector('b').textContent = '熬汤中'; btn.querySelector('span').innerHTML = '<span class="ga-dots"><i></i><i></i><i></i></span>'; }
            api.thinkAs(host); api.turnP(host);
            const style = cfg.cat === '恐怖' ? '可以有点悬疑、细思极恐，但不要血腥细节' : cfg.cat === '困难' ? '难度高一点，真相要出人意料' : '不要血腥、不要死亡和暴力，可以温馨、好笑或有点小悬疑';
            const o = await aiJ(host, `你要给大家出一道原创的「海龟汤」推理题：汤面是一个离奇的小故事，汤底是合理又出人意料的真相。${style}。再列出猜中真相必须说到的 2~4 个关键点（每个给几个同义词），以及由浅到深的三级提示（方向、关键线索、接近答案）。
输出 JSON：{"t":"题目名，2~6字","q":"汤面，70字以内，以问句结尾","a":"汤底，100字以内","k":[["关键点","同义词"]],"h":["方向提示","关键线索","接近答案"]}`, '', 900);
            if (!api.alive() || !making) return;
            making = false;
            let s = null;
            if (o && typeof o.q === 'string' && typeof o.a === 'string' && o.q.trim().length > 6 && o.a.trim().length > 4) {
                const k = keyList(o.k);
                s = { id: 'ai', c: cfg.cat === '自制' || cfg.cat === '全部' ? '' : cfg.cat, t: String(o.t || '新汤').slice(0, 10), q: o.q.trim().slice(0, 160), a: o.a.trim().slice(0, 240), k, ai: 1 };
                if (Array.isArray(o.h) && o.h.filter(x => typeof x === 'string' && x.trim()).length >= 3) s.h = o.h.slice(0, 3).map(x => String(x).trim().slice(0, 60));
            } else {
                api.toast('没编出来，先从题库来一碗');
                s = pickSoup() || api.rnd(SOUPS);
            }
            play(s, cfg.mode === 'host' ? 'solo' : cfg.mode);
        }

        /* ---------- 对局 ---------- */
        function play(s, mode) {
            mode = mode || cfg.mode;
            if (mode === 'coop' && chars.length < 2) mode = 'solo';
            clearArm(); timers.forEach(clearTimeout); timers = [];
            const host = hostOf(mode);
            g = { s, mode, host, guessers: guessersOf(mode, host), log: [], asked: {}, total: 0, hint: 0, over: '', guessMode: false, busy: false, pend: null, ci: 0, started: mode !== 'host', solver: '' };
            api.secretFor(host, s.a); // 汤底只交给出题人：角色出题时只存在 JS 里，从不渲染
            st.play++; saveSt();
            el.classList.remove('sp-fit');
            const youHost = mode === 'host';
            el.innerHTML = `<div class="sp-play m-${mode}">
  <div class="sp-tkw"><div class="sp-tk" data-tk>
    <div class="sp-tk-h"><span class="sp-tag">汤面</span><b>${esc(s.t)}</b>${s.ai ? '<em>现编</em>' : s.c ? `<em>${esc(s.c)}</em>` : ''}<span class="sp-gap"></span><span class="sp-cnt" data-cnt>第 0 问</span><span class="sp-fold" data-foldtxt></span></div>
    <p>${esc(s.q)}</p>
  </div></div>
  ${youHost ? '<div class="sp-sec" data-sec></div>' : ''}
  <div class="sp-log" data-log><div class="sp-tipline">${youHost ? `你是出题人 · ${chars.map(p => esc(p.name)).join('、')} 来猜` : mode === 'coop' ? `${esc(nm(host))} 出题 · 大家一起猜` : `${esc(nm(host))} 回答：<b>是</b> · <b>不是</b> · <b>不重要</b> · <b>无法确定</b>`}</div></div>
  <div class="sp-bar" data-bar>${youHost ? hostBar('start') : guessBar(mode)}</div>
</div>`;
            if (youHost) {
                const hs = hintsOf(s);
                el.querySelector('[data-sec]').appendChild(api.secretFor('me', `<div class="sp-secb"><p>${esc(s.a)}</p><ol>${hs.map((h, i) => `<li><i>${HL[i]}</i>${esc(h)}</li>`).join('')}</ol></div>`, { title: '汤底 · 只有你能看', hint: '点一下查看汤底和提示，别让 TA 们看到' }));
                api.sayAs(chars[0].id, api.rnd(['你来出题？好，我们准备好了。', '让我看看你的汤有多难。', '来吧，我们会猜出来的。']));
            } else {
                api.sayAs(host, s.ai ? api.rnd(['这碗是我刚熬的，猜猜看？', '新鲜出锅，问吧。']) : api.rnd(L.open));
                const inp = el.querySelector('[data-q]');
                inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); submit(); } });
            }
            fold(false);
            seats(); api.turnP('me');
            const bd = el.closest('.ga-body'); if (bd) bd.scrollTop = 0;
        }
        function guessBar(mode) {
            return `<div class="sp-mode" data-modetip hidden><span>${svg(IC.bulb)}猜汤底：把你想到的真相写出来</span><button type="button" data-sp="cancel">取消</button></div>
    <div class="sp-in"><input type="text" maxlength="80" enterkeyhint="send" autocomplete="off" data-q placeholder="问一个是不是的问题"><button type="button" class="ga-btn sp-send" data-sp="send" aria-label="发送">问</button></div>
    <div class="sp-acts"><button type="button" class="sp-act" data-sp="guess">${svg(IC.bulb)}<span>猜汤底</span></button><button type="button" class="sp-act" data-sp="hint">${svg(IC.key)}<span>提示</span><em data-hn>3</em></button>${mode === 'coop' ? `<button type="button" class="sp-act" data-sp="others">${svg(IC.chat)}<span>让TA们问</span></button>` : ''}<button type="button" class="sp-act ghost" data-sp="peek">${svg(IC.eye)}<span>看汤底</span></button></div>`;
        }
        function hostBar(kind) {
            if (kind === 'start') return `<div class="sp-hq"><span>看好汤底再开始，角色们会轮流提问</span></div><div class="sp-ans two"><button type="button" class="ga-btn ghost" data-sp="swap">换一碗</button><button type="button" class="ga-btn" data-sp="begin">开始提问</button></div>`;
            if (kind === 'wait') return `<div class="sp-hq wait"><span class="ga-dots"><i></i><i></i><i></i></span><span>${esc(nm(g.pend ? g.pend.pid : chars[0].id))} 在想…</span></div>${hostTools()}`;
            if (kind === 'ask') return `<div class="sp-hq"><b>${esc(nm(g.pend.pid))} 问</b><span>${esc(g.pend.text)}</span></div><div class="sp-ans">${ANS4.map((a, i) => `<button type="button" class="sp-ab a${i}" data-ans="${a}">${a}</button>`).join('')}</div>${hostTools()}`;
            if (kind === 'guess') return `<div class="sp-hq g"><b>${esc(nm(g.pend.pid))} 猜</b><span>${esc(g.pend.text)}</span></div><div class="sp-ans three"><button type="button" class="sp-ab a0" data-judge="ok">猜中了</button><button type="button" class="sp-ab a3" data-judge="close">接近了</button><button type="button" class="sp-ab a1" data-judge="no">不对</button></div>${hostTools()}`;
            return '';
        }
        const hostTools = () => `<div class="sp-acts"><button type="button" class="sp-act" data-sp="givehint"${g.hint >= 3 ? ' disabled' : ''}>${svg(IC.key)}<span>给提示</span><em>${3 - g.hint}</em></button><button type="button" class="sp-act ghost" data-sp="reveal">${svg(IC.eye)}<span>公布汤底</span></button></div>`;
        function setHostBar(kind) {
            const b = el.querySelector('[data-bar]'); if (!b) return;
            b.innerHTML = hostBar(kind);
            b.classList.toggle('pending', kind === 'ask' || kind === 'guess');
            scrollEnd();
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
        /* 提问的一行：你的在右边（深色气泡），角色的在左边带小头像 */
        function qRow(pid, q, guess) {
            if (pid === 'me' && g.mode !== 'host') return addRow(`<div class="sp-q${guess ? ' guess' : ''}"><div class="sp-qb">${esc(q)}</div></div>`);
            return addRow(`<div class="sp-q ta${guess ? ' guess' : ''}">${api.avatarP(pid, 'sp-av')}<div class="sp-qb"><small>${esc(nm(pid))}</small>${esc(q)}</div></div>`);
        }
        const aRow = who => addRow(`<div class="sp-a${who === 'me' ? ' me' : ''}"><span class="sp-stamp wait"><span class="ga-dots"><i></i><i></i><i></i></span></span><span class="sp-say"></span></div>`);
        function fillA(row, label, cls, say) {
            if (!row) return;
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
            if (!b) api.turnP('me');
            el.querySelectorAll('[data-bar] button, [data-bar] input').forEach(x => { x.disabled = b; });
            const h = el.querySelector('[data-sp=hint]'); if (h && !b) h.disabled = g.hint >= 3;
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
        const logText = (n = 10) => g.log.slice(-n).map(x => x.h ? `（出题人给的提示：${x.h}）` : `${nm(x.pid)}${x.g ? '猜' : '问'}：${x.q} —— ${x.a}`).join('\n');
        const hostCtx = () => `你是这局海龟汤的出题人。\n汤面：${g.s.q}\n汤底（只有你知道，绝对不能透露）：${g.s.a}`;

        function submit() {
            if (!g || g.over || g.busy || g.mode === 'host') return;
            const inp = el.querySelector('[data-q]');
            const t = inp.value.trim();
            if (!t) { inp.focus(); return; }
            inp.value = '';
            fold(true);
            if (g.guessMode) guess('me', t); else ask('me', t);
        }

        /* 出题人（角色）回答一个问题 */
        async function hostAnswer(pid, q) {
            const s = g.s;
            const recent = logText(6);
            const o = await aiJ(g.host, `${pid === 'me' ? '对方' : nm(pid)}现在问：「${q}」\n${recent ? '之前的问答：\n' + recent + '\n' : ''}对方现在问的问题，请根据汤底如实判断，a 只能是「是」「不是」「不重要」「无法确定」「接近了」之一（问到关键点附近但不完全对时用「接近了」；和真相无关用「不重要」；汤底里没有信息判断时用「无法确定」）。say 是你的一句简短反应（15字以内，绝不能泄露汤底）。\n输出 JSON：{"a":"是","say":"……"}`, hostCtx(), 200);
            if (!api.alive() || !g) return null;
            let a = o && normA(o.a), say = o && typeof o.say === 'string' ? o.say.trim().slice(0, 40) : '';
            if (!a) { a = localAsk(s, q); say = api.rnd(L[a]); }
            return { a, say };
        }
        async function ask(pid, q) {
            g.asked[pid] = (g.asked[pid] || 0) + 1; g.total++;
            seats();
            qRow(pid, q);
            setBusy(true); api.turnP(g.host); api.thinkAs(g.host);
            const row = aRow();
            const r = await hostAnswer(pid, q);
            if (!r || !g || g.over) return;
            g.log.push({ pid, q, a: r.a });
            fillA(row, r.a, STAMP[r.a] || 'a2', r.say);
            api.sayAs(g.host, r.a + (r.say ? '。' + r.say.replace(/^[，。,\s]+/, '') : ''));
            setBusy(false); scrollEnd();
            if (g.mode === 'coop' && pid === 'me') { later(() => othersAsk(1), 500); return; }
            el.querySelector('[data-q]')?.focus();
        }
        /* 出题人（角色）判定一次猜测 */
        async function guess(pid, t) {
            const s = g.s;
            g.asked[pid] = (g.asked[pid] || 0) + 1; g.total++; seats();
            qRow(pid, (pid === 'me' ? '我猜：' : '') + t, true);
            setBusy(true); api.turnP(g.host); api.thinkAs(g.host);
            const row = aRow();
            const o = await aiJ(g.host, `${pid === 'me' ? '对方' : nm(pid)}猜的真相：「${t}」\n对方猜的真相是否说中了汤底的核心（关键点基本说到就算对，不要求字字相同）？没说中但有一部分对时 close 为 true。say 用你的口吻评价一句（25字以内）；没说中时可以暗示还差哪一块，但绝不能直接说出答案。\n输出 JSON：{"ok":false,"close":false,"say":"……"}`, hostCtx(), 200);
            if (!api.alive() || !g || g.over) return;
            let ok, close, say;
            if (o && typeof o.ok === 'boolean') { ok = o.ok; close = !!o.close; say = String(o.say || '').trim().slice(0, 60); }
            else { const r = localGuess(s, t); ok = r.ok; close = r.close; say = ''; }
            if (!say) say = api.rnd(ok ? L.win : close ? L.close : L.miss);
            g.log.push({ pid, q: t, g: 1, a: ok ? '猜中' : close ? '接近' : '不对' });
            fillA(row, ok ? '猜中' : close ? '接近' : '不对', ok ? 'a0 big' : close ? 'a3 big' : 'a1 big', say);
            api.sayAs(g.host, say);
            setBusy(false);
            if (ok) { g.solver = pid; finish('win'); return; }
            if (pid === 'me') setGuessMode(false);
            scrollEnd();
        }

        /* 角色（猜题的一方）想一步：提问或者猜真相 */
        async function charMove(pid) {
            const mine = g.log.filter(x => !x.h).length;
            const canGuess = mine >= 4;
            const mustGuess = mine >= 4 && mine % 7 === 6;
            const o = await aiJ(pid, `你在玩海龟汤，负责猜。根据汤面和已有的问答推理。${mustGuess ? '现在请大胆猜一次完整的真相（type 为 "guess"）。' : canGuess ? '如果你觉得已经想通了，就直接猜完整的真相（type 为 "guess"）；否则' : ''}提一个能用「是/不是」回答的问题，帮助缩小范围，不要重复问过的问题。\n输出 JSON：{"type":"ask","text":"问题或你猜的真相，40字以内"}`,
                `汤面：${g.s.q}\n${g.log.length ? '已有的问答：\n' + logText(12) : '还没有人提问。'}`, 220);
            if (!api.alive() || !g || g.over) return null;
            if (o && typeof o.text === 'string' && o.text.trim().length >= 3) {
                const type = o.type === 'guess' && canGuess ? 'guess' : 'ask';
                return { pid, type, text: o.text.trim().replace(/^我猜[：:]?/, '').slice(0, 80) };
            }
            /* 兜底：常见问题；问够了就拿答「是」的问题拼一个猜测 */
            const asked = new Set(g.log.map(x => x.q));
            const yes = g.log.filter(x => x.a === '是' || x.a === '接近了').map(x => x.q.replace(/[吗？?。]+$/, '').replace(/^(是不是|是|有|和)/, ''));
            if (canGuess && (mustGuess || Math.random() < 0.18)) {
                return { pid, type: 'guess', text: yes.length ? '我觉得关键在于：' + yes.slice(-3).join('，') : '主角是在帮别人，只是方式很奇怪' };
            }
            const pool = GENQ.filter(q => !asked.has(q));
            return { pid, type: 'ask', text: api.rnd(pool.length ? pool : GENQ) };
        }
        /* 多人合作：其他角色接着问 n 个 */
        async function othersAsk(n) {
            if (!g || g.over || g.busy) return;
            const others = g.guessers.filter(id => id !== 'me');
            if (!others.length) return;
            setBusy(true);
            for (let k = 0; k < n; k++) {
                const pid = others[g.ci++ % others.length];
                api.turnP(pid); api.thinkAs(pid);
                const m = await charMove(pid);
                if (!m || !g || g.over) return;
                api.sayAs(pid, m.type === 'guess' ? api.rnd(L.got) : m.text);
                g.busy = false;
                if (m.type === 'guess') await guess(pid, m.text); else await ask(pid, m.text);
                if (!g || g.over) return;
                setBusy(true);
            }
            setBusy(false);
            el.querySelector('[data-q]')?.focus();
        }

        /* ---------- 你出题：角色轮流提问，你来回答 ---------- */
        async function hostNext() {
            if (!g || g.over || g.mode !== 'host') return;
            if (g.total >= 40) { finish('stump'); return; }
            const pid = g.guessers[g.ci++ % g.guessers.length];
            g.pend = { pid };
            setHostBar('wait');
            api.turnP(pid); api.thinkAs(pid);
            const m = await charMove(pid);
            if (!m || !g || g.over) return;
            g.pend = m;
            g.asked[pid] = (g.asked[pid] || 0) + 1; g.total++; seats();
            g.pend.row = qRow(pid, m.type === 'guess' ? '我猜：' + m.text : m.text, m.type === 'guess');
            api.sayAs(pid, m.type === 'guess' ? api.rnd(L.got) : m.text);
            api.turnP('me');
            setHostBar(m.type);
        }
        function hostAns(a) {
            if (!g || !g.pend || g.pend.type !== 'ask') return;
            const p = g.pend; g.pend = null;
            g.log.push({ pid: p.pid, q: p.text, a });
            const r = aRow('me'); fillA(r, a, STAMP[a], '');
            later(hostNext, 450);
            setHostBar('wait');
        }
        function hostJudge(j) {
            if (!g || !g.pend || g.pend.type !== 'guess') return;
            const p = g.pend; g.pend = null;
            const lab = j === 'ok' ? '猜中' : j === 'close' ? '接近' : '不对';
            g.log.push({ pid: p.pid, q: p.text, g: 1, a: lab });
            const r = aRow('me'); fillA(r, lab, j === 'ok' ? 'a0 big' : j === 'close' ? 'a3 big' : 'a1 big', '');
            if (j === 'ok') { g.solver = p.pid; finish('caught'); return; }
            api.sayAs(p.pid, j === 'close' ? '接近了？那我再想想。' : api.rnd(['不对啊……', '可恶，再来。', '好吧，换个思路。']));
            later(hostNext, 600);
            setHostBar('wait');
        }
        function giveHint() {
            if (!g || g.over || g.hint >= 3) return;
            const h = hintsOf(g.s)[g.hint];
            g.hint++;
            g.log.push({ h });
            addRow(`<div class="sp-hint"><span class="sp-tag">提示 ${g.hint} · ${HL[g.hint - 1]}</span><p>${esc(h)}</p></div>`);
            if (g.mode === 'host') { const b = el.querySelector('[data-sp=givehint]'); if (b) { b.querySelector('em').textContent = 3 - g.hint; b.disabled = g.hint >= 3; } }
            else {
                const hn = el.querySelector('[data-hn]'); if (hn) hn.textContent = 3 - g.hint;
                const b = el.querySelector('[data-sp=hint]'); if (b) b.disabled = g.hint >= 3;
                api.sayAs(g.host, api.rnd(['给你个提示，别说我偏心。', '好吧，提示一下。', '再给你一点线索。']));
            }
        }

        /* 两次确认的按钮（看汤底 / 公布汤底） */
        function arm(key, b, label) {
            if (armKey === key) { clearArm(); return true; }
            clearArm();
            armKey = key; b.classList.add('arm'); const sp = b.querySelector('span'); sp.dataset.t = sp.textContent; sp.textContent = label;
            armT = setTimeout(clearArm, 3000);
            return false;
        }
        function clearArm() {
            clearTimeout(armT); armKey = '';
            el.querySelectorAll('.sp-act.arm').forEach(b => { b.classList.remove('arm'); const sp = b.querySelector('span'); if (sp && sp.dataset.t) sp.textContent = sp.dataset.t; });
        }
        async function peek() {
            if (!g || g.over || g.busy) return;
            finish('peek');
            api.thinkAs(g.host);
            const t = await api.aiAs(g.host, `大家放弃了，你揭晓了海龟汤的汤底。用你的口吻说一句，可以小小得意或安慰，20字以内。`, { maxTokens: 80, quiet: true, ctx: hostCtx() });
            if (!api.alive()) return;
            api.sayAs(g.host, t || api.rnd(L.peek));
        }

        /* kind: win 猜中 / peek 看汤底 / caught 你出题被猜中 / reveal 你公布汤底 / stump 问满了没人猜中 */
        function finish(kind) {
            const s = g.s;
            clearArm(); timers.forEach(clearTimeout); timers = [];
            g.over = kind;
            const youHost = g.mode === 'host';
            let winners, win, title, res;
            if (youHost) {
                st.hostN++;
                if (kind === 'caught') { winners = [g.solver]; win = false; title = `${nm(g.solver)} 猜中了`; res = `${nm(g.solver)} 猜中`; }
                else { st.hostKeep++; winners = ['me']; win = true; title = '没人猜中！'; res = '难倒大家'; }
            } else if (kind === 'win') {
                st.win++; if (!s.ai && !s.u && !st.done.includes(s.id)) st.done.push(s.id);
                winners = g.guessers.slice(); win = true;
                title = g.solver === 'me' ? '猜中了！' : `${nm(g.solver)} 猜中了！`; res = g.solver === 'me' ? '你猜中' : `${nm(g.solver)} 猜中`;
            } else { st.peek++; winners = [g.host]; win = false; title = '汤底揭晓'; res = '看了汤底'; }
            st.hist.unshift({ t: s.t, m: MODES[g.mode], h: g.host === 'me' ? '你' : nm(g.host), n: g.total, r: res, ok: youHost ? kind !== 'caught' : kind === 'win', d: Date.now() });
            st.hist = st.hist.slice(0, 30);
            st.rot++;
            saveSt();
            api.turnP(null);
            el.querySelector('[data-bar]').hidden = true;
            fold(false);
            addRow(`<div class="sp-bottom"><span class="sp-tag dark">汤底</span><p>${esc(s.a)}</p></div>`);
            const ranking = api.players.map(p => ({ id: p.id, text: p.id === g.host ? '出题人' : p.id === g.solver ? `猜中 · 问了 ${g.asked[p.id] || 0}` : g.guessers.includes(p.id) ? `问了 ${g.asked[p.id] || 0}` : '旁观' }))
                .sort((a, b) => (winners.includes(b.id) - winners.includes(a.id)));
            const ns = api.multi ? `下一轮出题：${g.mode === 'host' ? '你' : nm(hostOf(g.mode))}` : '';
            api.result({
                win, winners, ranking: api.multi ? ranking : undefined,
                title,
                sub: `一共 ${g.total} 问${g.hint ? ` · 提示 ${g.hint}` : ''}`,
                html: `<div class="ga-g-soup sp-rs"><span class="sp-tag dark">汤底 · ${esc(s.t)}</span><p>${esc(s.a)}</p>${ns ? `<small>${esc(ns)}</small>` : ''}</div>`,
                again: () => again(g.mode),
                againText: '再来一碗',
            });
            if (youHost) {
                const sp = kind === 'caught' ? g.solver : chars[0].id;
                api.thinkAs(sp);
                api.aiAs(sp, kind === 'caught' ? '你在海龟汤里猜中了对方出的题，得意地说一句，20字以内。' : '对方出的海龟汤你们没猜出来，看到汤底后说一句，20字以内。', { maxTokens: 80, quiet: true, ctx: `汤面：${s.q}\n汤底：${s.a}` })
                    .then(t => { if (api.alive()) api.sayAs(sp, t || api.rnd(kind === 'caught' ? L.solved : L.lost)); });
            }
        }
        function again(mode) {
            if (mode === 'host') { const s = pickSoup(); if (s) { play(s, 'host'); return; } home(); return; }
            if (last === 'ai') { home(); makeAI(); } else play(pickSoup() || api.rnd(SOUPS), mode);
        }
        function startBank() {
            last = 'bank';
            const s = pickSoup();
            if (!s) { api.toast(cfg.cat === '自制' ? '还没有自制题，先写一碗' : '这个分类没有题'); if (cfg.cat === '自制') writeView(); return; }
            play(s, cfg.mode);
        }

        /* ---------- 事件 ---------- */
        const onClick = e => {
            const tk = e.target.closest('[data-tk]');
            if (tk && g && g.log.length && el.contains(tk)) { fold(!tk.classList.contains('fold')); return; }
            const ans = e.target.closest('[data-ans]');
            if (ans && !ans.disabled) { hostAns(ans.dataset.ans); return; }
            const jd = e.target.closest('[data-judge]');
            if (jd && !jd.disabled) { hostJudge(jd.dataset.judge); return; }
            const b = e.target.closest('[data-sp]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.sp;
            if (a === 'mode') {
                const v = b.dataset.v;
                if (v === 'coop' && chars.length < 2) { api.toast('多人合作要再邀请至少 1 位角色'); api.setup(); return; }
                cfg.mode = v; saveCfg(); home(true);
            }
            else if (a === 'cat') { cfg.cat = b.dataset.v; saveCfg(); home(true); }
            else if (a === 'ai') makeAI();
            else if (a === 'bank') startBank();
            else if (a === 'rules' || a === 'hist') {
                const r = el.querySelector('[data-rules]'); const was = b.classList.contains('on');
                el.querySelectorAll('.sp-rule button').forEach(x => x.classList.remove('on'));
                if (a === 'hist') histView(); else r.innerHTML = `<p>${rulesText(cfg.mode)}</p>`;
                r.hidden = was; b.classList.toggle('on', !was); if (!was) requestAnimationFrame(() => r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
            }
            else if (a === 'write') writeView();
            else if (a === 'back') home(true);
            else if (a === 'save') saveCustom();
            else if (a === 'usec') { const s = custom[+b.dataset.i]; if (s) { last = 'bank'; play(s, cfg.mode); } }
            else if (a === 'delc') { custom.splice(+b.dataset.i, 1); api.store.set('custom', custom); writeView(); }
            else if (a === 'send') submit();
            else if (a === 'guess') { if (g && !g.over && !g.busy) setGuessMode(true); }
            else if (a === 'cancel') { if (g && !g.busy) setGuessMode(false); }
            else if (a === 'hint') { if (g && !g.busy) giveHint(); }
            else if (a === 'givehint') giveHint();
            else if (a === 'others') othersAsk(Math.min(2, g.guessers.length - 1));
            else if (a === 'peek') { if (g && !g.over && !g.busy && arm('peek', b, '确定看？')) peek(); }
            else if (a === 'reveal') { if (g && !g.over && arm('reveal', b, '确定公布？')) finish('reveal'); }
            else if (a === 'swap') { if (g && !g.started) { st.play--; const s = pickSoup(); if (s) play(s, 'host'); } }
            else if (a === 'begin') { if (g && !g.started) { g.started = true; fold(true); hostNext(); } }
        };
        el.addEventListener('click', onClick);
        home();
        return () => { clearArm(); timers.forEach(clearTimeout); el.removeEventListener('click', onClick); g = null; making = false; };
    },
});
})();
