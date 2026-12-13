# 四时书案 · Sishi Desk

把 **DeepSeek Harness Web 界面**换成宣纸与墨的视觉皮肤：暖纸底、墨字、朱砂点睛、宋体标题、极细纸纹。

不改布局、不加按钮、不接管交互——它只是一层视觉。装上之后工作台还是原来的工作台，只是纸上换了墨。

> 视觉层插件：`platform: web`、`immediately: true`，通过 `shell.overlay` 槽位注入 `<style>` 与两层装饰，卸载即还原。
>
> 同一份插件里还带一个**书案工作台**（v0.2.0 起）：右下角「案」字印，或 `Ctrl+Alt+K` 打开，把多个会话并排看、把文档签从此案拖到彼案，即向那场对话投递一条消息。

## 书案 · 多窗格工作台

打开后是宣纸长案：左边**文袋**（写入文档签），右边是窗格阵列，每个窗格是一场真实会话。

| 动作 | 结果 |
| --- | --- |
| 点右下「案」印 / `Ctrl+Alt+K` | 开／收书案（开着时印会翻成朱砂「收」） |
| `收案` 按钮 / `Esc` | 收起书案，回到原工作台 |
| `墨案 / 纸案` | 案面换色：纸案是宣纸，墨案是墨色长案（更接近设计稿） |
| `双案 / 三案 / 四案` | 窗格列数 |
| 文袋里写标题与正文 → 收入文袋 | 生成一张文档签，存在本地 `localStorage` |
| 按住文档签拖向窗格 | 墨迹拖尾跟随；接近窗格边界时窗格吸气、文档签微微鼓起（粘滞感） |
| 松手落在窗格上 | 向该会话投递一条 `【书案投递】《标题》` + 正文的消息 |
| 双击文档签 | 移除 |

窗格按序取春夏秋冬四种画风（竹青 / 松石 / 赭石 / 青灰），标题、边线、内框、提示文字同色系；
运行中的会话在标题右侧亮一颗朱砂呼吸点。

案面颜色与列数会记在 `localStorage`（`sishi.desk.tone`），下次打开保持上次的样子。

投递走的是宿主自己的 `ctx.sessions.using(id).ready → session.prompt(...)` 通道，与你手打一条消息同权：
它进的是那场对话的收件队列，不会绕过任何权限或确认。目标会话空闲时可由宿主起一轮；若宿主没有为该会话拉起运行，消息会停在队列里，等它下次开跑。

插件启动顺序上，书案是**第二块** overlay（`order: 6`），任何一步失败只 `console.warn` 并收起书案，不会影响皮肤本身：

```js
inject: ['slots', 'sessions']
try { ctx.slots.inject('shell.overlay', () => ctx.slots.register({ ... id: 'sishi-desk' }, Desk)) }
catch (err) { console.warn('[sishi] 书案未能挂载：', err) }
```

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
| 书案 | 多窗格工作台与拖拽投递，见上一节 |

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
  desk.css              书案多窗格层
  tokens.css            生成的色板覆盖
  gen-tokens.mjs        色阶 → tokens.css
  build-client.mjs      CSS → client.js（含 desk.css）
  plugin/               可安装的 DSH 插件包
skill/
  dsh-sishi-skin/       让 Agent 也能改这套皮肤的 skill
```

## skill

`skill/dsh-sishi-skin/SKILL.md` 是给 Agent 的操作手册：先探宿主令牌、再换色阶、构建、装、验；附一套视觉护栏（不改布局、不做假数据、朱印默认关）。

把整个 `skill/dsh-sishi-skin` 目录放进 `~/.dsh/skills/` 即可被 Agent 使用。

## 已知限制

- 宿主改版重命名令牌时，覆盖会部分失效；重新 dump 一份令牌再对表即可。
- 书案窗格显示的是**会话摘要卡**（标题、工作目录、运行态、更新时间），不是对话正文的镜像——宿主把对话界面锁在唯一的 `main` 槽里，插件拿不到第二份 ChatView。
- 文档签是插件自持的文本（存 `localStorage`），不是宿主工作区里的文件；投递出去的是这段话，不是文件句柄。
- 纸纹层是整页 fixed 层，会盖在弹层之上（`pointer-events: none`，不拦操作）。
- 暗色模式只校准了纸层与三组字色。

## License

MIT

## 演示 · 纯 HTML 版

想先看交互与观感（不装插件）：直接打开 `demo/sishi-desk.html`。

- 双案 / 三案 / 四案切换，墨案深色，收案折叠
- 文书跨案拖拽：墨球粘连、案缝吸附减速、拖尾飞白、落点高亮、投入提示
- 键盘可替代：Tab 到文书，Enter 送到下一案
- 地址加 `?pose=drag` 可摆出拖拽中的定格，方便截图

截图：`docs/screenshots/demo-desk.png`、`docs/screenshots/demo-drag.png`
