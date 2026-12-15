// Expand the installed DSH desktop app.asar into a plain app directory that
// install-desktop.mjs can copy to resources/app (and patch-desktop-0.2.2.mjs
// can read pristine client bundles from).
//
// Usage: node experimental/extract-app.mjs
//        node experimental/extract-app.mjs --resources "D:/Apps/DSH/resources" --out "D:/tmp/app" --force
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const args = process.argv.slice(2)
const flag = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined }
const resources = flag('--resources') ?? process.env.DSH_DESKTOP_RESOURCES ?? path.join(process.env.LOCALAPPDATA ?? '', 'Programs', 'DeepSeek Harness', 'resources')
const out = flag('--out') ?? process.env.DSH_DESKTOP_APP_TREE ?? path.join(root, 'asar', 'app')
const asar = fs.existsSync(path.join(resources, 'app.asar')) ? path.join(resources, 'app.asar') : path.join(resources, 'app.asar.orig')
const unpacked = path.join(resources, 'app.asar.unpacked')

if (!fs.existsSync(asar)) throw new Error(`找不到 app.asar: ${path.join(resources, 'app.asar')}（先安装 DeepSeek Harness 桌面端 0.3.0-rc.2）`)
if (fs.existsSync(out) && !args.includes('--force')) {
  console.log(`已存在展开目录，跳过: ${out}（加 --force 重新展开）`)
  process.exit(0)
}
if (args.includes('--force')) fs.rmSync(out, { recursive: true, force: true })
fs.mkdirSync(out, { recursive: true })

const fd = fs.openSync(asar, 'r')
try {
  const head = Buffer.alloc(16)
  fs.readSync(fd, head, 0, 16, 0)
  const pad = head.readUInt32LE(4)
  const jsonLen = head.readUInt32LE(12)
  const hbuf = Buffer.alloc(pad)
  fs.readSync(fd, hbuf, 0, pad, 16)
  const header = JSON.parse(hbuf.slice(0, jsonLen).toString('utf8'))
  const base = 8 + pad
  let n = 0
  const walk = (node, prefix) => {
    for (const [name, val] of Object.entries(node.files ?? {})) {
      const p = prefix ? `${prefix}/${name}` : name
      if (val.files) { walk(val, p); continue }
      const target = path.join(out, p)
      if (val.unpacked) {
        const src = path.join(unpacked, p)
        if (fs.existsSync(src)) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.copyFileSync(src, target) }
        continue
      }
      const buf = Buffer.alloc(val.size)
      fs.readSync(fd, buf, 0, val.size, base + Number(val.offset))
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.writeFileSync(target, buf)
      n++
    }
  }
  walk(header, '')
  let version = 'unknown'
  try { version = JSON.parse(fs.readFileSync(path.join(out, 'package.json'), 'utf8')).version ?? version } catch { /* version only for the hint below */ }
  console.log(`extracted ${n} files from ${asar} -> ${out} (版本 ${version})`)
} finally {
  fs.closeSync(fd)
}
