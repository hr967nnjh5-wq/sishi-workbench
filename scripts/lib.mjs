// 四时书案 · 共享路径与备份工具（被 backup/rollback/install 复用）
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, cpSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

export const DSH_HOME = process.env.DSH_HOME ?? join(homedir(), '.dsh');
export const BACKUP_ROOT = join(DSH_HOME, '.sishi-backup');
export const MANAGED_FILES = ['package.json', 'cordis.patch.yml', 'cordis.yml'];
export const PACKAGE_SCOPES = ['@sishi'];

/** 解析 --profile 参数，默认 desktop（用户的真实 profile）。 */
export function parseProfile(argv = process.argv.slice(2)) {
  const i = argv.indexOf('--profile');
  return i >= 0 && argv[i + 1] ? argv[i + 1] : 'desktop';
}

/** 目标 profile 目录；不存在的 profile 直接报错，避免写错位置。 */
export function profileDir(profile) {
  const dir = join(DSH_HOME, 'profiles', profile);
  if (!existsSync(dir)) throw new Error(`profile 不存在: ${dir}`);
  return dir;
}

/** 递归列出目录下的相对路径（跳过符号链接目标）。 */
export function walk(dir, base = dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const st = statSync(abs);
    const rel = abs.slice(base.length).replace(/^[\\/]/, '');
    if (st.isDirectory()) out.push(...walk(abs, base));
    else out.push(rel);
  }
  return out;
}

/** 生成一次备份：受管文件 + @sishi 包目录。 */
export function createBackup(profile) {
  const dir = profileDir(profile);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const target = join(BACKUP_ROOT, `${profile}-${stamp}`);
  mkdirSync(join(target, 'files'), { recursive: true });
  const manifest = { profile, stamp, dshHome: DSH_HOME, files: [], packages: [] };

  for (const name of MANAGED_FILES) {
    const abs = join(dir, name);
    if (!existsSync(abs)) continue;
    cpSync(abs, join(target, 'files', name));
    manifest.files.push({ name, bytes: statSync(abs).size });
  }

  for (const scope of PACKAGE_SCOPES) {
    const scopeDir = join(dir, 'node_modules', scope);
    if (!existsSync(scopeDir)) continue;
    for (const pkg of readdirSync(scopeDir)) {
      const abs = join(scopeDir, pkg);
      cpSync(abs, join(target, 'packages', scope, pkg), { recursive: true });
      manifest.packages.push({ scope, name: pkg, files: walk(abs).length });
    }
  }

  writeFileSync(join(target, 'manifest.json'), JSON.stringify(manifest, null, 2));
  return { target, manifest };
}

/** 最近一次备份（或指定 stamp）。 */
export function latestBackup(profile, stamp) {
  if (!existsSync(BACKUP_ROOT)) throw new Error(`没有备份目录: ${BACKUP_ROOT}`);
  const wanted = stamp ? `${profile}-${stamp}` : undefined;
  const dirs = readdirSync(BACKUP_ROOT).filter((d) => d.startsWith(`${profile}-`)).sort();
  const pick = wanted ?? dirs.at(-1);
  if (!pick || !existsSync(join(BACKUP_ROOT, pick))) throw new Error(`找不到备份: ${wanted ?? profile}`);
  const target = join(BACKUP_ROOT, pick);
  return { target, manifest: JSON.parse(readFileSync(join(target, 'manifest.json'), 'utf8')) };
}

/** 列表：所有备份。 */
export function listBackups() {
  if (!existsSync(BACKUP_ROOT)) return [];
  return readdirSync(BACKUP_ROOT).sort().map((d) => {
    const m = JSON.parse(readFileSync(join(BACKUP_ROOT, d, 'manifest.json'), 'utf8'));
    return { dir: d, ...m };
  });
}

export { resolve };
