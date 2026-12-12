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
