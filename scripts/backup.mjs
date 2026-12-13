// 备份 profile 中与本插件相关的文件（安装前必须跑；install.mjs 会自动调用）
// 用法: node scripts/backup.mjs [--profile desktop]
import { createBackup, parseProfile } from './lib.mjs';

const profile = parseProfile();
const { target, manifest } = createBackup(profile);
console.log(`备份完成 -> ${target}`);
console.log(`  文件: ${manifest.files.map((f) => `${f.name}(${f.bytes}B)`).join(', ') || '无'}`);
console.log(`  包: ${manifest.packages.map((p) => `${p.scope}/${p.name}(${p.files} files)`).join(', ') || '无'}`);
