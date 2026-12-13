window.__ModuleLoader__.load({
  id: '@sishi/dsh-skin',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef, useState, useCallback } = React;
    const CSS = "/* 生成物：勿手改，改 tokens.css / sishi-skin.css / desk.css 后重跑 build-client.mjs */\n/* 由 skin/gen-tokens.mjs 生成，勿手改。2026-12-13 */\nbody {\n  /* paper */\n  --dsw-static-neutral-bluish-00: #fbf7ee !important;\n  --dsw-static-neutral-bluish-50: #f7f2e6 !important;\n  --dsw-static-neutral-bluish-55: #f5efe2 !important;\n  --dsw-static-neutral-bluish-60: #f4eee0 !important;\n  --dsw-static-neutral-bluish-75: #f1ebdc !important;\n  --dsw-static-neutral-bluish-90: #ece5d3 !important;\n  --dsw-static-neutral-bluish-100: #e8e0cd !important;\n  --dsw-static-neutral-bluish-150: #e3dac5 !important;\n  --dsw-static-neutral-bluish-200: #dcd2ba !important;\n  --dsw-static-neutral-bluish-300: #c9bda1 !important;\n  --dsw-static-neutral-bluish-310: #c5b99d !important;\n  --dsw-static-neutral-bluish-400: #a2977c !important;\n  --dsw-static-neutral-bluish-500: #8b7f66 !important;\n  --dsw-static-neutral-bluish-600: #6f6552 !important;\n  --dsw-static-neutral-bluish-700: #564c3c !important;\n  --dsw-static-neutral-bluish-750: #453d30 !important;\n  --dsw-static-neutral-bluish-800: #3a332a !important;\n  --dsw-static-neutral-bluish-850: #2e2820 !important;\n  --dsw-static-neutral-bluish-875: #29231c !important;\n  --dsw-static-neutral-bluish-900: #241f19 !important;\n  --dsw-static-neutral-bluish-950: #191614 !important;\n  --dsw-static-neutral-bluish-1000: #1e1a15 !important;\n  --dsw-static-neutral-00: #fbf7ee !important;\n  --dsw-static-neutral-50: #f7f2e6 !important;\n  --dsw-static-neutral-100: #f3eddf !important;\n  --dsw-static-neutral-150: #eee7d7 !important;\n  --dsw-static-neutral-200: #e2d9c6 !important;\n  --dsw-static-neutral-250: #d8ceb8 !important;\n  --dsw-static-neutral-300: #cfc5ad !important;\n  --dsw-static-neutral-400: #9c9077 !important;\n  --dsw-static-neutral-500: #847a63 !important;\n  --dsw-static-neutral-550: #6b6250 !important;\n  --dsw-static-neutral-600: #5c5343 !important;\n  --dsw-static-neutral-700: #433a2d !important;\n  --dsw-static-neutral-800: #2f2920 !important;\n  --dsw-static-neutral-850: #28231b !important;\n  --dsw-static-neutral-900: #1f1b16 !important;\n  --dsw-static-neutral-1000: #16120e !important;\n  /* cinnabar */\n  --dsw-static-deepseek-50: #f8ece6 !important;\n  --dsw-static-blue-50: #f8ece6 !important;\n  --dsw-static-blue-50p: #f6e8e2 !important;\n  --dsw-static-deepseek-100: #f0d8ce !important;\n  --dsw-static-blue-100: #f0d8ce !important;\n  --dsw-static-deepseek-200: #e9c4b6 !important;\n  --dsw-static-blue-300: #d9a08e !important;\n  --dsw-static-deepseek-300: #d9a08e !important;\n  --dsw-static-blue-400: #c77763 !important;\n  --dsw-static-deepseek-400: #c77763 !important;\n  --dsw-static-deepseek-450: #b8503c !important;\n  --dsw-static-blue-450: #b8503c !important;\n  --dsw-static-blue-75: #f5e2da !important;\n  --dsw-static-deepseek-500: #a63d2f !important;\n  --dsw-static-blue-500: #a63d2f !important;\n  --dsw-static-deepseek-600: #8f3427 !important;\n  --dsw-static-blue-600: #8f3427 !important;\n  --dsw-static-deepseek-700-delete: #782c20 !important;\n  --dsw-static-deepseek-800: #5e221a !important;\n  --dsw-static-blue-800: #5e221a !important;\n  --dsw-static-deepseek-900: #3f1811 !important;\n  --dsw-static-blue-900: #3f1811 !important;\n  --dsw-static-blue-950: #2c110c !important;\n  /* bamboo */\n  --dsw-static-green-100: #e7ecdf !important;\n  --dsw-static-green-400: #7d9a80 !important;\n  --dsw-static-green-500: #4f6b52 !important;\n  --dsw-static-green-900: #22301f !important;\n  /* ochre */\n  --dsw-static-amber-100: #f8efdc !important;\n  --dsw-static-amber-400: #c99a4a !important;\n  --dsw-static-amber-500: #b5842f !important;\n  --dsw-static-amber-600: #a5761f !important;\n  --dsw-static-amber-900: #2a241b !important;\n  /* vermilion */\n  --dsw-static-red-50: #f9ece7 !important;\n  --dsw-static-red-100: #f4ddd2 !important;\n  --dsw-static-red-400: #c4574a !important;\n  --dsw-static-red-500: #b23a2c !important;\n  --dsw-static-red-600: #9e2f24 !important;\n  --dsw-static-red-900: #470e09 !important;\n  /* violet */\n  --dsw-static-violet-400: #b08e9c !important;\n  --dsw-static-violet-600: #7d5566 !important;\n  /* alpha */\n  --dsw-static-red-400-a12: rgba(196, 87, 74, 0.12) !important;\n  --dsw-static-red-600-a08: rgba(158, 47, 36, 0.08) !important;\n  --dsw-static-green-500-a08: rgba(79, 107, 82, 0.08) !important;\n  --dsw-static-green-500-a12: rgba(79, 107, 82, 0.12) !important;\n}\n\n/* ==========================================================================\n   四时书案 · DSH 换皮肤（视觉层）\n   不改布局、不加交互：令牌改色 + 一层宣纸乘色 + 纤维纹 + 宋体标题 + 朱印。\n   宿主把大量底色写成了字面量（#fff / #f9fafb），因此不逐个覆盖，而是用\n   一层 mix-blend-mode: multiply 的纸色把整页\"染\"成宣纸，再靠令牌把\n   字色、朱砂、界栏换成墨与印色。\n   ========================================================================== */\n\n/* ---- 1. 令牌：墨、朱、竹青（宿主在 body 上定义，故必须带 !important） -- */\nbody {\n  --dsw-alias-label-primary: #26221d !important;\n  --dsw-alias-label-secondary: #564e43 !important;\n  --dsw-alias-label-tertiary: #7d7264 !important;\n  --dsw-alias-label-dimmed: #9c9184 !important;\n  --dsw-alias-label-caption: #7d7264 !important;\n  --dsw-alias-label-primary-foreground: #fff8ec !important;\n\n  --dsw-alias-brand-primary: #a63d2f !important;\n  --dsw-alias-link: #9c3a2c !important;\n  --dsw-alias-button-primary-fill: #a63d2f !important;\n  --dsw-alias-button-primary-hover: #b84735 !important;\n  --dsw-alias-state-error-primary: #9e3b3b !important;\n  --dsw-alias-state-success-primary: #4f6b52 !important;\n  --dsw-alias-state-success-tertiary: #e3e9dd !important;\n  --dsw-alias-state-warn-primary: #a8792c !important;\n  --dsw-alias-state-warn-tertiary: #f2e6cd !important;\n  --dsw-alias-state-idle-primary: #9c9184 !important;\n\n  --dsw-alias-border-l1: rgba(38, 34, 29, 0.10) !important;\n  --dsw-alias-border-l2: rgba(38, 34, 29, 0.17) !important;\n  --dsw-alias-border-l3: rgba(38, 34, 29, 0.25) !important;\n  --dsw-alias-border-l4: rgba(38, 34, 29, 0.34) !important;\n\n  --dsw-alias-interactive-bg-hover: rgba(38, 34, 29, 0.05) !important;\n  --dsw-alias-interactive-bg-active: rgba(166, 61, 47, 0.10) !important;\n  --dsw-alias-button-ghost-active-fill: rgba(166, 61, 47, 0.09) !important;\n  --dsw-alias-button-ghost-active-border: rgba(166, 61, 47, 0.30) !important;\n  --dsw-alias-button-tool-bar-fill: transparent !important;\n  --dsw-alias-button-tool-bar-hover: rgba(38, 34, 29, 0.06) !important;\n  --dsw-alias-scrollbar-bg-l2: rgba(38, 34, 29, 0.07) !important;\n  --dsw-alias-scrollbar-hover-l2: rgba(38, 34, 29, 0.18) !important;\n  --dsw-alias-markdown-inline-code: rgba(166, 61, 47, 0.10) !important;\n  --dsw-alias-markdown-tag: rgba(79, 107, 82, 0.15) !important;\n  --dsw-alias-toast-bg: #2c2620 !important;\n  --dsw-alias-toast-label: #f7f2e7 !important;\n  --dsw-alias-toast-action: #e8b96a !important;\n  --dsw-alias-tooltip-bg: #2c2620 !important;\n  --dsw-alias-tooltip-key-bg: rgba(247, 242, 231, 0.12) !important;\n\n  /* 宋版书方正，圆角收小 */\n  --dsw-radius-xs: 2px !important;\n  --dsw-radius-sm: 3px !important;\n  --dsw-radius-md: 4px !important;\n  --dsw-radius-lg: 6px !important;\n  --dsw-radius-xl: 8px !important;\n  --dsw-radius-panel: 6px !important;\n  --dsw-corner-shape: none !important;\n  --dsw-focus-ring-width: 1px !important;\n\n  --sishi-serif: \"Songti SC\", \"STSong\", \"Noto Serif SC\", \"Source Han Serif SC\", \"SimSun\", serif;\n\n  /* 宿主把品牌蓝写成了字面量别名，逐个接管 */\n  --dsw-alias-button-info-fill: #a63d2f !important;\n  --dsw-alias-state-business-primary: #a63d2f !important;\n  --dsw-alias-brand-primary-new-colorprimary-new-color: #a63d2f !important;\n  --dsw-specific-sidebar-right-flash: rgba(166, 61, 47, 0.35) !important;\n  --dsw-alias-label-deep-diving: #8f3427 !important;\n  --dsw-alias-label-deep-diving-shimmer: #b8503c !important;\n}\n\n/* ---- 2. 宣纸：一层乘色的纸，压住所有字面量白底 ------------------------ */\nhtml, body {\n  background-color: #f6f1e6 !important;\n}\n\n#sishi-paper {\n  position: fixed;\n  inset: 0;\n  z-index: 2147482000;\n  pointer-events: none;\n  background-color: #f6f1e6;\n  mix-blend-mode: multiply;\n  opacity: 0;\n  transition: opacity 0.2s ease;\n}\n\n/* 宿主仍有少量字面量白底时，可把上面这层的 opacity 调到 0.5 补一层纸色 */\n\n/* 纤维纹：极细的经纬，不抢内容 */\n#sishi-grain {\n  position: fixed;\n  inset: 0;\n  z-index: 2147482001;\n  pointer-events: none;\n  opacity: 0.42;\n  mix-blend-mode: multiply;\n  background-image:\n    repeating-linear-gradient(0deg, rgba(122, 100, 68, 0.05) 0 1px, transparent 1px 3px),\n    repeating-linear-gradient(90deg, rgba(122, 100, 68, 0.035) 0 1px, transparent 1px 4px);\n}\n\n/* ---- 3. 标题与引文：宋体、墨色 ---------------------------------------- */\nh1, h2, h3, h4, h5, h6 {\n  font-family: var(--sishi-serif);\n  font-weight: 500;\n  letter-spacing: 0.01em;\n  color: #211d18;\n}\n\n[class*=\"_title\"], [class*=\"_heading\"], [class*=\"_Title\"] {\n  font-family: var(--sishi-serif);\n  letter-spacing: 0.01em;\n}\n\nblockquote {\n  font-family: var(--sishi-serif);\n  color: #4a4238;\n  border-left: 2px solid rgba(166, 61, 47, 0.45);\n  padding-left: 0.9em;\n  background: linear-gradient(90deg, rgba(166, 61, 47, 0.05), transparent 72%);\n}\n\nhr {\n  border: 0;\n  border-top: 1px solid rgba(38, 34, 29, 0.17);\n}\n\n/* 焦点：细朱边，而不是蓝光圈 */\n:focus-visible {\n  outline: 1px solid rgba(166, 61, 47, 0.55) !important;\n  outline-offset: 2px;\n}\n\n/* ---- 4. 案头：侧栏底部朱印 ------------------------------------------- */\n[class*=\"_sidebarCol\"] {\n  position: relative;\n}\n\n/* 朱印默认关闭：侧栏底部是账号入口，盖上就挡操作。\n   想开：document.body.dataset.sishiSeal = \"1\" */\n#sishi-seal { display: none; }\nbody[data-sishi-seal] #sishi-seal {\n  display: block;\n  position: fixed;\n  left: 16px;\n  bottom: 14px;\n  z-index: 2147482002;\n  pointer-events: none;\n  writing-mode: vertical-rl;\n  font-family: var(--sishi-serif);\n  font-size: 15px;\n  line-height: 1.05;\n  letter-spacing: 0.14em;\n  color: #fbf6ea;\n  background: #a63d2f;\n  padding: 7px 5px 5px;\n  border-radius: 2px;\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 2px 8px rgba(120, 40, 25, 0.18);\n  opacity: 0.9;\n}\n\n/* ---- 5. 滚动条：细、暖 ----------------------------------------------- */\n* {\n  scrollbar-width: thin;\n  scrollbar-color: rgba(38, 34, 29, 0.20) transparent;\n}\n\n/* ---- 6. 墨夜：深色模式退成墨底，不硬套白纸 --------------------------- */\nbody[data-ds-dark-theme] #sishi-paper {\n  background-color: #201d19;\n  mix-blend-mode: multiply;\n}\n\nbody[data-ds-dark-theme] #sishi-grain {\n  opacity: 0.3;\n  mix-blend-mode: soft-light;\n}\n\nbody[data-ds-dark-theme] {\n  --dsw-alias-label-primary: #ece4d6 !important;\n  --dsw-alias-label-secondary: #c3b7a5 !important;\n  --dsw-alias-brand-primary: #c9715f !important;\n  --dsw-alias-link: #d78a76 !important;\n}\n\nbody[data-ds-dark-theme] h1,\nbody[data-ds-dark-theme] h2,\nbody[data-ds-dark-theme] h3,\nbody[data-ds-dark-theme] [class*=\"_title\"] {\n  color: #efe7d8;\n}\n\n/* ---- 7. 尊重减弱动效 -------------------------------------------------- */\n@media (prefers-reduced-motion: reduce) {\n  * {\n    transition-duration: 0.01ms !important;\n    animation-duration: 0.01ms !important;\n  }\n}\n\n/* ============================================================\n   书案 · 多窗格层（v0.2.0）\n   - 面板：三/四列窗格，按工作区分画风\n   - 文袋：把文本签从此案拖到彼案（真实 prompt 投递）\n   - 墨迹拖尾 + 跨窗格边界粘滞\n   ============================================================ */\n\n#sishi-desk-trigger {\n  position: fixed;\n  right: 18px;\n  bottom: 96px;\n  z-index: 60;\n  width: 44px;\n  height: 44px;\n  border: 1px solid color-mix(in srgb, var(--sh-ink, #26221d) 24%, transparent);\n  background: color-mix(in srgb, var(--sh-paper, #f6f1e6) 88%, transparent);\n  color: var(--sh-cinnabar, #a63d2f);\n  font-family: var(--dsw-font-family-brand, Georgia, serif);\n  font-size: 17px;\n  letter-spacing: 0;\n  line-height: 1;\n  border-radius: 50%;\n  box-shadow: 0 6px 18px -10px rgba(38, 34, 29, 0.5), inset 0 0 0 3px rgba(250, 247, 240, 0.6);\n  cursor: pointer;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  transition: transform 180ms cubic-bezier(0.2, 0.8, 0.3, 1), box-shadow 180ms ease;\n}\n#sishi-desk-trigger:hover {\n  transform: translateY(-2px) rotate(-2deg);\n  box-shadow: 0 10px 22px -12px rgba(38, 34, 29, 0.55), inset 0 0 0 3px rgba(250, 247, 240, 0.7);\n}\n#sishi-desk-trigger:focus-visible {\n  outline: 2px solid var(--sh-cinnabar, #a63d2f);\n  outline-offset: 3px;\n}\n\n#sishi-desk {\n  position: fixed;\n  inset: 0;\n  z-index: 70;\n  display: flex;\n  flex-direction: column;\n  background:\n    radial-gradient(120% 90% at 50% -10%, rgba(255, 253, 246, 0.94), rgba(243, 236, 222, 0.97));\n  color: var(--sh-ink, #26221d);\n  font-family: var(--dsw-font-family, \"PingFang SC\", \"Microsoft YaHei\", sans-serif);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 220ms cubic-bezier(0.2, 0.8, 0.3, 1);\n}\n#sishi-desk.is-open {\n  opacity: 1;\n  pointer-events: auto;\n}\n\n.sd-bar {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 14px 22px;\n  border-bottom: 1px solid color-mix(in srgb, var(--sh-ink, #26221d) 12%, transparent);\n}\n.sd-bar .sd-name {\n  font-family: var(--dsw-font-family-brand, Georgia, serif);\n  font-size: 17px;\n  letter-spacing: 0.18em;\n  color: var(--sh-ink, #26221d);\n}\n.sd-bar .sd-hint {\n  font-size: 12px;\n  color: color-mix(in srgb, var(--sh-ink, #26221d) 55%, transparent);\n}\n.sd-bar .sd-spacer { flex: 1; }\n\n.sd-btn {\n  border: 1px solid color-mix(in srgb, var(--sh-ink, #26221d) 22%, transparent);\n  background: transparent;\n  color: color-mix(in srgb, var(--sh-ink, #26221d) 78%, transparent);\n  font-size: 12px;\n  padding: 5px 12px;\n  border-radius: 2px;\n  cursor: pointer;\n  transition: background 140ms ease, color 140ms ease;\n}\n.sd-btn:hover { background: color-mix(in srgb, var(--sh-ink, #26221d) 8%, transparent); }\n.sd-btn:focus-visible { outline: 2px solid var(--sh-cinnabar, #a63d2f); outline-offset: 2px; }\n.sd-btn[aria-pressed=\"true\"] {\n  background: color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 12%, transparent);\n  border-color: color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 42%, transparent);\n  color: var(--sh-cinnabar, #a63d2f);\n}\n\n.sd-body {\n  flex: 1;\n  min-height: 0;\n  display: grid;\n  grid-template-columns: 268px minmax(0, 1fr);\n}\n@media (max-width: 980px) {\n  .sd-body { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }\n}\n\n/* —— 文袋 —— */\n.sd-bag {\n  border-right: 1px solid color-mix(in srgb, var(--sh-ink, #26221d) 12%, transparent);\n  padding: 16px;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  min-height: 0;\n}\n.sd-bag h3 {\n  margin: 0;\n  font-size: 13px;\n  font-weight: 600;\n  letter-spacing: 0.14em;\n  color: color-mix(in srgb, var(--sh-ink, #26221d) 72%, transparent);\n}\n.sd-bag .sd-form { display: flex; flex-direction: column; gap: 8px; }\n.sd-bag input,\n.sd-bag textarea {\n  font: inherit;\n  font-size: 13px;\n  color: var(--sh-ink, #26221d);\n  background: color-mix(in srgb, var(--sh-paper, #f6f1e6) 70%, #fff);\n  border: 1px solid color-mix(in srgb, var(--sh-ink, #26221d) 20%, transparent);\n  border-radius: 2px;\n  padding: 7px 9px;\n  resize: vertical;\n}\n.sd-bag textarea { min-height: 76px; }\n.sd-bag input::placeholder,\n.sd-bag textarea::placeholder { color: #6b645b; opacity: 1; }\n.sd-bag input:focus-visible,\n.sd-bag textarea:focus-visible { outline: 2px solid var(--sh-cinnabar, #a63d2f); outline-offset: 1px; }\n\n.sd-docs { display: flex; flex-direction: column; gap: 8px; overflow: auto; min-height: 0; }\n.sd-chip {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 8px 10px;\n  background: color-mix(in srgb, var(--sh-paper, #f6f1e6) 84%, #fff);\n  border: 1px solid color-mix(in srgb, var(--sh-ink, #26221d) 16%, transparent);\n  border-left: 3px solid var(--sh-cinnabar, #a63d2f);\n  border-radius: 2px;\n  font-size: 13px;\n  cursor: grab;\n  touch-action: none;\n  user-select: none;\n  transition: transform 140ms ease, box-shadow 140ms ease;\n}\n.sd-chip:hover { transform: translateY(-1px); box-shadow: 0 4px 12px -8px rgba(38, 34, 29, 0.5); }\n.sd-chip:active { cursor: grabbing; }\n.sd-chip .sd-chip-meta { margin-left: auto; font-size: 11px; color: color-mix(in srgb, var(--sh-ink, #26221d) 50%, transparent); }\n\n/* —— 窗格 —— */\n.sd-panes {\n  display: grid;\n  gap: 14px;\n  padding: 16px;\n  overflow: auto;\n  align-content: start;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n}\n.sd-panes[data-cols=\"2\"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n.sd-panes[data-cols=\"4\"] { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n@media (max-width: 1180px) { .sd-panes, .sd-panes[data-cols=\"4\"] { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n@media (max-width: 760px) { .sd-panes, .sd-panes[data-cols=\"2\"] { grid-template-columns: minmax(0, 1fr); } }\n\n.sd-pane {\n  --pane: var(--sh-bamboo, #4f6b52);\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  min-height: 220px;\n  padding: 14px;\n  border: 1px solid color-mix(in srgb, var(--pane) 30%, transparent);\n  border-radius: 3px;\n  background: linear-gradient(180deg,\n    color-mix(in srgb, var(--pane) 7%, var(--sh-paper, #f6f1e6)) 0%,\n    color-mix(in srgb, var(--sh-paper, #f6f1e6) 92%, #fff) 100%);\n  transition: box-shadow 160ms ease, border-color 160ms ease, transform 160ms ease;\n}\n.sd-pane::before {\n  content: \"\";\n  position: absolute;\n  inset: 4px;\n  border: 1px solid color-mix(in srgb, var(--pane) 18%, transparent);\n  border-radius: 2px;\n  pointer-events: none;\n}\n.sd-pane[data-season=\"spring\"] { --pane: #4f6b52; }\n.sd-pane[data-season=\"summer\"] { --pane: #3f6b6a; }\n.sd-pane[data-season=\"autumn\"] { --pane: #b4703a; }\n.sd-pane[data-season=\"winter\"] { --pane: #5a6472; }\n.sd-pane.is-target {\n  border-color: var(--sh-cinnabar, #a63d2f);\n  box-shadow: 0 0 0 1px color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 40%, transparent), 0 12px 28px -20px rgba(38, 34, 29, 0.6);\n  transform: translateY(-2px);\n}\n.sd-pane.is-near { border-color: color-mix(in srgb, var(--pane) 70%, transparent); }\n\n.sd-pane-head { display: flex; align-items: baseline; gap: 8px; }\n.sd-pane-index {\n  font-family: var(--dsw-font-family-brand, Georgia, serif);\n  font-size: 12px;\n  letter-spacing: 0.1em;\n  color: color-mix(in srgb, var(--pane) 82%, transparent);\n}\n.sd-pane-title {\n  font-family: var(--dsw-font-family-brand, Georgia, serif);\n  font-size: 15px;\n  line-height: 1.3;\n  color: var(--sh-ink, #26221d);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.sd-pane-sub { font-size: 11px; color: color-mix(in srgb, var(--sh-ink, #26221d) 55%, transparent); }\n.sd-pane-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--pane); margin-left: auto; flex: 0 0 auto; }\n.sd-pane-dot[data-running=\"true\"] { background: var(--sh-cinnabar, #a63d2f); animation: sd-pulse 1.8s ease-out infinite; }\n@keyframes sd-pulse {\n  0% { box-shadow: 0 0 0 0 rgba(166, 61, 47, 0.35); }\n  70% { box-shadow: 0 0 0 6px rgba(166, 61, 47, 0); }\n  100% { box-shadow: 0 0 0 0 rgba(166, 61, 47, 0); }\n}\n.sd-pane-body {\n  flex: 1;\n  font-size: 12px;\n  line-height: 1.6;\n  color: color-mix(in srgb, var(--sh-ink, #26221d) 62%, transparent);\n  border-top: 1px dashed color-mix(in srgb, var(--sh-ink, #26221d) 14%, transparent);\n  padding-top: 8px;\n  min-height: 56px;\n}\n.sd-pane-foot { display: flex; align-items: center; gap: 8px; }\n.sd-pane-foot .sd-note { font-size: 11px; color: color-mix(in srgb, var(--sh-ink, #26221d) 50%, transparent); }\n\n/* —— 拖拽幽灵与墨迹 —— */\n#sishi-desk-canvas {\n  position: fixed;\n  inset: 0;\n  z-index: 90;\n  pointer-events: none;\n}\n.sd-ghost {\n  position: fixed;\n  z-index: 95;\n  left: 0;\n  top: 0;\n  pointer-events: none;\n  max-width: 240px;\n  padding: 8px 12px;\n  font-size: 13px;\n  color: var(--sh-ink, #26221d);\n  background: color-mix(in srgb, var(--sh-paper, #f6f1e6) 94%, #fff);\n  border: 1px solid color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 45%, transparent);\n  border-left: 3px solid var(--sh-cinnabar, #a63d2f);\n  border-radius: 2px;\n  box-shadow: 0 18px 34px -22px rgba(38, 34, 29, 0.7);\n  will-change: transform;\n  transition: transform 90ms linear, border-radius 120ms ease, scale 120ms ease;\n}\n.sd-ghost.is-sticky {\n  scale: 1.08;\n  border-radius: 14px 4px 14px 4px;\n  border-color: color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 70%, transparent);\n}\n\n.sd-toast {\n  position: fixed;\n  left: 50%;\n  bottom: 28px;\n  transform: translate(-50%, 12px);\n  z-index: 96;\n  padding: 8px 16px;\n  font-size: 13px;\n  color: var(--sh-paper, #f6f1e6);\n  background: color-mix(in srgb, var(--sh-ink, #26221d) 88%, transparent);\n  border-radius: 2px;\n  opacity: 0;\n  transition: opacity 200ms ease, transform 200ms ease;\n  pointer-events: none;\n}\n.sd-toast.is-show { opacity: 1; transform: translate(-50%, 0); }\n.sd-empty { padding: 28px 16px; font-size: 13px; color: color-mix(in srgb, var(--sh-ink, #26221d) 55%, transparent); }\n\n@media (prefers-reduced-motion: reduce) {\n  #sishi-desk,\n  .sd-pane,\n  .sd-ghost,\n  .sd-toast,\n  .sd-chip { transition: none; animation: none; }\n}\n\n/* ============================================================\n   收案与墨案（v0.2.1）\n   ============================================================ */\n\n/* 触发印抬到书案之上，打开时翻成朱砂「收」 */\n#sishi-desk-trigger { z-index: 80; }\n#sishi-desk-trigger.is-open {\n  background: var(--sh-cinnabar, #a63d2f);\n  border-color: transparent;\n  color: #fbf8f1;\n  box-shadow: 0 8px 20px -10px rgba(38, 34, 29, 0.6), inset 0 0 0 3px rgba(255, 255, 255, 0.18);\n}\n#sishi-desk-trigger.is-open:hover { transform: translateY(0) rotate(2deg); }\n\n/* 收案做成本层唯一主按钮 */\n.sd-btn.sd-btn-close {\n  color: #fbf8f1;\n  background: var(--sh-cinnabar, #a63d2f);\n  border-color: transparent;\n}\n.sd-btn.sd-btn-close:hover { background: color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 88%, #000); }\n\n/* 墨案：暗案面，靠近 demo 里的墨色长案 */\n#sishi-desk[data-tone=\"ink\"] {\n  background: radial-gradient(120% 90% at 50% -10%, #252019, #14110d 72%);\n  color: #e9e0cf;\n}\n#sishi-desk[data-tone=\"ink\"] .sd-bar { border-bottom-color: rgba(233, 224, 207, 0.16); }\n#sishi-desk[data-tone=\"ink\"] .sd-name { color: #f1e8d6; }\n#sishi-desk[data-tone=\"ink\"] .sd-hint { color: rgba(233, 224, 207, 0.6); }\n#sishi-desk[data-tone=\"ink\"] .sd-btn {\n  color: rgba(239, 230, 212, 0.86);\n  border-color: rgba(233, 224, 207, 0.22);\n  background: transparent;\n}\n#sishi-desk[data-tone=\"ink\"] .sd-btn:hover { background: rgba(233, 224, 207, 0.09); }\n#sishi-desk[data-tone=\"ink\"] .sd-btn[aria-pressed=\"true\"] {\n  color: #f6eddc;\n  border-color: color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 70%, transparent);\n  background: color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 22%, transparent);\n}\n#sishi-desk[data-tone=\"ink\"] .sd-btn.sd-btn-close {\n  color: #fbf8f1;\n  background: var(--sh-cinnabar, #a63d2f);\n  border-color: transparent;\n}\n#sishi-desk[data-tone=\"ink\"] .sd-btn.sd-btn-close:hover { background: color-mix(in srgb, var(--sh-cinnabar, #a63d2f) 88%, #000); }\n#sishi-desk[data-tone=\"ink\"] .sd-bag { border-right-color: rgba(233, 224, 207, 0.14); }\n#sishi-desk[data-tone=\"ink\"] .sd-bag h3 { color: rgba(239, 230, 212, 0.72); }\n#sishi-desk[data-tone=\"ink\"] .sd-bag input,\n#sishi-desk[data-tone=\"ink\"] .sd-bag textarea {\n  color: #efe6d4;\n  background: rgba(233, 224, 207, 0.06);\n  border-color: rgba(233, 224, 207, 0.2);\n}\n#sishi-desk[data-tone=\"ink\"] .sd-bag input::placeholder,\n#sishi-desk[data-tone=\"ink\"] .sd-bag textarea::placeholder { color: rgba(233, 224, 207, 0.55); }\n#sishi-desk[data-tone=\"ink\"] .sd-chip {\n  color: #f0e7d5;\n  background: #221d16;\n  border-color: rgba(233, 224, 207, 0.18);\n}\n#sishi-desk[data-tone=\"ink\"] .sd-pane {\n  background: linear-gradient(180deg,\n    color-mix(in srgb, var(--pane) 20%, #1b1712) 0%,\n    #171310 100%);\n  border-color: color-mix(in srgb, var(--pane) 46%, transparent);\n}\n#sishi-desk[data-tone=\"ink\"] .sd-pane-title { color: #f2e9d7; }\n#sishi-desk[data-tone=\"ink\"] .sd-pane-sub,\n#sishi-desk[data-tone=\"ink\"] .sd-pane-foot,\n#sishi-desk[data-tone=\"ink\"] .sd-note { color: rgba(233, 224, 207, 0.62); }\n#sishi-desk[data-tone=\"ink\"] .sd-pane-body { color: rgba(233, 224, 207, 0.74); }\n#sishi-desk[data-tone=\"ink\"] .sd-pane-index { color: color-mix(in srgb, var(--pane) 70%, #efe6d4); }\n#sishi-desk[data-tone=\"ink\"] .sd-empty { color: rgba(233, 224, 207, 0.55); }\n#sishi-desk[data-tone=\"ink\"] .sd-toast {\n  color: #f6eddc;\n  background: rgba(28, 23, 18, 0.94);\n  border-color: rgba(233, 224, 207, 0.24);\n}\n";

    const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
    const SEASON_CN = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
    const ORDINALS = ['壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌'];
    const STORE_KEY = 'sishi-desk-docs';

    /* ---------- 宿主服务读取（防御式：失败只降级，不抛给宿主） ---------- */
    function snapshotOf(face) {
      try {
        if (!face) return null;
        if (typeof face.getSnapshot === 'function') return face.getSnapshot();
        if (typeof face.get === 'function') return face.get();
        if (typeof face.value !== 'undefined') return face.value;
        return face;
      } catch (err) {
        return null;
      }
    }

    function useSessionRows(ctx) {
      const [state, setState] = useState(null);
      const [failed, setFailed] = useState('');
      useEffect(() => {
        const svc = ctx && ctx.sessions;
        if (!svc || !svc.list) {
          setFailed('sessions 服务不可用');
          return undefined;
        }
        const read = () => {
          const value = snapshotOf(svc.list);
          if (value && Array.isArray(value.ids)) setState(value);
        };
        read();
        let off = null;
        try {
          if (typeof svc.list.subscribe === 'function') off = svc.list.subscribe(read);
        } catch (err) { /* 快照不可订阅时退回轮询 */ }
        const timer = setInterval(read, 1500);
        return () => {
          if (off) { try { off(); } catch (err) { /* noop */ } }
          clearInterval(timer);
        };
      }, [ctx]);
      return { state, failed };
    }

    function loadDocs() {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch (err) {
        return [];
      }
    }

    function saveDocs(list) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (err) { /* 存储关闭时仅当次可用 */ }
    }

    /* ---------- 文袋表单 ---------- */
    function DocForm({ onAdd }) {
      const [title, setTitle] = useState('');
      const [body, setBody] = useState('');
      const submit = (event) => {
        event.preventDefault();
        const name = title.trim();
        const text = body.trim();
        if (!name || !text) return;
        onAdd({ id: 'd' + Date.now().toString(36), title: name, body: text });
        setTitle('');
        setBody('');
      };
      return h('form', { className: 'sd-form', onSubmit: submit },
        h('input', {
          value: title,
          onChange: (e) => setTitle(e.target.value),
          placeholder: '文档名，例如 会议纪要',
          'aria-label': '文档名',
        }),
        h('textarea', {
          value: body,
          onChange: (e) => setBody(e.target.value),
          placeholder: '正文，投递时整段发到目标会话',
          'aria-label': '文档正文',
        }),
        h('button', { type: 'submit', className: 'sd-btn' }, '收入文袋'),
      );
    }

    /* ---------- 单个窗格 ---------- */
    function Pane({ row, index }) {
      const season = SEASONS[index % 4];
      const title = row.displayTitle || row.id;
      const tail = row.cwd ? String(row.cwd).split(/[\\/]/).pop() : '未绑定目录';
      const when = new Date(row.updatedAt || Date.now()).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      const body = row.running ? '正在应答，可继续投递，排队进入。' : '静候。把左侧文袋里的文档签拖到这里，即向此会话投递一条消息。';
      return h('article', {
        className: 'sd-pane',
        'data-season': season,
        'data-session': row.id,
        'data-title': title,
      },
      h('div', { className: 'sd-pane-head' },
        h('span', { className: 'sd-pane-index' }, ORDINALS[index] || String(index + 1)),
        h('span', { className: 'sd-pane-title', title }, title),
        h('span', {
          className: 'sd-pane-dot',
          'data-running': row.running ? 'true' : 'false',
          'aria-label': row.running ? '运行中' : '空闲',
        }),
      ),
      h('div', { className: 'sd-pane-sub' }, `${SEASON_CN[season]}案 · ${tail}`),
      h('div', { className: 'sd-pane-body' }, body),
      h('div', { className: 'sd-pane-foot' }, h('span', { className: 'sd-note' }, `更新于 ${when}`)),
      );
    }

    /* ---------- 书案主体 ---------- */
    function createDesk(ctx) {
      return function SishiDesk() {
        const { state: listState, failed } = useSessionRows(ctx);
        const [open, setOpen] = useState(false);
        const [cols, setCols] = useState(3);
        const [tone, setTone] = useState(() => {
          try { return localStorage.getItem('sishi.desk.tone') || 'paper'; } catch { return 'paper'; }
        });
        const [docs, setDocs] = useState(loadDocs);
        const [drag, setDrag] = useState(null);
        const [toast, setToast] = useState('');
        const canvasRef = useRef(null);
        const trailRef = useRef([]);
        const dragRef = useRef(null);
        const toastTimer = useRef(null);
        const busyRef = useRef(false);

        const rows = [];
        if (listState && Array.isArray(listState.ids) && listState.byId) {
          for (const id of listState.ids) {
            const row = listState.byId[id];
            if (!row || row.origin === 'subagent') continue;
            rows.push(row);
          }
        }

        const showToast = useCallback((text) => {
          setToast(text);
          if (toastTimer.current) clearTimeout(toastTimer.current);
          toastTimer.current = setTimeout(() => setToast(''), 2400);
        }, []);

        useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);
        useEffect(() => { saveDocs(docs); }, [docs]);
        useEffect(() => {
          try { localStorage.setItem('sishi.desk.tone', tone); } catch {}
        }, [tone]);

        useEffect(() => {
          const onKey = (event) => {
            if (event.key === 'Escape' && open) setOpen(false);
            if (event.altKey && event.ctrlKey && (event.key === 'k' || event.key === 'K')) {
              event.preventDefault();
              setOpen((prev) => !prev);
            }
          };
          window.addEventListener('keydown', onKey);
          return () => window.removeEventListener('keydown', onKey);
        }, [open]);

        const deliver = async (sessionId, doc, title) => {
          const svc = ctx && ctx.sessions;
          if (!svc || typeof svc.using !== 'function') {
            showToast('投递失败：sessions 服务不可用');
            return;
          }
          if (busyRef.current) return;
          busyRef.current = true;
          try {
            const text = `【书案投递】《${doc.title}》\n\n${doc.body}`;
            await svc.using(sessionId, { source: 'sishi-desk' }, async (reference) => {
              const binding = await reference.ready;
              return binding.session.prompt([{ type: 'text', text }], 'queue');
            });
            showToast(`已投递到「${title || sessionId}」`);
          } catch (err) {
            showToast('投递失败：' + ((err && err.message) || String(err)));
          } finally {
            busyRef.current = false;
          }
        };
        const deliverRef = useRef(deliver);
        deliverRef.current = deliver;

        /* —— 墨迹拖尾：拖拽期间 Canvas 逐帧淡出 —— */
        useEffect(() => {
          if (!drag) {
            trailRef.current = [];
            return undefined;
          }
          const canvas = canvasRef.current;
          if (!canvas) return undefined;
          const g2d = canvas.getContext('2d');
          const fit = () => {
            canvas.width = Math.floor(window.innerWidth);
            canvas.height = Math.floor(window.innerHeight);
          };
          fit();
          window.addEventListener('resize', fit);
          let raf = 0;
          const tick = () => {
            g2d.globalCompositeOperation = 'destination-out';
            g2d.fillStyle = 'rgba(0,0,0,0.10)';
            g2d.fillRect(0, 0, canvas.width, canvas.height);
            const pts = trailRef.current;
            const now = performance.now();
            g2d.globalCompositeOperation = 'source-over';
            for (let i = 1; i < pts.length; i += 1) {
              const a = pts[i - 1];
              const b = pts[i];
              const age = (now - b.t) / 620;
              if (age >= 1) continue;
              g2d.strokeStyle = `rgba(166,61,47,${(1 - age) * 0.5})`;
              g2d.lineWidth = Math.max(1.2, 4.6 * (1 - age));
              g2d.lineCap = 'round';
              g2d.beginPath();
              g2d.moveTo(a.x, a.y);
              g2d.lineTo(b.x, b.y);
              g2d.stroke();
            }
            trailRef.current = pts.filter((p) => now - p.t < 700);
            if (dragRef.current) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
          return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', fit);
            g2d.clearRect(0, 0, canvas.width, canvas.height);
          };
        }, [Boolean(drag)]);

        /* —— 指针拖拽：接近窗格边界时吸附（粘滞感） —— */
        useEffect(() => {
          if (!drag) return undefined;
          const move = (event) => {
            const x = event.clientX;
            const y = event.clientY;
            trailRef.current.push({ x, y, t: performance.now() });
            const panes = Array.from(document.querySelectorAll('.sd-pane'));
            let target = null;
            let near = false;
            for (const pane of panes) {
              const rect = pane.getBoundingClientRect();
              const inside = x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
              const pad = 26;
              const inPad = x >= rect.left - pad && x <= rect.right + pad && y >= rect.top - pad && y <= rect.bottom + pad;
              if (inside) {
                target = pane;
                const edge = Math.min(x - rect.left, rect.right - x, y - rect.top, rect.bottom - y);
                if (edge < 22) near = true;
              } else if (inPad) {
                near = true;
              }
            }
            for (const pane of panes) {
              pane.classList.toggle('is-target', pane === target);
              pane.classList.toggle('is-near', near && pane !== target);
            }
            const next = { doc: drag.doc, x, y, sticky: near, target: target ? target.dataset.session : null };
            dragRef.current = next;
            setDrag(next);
          };
          const up = (event) => {
            const hit = document.elementFromPoint(event.clientX, event.clientY);
            const host = hit && hit.closest ? hit.closest('.sd-pane') : null;
            for (const node of document.querySelectorAll('.sd-pane')) {
              node.classList.remove('is-target', 'is-near');
            }
            const doc = dragRef.current && dragRef.current.doc;
            dragRef.current = null;
            setDrag(null);
            if (host && host.dataset.session && doc) {
              deliverRef.current(host.dataset.session, doc, host.dataset.title);
            }
          };
          window.addEventListener('pointermove', move, { passive: true });
          window.addEventListener('pointerup', up, { passive: true });
          window.addEventListener('pointercancel', up, { passive: true });
          return () => {
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerup', up);
            window.removeEventListener('pointercancel', up);
          };
        }, [Boolean(drag)]);

        const startDrag = (event, doc) => {
          if (event.button !== 0) return;
          event.preventDefault();
          const next = { doc, x: event.clientX, y: event.clientY, sticky: false, target: null };
          dragRef.current = next;
          setDrag(next);
        };

        const addDoc = (doc) => setDocs((prev) => [doc, ...prev].slice(0, 24));
        const removeDoc = (id) => setDocs((prev) => prev.filter((d) => d.id !== id));

        const trigger = h('button', {
          id: 'sishi-desk-trigger',
          type: 'button',
          className: open ? 'is-open' : '',
          title: open ? '收案（Esc）' : '书案（Ctrl+Alt+K）',
          'aria-label': open ? '收起书案工作台' : '打开书案工作台',
          'aria-expanded': open ? 'true' : 'false',
          onClick: () => setOpen((prev) => !prev),
        }, open ? '收' : '案');

        const bar = h('div', { className: 'sd-bar' },
          h('span', { className: 'sd-name' }, '书 案'),
          h('span', { className: 'sd-hint' }, '把文档签从此案拖到彼案，即投入那场对话'),
          h('span', { className: 'sd-spacer' }),
          h('button', {
            type: 'button',
            className: 'sd-btn',
            'aria-pressed': cols === 2 ? 'true' : 'false',
            onClick: () => setCols(2),
          }, '双案'),
          h('button', {
            type: 'button',
            className: 'sd-btn',
            'aria-pressed': cols === 3 ? 'true' : 'false',
            onClick: () => setCols(3),
          }, '三案'),
          h('button', {
            type: 'button',
            className: 'sd-btn',
            'aria-pressed': cols === 4 ? 'true' : 'false',
            onClick: () => setCols(4),
          }, '四案'),
          h('button', {
            type: 'button',
            className: 'sd-btn',
            'aria-pressed': tone === 'ink' ? 'true' : 'false',
            title: '切换案面：纸 / 墨',
            onClick: () => setTone((prev) => (prev === 'ink' ? 'paper' : 'ink')),
          }, tone === 'ink' ? '纸案' : '墨案'),
          h('button', {
            type: 'button',
            className: 'sd-btn sd-btn-close',
            title: '收起书案（Esc）',
            onClick: () => setOpen(false),
          }, '收案'),
        );

        const chipNodes = docs.map((doc) => h('div', {
          key: doc.id,
          className: 'sd-chip',
          title: '按住拖到右侧任一窗格（双击移除）',
          onPointerDown: (event) => startDrag(event, doc),
          onDoubleClick: () => removeDoc(doc.id),
        },
        h('span', null, doc.title),
        h('span', { className: 'sd-chip-meta' }, `${doc.body.length} 字`),
        ));

        const bag = h('aside', { className: 'sd-bag' },
          h('h3', null, '文 袋'),
          h(DocForm, { onAdd: addDoc }),
          h('div', { className: 'sd-docs' },
            docs.length === 0
              ? h('div', { className: 'sd-empty' }, '尚无文书。写入一段，或从别处复制正文收入此处。')
              : chipNodes,
          ),
        );

        const paneNodes = rows.slice(0, 8).map((row, index) => h(Pane, { key: row.id, row, index }));
        const panesChildren = [];
        if (failed) panesChildren.push(h('div', { key: 'fail', className: 'sd-empty' }, failed + '：请确认插件已注入 sessions。'));
        if (rows.length === 0 && !failed) panesChildren.push(h('div', { key: 'wait', className: 'sd-empty' }, '会话列表尚未就绪…'));
        for (const node of paneNodes) panesChildren.push(node);

        const panes = h('div', { className: 'sd-panes', 'data-cols': String(cols) }, panesChildren);

        const ghost = drag
          ? h('div', {
            className: 'sd-ghost' + (drag.sticky ? ' is-sticky' : ''),
            style: { transform: `translate(${drag.x + 14}px, ${drag.y + 12}px)` },
          }, drag.doc.title)
          : null;

        const panel = h('div', {
          id: 'sishi-desk',
          className: open ? 'is-open' : '',
          'data-tone': tone,
          'aria-hidden': open ? 'false' : 'true',
          role: 'dialog',
          'aria-label': '书案工作台',
        },
        bar,
        h('div', { className: 'sd-body' }, bag, panes),
        h('canvas', { id: 'sishi-desk-canvas', ref: canvasRef, 'aria-hidden': 'true' }),
        ghost,
        h('div', { className: 'sd-toast' + (toast ? ' is-show' : ''), role: 'status' }, toast),
        );

        return h(React.Fragment, null, trigger, panel);
      };
    }

    function SishiSkin() {
      return h(
        React.Fragment,
        null,
        h('style', { id: 'sishi-skin-style', dangerouslySetInnerHTML: { __html: CSS } }),
        h('div', { id: 'sishi-paper', 'aria-hidden': 'true' }),
        h('div', { id: 'sishi-grain', 'aria-hidden': 'true' }),
        h('div', { id: 'sishi-seal', 'aria-hidden': 'true' }, '四時'),
      );
    }

    return {
      inject: ['slots', 'sessions'],
      apply(ctx) {
        ctx.slots.inject('shell.overlay', () =>
          ctx.slots.register({ name: 'shell.overlay', id: 'sishi-skin', order: 5 }, SishiSkin),
        );
        try {
          const Desk = createDesk(ctx);
          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register({ name: 'shell.overlay', id: 'sishi-desk', order: 6 }, Desk),
          );
        } catch (err) {
          console.warn('[sishi] 书案未能挂载：', err);
        }
      },
    };
  },
});
