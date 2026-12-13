# 四时书案 · Sishi Desk

把 **DeepSeek Harness Web 界面**换成宣纸与墨的视觉皮肤：暖纸底、墨字、朱砂点睛、宋体标题、极细纸纹。

不改布局、不加按钮、不接管交互——它只是一层视觉。装上之后工作台还是原来的工作台，只是纸上换了墨。

> 视觉层插件：`platform: web`、`immediately: true`，通过 `shell.overlay` 槽位注入 `<style>` 与两层装饰，卸载即还原。

## 安装

### 插件目录（推荐）

```bash
# 1. 克隆
git clone https://github.com/hr967nnjh5-wq/sishi-workbench.git
cd sishi-workbench

# 2. 安装插件（DSH 桌面端）
#    设置 → 插件 → 安装本地插件 → 选择 ./skin/plugin
```

装完刷新界面即可；不想要了，在插件列表里停用，界面立刻回到原样。

### profile 补丁（命令行 / 多环境）

```bash
# 把插件放进 profile 的 node_modules
cp -r skin/plugin ~/.dsh/profiles/web/node_modules/@sishi/dsh-skin

# 以 --patch 叠加（不改动 profile 自己的 cordis.patch.yml）
dsh web --patch "$(pwd)/sishi.patch.yml" --port 51235
```

`sishi.patch.yml`：

```yaml
- insert:
    - id: sishi-skin
      name: '@sishi/dsh-skin'
```

## 它具体改了什么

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

## 改色

```bash
# 改 skin/gen-tokens.mjs 里的色阶
node skin/gen-tokens.mjs > skin/tokens.css
node skin/build-client.mjs        # 把 CSS 嵌进 client.js
```

`client.js` 是生成物，但**提交进仓库**——安装方不需要 Node 构建。

## 目录

```
skin/
  sishi-skin.css        视觉层
  tokens.css            生成的色板覆盖
  gen-tokens.mjs        色阶 → tokens.css
  build-client.mjs      CSS → client.js
  plugin/               可安装的 DSH 插件包
skill/
  dsh-sishi-skin/       让 Agent 也能改这套皮肤的 skill
```

## skill

`skill/dsh-sishi-skin/SKILL.md` 是给 Agent 的操作手册：先探宿主令牌、再换色阶、构建、装、验；附一套视觉护栏（不改布局、不做假数据、朱印默认关）。

把整个 `skill/dsh-sishi-skin` 目录放进 `~/.dsh/skills/` 即可被 Agent 使用。

## 已知限制

- 宿主改版重命名令牌时，覆盖会部分失效；重新 dump 一份令牌再对表即可。
- 纸纹层是整页 fixed 层，会盖在弹层之上（`pointer-events: none`，不拦操作）。
- 暗色模式只校准了纸层与三组字色。

## License

MIT
