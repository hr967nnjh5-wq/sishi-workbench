# 旁路实验：在宿主层做「双案并置」

这是 2026-12-13 的一次验证性实验，**没有进入插件、也没有动你正在用的 DSH**。
只在解包副本 `D:\dsh-table\asar\app\dsh` 上打了补丁，用完已还原。

## 改了哪三处（副本内）
1. `dsh-client-ui-renderer/lib/client.js` — 导出 `ScopeBindingProvider`。
2. `dsh-client-ui-session/lib/client.js` — `globalThis.__dshPanesSession = service`，把会话服务暴露出来。
3. `dsh-client-ui-layout/lib/client.js` — 把 `MainPanel` 换成 pane host：
   顶部一条「并案 N」工具条 + 一个下拉；每案一个 `section.sd-pane`，
   内部用 `ScopeBindingProvider` 绑定会话后渲染 `main` 槽。

补丁脚本：`patch-panes.py`（幂等，跑在副本上）。

## 实测结果（1264×805）
- 单案：964px 宽，真实对话（消息、输入框）完整渲染 ✅
- 并两案：478 + 478 两列 ✅
- 第二案绑定失败时显示「此案尚无对话」——因为 ui-session 的 `sourceFor()` 只对
  「已在本控制器里物化」的会话给出 binding，其它会话会抛
  `ui-session: Session reference is not active in this Controller`。

## 结论
宿主确实能被接管，并置布局本身可行；**卡点不在布局，在会话控制器**：
一个 `UiSession` 只发布一个 main 视图，别的会话拿不到 binding。
要真正「几个对话同时活着」，需要上游给多面板控制器（或让插件能自建
`UiSession` 实例），这不是插件层能绕的。
