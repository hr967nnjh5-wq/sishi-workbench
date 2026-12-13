# 四时书案 · 实现说明

## 它改了什么

只改视觉，不动布局、不加按钮、不接管任何交互：

| 层 | 做法 |
| --- | --- |
| 底色 | 接管宿主 `body` 上的 `--dsw-static-neutral-*` 暖纸阶，整页白底自然落成宣纸 |
| 墨色 | `--dsw-alias-label-*` 换成墨（#26221d 及三阶浅墨） |
| 朱砂 | 品牌蓝阶（`deepseek-*` / `blue-*`）整梯换成朱砂，主按钮、链接、选中态一起变 |
| 界栏 | `--dsw-alias-border-l1..l4` 换为墨色低透明度，细而不锐 |
| 圆角 | 全部收小（2/3/4/6/8px），去掉大圆角，贴近刻本 |
| 字 | 标题、引文用宋体；正文仍用宿主无衬线，避免阅读疲劳 |
| 纸纹 | `#sishi-grain` 一层极细经纬，`mix-blend-mode: multiply`，不遮内容 |
| 焦点 | `:focus-visible` 细朱边，替换系统蓝光圈 |
| 暗色 | `body[data-ds-dark-theme]` 下转为墨底、浅墨字，纸层变深 |
| 朱印 | 默认关闭（会挡侧栏底部账号入口）；`document.body.dataset.sishiSeal = '1'` 可开 |

## 为什么这样做

宿主的界面 CSS 大量使用**字面量颜色**（`#fff`、`#f9fafb`），直接覆盖选择器既脆弱又难维护。
但它把所有颜色都收敛到 `body` 上的两组设计令牌：

- `--dsw-static-*`：82 个原色（neutral / deepseek / blue / green / amber / red / violet）
- `--dsw-alias-*`：语义层，大量写成 `var(--dsw-static-…)`

所以只要**换掉 static 原色**，所有经令牌取色的表面会整体变色；这比逐个改组件稳。
少数别名被写死成字面量（`--dsw-alias-button-info-fill` 等），单独接管即可。

## 目录

```
skin/
  sishi-skin.css       视觉层（令牌 + 纸纹 + 排版 + 暗色）
  tokens.css           生成的色板覆盖（勿手改）
  gen-tokens.mjs       按设计好的暖色阶生成 tokens.css
  build-client.mjs     把两份 CSS 嵌进 client.js
  plugin/
    package.json       dsh.bundle.patch + dsh.client（platform: web, immediately: true）
    cordis.patch.yml   insert 一行 sishi-skin
    index.js           宿主侧空实现
    client.template.js 浏览器端工厂模板
    client.js          生成物（提交进仓库，装的时候不用 build）
```

## 改色

只改 `skin/gen-tokens.mjs` 里的色阶表，然后：

```bash
node skin/gen-tokens.mjs > skin/tokens.css
node skin/build-client.mjs
```

`client.js` 是自包含的：样式以字符串内嵌，运行时由组件的 `<style>` 注入，卸载即移除。

## 已知限制

- 宿主若改版重命名令牌，覆盖会部分失效；`gen-tokens.mjs` 的表按当前 DSH 版本的 82 个 static 令牌对齐。
- 纸纹是整页 fixed 层，`z-index` 高于弹层；`pointer-events: none`，不拦点击，但它会先盖住弹层的纸色（视觉一致，不影响操作）。
- 暗色模式只调了纸层与三组字色，没有逐组件校准。

## 书案（v0.2.0）

- 挂载：`inject: ['slots','sessions']`，第二个 `shell.overlay` 注册（`id: 'sishi-desk'`, `order: 6`），`try/catch` 包裹，失败只 warn。
- 会话列表：读 `ctx.sessions.list`（`ObservableSnapshot`）——优先 `getSnapshot()`，退 `get()`/`value`；能 `subscribe` 就订阅，否则 1.5s 轮询；过滤 `origin === 'subagent'`，最多 8 格。
- 投递：`ctx.sessions.using(id, { source: 'sishi-desk' }, async (ref) => {
    const binding = await ref.ready;
    return binding.session.prompt([{ type: 'text', text }], 'queue');
  })`。
  注意 `using()` 给的是 `SessionReference`，`session` 在 `await ref.ready` 之后的 `SessionBinding` 上。
- 交互：Pointer Events 自绘拖拽（不用 HTML5 DnD），拖尾用全屏 canvas 逐帧 `destination-out` 淡出；窗格边界 22px 内加 `is-sticky` 与 `is-near` 类做吸气/鼓起。
- 样式：`desk.css`，全部由 `build-client.mjs` 与 `tokens.css`/`sishi-skin.css` 一起内联进 `client.js`。
- 可访问性：触发键 `Ctrl+Alt+K`、`Esc` 收案、`aria-pressed` 标列数、`role="dialog"`；`prefers-reduced-motion` 下关动效。

### 消息摘录（0.2.2）

- 入口：`sessions.using(sessionId, { source: 'sishi-desk-excerpt' }, cb)` → `await reference.ready` → `binding.eventSource.getSnapshot().entries`。
- 过滤：只认 `user/message`、`assistant/message`；文本取自 `event.data`（`text` 或 `content[]` 的 text 块，图片/文件降级为占位字符），剥离 `<system-reminder>` 与「Time sampled」行，压缩空白。
- 展示：每格最后两条，`-webkit-line-clamp: 2`，`title` 属性存全文；`user` 右对齐、`agent` 左对齐，边框取该格季节色 `--pane`。
- 边界：事件窗口只对「本客户端已打开过」的会话存在；未打开的会话拿不到 entries，回落摘要卡文案。摘录只读，不能在窗格里输入。
