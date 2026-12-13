// 把 skin/*.css 嵌进 client.js（宿主只交付 JS 客户端，样式随组件注入）。
// 用法：node skin/build-client.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const tokens = readFileSync(join(root, 'tokens.css'), 'utf8');
const skin = readFileSync(join(root, 'sishi-skin.css'), 'utf8')
  .replace(/@import url\(["']\.\/tokens\.css["']\);\s*/, '');

const desk = readFileSync(join(root, 'desk.css'), 'utf8');

const css = `/* 生成物：勿手改，改 tokens.css / sishi-skin.css / desk.css 后重跑 build-client.mjs */\n${tokens}\n${skin}
${desk}`;


const tpl = readFileSync(join(root, 'plugin', 'client.template.js'), 'utf8');
const out = tpl.replace('/*__SISHI_CSS__*/""', JSON.stringify(css));
writeFileSync(join(root, 'plugin', 'client.js'), out);
console.log(`client.js written: ${out.length} bytes (css ${css.length})`);
