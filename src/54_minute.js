// 游戏厅 · 一分钟挑战：每轮一道 60 秒限时任务（列举类 / 速算），人人轮流上场，按答对数计分。2–8 人。
// 你：倒计时内飞快打字；列举题本地词表先判，别的类别词表里的直接不算，词表外的回合结束时让模型按类别严格判一次（失败则一律不算）。
// 角色：每个角色每轮一次模型调用（JSON：答案列表 + 一句话），本地词表校验，词表外的交模型严格判（失败不算）；速算题角色完全本地模拟。
(function () {
'use strict';
if (!window.GA) return;

const LISTS = [
    { q: '说出十种动物', k: '动物', w: '猫 狗 老虎 狮子 大象 长颈鹿 熊猫 猴子 兔子 老鼠 牛 马 羊 猪 鸡 鸭 鹅 狼 狐狸 熊 鹿 斑马 河马 犀牛 袋鼠 考拉 企鹅 海豚 鲸鱼 鲨鱼 乌龟 青蛙 蛇 鳄鱼 蜥蜴 松鼠 刺猬 骆驼 驴 孔雀 老鹰 鹦鹉 燕子 麻雀 鸽子 天鹅 猫头鹰 蝙蝠 蜜蜂 蝴蝶 蚂蚁 蜘蛛 螃蟹 龙虾 章鱼 金鱼 豹子 猎豹 水獭 浣熊 仓鼠 羊驼 树懒 海豹 海狮 北极熊 黑猩猩 大猩猩 狒狒 鸵鸟 火烈鸟 啄木鸟 蜗牛 蚯蚓 蚊子 苍蝇 蜻蜓 水母 海星 牦牛 豪猪 鳄 鸡仔' },
    { q: '说出十种水果', k: '水果', w: '苹果 香蕉 橘子 橙子 梨 葡萄 西瓜 草莓 桃子 樱桃 芒果 菠萝 荔枝 龙眼 桂圆 柚子 柠檬 猕猴桃 火龙果 榴莲 山竹 哈密瓜 蓝莓 石榴 李子 杏 枇杷 椰子 甘蔗 杨梅 柿子 枣 木瓜 百香果 牛油果 无花果 杨桃 黄桃 车厘子 青提 提子 金桔 蛇果 菠萝蜜 番石榴 莲雾 释迦 桑葚 覆盆子 红毛丹 柑 芭乐 葡萄柚 西梅 蔓越莓' },
    { q: '说出十种蔬菜', k: '蔬菜', w: '白菜 青菜 菠菜 芹菜 生菜 韭菜 萝卜 胡萝卜 土豆 番茄 西红柿 黄瓜 茄子 辣椒 青椒 洋葱 大蒜 生姜 葱 南瓜 冬瓜 丝瓜 苦瓜 西葫芦 豆角 四季豆 豌豆 毛豆 玉米 蘑菇 香菇 金针菇 木耳 莲藕 山药 芋头 红薯 西兰花 花菜 卷心菜 包菜 莴笋 竹笋 芦笋 秋葵 空心菜 油麦菜 香菜 茼蒿 豆芽 荷兰豆 紫甘蓝 芥蓝 菜心 娃娃菜 黄豆芽 甜菜' },
    { q: '说出十个国家', k: '国家', w: '中国 美国 英国 法国 德国 日本 韩国 朝鲜 俄罗斯 意大利 西班牙 葡萄牙 荷兰 比利时 瑞士 瑞典 挪威 芬兰 丹麦 冰岛 波兰 希腊 土耳其 埃及 印度 泰国 越南 老挝 缅甸 柬埔寨 新加坡 马来西亚 印度尼西亚 菲律宾 澳大利亚 新西兰 加拿大 墨西哥 巴西 阿根廷 智利 秘鲁 哥伦比亚 古巴 南非 尼日利亚 肯尼亚 埃塞俄比亚 摩洛哥 伊朗 伊拉克 以色列 沙特阿拉伯 阿联酋 巴基斯坦 孟加拉国 尼泊尔 蒙古 哈萨克斯坦 乌克兰 奥地利 匈牙利 捷克 爱尔兰 卡塔尔' },
    { q: '说出十座中国城市', k: '中国城市', w: '北京 上海 广州 深圳 天津 重庆 成都 杭州 南京 武汉 西安 长沙 郑州 青岛 大连 厦门 苏州 无锡 宁波 合肥 福州 济南 沈阳 长春 哈尔滨 昆明 贵阳 南宁 海口 三亚 拉萨 乌鲁木齐 兰州 西宁 银川 呼和浩特 太原 石家庄 南昌 珠海 东莞 佛山 温州 桂林 洛阳 开封 扬州 绍兴 丽江 大理 香港 澳门 台北 烟台 威海 泉州 汕头 秦皇岛 承德 敦煌' },
    { q: '说出十种颜色', k: '颜色', w: '红色 橙色 黄色 绿色 青色 蓝色 紫色 黑色 白色 灰色 粉色 棕色 咖啡色 金色 银色 米色 卡其色 天蓝色 深蓝色 藏青色 墨绿色 草绿色 橄榄绿 玫红色 酒红色 枣红色 桃红色 橘黄色 柠檬黄 土黄色 浅灰色 象牙白 乳白色 宝蓝色 湖蓝色 薄荷绿 薰衣草紫 珊瑚色 青柠色 驼色 杏色 赭石色 靛蓝 洋红 朱红 品红 绛紫 姜黄 雾霾蓝' },
    { q: '说出十种运动', k: '运动', w: '跑步 游泳 篮球 足球 排球 乒乓球 羽毛球 网球 棒球 高尔夫 橄榄球 冰球 滑雪 滑冰 滑板 冲浪 拳击 跆拳道 柔道 空手道 摔跤 击剑 射箭 射击 举重 体操 跳水 跳高 跳远 马拉松 骑行 自行车 赛车 攀岩 登山 徒步 瑜伽 普拉提 太极拳 武术 蹦极 跳绳 踢毽子 保龄球 台球 桌球 壁球 手球 曲棍球 帆船 皮划艇 赛艇 铁人三项 健身 舞蹈 花样滑冰 马术 飞盘 跑酷' },
    { q: '说出十种乐器', k: '乐器', w: '钢琴 吉他 小提琴 大提琴 中提琴 低音提琴 贝斯 架子鼓 鼓 长笛 短笛 单簧管 双簧管 萨克斯 小号 长号 圆号 大号 口琴 手风琴 竖琴 尤克里里 电子琴 管风琴 二胡 古筝 琵琶 笛子 箫 唢呐 扬琴 古琴 葫芦丝 马头琴 编钟 锣 镲 木鱼 三角铁 沙锤 手鼓 非洲鼓 木琴 马林巴 钢片琴 班卓琴 曼陀林 风笛 埙 笙 阮 柳琴 中阮 巴松管 铃鼓' },
    { q: '说出十种交通工具', k: '交通工具', w: '汽车 公交车 出租车 地铁 火车 高铁 动车 飞机 轮船 自行车 电动车 摩托车 三轮车 卡车 货车 救护车 消防车 警车 拖拉机 直升机 热气球 飞艇 游艇 帆船 快艇 潜水艇 皮划艇 独木舟 滑板车 平衡车 缆车 轻轨 有轨电车 马车 牛车 雪橇 火箭 宇宙飞船 磁悬浮 渡轮 邮轮 房车 吉普车 跑车 大巴 校车 黄包车 人力车 滑翔机 筏子 轿子 共享单车 网约车 电瓶车' },
    { q: '说出十样厨房里的东西', k: '厨房用品', w: '锅 炒锅 平底锅 高压锅 电饭煲 蒸锅 菜刀 砧板 菜板 勺子 汤勺 锅铲 筷子 碗 盘子 碟子 杯子 冰箱 微波炉 烤箱 燃气灶 抽油烟机 洗碗机 水槽 洗洁精 抹布 保鲜膜 保鲜盒 调料瓶 盐 糖 酱油 醋 料酒 蚝油 胡椒 擀面杖 打蛋器 削皮刀 漏勺 刨丝器 榨汁机 豆浆机 电水壶 水壶 茶壶 围裙 隔热手套 开瓶器 剪刀 锅盖 蒸笼 铲子 刀架 碗柜 垃圾桶 咖啡机 面包机 空气炸锅 叉子' },
    { q: '说出十种花', k: '花', w: '玫瑰 月季 牡丹 芍药 菊花 荷花 莲花 兰花 梅花 桃花 樱花 杏花 梨花 茉莉 栀子花 桂花 百合 郁金香 向日葵 康乃馨 满天星 薰衣草 紫罗兰 风信子 水仙 蒲公英 牵牛花 喇叭花 杜鹃 映山红 茶花 山茶花 海棠 丁香 迎春花 绣球 鸢尾 君子兰 仙人掌 昙花 睡莲 腊梅 紫薇 木棉 凤仙花 鸡冠花 虞美人 罂粟 勿忘我 格桑花 曼陀罗 彼岸花 蝴蝶兰 三角梅 夜来香 含羞草 金银花 石榴花 油菜花' },
    { q: '说出十种零食', k: '零食', w: '薯片 饼干 巧克力 糖果 果冻 瓜子 花生 开心果 杏仁 核桃 腰果 夏威夷果 碧根果 牛肉干 猪肉脯 鱿鱼丝 海苔 辣条 虾条 爆米花 棉花糖 口香糖 棒棒糖 话梅 果脯 蜜饯 山楂片 冰淇淋 雪糕 冰棍 蛋糕 面包 蛋挞 薯条 锅巴 虾片 威化 曲奇 奥利奥 麻花 沙琪玛 雪饼 仙贝 旺仔小馒头 QQ糖 跳跳糖 葡萄干 红枣 鸭脖 凤爪 鸡爪 豆干 卤蛋 年糕 方便面 干脆面 酸奶 奶片 牛轧糖 麦丽素' },
];
const MATH = { q: '60 秒速算', k: '速算', math: true };
const L = {
    start: ['一分钟，够我发挥了。', '倒计时一开始，脑子就会空白吧……', '来比比谁手速快。'],
    done: ['时间到！我尽力了。', '差一点点就更多了。', '这一轮我状态还行吧？'],
    math: ['算数？小意思。', '让我想想……好了。', '数字我还是挺拿手的。'],
};
const norm = s => String(s || '').replace(/[\s，,。.、！!？?；;：:"'“”‘’（）()【】\[\]<>《》]/g, '').toLowerCase();

GA.reg({
    id: 'minute', name: '一分钟挑战', desc: '60 秒限时，看谁说得多', order: 54, group: 'party',
    icon: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M10 3h4M18 6l1.5-1.5"/>',
    players: { min: 2, max: 8, note: '每轮一道 60 秒任务，所有人轮流上场' },
    mount(el, api) {
        const { esc } = api;
        const P = api.players;
        const SEC = () => window.__gaMinuteSec || 60;
        let rounds = api.store.get('rounds', 2), total = {}, round = 0, task = null, order = [], ti = 0, token = 0, timer = null, used = [];
        let U = null; // 你回合中的状态
        const who = p => p.kind === 'user' ? '你' : p.name;
        const stopTimer = () => { if (timer) { clearInterval(timer); timer = null; } };

        function menu() {
            token++; stopTimer();
            const rec = api.store.get('rec', { n: 0, best: 0 });
            el.innerHTML = `<div class="mg-menu">
  <div class="mg-prev">60<small style="font-size:13px;font-weight:600;margin-left:2px">s</small></div>
  <div class="mg-mt">一分钟挑战</div>
  <div class="mg-ms">每轮一道限时任务：列举、速算……<br>${P.length} 人轮流上场，60 秒内答对越多分越高</div>
  <div class="mg-lab">轮数</div>
  <div class="mg-seg">${[1, 2, 3].map(n => `<button type="button" data-mn="rounds" data-n="${n}" class="${n === rounds ? 'on' : ''}">${n} 轮</button>`).join('')}</div>
  <button type="button" class="ga-btn mg-go" data-mn="go">开始挑战</button>
  <div class="mg-rec">${rec.n ? `已玩 ${rec.n} 场 · 你的单轮最佳 ${rec.best} 个` : '先打字的手速很重要'}</div>
</div>`;
            api.turnP(null);
        }
        function scoreHTML(cur) {
            return `<div class="mg-score">${P.map(p => `<div class="mg-sc${p.id === cur ? ' cur' : ''}">${api.avatarP(p.id)}<span>${esc(who(p))}</span><b>${total[p.id] || 0}</b></div>`).join('')}</div>`;
        }
        function frame(cur) {
            el.innerHTML = `<div class="mg-wrap"><div class="mg-top"><div class="mg-tl"><b>第 ${round}/${rounds} 轮 · ${esc(task.q)}</b></div><button type="button" class="mg-end" data-mn="end">结束</button></div>${scoreHTML(cur)}<div class="mg-card in" data-card></div></div>`;
            P.forEach(p => api.infoP(p.id, String(total[p.id] || 0)));
        }
        const card = () => el.querySelector('[data-card]');
        function pickTask() {
            const pool = LISTS.filter(t => !used.includes(t.q));
            let t = (Math.random() < 0.22 && !used.includes(MATH.q)) ? MATH : api.rnd(pool.length ? pool : LISTS);
            used.push(t.q); return t;
        }
        function newRound() {
            round++;
            if (round > rounds) return finish();
            task = pickTask();
            order = P.slice(); ti = 0;
            // 每轮换一个人先上
            for (let i = 0; i < (round - 1) % P.length; i++) order.push(order.shift());
            nextTurn();
        }
        function nextTurn() {
            stopTimer();
            if (ti >= order.length) return roundEnd();
            const p = order[ti];
            frame(p.id); api.turnP(p.id);
            const c = card();
            c.innerHTML = `<div class="mg-who">${api.avatarP(p.id)}<b>${esc(who(p))} 上场</b></div><span class="mg-tag">${esc(task.k)}</span><div class="mg-big" style="margin-top:12px">${esc(task.q)}</div><div class="mg-sub">${task.math ? '60 秒内答对越多越好' : '60 秒内说得越多越好，重复不算'}</div>
  <button type="button" class="ga-btn" data-mn="turn">${p.kind === 'user' ? '准备好了，开始' : `看 ${esc(p.name)} 的表现`}</button>`;
        }
        function clock(left) { return `<div class="mn-clock${left <= 10 ? ' low' : ''}"><b data-left>${left}</b><span>秒</span></div><div class="mn-bar"><i data-bar style="width:${left / SEC() * 100}%"></i></div>`; }
        function tick(onEnd) {
            const end = Date.now() + SEC() * 1000, my = token;
            timer = setInterval(() => {
                if (!api.alive() || my !== token) { stopTimer(); return; }
                const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
                const b = el.querySelector('[data-left]'), bar = el.querySelector('[data-bar]');
                if (b) { b.textContent = left; b.parentNode.classList.toggle('low', left <= 10); }
                if (bar) bar.style.width = Math.max(0, (end - Date.now()) / (SEC() * 1000) * 100) + '%';
                if (left <= 0) { stopTimer(); onEnd(); }
            }, 200);
        }
        /* ---------- 你的回合 ---------- */
        function newMath() {
            const t = Math.random();
            let a, b, s, v;
            if (t < .4) { a = 10 + (Math.random() * 80 | 0); b = 10 + (Math.random() * 80 | 0); s = `${a} + ${b}`; v = a + b; }
            else if (t < .7) { a = 30 + (Math.random() * 70 | 0); b = 5 + (Math.random() * (a - 5) | 0); s = `${a} − ${b}`; v = a - b; }
            else { a = 2 + (Math.random() * 11 | 0); b = 2 + (Math.random() * 11 | 0); s = `${a} × ${b}`; v = a * b; }
            return { s, v };
        }
        function userTurn() {
            const my = ++token;
            U = { got: [], wait: [], bad: [], q: task.math ? newMath() : null, right: 0, wrong: 0 };
            const c = card();
            c.innerHTML = `${clock(SEC())}<div class="mg-big" style="margin-top:10px" data-q>${esc(task.math ? U.q.s + ' = ?' : task.q)}</div>
  <div class="mg-row"><input class="mg-in" data-in type="text" ${task.math ? 'inputmode="numeric"' : ''} maxlength="12" placeholder="${task.math ? '输入答案，回车' : '输入一个，回车'}" autocomplete="off"><button type="button" class="ga-btn" data-mn="add">${task.math ? '提交' : '加入'}</button></div>
  <div class="mn-cnt" data-cnt>${task.math ? '答对 0 题' : '已说 0 个'}</div><div class="mg-chips" data-chips></div>
  <button type="button" class="mg-link" data-mn="stop">我说完了，提前结束</button>`;
            const inp = c.querySelector('[data-in]'); try { inp.focus(); } catch (e) { /* */ }
            tick(() => { if (my === token) userEnd(); });
        }
        function chip(t, cls) { const ch = el.querySelector('[data-chips]'); if (!ch) return; const x = api.el(`<span class="mg-chip ${cls} pop">${esc(t)}</span>`); ch.appendChild(x); }
        function userAdd() {
            if (!U || U.done) return;
            const inp = el.querySelector('[data-in]'); if (!inp) return;
            const raw = inp.value.trim(); inp.value = ''; try { inp.focus(); } catch (e) { /* */ }
            if (!raw) return;
            if (task.math) {
                const ok = parseInt(raw, 10) === U.q.v;
                chip(`${U.q.s} = ${raw}`, ok ? 'ok' : 'no');
                ok ? U.right++ : U.wrong++;
                U.q = newMath();
                const q = el.querySelector('[data-q]'); if (q) q.textContent = U.q.s + ' = ?';
                const n = el.querySelector('[data-cnt]'); if (n) n.textContent = `答对 ${U.right} 题`;
                return;
            }
            const n = norm(raw);
            if ([...U.got, ...U.wait, ...U.bad].some(x => norm(x) === n)) { api.toast('说过了'); return; }
            if (inList(n)) { U.got.push(raw); chip(raw, 'ok'); }
            else if (!inOther(n) && n.length >= 1 && n.length <= 8) { U.wait.push(raw); chip(raw, 'wait'); }
            else { U.bad.push(raw); chip(raw, 'no'); }
            const c = el.querySelector('[data-cnt]'); if (c) c.textContent = `已说 ${U.got.length + U.wait.length} 个`;
        }
        function inOther(n) { return LISTS.some(t => t !== task && t.k !== task.k && t.w.split(' ').some(w => norm(w) === n)); }
        function inList(n) {
            const ws = task.w.split(' ');
            return ws.some(w => { const m = norm(w); return m === n || (n.length >= 2 && (m.replace(/色$/, '') === n.replace(/色$/, ''))); });
        }
        async function userEnd() {
            if (!U || U.done) return;
            U.done = true; stopTimer(); token++;
            const my = token;
            const c = card();
            let score, html;
            if (task.math) {
                score = U.right;
                html = `<div class="mg-big">答对 ${U.right} 题</div><div class="mg-sub">答错 ${U.wrong} 题</div>`;
            } else {
                let extra = [];
                if (U.wait.length) {
                    c.innerHTML = `<div class="mg-big">时间到</div><div class="mg-sub">有 ${U.wait.length} 个词表里没有，正在判断……</div><div><span class="ga-dots"><i></i><i></i><i></i></span></div>`;
                    const r = await api.aiJSON(`你是一分钟挑战的裁判，严格判断（只有确实属于该类别的具体事物才算，别的类别的东西一律不算，例如「苹果」不是动物）。任务类别：「${task.k}」。下面这些回答里，哪些确实属于「${task.k}」？${JSON.stringify(U.wait)}\n只输出 JSON：{"ok":[属于的回答原文]}`, null, { maxTokens: 200, quiet: true });
                    if (!api.alive() || my !== token) return;
                    if (r && Array.isArray(r.ok)) { const okN = r.ok.map(norm); extra = U.wait.filter(x => okN.includes(norm(x))); }
                    else extra = []; // 模型不可用：词表外的一律不算（严格）
                }
                const got = U.got.concat(extra), lost = U.wait.filter(x => !extra.includes(x)).concat(U.bad);
                score = got.length;
                html = `<div class="mg-big">说对 ${got.length} 个</div><div class="mg-chips">${got.map(x => `<span class="mg-chip ok">${esc(x)}</span>`).join('')}${lost.map(x => `<span class="mg-chip no">${esc(x)}</span>`).join('')}</div>`;
            }
            total.me = (total.me || 0) + score;
            const rec = api.store.get('rec', { n: 0, best: 0 }); if (score > rec.best) { rec.best = score; api.store.set('rec', rec); }
            api.subP('me', `本轮 ${score}`);
            c.innerHTML = `<div class="mg-who">${api.avatarP('me')}<b>你的成绩</b></div>${html}<button type="button" class="ga-btn" data-mn="next">下一位</button>`;
            api.infoP('me', String(total.me));
            const s = el.querySelector('.mg-sc.cur b'); if (s) s.textContent = total.me;
            // 随机一个角色点评一句
            const cc = api.rnd(api.chars); api.thinkAs(cc.id);
            const t = await api.aiAs(cc.id, `一分钟挑战「${task.q}」，${api.me.name} 刚拿了 ${score} 分。用你的口吻点评一句，20 字内。`, { maxTokens: 80, quiet: true });
            if (!api.alive() || my !== token) return;
            api.sayAs(cc.id, t || (score >= 10 ? '这手速，服了。' : score >= 6 ? '还不错嘛。' : '就这？我要上了。'));
        }
        /* ---------- 角色回合 ---------- */
        async function charTurn(p) {
            const my = ++token;
            const c = card();
            c.innerHTML = `<div class="mg-who">${api.avatarP(p.id)}<b>${esc(p.name)} 作答中</b></div>${clock(SEC())}<div class="mg-chips" data-chips></div><div data-wait><span class="ga-dots"><i></i><i></i><i></i></span></div>`;
            api.thinkAs(p.id);
            let ans = [], line = '', score = 0, chips = [];
            if (task.math) {
                await api.sleep(1200);
                if (!api.alive() || my !== token) return;
                score = 7 + (Math.random() * 9 | 0);
                const wrong = Math.random() * 3 | 0;
                for (let i = 0; i < Math.min(score + wrong, 8); i++) { const q = newMath(); const ok = i < score; chips.push([`${q.s} = ${ok ? q.v : q.v + 1 + (Math.random() * 5 | 0)}`, ok ? 'ok' : 'no']); }
                line = api.rnd(L.math);
            } else {
                const fb = { answers: api.shuffle(task.w.split(' ')).slice(0, 5 + (Math.random() * 7 | 0)), line: api.rnd(L.done) };
                const r = await api.aiJSONAs(p.id, `你在玩一分钟挑战，轮到你上场。任务：「${task.q}」（类别：${task.k}）。像真人在 60 秒内脱口而出那样，按你的性格说出你能想到的，可以 6~12 个，偶尔犯点小错也行。只输出 JSON：{"answers":["…"],"line":"答完后你说的一句话，20字内"}`, fb, { maxTokens: 260, quiet: true });
                if (!api.alive() || my !== token) return;
                ans = (r && Array.isArray(r.answers) ? r.answers : fb.answers).map(x => String(x).trim()).filter(Boolean).slice(0, 14);
                line = (r && typeof r.line === 'string' && r.line.trim()) || fb.line;
                const seen = [], unk = [];
                for (const a of ans) {
                    const n = norm(a);
                    if (!n || seen.includes(n)) continue;
                    seen.push(n);
                    if (!inList(n) && !inOther(n) && n.length <= 12) unk.push(a);
                }
                // 严格：词表外的词交给模型按类别判一次；模型不可用就一律不算
                let okU = [];
                if (unk.length) {
                    const jr = await api.aiJSON(`你是一分钟挑战的裁判，严格判断（只有确实属于该类别的具体事物才算，别的类别一律不算，例如「苹果」不是动物）。任务类别：「${task.k}」。下面哪些确实属于「${task.k}」？${JSON.stringify(unk)}\n只输出 JSON：{"ok":[属于的回答原文]}`, null, { maxTokens: 200, quiet: true });
                    if (!api.alive() || my !== token) return;
                    if (jr && Array.isArray(jr.ok)) okU = jr.ok.map(norm).filter(x => unk.some(u => norm(u) === x));
                }
                const seen2 = [];
                for (const a of ans) {
                    const n = norm(a);
                    if (!n || seen2.includes(n)) { chips.push([a, 'no']); continue; }
                    seen2.push(n);
                    const ok = inList(n) || okU.includes(n);
                    if (ok) score++;
                    chips.push([a, ok ? 'ok' : 'no']);
                }
            }
            // 加速展示：倒计时快进
            const box = el.querySelector('[data-chips]'); const w = el.querySelector('[data-wait]'); if (w) w.remove();
            for (let i = 0; i < chips.length; i++) {
                if (!api.alive() || my !== token) return;
                const left = Math.max(0, Math.round(SEC() * (1 - (i + 1) / chips.length)));
                const b = el.querySelector('[data-left]'), bar = el.querySelector('[data-bar]');
                if (b) { b.textContent = left; b.parentNode.classList.toggle('low', left <= 10); }
                if (bar) bar.style.width = (left / SEC() * 100) + '%';
                if (box) box.appendChild(api.el(`<span class="mg-chip ${chips[i][1]} pop">${esc(chips[i][0])}</span>`));
                await api.sleep(170);
            }
            if (!api.alive() || my !== token) return;
            total[p.id] = (total[p.id] || 0) + score;
            api.sayAs(p.id, line);
            api.subP(p.id, `本轮 ${score}`); api.infoP(p.id, String(total[p.id]));
            const s = el.querySelector('.mg-sc.cur b'); if (s) s.textContent = total[p.id];
            const cc = card();
            cc.appendChild(api.el(`<div class="mn-res"><div class="mg-big">${task.math ? `答对 ${score} 题` : `说对 ${score} 个`}</div><button type="button" class="ga-btn" data-mn="next">下一位</button></div>`));
        }
        function roundEnd() {
            api.turnP(null);
            frame(null);
            const best = P.slice().sort((a, b) => (total[b.id] || 0) - (total[a.id] || 0))[0];
            card().innerHTML = `<div class="mg-big">第 ${round} 轮结束</div><div class="mg-sub">目前领先：${esc(who(best))}（${total[best.id] || 0} 分）</div><button type="button" class="ga-btn" data-mn="round">${round >= rounds ? '看结果' : '下一轮'}</button>`;
        }
        function finish() {
            token++; stopTimer(); api.turnP(null);
            const rk = P.slice().sort((a, b) => (total[b.id] || 0) - (total[a.id] || 0));
            const top = total[rk[0].id] || 0;
            const winners = rk.filter(p => (total[p.id] || 0) === top).map(p => p.id);
            const rec = api.store.get('rec', { n: 0, best: 0 }); rec.n++; api.store.set('rec', rec);
            const o = { winners, title: winners.length > 1 ? '并列第一' : winners[0] === 'me' ? '你最快！' : `${who(rk[0])} 赢了`, sub: `${rounds} 轮一分钟挑战`,
                ranking: rk.map(p => ({ id: p.id, text: `${total[p.id] || 0} 分` })), again: start, againText: '再来一场' };
            if (!api.multi) o.win = winners.length > 1 ? null : winners[0] === 'me';
            api.result(o);
            const w = rk.find(p => p.kind === 'char');
            if (w) api.sayAs(w.id, winners.includes(w.id) ? '一分钟就够我赢了。' : '下次我一定更快。');
        }
        function start() {
            total = {}; round = 0; used = []; token++;
            P.forEach(p => { api.subP(p.id, ''); api.infoP(p.id, '0'); });
            api.sayAs(api.chars[0].id, api.rnd(L.start));
            newRound();
        }
        const onClick = e => {
            const b = e.target.closest('[data-mn]');
            if (!b || !el.contains(b) || b.disabled) return;
            const a = b.dataset.mn;
            if (a === 'rounds') { rounds = +b.dataset.n; api.store.set('rounds', rounds); el.querySelectorAll('[data-mn=rounds]').forEach(x => x.classList.toggle('on', x === b)); }
            else if (a === 'go') start();
            else if (a === 'turn') { b.disabled = true; const p = order[ti]; p.kind === 'user' ? userTurn() : charTurn(p); }
            else if (a === 'add') userAdd();
            else if (a === 'stop') userEnd();
            else if (a === 'next') { ti++; nextTurn(); }
            else if (a === 'round') newRound();
            else if (a === 'end') { if (U && !U.done) { U.done = true; } finish(); }
        };
        const onKey = e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-in]')) { e.preventDefault(); userAdd(); } };
        el.addEventListener('click', onClick); el.addEventListener('keydown', onKey);
        menu();
        return () => { token++; stopTimer(); el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey); };
    },
});
})();
