---
name: dsh-sishi-skin
description: 把 DeepSeek Harness Web 界面换成"四时书案"宣纸皮肤（暖纸、墨字、朱砂、宋体标题、细纸纹），并打开它自带的多窗格书案工作台（并排看多场会话、拖文档签向指定会话投递）。当用户说"换皮肤/换皮/改成宣纸风/国风界面/给工作台换个样子/多对话并排/拖拽投递/分屏"，或要求调整本仓库皮肤的配色、质感、书案交互时使用。
---

# 四时书案：给 DSH Web 换皮肤

视觉层插件 + 一个可选的多窗格工作台。

- **皮肤**：只改颜色、字体、纸纹、圆角；不改布局、不挪控件、不加按钮、不接管原界面交互。以 `shell.overlay` 注入 `<style>` 与两层装饰（`#sishi-paper`、`#sishi-grain`），卸载即还原。
- **书案**（v0.2.0）：第二个 `shell.overlay`（`order: 6`），右下「案」印或 `Ctrl+Alt+K` 打开。左边文袋收文档签，右边二/三/四列窗格并排显示多场会话的摘要卡；按住文档签拖到窗格，松手即向那场会话投递一条 `【书案投递】《标题》` 消息。书架之外一切照旧，书案挂载失败只 `console.warn`，皮肤不受影响。

## 先看现状，别猜

宿主每次构建都会重命名 CSS Modules 前缀（`mP3x-q_sidebarCol` 之类），**任何按类名写死的选择器都会过期**。
改之前先连上页面，把当前真实令牌 dump 出来：

```js
(() => { const cs = getComputedStyle(document.body); const o = {};
  for (const n of cs) if (n.startsWith('--dsw-static-') || n.startsWith('--dsw-alias-bg-')) o[n] = cs.getPropertyValue(n).trim();
  return o; })()
```

要点：

- 令牌定义在 **`body`** 上（不是 `:root`），所以覆盖必须写在 `body { … !important }`。
- 子元素若自己也声明了同名令牌，会覆盖继承值；逐个元素读 computed 值确认。
- 品牌色不是 `--dsw-alias-brand-primary` 一条，而是 `--dsw-static-deepseek-500` 整梯；还有几条写死字面量的别名：
  `--dsw-alias-button-info-fill`、`--dsw-alias-state-business-primary`、
  `--dsw-alias-brand-primary-new-colorprimary-new-color`、`--dsw-specific-sidebar-right-flash`、
  `--dsw-alias-label-deep-diving(-shimmer)`。

## 换色阶

编辑 `skin/gen-tokens.mjs` 的六组表（paper / cinnabar / bamboo / ochre / vermilion / violet + alpha），然后：

```bash
node skin/gen-tokens.mjs > skin/tokens.css
node skin/build-client.mjs
```

`client.js` 内嵌 CSS，安装方不需要构建；**构建产物要一起提交**。

色板原则（保持住这三条，界面就不会花）：

1. 纸是暖的，字是墨的：纸 `#f6f1e6` 系，墨 `#26221d` 系，中间只走三阶。
2. 只留一个高饱和色：朱砂 `#a63d2f`。成功/警告走竹青 `#4f6b52` / 赭黄 `#b5842f`，都压灰。
3. 圆角收小（2–8px），界栏用墨色 10–34% 透明度，不用彩色边。

## 书案（多窗格 + 拖拽投递）

实现要点，改之前先读：

- 会话列表：`ctx.sessions.list` 是 `ObservableSnapshot`——优先取快照，退 `get()`/`value`；能订阅就订阅，否则 1.5s 轮询；过滤掉 `origin === 'subagent'` 的子代理会话。
- 投递：`ctx.sessions.using(id, { source: 'sishi-desk' }, async (ref) => { const binding = await ref.ready; return binding.session.prompt([{ type: 'text', text }], 'queue'); })`。`using()` 拿到的是 `SessionReference`，`session` 在 `await ref.ready` 之后的 `SessionBinding` 上。
- 它走的和你手打一条消息同一条通道：进目标会话的收件队列，不绕权限、不绕确认；宿主没为那场会话拉起运行时，消息就停在队列里等下次开跑。
- 拖拽用 Pointer Events 自绘，不用 HTML5 DnD；拖尾是全屏 canvas 逐帧 `destination-out` 淡出；窗格边界 22px 内加 `is-sticky`（粘滞）与 `is-near`（鼓起）。
- 窗格显示的是**会话摘要卡**，不是对话正文镜像：宿主把 ChatView 锁在唯一的 `main` 槽里，插件拿不到第二份。
- 可访问性：`Ctrl+Alt+K` 开、`Esc` 收、`aria-pressed` 标列数、`role="dialog"`；`prefers-reduced-motion` 下关动效。

## 安装与验证

```bash
# 插件目录：设置 → 插件 → 安装本地插件 → ./skin/plugin
# 或 profile 补丁：
cp -r skin/plugin ~/.dsh/profiles/web/node_modules/@sishi/dsh-skin
dsh web --patch "$PWD/sishi.patch.yml" --port 51235
```

验证清单（DOM 探针即可，别依赖截图）：

- `document.getElementById('sishi-grain')` 存在。
- `getComputedStyle(document.body).backgroundColor` 为纸色。
- 侧栏/主区不再是 `rgb(255,255,255)`。
- 主按钮为 `rgb(166,61,47)`（注意：按钮有 0.16s 过渡，刚加载时可能读到旧色）。
- `document.documentElement.scrollWidth <= innerWidth`（没把布局挤坏）。
- 找一个二级以上的浅色文字，算与纸色的对比度，正文 ≥ 4.5:1。
- 书案：`#sishi-desk-trigger` 存在；点开后 `.sd-pane` 数量等于会话数（≤8）；`getComputedStyle(document.body).backgroundColor` 仍是纸色；投递一次后自己那场会话里应能看到 `【书案投递】`。

## 视觉护栏

- 不改布局、不加新的操作入口；朱印 `#sishi-seal` 默认关闭（会挡侧栏账号入口），`document.body.dataset.sishiSeal = '1'` 才显示。
- 纸纹是 fixed 层，透明度 ≤ 0.45，`pointer-events: none`；不许拦截点击。
- 暗色模式单独校准（`body[data-ds-dark-theme]`），不要把白纸硬套在墨底上。
- 尊重 `prefers-reduced-motion`。
- 不用占位假数据、不写"Lorem"、不贴假截图当证据。

## 交付时说明

1. 改了哪几层（底色/字/朱砂/圆角/纸纹/暗色）。
2. 哪些没做（例如逐组件暗色校准）。
3. 如何撤销（停用插件 / 移除 patch 行）。
4. 验证数字：纸色、按钮色、对比度、无横向溢出。
5. 书案若启用：窗格数、投递落点、以及「投递进的是收件队列，宿主空闲时排队」这一点要讲清楚。
