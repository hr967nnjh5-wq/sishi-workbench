// 依据宿主运行时令牌值，生成"四时书案"的静态色板覆盖。
// 用法：node skin/gen-tokens.mjs > skin/tokens.css
const paper = {
  'neutral-bluish-00': '#fbf7ee', 'neutral-bluish-50': '#f7f2e6', 'neutral-bluish-55': '#f5efe2',
  'neutral-bluish-60': '#f4eee0', 'neutral-bluish-75': '#f1ebdc', 'neutral-bluish-90': '#ece5d3',
  'neutral-bluish-100': '#e8e0cd', 'neutral-bluish-150': '#e3dac5', 'neutral-bluish-200': '#dcd2ba',
  'neutral-bluish-300': '#c9bda1', 'neutral-bluish-310': '#c5b99d', 'neutral-bluish-400': '#a2977c',
  'neutral-bluish-500': '#8b7f66', 'neutral-bluish-600': '#6f6552', 'neutral-bluish-700': '#564c3c',
  'neutral-bluish-750': '#453d30', 'neutral-bluish-800': '#3a332a', 'neutral-bluish-850': '#2e2820',
  'neutral-bluish-875': '#29231c', 'neutral-bluish-900': '#241f19', 'neutral-bluish-950': '#191614',
  'neutral-bluish-1000': '#1e1a15',
  'neutral-00': '#fbf7ee', 'neutral-50': '#f7f2e6', 'neutral-100': '#f3eddf', 'neutral-150': '#eee7d7',
  'neutral-200': '#e2d9c6', 'neutral-250': '#d8ceb8', 'neutral-300': '#cfc5ad', 'neutral-400': '#9c9077',
  'neutral-500': '#847a63', 'neutral-550': '#6b6250', 'neutral-600': '#5c5343', 'neutral-700': '#433a2d',
  'neutral-800': '#2f2920', 'neutral-850': '#28231b', 'neutral-900': '#1f1b16', 'neutral-1000': '#16120e',
};
const cinnabar = {
  'deepseek-50': '#f8ece6', 'blue-50': '#f8ece6', 'blue-50p': '#f6e8e2',
  'deepseek-100': '#f0d8ce', 'blue-100': '#f0d8ce', 'deepseek-200': '#e9c4b6', 'blue-300': '#d9a08e',
  'deepseek-300': '#d9a08e', 'blue-400': '#c77763', 'deepseek-400': '#c77763',
  'deepseek-450': '#b8503c', 'blue-450': '#b8503c', 'blue-75': '#f5e2da',
  'deepseek-500': '#a63d2f', 'blue-500': '#a63d2f', 'deepseek-600': '#8f3427', 'blue-600': '#8f3427',
  'deepseek-700-delete': '#782c20', 'deepseek-800': '#5e221a', 'blue-800': '#5e221a',
  'deepseek-900': '#3f1811', 'blue-900': '#3f1811', 'blue-950': '#2c110c',
};
const bamboo = { 'green-100': '#e7ecdf', 'green-400': '#7d9a80', 'green-500': '#4f6b52', 'green-900': '#22301f' };
const ochre = { 'amber-100': '#f8efdc', 'amber-400': '#c99a4a', 'amber-500': '#b5842f', 'amber-600': '#a5761f', 'amber-900': '#2a241b' };
const vermilion = { 'red-50': '#f9ece7', 'red-100': '#f4ddd2', 'red-400': '#c4574a', 'red-500': '#b23a2c', 'red-600': '#9e2f24', 'red-900': '#470e09' };
const violet = { 'violet-400': '#b08e9c', 'violet-600': '#7d5566' };
const alpha = {
  'red-400-a12': 'rgba(196, 87, 74, 0.12)', 'red-600-a08': 'rgba(158, 47, 36, 0.08)',
  'green-500-a08': 'rgba(79, 107, 82, 0.08)', 'green-500-a12': 'rgba(79, 107, 82, 0.12)',
};
const groups = { paper, cinnabar, bamboo, ochre, vermilion, violet, alpha };
const out = [];
out.push('/* 由 skin/gen-tokens.mjs 生成，勿手改。' + new Date().toISOString().slice(0, 10) + ' */');
out.push('body {');
for (const [group, map] of Object.entries(groups)) {
  out.push(`  /* ${group} */`);
  for (const [k, v] of Object.entries(map)) out.push(`  --dsw-static-${k}: ${v} !important;`);
}
out.push('}');
console.log(out.join('\n'));
