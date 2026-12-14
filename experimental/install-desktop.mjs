// Deploy the four-season composed-pane client bundles into the DSH desktop
// app. Requires the desktop app to be closed: the shipped app.asar is renamed
// to app.asar.orig and kept for rollback, and the unpacked app tree (with our
// patched bundles on top) takes its place.
//
// Usage:  node install-desktop.mjs           (deploy)
//         node install-desktop.mjs --status  (report current state)
//         node install-desktop.mjs --rollback (restore app.asar.orig)
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
const root = path.resolve(here, '..', '..')
const resources = process.env.DSH_DESKTOP_RESOURCES ?? path.join(process.env.LOCALAPPDATA ?? '', 'Programs', 'DeepSeek Harness', 'resources')
const asar = path.join(resources, 'app.asar')
const orig = path.join(resources, 'app.asar.orig')
const appDir = path.join(resources, 'app')
const staged = process.env.DSH_DESKTOP_APP_TREE ?? path.join(root, 'asar', 'app')
const bundles = fs.existsSync(path.join(root, 'desk-port', 'bundle')) ? path.join(root, 'desk-port', 'bundle') : path.join(here, 'desktop-bundle')
const mode = process.argv[2] ?? '--deploy'

function running() {
  try {
    const out = execFileSync('tasklist', ['/FI', 'IMAGENAME eq DeepSeek Harness.exe', '/NH'], { encoding: 'utf8' })
    return /DeepSeek Harness\.exe/i.test(out)
  } catch { return false }
}

function status() {
  return {
    resources,
    asar: fs.existsSync(asar),
    appDir: fs.existsSync(appDir),
    orig: fs.existsSync(orig),
    running: running(),
  }
}

if (mode === '--status') { console.log(JSON.stringify(status(), null, 2)); process.exit(0) }

if (mode === '--rollback') {
  if (running()) { console.error('请先完全退出 DeepSeek Harness 桌面端，再运行回滚。'); process.exit(1) }
  if (fs.existsSync(appDir)) fs.rmSync(appDir, { recursive: true, force: true })
  if (fs.existsSync(orig)) fs.renameSync(orig, asar)
  console.log(JSON.stringify(status(), null, 2))
  process.exit(0)
}

if (mode !== '--deploy') { console.error('unknown mode', mode); process.exit(1) }
if (running()) {
  console.error('检测到 DeepSeek Harness 桌面端正在运行。请先完全退出（包括托盘），再重新运行本脚本。')
  process.exit(1)
}
if (!fs.existsSync(asar) && !fs.existsSync(orig)) { console.error('找不到 app.asar:', asar); process.exit(1) }
if (fs.existsSync(asar) && !fs.existsSync(orig)) fs.renameSync(asar, orig)
if (!fs.existsSync(appDir)) {
  if (!fs.existsSync(staged)) { console.error('找不到展开的 app 目录:', staged); process.exit(1) }
  fs.cpSync(staged, appDir, { recursive: true })
}
for (const pkg of ['session', 'renderer', 'layout']) {
  fs.copyFileSync(
    path.join(bundles, pkg, 'client.js'),
    path.join(appDir, 'dsh', 'node_modules', '@deepseek-ai', `dsh-client-ui-${pkg}`, 'lib', 'client.js'),
  )
}
console.log('deployed', JSON.stringify(status(), null, 2))
