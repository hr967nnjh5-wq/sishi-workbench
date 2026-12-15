# 旁路实验：宿主层「多案并置」（可运行原型）

2026-12-13 的验证结果：**并置与真实对话渲染都能跑通**，做法是直接替换宿主三个客户端 bundle。

## 改了什么

| 文件 | 改动 |
|---|---|
| `dsh-client-ui-renderer/lib/client.js` | 导出 `ScopeBindingProvider`（原本只内部用） |
| `dsh-client-ui-session/lib/client.js` | 1) `globalThis.__dshPanesSession` 暴露会话服务；2) `bindingSource()` 放弃严格 identity 校验，改为按 sessionId 现场物化（`sessions.binding(sid)`，失败则 `absent`） |
| `dsh-client-ui-layout/lib/client.js` | `MainPanel` 换成 `SdPanesHost`：`.sd-panes > .sd-panes-bar(并案提示 + 下拉) + .sd-panes-row(每案一栏)`；每案 `ScopeBindingProvider` + `renderSlot('main')`；`curId = __dshPanesSession.current.value.key`；初案自动取当前会话 |

补丁脚本：`patch-panes.py`（三步基础补丁）；完整成品在 `bundle/{layout,session,renderer}/client.js`，直接覆盖同名文件即可。

## 实测（1264×805 / 3082×1747）

- 单案 964×766，真实对话（消息流、输入框、加载更早）在 pane 内渲染
- 并两案 `443px 443px`，两案各自一个 `[data-slot=main]`，各自渲染完整对话界面（含输入器）
- 三案 `293×3` 也成立
- 下拉只列可绑定的会话；选空工作区的会话会显示「选择工作区」——这是会话按工作区隔离的正常行为，不是 pane 的 bug

## 已知限制

1. 会话按工作区隔离：副栏里的会话若属于未激活的工作区，只会渲染工作区选择空态。
2. 改的是压缩过的 bundle，脆；升级 DSH 会覆盖，需重打。
3. 基础补丁只验证「同时显示 + 各自可交互」；拖拽投递、收起窗格是在桌面端移植版（`patch-desktop-0.2.2.mjs` + `desktop-bundle/`）里补上的。
4. MainPanel 包了 try/catch，出错写 `window.__paneErr`，页面会静默不渲染（便于排障，不便于日用）。

## 试用（务必先备份）

```bash
# 1. 备份并解包
cd "<DSH安装目录>/resources"
cp app.asar app.asar.bak
npx @electron/asar extract app.asar app      # 或已有 app 目录则跳过
mv app.asar app.asa                          # 让 Electron 优先用 app/ 目录

# 2. 覆盖三个 bundle
cp bundle/layout/client.js   app/dsh/node_modules/@deepseek-ai/dsh-client-ui-layout/lib/client.js
cp bundle/session/client.js  app/dsh/node_modules/@deepseek-ai/dsh-client-ui-session/lib/client.js
cp bundle/renderer/client.js app/dsh/node_modules/@deepseek-ai/dsh-client-ui-renderer/lib/client.js

# 3. 重启 DSH；回滚：删 app/、把 app.asa 改回 app.asar
```

风险自负：这不是插件，属于改宿主。卸载/升级 DSH 前请还原。

## Desktop port (0.3.0-rc.2 primary; 0.2.2-rc.5 legacy)

`patch-desktop.mjs` derives the desktop bundles (`session`, `renderer`, `layout`) into `experimental/desktop-bundle/` from the pristine unpacked app tree (version detected from the tree's `package.json`; handles 0.3.x and 0.2.2 anchors). `install-desktop.mjs` backs up `resources/app.asar` to `app.asar.orig`, expands the app directory and overlays those bundles. Quit the desktop app completely before running it (`--status` / `--rollback` are supported). **Current bundles are built for DSH 0.3.0-rc.2** and verified there (0.2.2-rc.5 bundles are reproducible via the legacy branch / `patch-desktop-0.2.2.mjs`). Behavior: the workbench stays a normal single-conversation view by default; a small vertical 「并案」 button (top-right, under the panel header) opens a picker listing sessions grouped by workspace. The current session is fixed as the first pane; up to three more sessions can be checked and merged side by side (2–4 panes). In multi-pane view a thin toolbar offers 「调案」 (add/remove sessions, keeping the current session + up to 3) and 「合案」 (back to single view). Each pane gets a season ribbon on the left — 孟春/仲夏/金秋/玄冬 with seal 春/夏/秋/冬 — and bottom controls 「收」 (collapse to a narrow spine, click spine or 「展」 to restore) and 「换」 (replace that pane's session; the current session's pane cannot be replaced). Collapse state persists in `localStorage` (`sdp.collapsed`). Pane content is the real `main` conversation slot rendered through `scopeBinding`, so each pane has an independent composer. Cross-pane drag-and-drop (`desktop-dnd/pane-dnd.{js,css}` extracted from the 0.3.0 layout bundle): drag a presented-file card, path-like `<code>`, titled link, changed-file row, or a text selection into another pane's composer to insert `@path` or a quote. No auto-send.
