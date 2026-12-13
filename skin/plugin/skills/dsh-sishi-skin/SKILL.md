---
name: dsh-sishi-skin
description: 把 DeepSeek Harness Web 界面换成"四时书案"宣纸皮肤（暖纸、墨字、朱砂、宋体标题、细纸纹），或调整这套皮肤的颜色、暗色与纸纹强度。当用户说"换皮肤/换皮/改成宣纸风/国风界面/给工作台换个样子"，或要求调整本仓库皮肤的配色与质感时使用。
---

# 四时书案：给 DSH Web 换皮肤

视觉层插件。**只改颜色、字体、纸纹、圆角**；不改布局、不挪控件、不加按钮、不接管交互。
皮肤以 `shell.overlay` 槽位注入 `<style>` 与两层装饰（`#sishi-paper`、`#sishi-grain`），卸载即还原。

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
