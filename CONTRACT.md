# 游戏厅（SillyTavern 扩展）· 写游戏的约定

用户要的：和**当前酒馆角色一对一**玩的小游戏合集。界面**简约、好看、现代**（白/浅灰/黑、细线、圆角，不要渐变、不要粉色、不要「古早 App」花哨风格、不要拟物、不要 emoji 堆砌）。窗口可以小窗（最小约 300×360）也可以全屏，所以每个游戏的布局必须在 **300px 宽 ~ 全屏宽** 之间都好看（用 flex / 百分比 / aspect-ratio，不要写死大宽度）。全部中文。

## 文件
- 外壳已写好：`src/00_core.js`、`src/00_core.css`（**不要改**；需要外壳改动就在汇报里写出来）。
- 每个游戏一个 js + 一个 css：`src/NN_<id>.js`、`src/NN_<id>.css`。NN 由分配决定。
- CSS 一律以 `#ga_root .ga-g-<id>` 开头（游戏根节点自动带 class `ga-game ga-g-<id>`），防止污染酒馆。需要压过酒馆主题时用 `!important`。
- 不要改 `index.js` / `style.css` / `build.py`，不要跑 build.py（多个人同时在写；最后由主代理统一打包）。

## 注册
```js
GA.reg({
  id: 'gomoku',            // 小写英文
  name: '五子棋',
  desc: '一句话说明，12 字左右',
  icon: '<path .../>',      // 24×24 线条图标的 path（stroke 1.5，不填充），简约
  order: 10,               // 首页排序
  mount(el, api) {          // el = 游戏根节点（空 div），在里面画
     ...
     return () => { /* 退出时清理：定时器等 */ };
  }
});
```

## api（mount 的第二个参数）
- `api.char` = `{ name, avatar, persona }` 当前角色；`api.user` = `{ name }`
- `api.ai(task, {maxTokens})` → Promise<string>。系统提示已经包含角色人设和「你正在和 X 玩 <游戏名>」，task 只写这一步要角色做什么（例如「你刚下了一步好棋，得意地说一句，20 字内」）。失败返回 `''`（并自动提示），**所以每个调用都必须有内置台词兜底**，游戏在没有 API 时也必须能完整玩下去。
- `api.aiJSON(task, fallback, {maxTokens})` → 解析好的对象/数组，失败返回 fallback。
- `api.say(text)` 在窗口顶部角色头像旁边显示一句台词；`api.think()` 显示「…」；`api.hideSay()`。
- `api.toast(msg)`；`api.setTitle(t)`；`api.home()` 回首页。
- `api.alive()` → 游戏是否还开着（异步回来后先检查，关掉了就别再动 DOM）。
- `api.store.get(k, d)` / `api.store.set(k, v)` 每个游戏自己的持久数据（战绩等）。
- `api.avatar('ta'|'user', cls)` → 头像 HTML。
- 工具：`api.el(html)`、`api.esc(s)`、`api.svg(paths)`、`api.sleep(ms)`、`api.rnd(arr)`、`api.shuffle(arr)`、`api.clamp(v,a,b)`。
- 公共 CSS 类（00_core.css 底部）：`.ga-card .ga-btn .ga-btn.ghost .ga-pill .ga-actions .ga-in .ga-log .ga-msg.me/.ta/.sys .ga-big .ga-sub .ga-center`。

## 规则
- 角色的「出招」由本地逻辑决定（棋牌 AI 要有点水平，不能太蠢），LLM 只负责**说话**（嘲讽/撒娇/认输/解签等）和需要创意的内容（出海龟汤题、编密室、判断你画我猜等）。不要每一步都调 AI：开局、关键时刻、结局各一次左右即可，避免太慢。
- AI 请求进行中要有「…」，不能卡住界面；游戏中途退出不能报错。
- 每局结束给「再来一局」。战绩用 store 记。
- 不要 alert/confirm/prompt；不要全屏遮罩；不要外部网络资源（图片/字体/CDN）。
- 代码包在 `(function(){ ... })();` 里，`if (!window.GA) return;`。

## 测试（必须做）
本地酒馆在 http://127.0.0.1:8000 运行，扩展外壳已装好（index.js 目前只有外壳）。
- 浏览器需要：`export LD_LIBRARY_PATH=/workspace/work/debs/root/usr/lib/aarch64-linux-gnu:/workspace/work/debs/root/lib/aarch64-linux-gnu`
- `tests/base.py` 的 `setup(p)` 打开酒馆、选第一个角色、装上假 AI（`GA._mockAI`，可在页面里设 `window.__mockJSON = task => '...'` 让 aiJSON 返回你要的 JSON）。
- 加载你自己的文件：`await pg.add_style_tag(path='src/NN_id.css')`、`await pg.add_script_tag(path='src/NN_id.js')`，然后 `GA.open(); GA.start('<id>')`。
- 每个游戏至少：完整玩完一局（脚本点击）、无报错；手机 390×844 小窗（默认）和全屏各截图，**自己看截图**检查文字溢出、挤压、对齐；再在 300px 宽小窗（`GA.setMode('float')` 后把 `#ga_root` 宽度设成 300px）看一眼。
- 测试脚本放 `tests/t_<id>.py`，截图放 `tests/shots/<id>-*.png`。

## 参考
用户原来的小手机里有这些游戏（逻辑、台词可以参考）：`ref/xiaoshouji2.html`（很大，11MB，用 grep/python 截取；成语词库在 `window.__v139gCY`）。

---
# v1.1 改版（用户反馈：太像表单/App，不像小游戏；要简约但要有游戏感；用户也要有头像）

外壳已经改好（看 src/00_core.js、00_core.css 的 v1.1 部分，截图 tests/shots/v11-home.png、v11-gomoku.png）：
- 游戏界面现在由外壳提供**上下两个座位**：上面是 TA（头像、名字、台词气泡），下面是你（你的酒馆 persona 头像、名字）。所以游戏里**不要再自己画「你 / 角色名」的名牌、头像、台词条**，用：
  - `api.turn('ta'|'me'|null)` 轮到谁（头像会有黑圈呼吸 + 绿点）
  - `api.sub('ta'|'me', '剩 7 张')` 名字旁的小字状态
  - `api.info('ta'|'me', html)` 座位右侧的信息位（比分、牌背小图、筹码、计时……短）
  - `api.say(text)` / `api.think()` 台词仍然一样
  - 注册时可写 `seats:false`（不要两个座位）或 `meSeat:false`（只要上面的 TA 座位），比如塔罗/抽签/抓娃娃这类单人操作的，可以只留 TA 座位。
- 结局统一用 `api.result({ win: true|false|null, title, sub, html, again: fn|false, againText })`：窗口内从下面弹出的结算卡（双方大头像、赢的一方有小皇冠、大标题、按钮「回大厅 / 再来一局」）。不传 again 就是重开本游戏。
- `api.tint` / CSS 变量 `--ga-tint`：本游戏的主题浅色（首页卡片插画的底色），可用于桌面/棋盘/气泡点缀。
- 页面底色 `--ga-page:#f5f4f0`，按钮 `.ga-btn` 现在有按下去的厚度感，`.ga-btn.ghost` 白底款。

## 游戏感怎么做（简约但像游戏）
- 中间是**舞台**：牌桌、棋盘、跑道、机器……要占满可用空间（flex:1，居中），不要一块小东西漂在大片空白里；全屏时也要撑开，尺寸用容器宽高算（可用 ResizeObserver 或 CSS min()/aspect-ratio + container queries）。
- 舞台要有「实物感」但是扁平：例如五子棋浅木色棋盘、深色细线、棋子有一圈细描边和小高光点；牌是白底圆角牌、有轻阴影、出牌有飞入/翻面动画；骰子会滚。不用渐变、不用粉色、不用 emoji 当素材。
- 有反馈：轮到谁很清楚、得分/出牌/落子有小动画、关键时刻台词气泡。
- 操作按钮放在舞台下方，大而好按（高 44px 左右），说明文字尽量少；首次规则说明收成一行或一个「规则」小按钮，别占半屏。
- 开始页（选模式/难度）也要像游戏菜单：大标题 + 舞台预览插画/大按钮，不要像设置表单。
- 300px 小窗也要能玩；全屏桌面也要好看。

---
# v1.2（珍珠白 · 银灰轻立体 · 多人）

外壳 `src/00_core.js/css` 已改好，**游戏文件不要改外壳**。截图：`tests/shots/v12-*.png`；外壳测试：`tests/t_v12_core.py`（里面有一个假的多人游戏 `zz_dummy`，可以照抄）。

## 视觉
白 / 珍珠白底（`--ga-page:#f3f4f6`），银灰细边、柔和阴影、磨砂玻璃卡片（`.ga-card`），圆角 14–20px，轻动画。**不要**彩虹渐变、霓虹蓝、emoji、廉价大厅风。只允许同色系极浅明暗过渡。主按钮 `.ga-btn` 石墨色，次按钮 `.ga-btn.ghost` 珍珠白，小按钮 `.ga-btn.sm`。舞台/桌面底色用 `var(--ga-tint)`（现在统一是银灰 `#e9eaee`，可在 reg 里写 `tint` 覆盖）。300px 小窗 ~ 全屏都要好看。

## 注册新字段
```js
GA.reg({ id:'spy', name:'谁是卧底', desc:'一句话', order:50,
  players:{ min:3, max:8, note:'可选：阵容页底部提示' }, // 写了就会在开局前出现「玩家」页
  group:'party',        // party 多人派对 | board 棋盘对弈 | cards 牌桌 | words 推理·文字 | brain 益智拼搭 | fun 小玩意（下面这些 id 已有默认分组）
  badge:'3–8人',        // 可选，默认由 players 生成；没写 players 显示「2人」
  iconImg:'spy.webp',   // 可选；以下 id 已内置图标，不用写：werewolf gomoku ludo ddz uno soup idiom puzzle tangram spy tacit connect4
  setup:false,          // 可选：有 players 但不要阵容页（直接用上次阵容/当前角色）
  mount(el, api){ ... } });
```
图标在 `assets/icons/<id>.webp`（256px）和 `<id>@128.webp`，路径由 import.meta.url 自动算，加载失败自动换回原 svg 插画。

## 文件编号（新游戏）
`40_connect4`、`41_puzzle`、`42_tangram`、`50_spy`、`51_tacit`、`52_werewolf`；升级 `20_soup`、`23b_idiom`。CSS 仍以 `#ga_root .ga-g-<id>` 开头。

## 多人 API（旧的 api.turn('ta'|'me') / say / sub / info / result({win}) 全部照旧能用）
- `api.players`：`[{id, kind:'user'|'char', name, avatar, persona, idx, key}]`。你永远是 `id:'me'`（idx 0），角色依次是 `'c1','c2',…`。`api.me`、`api.chars`、`api.multi`（角色 ≥2 时为 true）、`api.player(id)`。
- 座位：一对一时和 v1.1 一样（c1 就是 'ta'）。多人时上面是一排角色小座位 + 共用台词气泡（尖角指向说话的人），下面是你的座位。
  - `api.turnP(id|null)` 轮到谁；`api.subP(id, '已投票')` 名字下小字；`api.infoP(id, '3')` 头像角标（短！）；`api.outP(id, true)` 出局变灰。
  - `api.sayAs(id, text)`、`api.thinkAs(id)`、`api.hideSay()`。
  - `api.avatarP(id, cls)` 头像 HTML。
- AI：`api.aiAs(id, task, {ctx, maxTokens})` / `api.aiJSONAs(id, task, fallback, opts)`。系统提示自动带这个角色的人设（截短）和「你在和谁一起玩什么」；`ctx` 写当前局面（只写这个角色该知道的！别把别人的底牌塞进去）。失败返回 `''` / fallback，**必须有内置兜底**。多人游戏里 `api.ai` 等于 `aiAs('c1')`。别每个角色每步都调 AI：关键时刻挑 1–2 个人说话即可。
- 秘密：`api.secretFor(id, html, {title, hint, autoHide})`。对 `'me'` 返回一张「点一下翻开」的卡片元素（自己 append 到想放的位置）；对角色返回 null，只存在 JS 里（`api.secret(id)` 取回），永不渲染。
- 结算：`api.result({ winners:['me','c2'], ranking:[{id, text:'10 分'}], title, sub, html, again, againText })`。多人时显示所有人头像（赢家带银冠）+ 排名；有 players 的游戏结算卡多一个「换人」按钮。一对一仍可用 `{win:true|false|null}`。
- `api.setup()` 回到阵容页。阵容（面具 + 角色）按游戏记在 store（`_lineup`），「再来一局」沿用阵容。
- 阵容页：你的座位可「换面具」（列出酒馆所有 persona；默认只在本游戏用，可勾选同时切换酒馆当前面具）；角色可邀请（搜索酒馆角色列表）、换人、移出。

## 最小例子
```js
(function(){ if(!window.GA) return;
GA.reg({ id:'spy', name:'谁是卧底', desc:'找出拿着不同词的人', players:{min:3,max:8}, order:50,
  mount(el, api){
    el.innerHTML = '<div class="ga-card sp-stage"></div><div class="ga-actions"><button class="ga-btn" data-a="next">下一位发言</button></div>';
    el.querySelector('.sp-stage').appendChild(api.secretFor('me', '你的词：<b>月亮</b>', {title:'你的词'}));
    api.chars.forEach(p => api.secretFor(p.id, '太阳'));
    let i = 0;
    el.addEventListener('click', async e => {
      if (!e.target.closest('[data-a=next]')) return;
      const p = api.chars[i++ % api.chars.length];
      api.turnP(p.id); api.thinkAs(p.id);
      const t = await api.aiAs(p.id, '用一句话描述你的词但别直接说出来，15字内', { ctx: '你的词是「' + api.secret(p.id) + '」' });
      if (!api.alive()) return;
      api.sayAs(p.id, t || '这个东西挺常见的。'); api.subP(p.id, '已发言');
      if (i >= 6) api.result({ winners:['me'], ranking: api.players.map(x => ({ id:x.id, text:'' })) });
    });
  } });
})();
```
## 测试
同 v1.1；外壳装好后 index.js 由 ST 以 module 加载。中文字体若缺：`~/.fonts` 放 NotoSansSC 后 `fc-cache -f`。playwright 浏览器缺就 `~/.local/bin/playwright install chromium-headless-shell`。测试多人：`delete SillyTavern.getContext().extensionSettings.stArcade.data.<id>` 清阵容，再点 `[data-su=add]` 邀请、`[data-su=go]` 开始。本地酒馆有 4 个角色可用。
