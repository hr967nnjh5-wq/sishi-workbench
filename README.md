# 四时书案 · Sishi Desk

把 **DeepSeek Harness Web 界面**换成宣纸与墨的视觉皮肤，并把主工作区做成**四时书案**：四扇独立、可各自对话的窗格并排在一张案面上，文档签 / 摘录可以跨窗格、跨工作区拖拽投递。

- **皮肤**（`skin/plugin/`，可独立安装的 DSH Web 插件）：暖纸底、墨字、朱砂点睛、宋体标题、极细纸纹。只动令牌与装饰层，不改布局、不接管交互。
- **四窗格工作台**（`patches/multi-pane.patch`，宿主源码补丁）：`ui-layout` / `ui-slots` / `ui-renderer` / `ui-session` 四处小改，让 `main` 槽可以在一屏里并排挂四扇真实会话，并加上纸笺拖拽层。

## 四窗格工作台

主区并排四扇真实对话（春案 / 夏案 / 秋案 / 冬案）：

- **各自独立**：每扇窗格用宿主自己的 `SessionBinding`（`uiSession.paneBinding(sessionId)`）绑定一场会话，有各自的对话流、输入框、模型选择与运行状态；发送只进自己那场的会话，互不干扰。四扇会话来自不同工作区也能各自运行。
- **自动配案**：没有手动指定时，按当前会话所在工作区的会话优先、不足再从其它工作区按最近活动补齐到四扇（跳过子代理会话）。
- **不同画风**：每扇窗格叠一层极淡的季节纸色（春竹青 / 夏松石 / 秋赭黄 / 冬青灰），右上角有「春案 / 夏案 / 秋案 / 冬案」小签。
- **纸笺拖拽**：在任一窗格里按住可拖的来源——路径样式的 `code`、带 `title` 的文档卡片/链接、变更文件列表、或划选的一段文字——拖动即出现纸笺（朱砂「笺」印 + 文件名 + 来源案名），身后跟着水墨拖尾与飞白墨点。
- **边界粘滞**：纸笺靠近两案之间的案缝 64px 内会减速、被吸附在缝边，案缝处长出一枚用 SVG goo 滤镜融合的墨团/墨桥，越拉越细、由墨转朱砂；拉过 72px 才「扯断」冲进目标窗格，断点泛一圈涟漪，回退或取消也会泛涟漪。目标窗格随即亮起朱砂描边。
- **落入草稿**：松手后向目标窗格的输入框（Lexical 编辑器）派发一次粘贴，路径变成 `@完整路径 ` 的引用，摘录变成引用文本；出现「《文件名》已落入 · 夏案」提示。不自动发送，由你补完再发。

### 安装（需要从宿主源码构建）

补丁基于 `deepseek-ai/deepseek-harness` 的提交 `5cbf6b8d`（0.3.0-rc.2）：

```bash
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness
git checkout -b sishi-multipane 5cbf6b8d
git apply /path/to/sishi-workbench/patches/multi-pane.patch
pnpm install
pnpm run build:artifacts          # 产物：各包 lib/（ui-layout/lib/client.js 等）
pnpm dsh web --no-open --port 62020
```

然后把皮肤插件装进你启动时用的 profile（`~/.dsh/profiles/web` 或你实际使用的 profile）：

```bash
cp -r sishi-workbench/skin/plugin ~/.dsh/profiles/web/node_modules/@sishi/dsh-skin
# 在 ~/.dsh/profiles/web/cordis.patch.yml 里加：
# - insert:
#     - id: sishi-skin
#       name: '@sishi/dsh-skin'
```

刷新页面即可：皮肤生效，主区出现四扇窗格。**撤销**：`git reset --hard 5cbf6b8d`（或 `git apply -R patches/multi-pane.patch`），插件停用即还原皮肤。

### 补丁改了哪里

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
patches/
  multi-pane.patch      四窗格工作台 + 纸笺拖拽（宿主源码补丁，基于 5cbf6b8d）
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

- 四窗格需要**宿主源码补丁**；当前安装版桌面端（app.asar）不含补丁，未合并进宿主上游之前，桌面端只能使用皮肤插件，主区仍是单会话。
- 宿主改版重命名令牌或改 `main` 槽实现时，皮肤与补丁需要重新适配（补丁按 `5cbf6b8d` 生成）。
- 四窗格没有拖拽条调整宽度；四扇等宽。
- 拖拽来源靠 DOM 约定（`code`、`a[title]`、`[data-presented-file]`、`[data-changed-files]`、划选文字）；文件名必须看起来像路径（有 `/`、`\` 或常见扩展名）才能作为文档签。
- 落入是粘贴进目标输入框的草稿，不自动发送；目标窗格必须有可编辑输入框。
- 纸纹层是整页 fixed 层，会盖在弹层之上（`pointer-events: none`，不拦操作）。
- 暗色模式只校准了纸层与三组字色。

## License

MIT
