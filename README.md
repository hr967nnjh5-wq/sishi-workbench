# 四时书案 · Sishi Desk

把 **DeepSeek Harness 桌面端（0.3.0-rc.2，同时保留 0.2.2-rc.5 旧版分支）** 的界面换成宣纸与墨的视觉皮肤，并给主工作区加上「四时书案」：默认仍是单会话，需要时点右上角「并案」，从按工作区归类的会话里挑最多 3 个，和当前会话并排成一案多窗（2–4 案）；文档签 / 摘录可以跨窗格拖拽投递。

- **皮肤**（`skin/plugin/`，可独立安装的 DSH Web 插件）：暖纸底、墨字、朱砂点睛、宋体标题、极细纸纹。只动令牌与装饰层，不改布局、不接管交互。
- **四时书案工作台**（`experimental/`，面向桌面端 0.3.0-rc.2 / 0.2.2-rc.5 的已构建 bundle 补丁）：给宿主 `ui-session` / `ui-renderer` / `ui-layout` 的 `lib/client.js` 打小补丁（`paneBinding(sessionId)`、`SlotOutlet` 显式 `scopeBinding`、`MainPanel` 多案），不改源码、无需构建宿主；安装脚本自动备份与还原。

## 四时书案工作台（当前版本，桌面端 0.3.0-rc.2）

> **版本对照**：仓库提交的 `experimental/desktop-bundle/` 由 **DSH 0.3.0-rc.2** 构建（当前桌面端版本）。同一份 `patch-desktop.mjs` 也能按 0.2.2-rc.5 的 bundle 锚点重新生成（版本自动识别，旧脚本 `patch-desktop-0.2.2.mjs` 仍保留）。DSH 升级前请先 `node experimental/install-desktop.mjs --rollback`，升级后如宿主 bundle 锚点变化，重新跑 `patch-desktop.mjs` 适配。

- **默认单案**：启动后和原生一样，只有一个会话和一个输入框。主区右上角、顶栏下方有一枚竖排「并案」小签。
- **择案并览**：点「并案」弹出「择案并览」：全部会话按工作区分组、按最近活动排序、带相对时间；当前会话固定为第一案（标「本案」），再勾选 1–3 个会话，点「并案」后主区变为 2–4 案并排。
- **并案工具栏**：多案时顶部出现「四时书案 · N 案并览」工具栏：「调案」增减会话（当前会话 + 最多 3 个），「合案」回到单会话。
- **每案书脊**：每案左侧一条季节书脊（孟春 / 仲夏 / 金秋 / 玄冬 + 春/夏/秋/冬 印章，随案序变化），底部「收」把该案收成窄条（点书脊或「展」恢复，状态存 `localStorage` 的 `sdp.collapsed`），「换」把该案换成别的会话（本案不可换）。
- **各自独立**：每案用宿主 `SessionBinding`（`uiSession.paneBinding(sessionId)`）绑定自己的会话，有各自的对话流、输入框、模型选择与运行状态；来自不同工作区的会话也能各自运行。
- **纸笺拖拽**：按住可拖的来源——路径样式的 `code`、带 `title` 的文档卡片/链接、变更文件列表、或划选的一段文字——拖动即出现纸笺（朱砂「笺」印 + 文件名 + 来源案名），身后跟着水墨拖尾与飞白墨点。
- **边界粘滞**：纸笺靠近两案之间的案缝 64px 内会减速、被吸附在缝边，案缝处长出用 SVG goo 滤镜融合的墨团/墨桥，越拉越细、由墨转朱砂；拉过 72px 才「扯断」冲进目标窗格，断点泛一圈涟漪，回退或取消也会泛涟漪。目标窗格随即亮起朱砂描边。
- **落入草稿**：松手后向目标窗格的输入框（Lexical 编辑器）派发一次粘贴：路径变成 `@完整路径 ` 的引用，摘录变成引用文本，并出现「《文件名》已落入 · X案」提示。不自动发送，由你补完再发。

### 安装（克隆后可直接跑，Windows）

前置：本机已安装 **DeepSeek Harness 桌面端 0.3.0-rc.2**（Windows 默认在 `%LOCALAPPDATA%\Programs\DeepSeek Harness`）与 Node.js 20+。构建产物（`experimental/desktop-bundle/`）已提交在仓库里，克隆后**不需要**构建宿主源码。

```bash
git clone https://github.com/hr967nnjh5-wq/sishi-workbench.git
cd sishi-workbench
node experimental/install-desktop.mjs
node scripts/install.mjs                     # 皮肤（默认就是 desktop profile；--profile web 可装 web 端）
```

不想敲命令：克隆后直接双击 `experimental\install-desktop.cmd`（多窗格）和 `scripts\install-skin.cmd`（皮肤）也可以，窗口会停住显示结果。

脚本做的事：关闭正在运行的 DSH 桌面端 → 用 `experimental/extract-app.mjs` 把已安装的 `resources/app.asar` 展开到 `resources/app`（原 `app.asar` 改名为 `app.asar.orig` 备份；展开目录缓存在仓库 `asar/app`，约 500MB，已 `.gitignore`）→ 覆盖三个已构建的 client bundle → 重启桌面端。

- 只看状态：`node experimental/install-desktop.mjs --status`
- 还原原生：`node experimental/install-desktop.mjs --rollback`（恢复 `app.asar`、删除展开目录并重启）
- 自定义安装位置：`DSH_DESKTOP_RESOURCES="D:/path/to/DeepSeek Harness/resources" node experimental/install-desktop.mjs`
- 安装皮肤：`node scripts/install.mjs --profile desktop`（备份后把 `skin/plugin` 复制进 profile，并在 `cordis.patch.yml` 追加 `@sishi/dsh-skin` 行；`--dry` 预览、`--uninstall` 卸载、`scripts/rollback.mjs` 还原）
- 只想要皮肤、不要多窗格：只跑皮肤安装即可，别跑 `install-desktop.mjs`。
- 本补丁按 **0.3.0-rc.2**（当前）与 **0.2.2-rc.5**（旧版）的 client bundle 锚点适配；升级 DSH 桌面端前先 `--rollback`，升级后如版本不在支持列表，脚本会警告，需要重新适配。

### 改工作台本身（维护者）

改了 `experimental/desktop-panes/panes.{js,css}` 或 `experimental/desktop-dnd/pane-dnd.{js,css}` 后重新生成并安装：

```bash
node experimental/extract-app.mjs                  # 若 asar/app 不存在，从已安装的 app.asar(.orig) 展开
node experimental/patch-desktop.mjs               # 自动识别 0.3.x / 0.2.2 锚点；读 asar/app → 写 experimental/desktop-bundle/
node experimental/install-desktop.mjs
```

### 另一条路：0.3.0 源码补丁（旧原型）

`patches/multi-pane.patch` 是基于 `deepseek-ai/deepseek-harness` 提交 `5cbf6b8d`（0.3.0-rc.2）的源码补丁：四案常驻、自动配案，是桌面端移植前的原型（行为与当前桌面版不同：没有单案默认，也没有择案器）。从源码构建：

```bash
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness
git checkout -b sishi-multipane 5cbf6b8d
git apply /path/to/sishi-workbench/patches/multi-pane.patch
pnpm install
pnpm run build:artifacts          # 产物：各包 lib/（ui-layout/lib/client.js 等）
pnpm dsh web --no-open --port 62020
# 然后按「皮肤插件」一节装皮肤，刷新页面可见四案并排
```

### 补丁改了哪里（0.3.0 源码原型）

| 文件 | 改动 |
| --- | --- |
| `packages/client/ui-slots/src/client/index.ts` | `RenderOpts` 增加 `scopeBinding`，允许渲染方显式指定作用域绑定 |
| `packages/client/ui-renderer/src/client/scoped-slots.tsx` | `SlotOutlet` 识别显式绑定并包一层 `ScopeBindingProvider` |
| `packages/client/ui-session/src/client/index.ts` | 新增 `paneBinding(sessionId)`（`createBindingSource` + 按会话保留一个 pane 绑定），与主视图绑定解耦 |
| `packages/client/ui-layout/src/client/stores.ts` | layout store 增加 `panes`（除当前主案外的附加案会话 id）与 `setPanes` |
| `packages/client/ui-layout/src/client/index.ts` | 注入 `sessions`/`uiSession`，同步四案会话：优先当前工作区、不足跨工作区补齐，跳过 subagent |
| `packages/client/ui-layout/src/client/AppFrame.tsx` | `MainPanel` 渲染 `paneGrid`，每扇窗格经 `paneBinding` + `Slots.ScopeBindingProvider` 渲染 `main` 槽；挂载拖拽层 |
| `packages/client/ui-layout/src/client/AppFrame.module.css` | `paneGrid / pane / paneDrop`、季节小签与季节纸色 |
| `packages/client/ui-layout/src/client/pane-dnd.ts` + `PaneDnd.module.css` | 纸笺拖拽层：来源拾取、墨迹拖尾、goo 案缝粘滞、粘贴落入目标输入框 |

## 皮肤插件

只改颜色、字体、纸纹、圆角；不改布局、不挪控件、不加按钮。通过 `shell.overlay` 注入 `<style>` 和纸纹层（`#sishi-grain`），卸载即还原。

### 安装（只需皮肤）

```bash
git clone https://github.com/hr967nnjh5-wq/sishi-workbench.git
cd sishi-workbench
# 桌面端：设置 → 插件 → 安装本地插件 → 选择 ./skin/plugin
# 或 profile 补丁：
cp -r skin/plugin ~/.dsh/profiles/web/node_modules/@sishi/dsh-skin
dsh web --patch "$(pwd)/sishi.patch.yml" --port 51235
```

`sishi.patch.yml`：

```yaml
- insert:
    - id: sishi-skin
      name: '@sishi/dsh-skin'
```

### 改色

```bash
# 改 skin/gen-tokens.mjs 里的色阶
node skin/gen-tokens.mjs > skin/tokens.css
node skin/build-client.mjs        # 把 CSS 嵌进 skin/plugin/client.js
```

`skin/plugin/client.js` 是生成物，但**提交进仓库**——安装方不需要 Node 构建。

色板原则：

1. 纸是暖的，字是墨的：纸 `#f6f1e6` 系，墨 `#26221d` 系，中间只走三阶。
2. 只留一个高饱和色：朱砂 `#a63d2f`。成功/警告走竹青 `#4f6b52` / 赭黄 `#b5842f`，都压灰。
3. 圆角收小（2–8px），界栏用墨色 10–34% 透明度，不用彩色边。

### 它具体改了什么

| 层 | 结果 |
| --- | --- |
| 底色 | 暖纸 `#f6f1e6`，侧栏 `#f7f2e6`，主区随纸 |
| 墨字 | 墨 `#26221d`，二级 `#564e43`，三级 `#7d7264` |
| 朱砂 | 品牌蓝整梯 → 朱砂 `#a63d2f`，主按钮、链接、选中态一起变 |
| 界栏 | 墨色低透明细线，圆角收到 2–8px |
| 字 | 标题 / 引文宋体，正文保持无衬线 |
| 纸纹 | 极细经纬，`mix-blend-mode: multiply`，不遮内容 |
| 暗色 | 墨底、浅墨字、纸层变深 |
| 朱印 | 默认关闭（会挡侧栏账号入口），`document.body.dataset.sishiSeal = '1'` 打开 |

## 为什么能整页换色

宿主把颜色收敛在 `body` 的两组令牌上：82 个 `--dsw-static-*` 原色 + 大量 `var()` 引用的 `--dsw-alias-*` 语义色。
换掉原色阶，所有经令牌取色的表面一起变；只有少数被写死成字面量的别名需要单独接管。
详见 [skin/plugin/docs/DETAIL.md](skin/plugin/docs/DETAIL.md)。

## 目录

```
experimental/
  install-desktop.mjs   桌面端 0.3.0-rc.2（兼容 0.2.2-rc.5 旧 bundle）安装 / 状态 / 还原脚本
  extract-app.mjs       从已安装的 app.asar(.orig) 展开 app 目录
  patch-desktop.mjs     从 asar/app 生成桌面 bundle（自动识别 0.3.x / 0.2.2）
  patch-desktop-0.2.2.mjs  从 asar/app 生成桌面 bundle（读 desktop-panes/、desktop-dnd/）
  desktop-bundle/       已构建的三个 client bundle（随仓库提交）
  desktop-panes/        多案 MainPanel 源码（panes.js / panes.css）
  desktop-dnd/          纸笺拖拽层源码（pane-dnd.js / pane-dnd.css）
patches/
  multi-pane.patch      旧原型：四窗格工作台 + 纸笺拖拽（0.3.0 宿主源码补丁，基于 5cbf6b8d）
scripts/
  install.mjs           皮肤插件安装（备份 / --dry / --uninstall / --profile）
  rollback.mjs          皮肤还原
skin/
  sishi-skin.css        视觉层
  tokens.css            生成的色板覆盖
  gen-tokens.mjs        色阶 → tokens.css
  build-client.mjs      CSS → skin/plugin/client.js
  plugin/               可安装的 DSH 插件包（只含皮肤）
skill/
  dsh-sishi-skin/       让 Agent 也能改皮肤 / 装四窗格工作台的 skill
demo/
  sishi-desk.html       纯 HTML 交互演示（观感与拖拽原型）
```

## skill

`skill/dsh-sishi-skin/SKILL.md` 是给 Agent 的操作手册：先探宿主令牌、再换色阶、构建、装、验；以及四窗格补丁的结构、构建、验证与已知限制。把整个 `skill/dsh-sishi-skin` 目录放进 `~/.dsh/skills/` 即可被 Agent 使用。

## 已知限制

- 四时书案多窗格通过替换桌面端 `resources/app.asar` 为展开目录 + 打过补丁的 client bundle 实现，属于**改宿主安装目录**，不是插件；DSH 桌面端升级会覆盖/失效，升级前先 `--rollback`。当前补丁对 **0.3.0-rc.2**（已在本机桌面端验证三案并排、收起、择案、纸笺拖拽层）与 **0.2.2-rc.5**（历史版本，锚点仍可生成）的 bundle 锚点适配过；皮肤插件另可独立安装，兼容性随宿主令牌变化。
- 多案等宽，没有拖拽分隔条调整宽度；2–4 案。单案模式下「并案」入口在主区右上角（会话顶栏下方）。
- 择案列表按工作区分组，但会话标题为「新会话」的很多，靠右侧相对时间区分。
- 宿主改版重命名令牌或改 `main` 槽实现时，皮肤与补丁需要重新适配。
- 拖拽来源靠 DOM 约定（`code`、`a[title]`、`[data-presented-file]`、`[data-changed-files]`、划选文字）；文件名必须看起来像路径（有 `/`、`\` 或常见扩展名）才能作为文档签。
- 落入是粘贴进目标输入框的草稿，不自动发送；目标窗格必须有可编辑输入框。
- 纸纹层是整页 fixed 层，会盖在弹层之上（`pointer-events: none`，不拦操作）。
- 暗色模式只校准了纸层与三组字色。

## License

MIT
