// 可撤回安装：备份 -> 复制插件 -> 确保 patch 行存在
// 用法:
//   node scripts/install.mjs            # 安装/更新（自动备份）
//   node scripts/install.mjs --dry
//   node scripts/install.mjs --uninstall  # 只移除 @sishi 包与 patch 行
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createBackup, parseProfile, profileDir } from './lib.mjs';

const argv = process.argv.slice(2);
const profile = parseProfile(argv);
const dry = argv.includes('--dry');
const uninstall = argv.includes('--uninstall');
const here = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const src = join(here, 'skin', 'plugin');
const dir = profileDir(profile);
const scopeDir = join(dir, 'node_modules', '@sishi');
const pkgDir = join(scopeDir, 'dsh-skin');
const patchFile = join(dir, 'cordis.patch.yml');
const ROW = `- insert:\n    - id: sishi-skin\n      name: '@sishi/dsh-skin'\n`;

if (!uninstall) {
  const { target, manifest } = createBackup(profile);
  console.log(`已备份 -> ${target} (${manifest.files.length} files, ${manifest.packages.length} packages)`);
}

if (!dry) {
  if (uninstall) {
    rmSync(pkgDir, { recursive: true, force: true });
    console.log('已移除 @sishi/dsh-skin');
  } else {
    if (!existsSync(join(src, 'client.js'))) throw new Error(`缺少构建产物: ${join(src, 'client.js')}，先跑 node skin/build-client.mjs`);
    mkdirSync(pkgDir, { recursive: true });
    cpSync(src, pkgDir, { recursive: true });
    console.log(`已复制插件 -> ${pkgDir}`);
  }
}

// patch 行：存在则不动，缺失则追加（卸载时移除）
if (existsSync(patchFile)) {
  const text = readFileSync(patchFile, 'utf8');
  const hasRow = text.includes("id: sishi-skin");
  if (uninstall && hasRow) {
    if (!dry) writeFileSync(patchFile, text.replace(ROW, ''));
    console.log('已移除 cordis.patch.yml 的 sishi-skin 行');
  } else if (!uninstall && !hasRow) {
    if (!dry) writeFileSync(patchFile, `${text.trimEnd()}\n${ROW}`);
    console.log('已追加 cordis.patch.yml 的 sishi-skin 行');
  } else {
    console.log(`patch 行已存在，保持不变`);
  }
}

console.log(dry ? 'dry-run 结束，未写入' : '完成。刷新浏览器（或重启 dsh web）生效；出问题跑 scripts/rollback.mjs。');
