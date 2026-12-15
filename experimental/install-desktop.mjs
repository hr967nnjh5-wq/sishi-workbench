// Deploy the four-season composed-pane client bundles into the DSH desktop
// app. When the desktop app is running the script closes it, waits for exit,
// swaps app.asar for the unpacked app tree with our patched bundles on top,
// then relaunches it. The shipped app.asar is kept as app.asar.orig.
// Bundles here target DSH desktop 0.3.0-rc.2 (0.2.2-rc.5 legacy bundles are
// reproducible with patch-desktop.mjs's 0.2.2 branch).
//
// Usage:  node install-desktop.mjs             (deploy, restarts app)
//         node install-desktop.mjs --status    (report current state)
//         node install-desktop.mjs --rollback  (restore app.asar.orig, restarts app)
//         add --no-restart to skip relaunching after deploy/rollback
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync, spawn } from 'node:child_process'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const resources = process.env.DSH_DESKTOP_RESOURCES ?? path.join(process.env.LOCALAPPDATA ?? '', 'Programs', 'DeepSeek Harness', 'resources')
const exe = path.join(path.dirname(resources), 'DeepSeek Harness.exe')
const asar = path.join(resources, 'app.asar')
const orig = path.join(resources, 'app.asar.orig')
const appDir = path.join(resources, 'app')
const runtimeSrc = path.join(resources, 'runtime')
const runtimeLink = path.join(appDir, 'runtime')
const staged = process.env.DSH_DESKTOP_APP_TREE ?? path.join(root, 'asar', 'app')
const bundles = path.join(here, 'desktop-bundle')
const mode = process.argv[2] ?? '--deploy'
const noRestart = process.argv.includes('--no-restart')
const SUPPORTED_VERSIONS = ['0.3.0-rc.2', '0.2.2-rc.5']
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)

function ps(script) {
  return execFileSync('powershell', ['-NoProfile', '-Command', script], { encoding: 'utf8', timeout: 20000 })
}

function running() {
  if (process.env.DSH_DESKTOP_ASSUME_STOPPED === '1') return false
  try {
    const out = ps("(Get-Process -Name 'DeepSeek Harness' -ErrorAction SilentlyContinue | Measure-Object).Count")
    if (Number(String(out).trim()) > 0) return true
  } catch { /* PowerShell unavailable: fall through */ }
  try {
    const out = execFileSync('tasklist', ['/FI', 'IMAGENAME eq DeepSeek Harness.exe', '/NH'], { encoding: 'utf8' })
    return /DeepSeek Harness\.exe/i.test(out)
  } catch { return false }
}

function stopApp() {
  if (!running()) return true
  console.log('检测到 DSH 桌面端正在运行，先关闭它（本窗口不会关闭）…')
  try { ps("Get-Process -Name 'DeepSeek Harness' -ErrorAction SilentlyContinue | Stop-Process -Force") } catch { /* fall through to wait */ }
  for (let i = 0; i < 80; i++) {
    if (!running()) return true
    sleep(250)
  }
  return !running()
}

function startApp() {
  if (noRestart) return false
  if (!fs.existsSync(exe)) { console.error('找不到桌面端可执行文件:', exe); return false }
  const child = spawn(exe, [], { detached: true, stdio: 'ignore' })
  child.unref()
  return true
}

function status() {
  return {
    resources,
    asar: fs.existsSync(asar),
    appDir: fs.existsSync(appDir),
    orig: fs.existsSync(orig),
    runtimeLink: fs.existsSync(runtimeLink),
    running: running(),
  }
}

function verifyBundles() {
  const markers = {
    layout: ['sdp-grid', 'paneBinding'],
    renderer: ['useExplicitScopeBinding', 'ScopeBindingProvider'],
    session: ['paneBinding', 'paneView'],
  }
  for (const [pkg, list] of Object.entries(markers)) {
    const target = path.join(appDir, 'dsh', 'node_modules', '@deepseek-ai', `dsh-client-ui-${pkg}`, 'lib', 'client.js')
    const text = fs.readFileSync(target, 'utf8')
    for (const m of list) if (!text.includes(m)) throw new Error(`bundle verification failed: ${pkg} missing ${m}`)
  }
}

function deploy() {
  if (!fs.existsSync(asar) && !fs.existsSync(orig)) throw new Error('找不到 app.asar: ' + asar)
  if (!fs.existsSync(bundles)) throw new Error('找不到补丁 bundle 目录: ' + bundles)
  if (fs.existsSync(asar) && !fs.existsSync(orig)) fs.renameSync(asar, orig)
  if (!fs.existsSync(appDir)) {
    if (!fs.existsSync(staged)) {
      console.log('未找到展开目录，先从已安装的 app.asar 展开（约 500MB，请稍候）…')
      execFileSync(process.execPath, [path.join(here, 'extract-app.mjs'), '--resources', resources, '--out', staged], { stdio: 'inherit' })
    }
    try {
      const version = JSON.parse(fs.readFileSync(path.join(staged, 'package.json'), 'utf8')).version
      if (!SUPPORTED_VERSIONS.includes(version)) {
        console.warn(`警告: 检测到 DSH 桌面端 ${version}，本仓库的 desktop-bundle 针对 ${SUPPORTED_VERSIONS.join(' / ')} 构建；如不兼容请先更新 desktop-bundle 或回滚。`)
      }
    } catch { /* version only for the hint above */ }
    console.log('展开 app 目录到 resources/app（约 500MB，请稍候）…')
    fs.cpSync(staged, appDir, { recursive: true })
  }
  if (fs.existsSync(runtimeSrc) && !fs.existsSync(runtimeLink)) {
    try { fs.symlinkSync(runtimeSrc, runtimeLink, 'junction') } catch (error) {
      console.warn('无法创建 runtime 链接（桌面 CLI 可能需要手动处理）:', error.message)
    }
  }
  for (const pkg of ['session', 'renderer', 'layout']) {
    fs.copyFileSync(
      path.join(bundles, pkg, 'client.js'),
      path.join(appDir, 'dsh', 'node_modules', '@deepseek-ai', `dsh-client-ui-${pkg}`, 'lib', 'client.js'),
    )
  }
  verifyBundles()
}

function rollback() {
  if (fs.existsSync(runtimeLink)) { try { fs.unlinkSync(runtimeLink) } catch { /* directory junction */ } }
  if (fs.existsSync(appDir)) fs.rmSync(appDir, { recursive: true, force: true })
  if (fs.existsSync(orig)) fs.renameSync(orig, asar)
}

if (mode === '--status') {
  console.log(JSON.stringify(status(), null, 2))
  process.exit(0)
}

if (mode === '--rollback') {
  if (fs.existsSync(appDir) || fs.existsSync(orig)) {
    if (!stopApp()) { console.error('无法关闭 DSH 桌面端，请手动完全退出（含托盘）后重试。'); process.exit(1) }
    rollback()
  }
  const restarted = startApp()
  console.log('rolled back', JSON.stringify(status(), null, 2))
  console.log(restarted ? '已重新启动 DSH 桌面端。' : '未自动重启，请手动打开 DSH 桌面端。')
  process.exit(0)
}

if (mode !== '--deploy') { console.error('unknown mode', mode); process.exit(1) }

try {
  if (!stopApp()) { console.error('无法关闭 DSH 桌面端，请手动完全退出（含托盘）后重试。'); process.exit(1) }
  deploy()
  const restarted = startApp()
  console.log('deployed', JSON.stringify(status(), null, 2))
  console.log(restarted ? '已重新启动 DSH 桌面端：默认仍是单会话，右上角「并案」可选择最多 3 个会话同屏。' : '安装完成，请手动打开 DSH 桌面端。')
} catch (error) {
  console.error('安装失败:', error.message)
  process.exit(1)
}
