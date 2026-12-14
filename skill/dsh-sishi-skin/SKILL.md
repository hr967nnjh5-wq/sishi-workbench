---
name: dsh-sishi-skin
description: 把 DeepSeek Harness Web 界面换成"四时书案"宣纸皮肤（暖纸、墨字、朱砂、宋体标题、细纸纹），并可选地用宿主源码补丁打开四窗格工作台（四扇独立真实对话并排、跨工作区、纸笺拖拽投递、墨迹拖尾、案缝粘滞）。当用户说"换皮肤/换皮/改成宣纸风/国风界面/给工作台换个样子/多对话并排/拖拽文件/分屏/四个独立对话框"，或要求调整本仓库的配色、纸笺拖拽与四窗格实现时使用。
---

# 四时书案：DSH Web 皮肤 + 四窗格工作台

两部分，互相独立：

- **皮肤**：`skin/plugin/` 是可安装的 DSH Web 插件（`shell.overlay` 注入 `<style>` + 纸纹层），只改颜色、字体、圆角、纸纹，不改布局、不接管交互。
- **四窗格工作台**：`patches/multi-pane.patch` 是 `deepseek-ai/deepseek-harness` 源码补丁（基线 `5cbf6b8d`，0.3.0-rc.2）。插件路线做不出真实多窗格——宿主把 `ChatView` 锁在唯一 `main` 槽、单会话作用域里；必须改宿主渲染层。

## 皮肤

### 先看现状，别猜

宿主每次构建都会重命名 CSS Modules 前缀（`mP3x-q_sidebarCol` 之类），**任何按类名写死的选择器都会过期**。
改之前先连上页面，把当前真实令牌 dump 出来：

```js
(() => { const cs = getComputedStyle(document.body); const o = {};
  for (const n of cs) if (n.startsWith('--dsw-static-') || n.startsWith('--dsw-alias-bg-')) o[n] = cs.getPropertyValue(n).trim();
  return o; })()
```

- 令牌定义在 **`body`** 上（不是 `:root`），覆盖写在 `body { … !important }`。
- 子元素自己声明的同名令牌会覆盖继承；逐元素读 computed 值确认。
- 品牌色不是一条别名，而是 `--dsw-static-deepseek-500` 整梯；另有几条写死字面量的别名：
  `--dsw-alias-button-info-fill`、`--dsw-alias-state-business-primary`、
  `--dsw-alias-brand-primary-new-colorprimary-new-color`、`--dsw-specific-sidebar-right-flash`、
  `--dsw-alias-label-deep-diving(-shimmer)`。

### 换色阶

编辑 `skin/gen-tokens.mjs` 的六组表（paper / cinnabar / bamboo / ochre / vermilion / violet + alpha），然后：

```bash
node skin/gen-tokens.mjs > skin/tokens.css
node skin/build-client.mjs        # 生成 skin/plugin/client.js（内嵌 CSS）
```

色板原则：

1. 纸是暖的，字是墨的：纸 `#f6f1e6` 系，墨 `#26221d` 系，中间只走三阶。
2. 只留一个高饱和色：朱砂 `#a63d2f`。成功/警告走竹青 `#4f6b52` / 赭黄 `#b5842f`，都压灰。
3. 圆角收小（2–8px），界栏用墨色 10–34% 透明度，不用彩色边。

### 安装与验证

```bash
cp -r skin/plugin ~/.dsh/profiles/web/node_modules/@sishi/dsh-skin
dsh web --patch "$PWD/sishi.patch.yml" --port 51235   # 或 profile cordis.patch.yml 加 insert 行
```

DOM 探针验证（别依赖截图）：`#sishi-grain` 存在；`body` 背景为纸色；侧栏/主区不再是纯白；主按钮为 `rgb(166,61,47)`；`document.documentElement.scrollWidth <= innerWidth`；浅色文字与纸色对比度正文 ≥ 4.5:1。

## 四窗格工作台（宿主补丁）

### 结构：补丁改了哪里

| 文件 | 作用 |
| --- | --- |
| `ui-slots/src/client/index.ts` | `RenderOpts` 增加 `scopeBinding?: ScopeBinding`，渲染方可显式指定作用域绑定 |
| `ui-renderer/src/client/scoped-slots.tsx` | `SlotOutlet` 有显式绑定时包一层 `ScopeBindingProvider` |
| `ui-session/src/client/index.ts` | `paneBinding(sessionId)`：`createBindingSource` + 每会话一个 pane 绑定，与主视图绑定解耦 |
| `ui-layout/src/client/stores.ts` | `panes: string[]`、`setPanes` |
| `ui-layout/src/client/index.ts` | 注入 `sessions`/`uiSession`，同步四案：优先当前工作区的会话、不足跨工作区补齐（跳过 subagent） |
| `ui-layout/src/client/AppFrame.tsx` | `MainPanel` 渲染 `paneGrid`：首扇渲染主 `main`，其余每扇用 `Slots.ScopeBindingProvider` + `paneBinding(id)` 渲染 `main`；挂载拖拽层 |
| `ui-layout/src/client/AppFrame.module.css` | 窗格网格、季节小签（春案/夏案/秋案/冬案）、季节纸色洗层 |
| `ui-layout/src/client/pane-dnd.ts` + `PaneDnd.module.css` | 纸笺拖拽层（见下） |

### 纸笺拖拽层（pane-dnd.ts）

- **来源拾取**（`payloadAt`）：窗格内当前划选文字（像路径当文件，否则当摘录，≤4000 字）；`[data-presented-file] button[title]`；`a[title]`（像路径）；`[data-changed-files] [title]`；`code` 文本（像路径）。路径判定 `looksLikePath`：含 `/` 或 `\`、Windows 盘符、或 `name.ext`；引用格式为 `@path` / `@"带空格的路径"`。
- **拖拽层**：挂在 `document.body` 的 fixed 层（z-index 95，`display:none`，激活加 `layerOn`），内含 `<canvas>` 墨迹拖尾、SVG goo 案缝桥（`feGaussianBlur stdDeviation=6` + `feColorMatrix 24 -10`）、纸笺 ghost（宣纸底 + 朱砂「笺」印 + 文件名 + 「文档/摘录 · 春/夏/秋/冬案」）、toast。
- **粘滞物理**（`updateDrag`）：指针距案缝 < 64px 且在被吸住一侧时 tension 上升，纸笺被吸在缝边 30px，桥显示（墨色）；越过案缝后按超出距离拉伸（stretch = beyond/72），桥由墨转朱砂、纸笺轻微鼓起拉伸；超出 72px 判定「扯断」（broken），纸笺冲向指针并高亮目标窗格（`.paneDrop`）；回退、断开、取消时触发涟漪；Esc / 失焦 / pointercancel 取消；拖拽后 350ms 内吞掉 click。
- **渲染**：`pointermove` 里同步 `updateDrag + render`（不依赖 rAF 才可见），rAF 仅做拖尾衰减与墨点漂移。
- **落入**（`insertIntoPane`）：`targetPane.querySelector('[contenteditable="true"]')` 聚焦后派发带 `DataTransfer` 的合成 `ClipboardEvent('paste', …)`；若编辑器未接管（`dispatchEvent` 返回 true）则执行 `document.execCommand('insertText', false, text)`。落入成功弹 toast「《文件名》已落入 · 夏案」。**不自动发送**。
- **松手条件**：`d.broken && targetIndex !== srcIndex` 才落入。
- 注意：CSS Module 类名在 ts 里是 `string | undefined`，所有类名经过 `k(css.x)` 包装；新增类名照做。

### 构建与运行（源码）

```bash
cd deepseek-harness
git checkout -b sishi-multipane 5cbf6b8d
git apply /path/to/sishi-workbench/patches/multi-pane.patch
pnpm install
pnpm run build:artifacts
pnpm dsh web --no-open --port 62020
```

只改 `ui-layout` 时可快速重建：

```bash
node node_modules/typescript/bin/tsc -b packages/client/ui-layout/tsconfig.json
cd packages/client/ui-layout && ../../../node_modules/.bin/tsdown
```

**客户端 bundle 在 dev server 启动时缓存**：改完 `lib/client.js` 必须重启 `dsh web`（杀端口进程再启，token 会变）。重启前先确认没有残留在其它端口跑着的旧 dev server——多个实例共享同一会话数据库，会抢租约，引发 `session/writer-held`（「会话被占用」）。

### 验证清单（源码运行后）

```js
// 1) 四扇窗格都带自己的绑定键
[...document.querySelectorAll('[data-pane-index]')].map(p => ({ i: p.dataset.paneIndex, key: p.dataset.paneKey, ce: p.querySelectorAll('[contenteditable="true"]').length, title: p.querySelector('h1,h2')?.textContent }))
// 2) 每扇窗格的 composer 独立：分别输入不串
// 3) 拖拽（合成 PointerEvent 亦可，监听在 window 捕获阶段，pointerId 要一致）：
//    pointerdown(源) → pointermove(过案缝到目标) → pointerup
//    → 目标 composer innerText 出现 `@路径 `；toast 显示「《名》已落入 · 夏案」
```

- 只有四扇窗格绑到**不同会话**时才不是四份同一对话：`data-pane-key` 应各不相同。
- 若某扇窗格点发送报「会话被占用」，查端口是否有多个 dev server 进程（`Get-NetTCPConnection -LocalPort 62020 -State Listen`），只留一个。
- 四扇会话优先当前工作区，不足跨工作区补齐；每个工作区各有一场以上会话时会看到四种来源。

### 回滚

```bash
git reset --hard 5cbf6b8d        # 或 git apply -R patches/multi-pane.patch
```

## 视觉护栏

- 不改布局、不加新的操作入口；朱印默认关闭（会挡侧栏账号入口），`document.body.dataset.sishiSeal = '1'` 才显示。
- 纸纹是 fixed 层，透明度 ≤ 0.45，`pointer-events: none`；不许拦截点击。
- 暗色模式单独校准（`body[data-ds-dark-theme]`）。
- 尊重 `prefers-reduced-motion`。
- 不用占位假数据、不写「Lorem」、不贴假截图当证据。

## 已知限制

- 四窗格需要宿主源码补丁；未合并进宿主上游之前，安装版桌面端（app.asar）只能用皮肤。
- 四扇等宽，没有可拖拽分隔条。
- 拖拽来源靠 DOM 约定（见上）；文件名要像路径才会被当作文档。
- 落入只是粘贴进目标输入框草稿，不自动发送。
- 暗色模式只校准了纸层与三组字色。

## 交付时说明

1. 改了哪几层（皮肤：底色/字/朱砂/圆角/纸纹/暗色；工作台：窗格/绑定/拖拽/粘滞）。
2. 哪些没做（例如逐组件暗色校准、不自动发送）。
3. 如何撤销（停用插件 / `git reset --hard 5cbf6b8d`）。
4. 验证结果：四扇窗格各自绑定会话、各自输入不串、拖拽落入出现 `@路径` 与 toast。
5. 补丁基线提交号、运行端口与是否重启过。
