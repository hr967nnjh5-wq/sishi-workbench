// L2 回滚：把 profile 还原到某次备份（默认最近一次）
// 用法:
//   node scripts/rollback.mjs --list
//   node scripts/rollback.mjs [--to <stamp>] [--profile desktop] [--dry]
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { latestBackup, listBackups, parseProfile, profileDir } from './lib.mjs';

const argv = process.argv.slice(2);
const profile = parseProfile(argv);
const dry = argv.includes('--dry');
const toIdx = argv.indexOf('--to');
const stamp = toIdx >= 0 ? argv[toIdx + 1] : undefined;

if (argv.includes('--list')) {
  const rows = listBackups().filter((b) => b.profile === profile);
  if (rows.length === 0) console.log(`没有 ${profile} 的备份`);
  for (const b of rows) console.log(`${b.stamp}  files=${b.files.length} packages=${b.packages.length}  ${b.dir}`);
  process.exit(0);
}

const dir = profileDir(profile);
const { target, manifest } = latestBackup(profile, stamp);
console.log(`回滚 ${profile} <- ${target}${dry ? ' (dry)' : ''}`);

for (const f of manifest.files) {
  const src = join(target, 'files', f.name);
  const dst = join(dir, f.name);
  console.log(`  恢复 ${f.name} <- ${src}`);
  if (!dry) cpSync(src, dst);
}

// @sishi 作用域：整体替换为备份里的内容（备份时没有 = 删除）
const scopeDir = join(dir, 'node_modules', '@sishi');
const snapshotScope = join(target, 'packages', '@sishi');
if (existsSync(scopeDir) || existsSync(snapshotScope)) {
  console.log(`  重建 node_modules/@sishi：${existsSync(snapshotScope) ? readdirSync(snapshotScope).join(', ') : '清空'}`);
  if (!dry) {
    rmSync(scopeDir, { recursive: true, force: true });
    if (existsSync(snapshotScope)) {
      mkdirSync(scopeDir, { recursive: true });
      cpSync(snapshotScope, scopeDir, { recursive: true });
    }
  }
}

console.log(dry ? 'dry-run 结束，未写入' : '回滚完成。刷新页面或重启 dsh web 生效。');
