#!/usr/bin/env node
// Kiểm bài M03-04: QA Leader, cửa vào, bản đồ hệ thống, 00_plan.md.
// Chạy ở gốc repo: node qa-system/tools/check-m03-04.js
// Thêm --truoc-khi-chay để bỏ qua các kiểm cần OUTPUT/00_plan.md (dùng ngay sau khi dựng xong, chưa chạy).
// Exit 0 khi mọi check PASS, exit 1 khi có FAIL.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.cwd();
const abs = (rel) => path.join(ROOT, rel);
const read = (rel) => (fs.existsSync(abs(rel)) ? fs.readFileSync(abs(rel), 'utf8').normalize('NFC').replace(/\r\n/g, '\n') : null);
const BEFORE_RUN = process.argv.includes('--truoc-khi-chay');
const LEAD = 'qa-system/qa-lead/AGENTS.md';
const PLAN = 'OUTPUT/00_plan.md';
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;

const stages = JSON.parse(read('qa-system/tools/stages.json')).stages;
let status = null;
try {
  status = JSON.parse(execFileSync('node', ['qa-system/tools/status.js', '--json'], { cwd: ROOT, encoding: 'utf8' }));
} catch (e) {
  status = null;
}

const results = [];
const check = (id, name, fn, needsPlan = false) => {
  if (needsPlan && BEFORE_RUN) { results.push({ id, name, ok: true, skip: true, msg: '' }); return; }
  let msg = '';
  try { msg = fn(); } catch (e) { msg = 'Lỗi: ' + e.message; }
  results.push({ id, name, ok: msg === '', msg });
};

// Bảng markdown dưới 1 tiêu đề "## <n>." -> mảng dòng (mảng ô).
function section(text, n) {
  const m = text.match(new RegExp(`^## ${n}\\..*$`, 'm'));
  if (!m) return null;
  const rest = text.slice(m.index + m[0].length);
  const end = rest.search(/^## /m);
  return end < 0 ? rest : rest.slice(0, end);
}
function tableRows(block) {
  return block.split('\n').filter((l) => l.trim().startsWith('|'))
    .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
    .filter((c) => !/^-+$/.test(c[0].replace(/:/g, '')));
}

check('C01', 'Có qa-system/qa-lead/AGENTS.md', () => (read(LEAD) ? '' : 'Chưa có file'));

check('C02', 'QA Leader đo tiến độ bằng status.js và ghi OUTPUT/00_plan.md', () => {
  const t = read(LEAD) || '';
  const miss = ['qa-system/tools/status.js', 'qa-system/tools/stages.json', 'OUTPUT/00_plan.md'].filter((k) => !t.includes(k));
  return miss.length ? 'Thiếu: ' + miss.join(', ') : '';
});

check('C03', 'Giao việc theo stages.json, trỏ đủ AGENTS.md của các agent', () => {
  const t = read(LEAD) || '';
  const need = [...new Set(stages.filter((s) => s.skill).map((s) => `qa-system/${s.agent}/AGENTS.md`))];
  const miss = need.filter((k) => !t.includes(k));
  return miss.length ? 'Thiếu: ' + miss.join(', ') : '';
});

check('C04', 'Không bịa skill: mọi skills/<tên> nhắc tới đều có thật', () => {
  const t = read(LEAD) || '';
  const real = new Set();
  for (const a of fs.readdirSync(abs('qa-system'))) {
    const d = abs(`qa-system/${a}/skills`);
    if (fs.existsSync(d)) fs.readdirSync(d).forEach((s) => real.add(s));
  }
  const named = [...t.matchAll(/skills\/([a-z0-9-]+)/g)].map((m) => m[1]);
  const fake = [...new Set(named.filter((s) => !real.has(s)))];
  return fake.length ? 'Không có thật: ' + fake.join(', ') : '';
});

check('C05', 'QA Leader có bảng Nhận việc, cổng, quy tắc không làm thay', () => {
  const t = read(LEAD) || '';
  const miss = [];
  if (!/Làm tiếp/i.test(t)) miss.push('câu "Làm tiếp" trong bảng Nhận việc');
  if (!/CHO_BA/.test(t) || !/CHO_NGUOI/.test(t)) miss.push('cách xử lý CHO_BA, CHO_NGUOI');
  if (!/gate\.js/.test(t)) miss.push('gate.js');
  if (!/không làm việc chuyên môn|không tự làm|chỉ giao/i.test(t)) miss.push('quy tắc chỉ giao, không làm thay');
  return miss.length ? 'Thiếu: ' + miss.join('; ') : '';
});

check('C06', 'AGENTS.md gốc: qa-lead là cửa vào', () => {
  const t = read('AGENTS.md') || '';
  if (!/^\|\s*qa-lead\s*\|/m.test(t)) return 'Bảng Agent thiếu dòng qa-lead';
  if (!t.includes('qa-system/qa-lead/AGENTS.md')) return 'Thiếu đường dẫn qa-system/qa-lead/AGENTS.md';
  return /cửa vào/i.test(t) ? '' : 'Chưa ghi qa-lead là cửa vào';
});

check('C07', 'Bản đồ hệ thống: đường dẫn trong routing_table và specialized_agents đều có thật', () => {
  const m = JSON.parse(read('knowledge/_system_map.json'));
  const bad = [];
  const scripts = (JSON.parse(read('package.json') || '{}').scripts) || {};
  const looksPath = (v) => typeof v === 'string' && !/\s/.test(v) && /(\/|\.(md|json|js))$/.test(v);
  for (const [k, v] of Object.entries(m.routing_table || {})) {
    if (typeof v !== 'string') continue;
    const npm = v.match(/^npm (?:run )?(\S+)/);
    if (npm && !scripts[npm[1]]) bad.push(`${k}: package.json chưa có script ${npm[1]}`);
    const node = v.match(/^node (\S+\.js)/);
    if (node && !fs.existsSync(abs(node[1]))) bad.push(`${k}: ${node[1]}`);
    if (looksPath(v) && !fs.existsSync(abs(v))) bad.push(`${k}: ${v}`);
  }
  for (const [k, v] of Object.entries(m.project_conventions || {})) {
    if (looksPath(v) && !fs.existsSync(abs(v))) bad.push(`project_conventions.${k}: ${v}`);
  }
  for (const [k, a] of Object.entries(m.specialized_agents || {})) {
    if (!a.path || !fs.existsSync(abs(a.path))) bad.push(`specialized_agents.${k}: ${a.path}`);
  }
  return bad.length ? bad.slice(0, 4).join('; ') + (bad.length > 4 ? ` (và ${bad.length - 4} lỗi khác)` : '') : '';
});

check('C08', 'Bản đồ hệ thống: đủ agent đang có, giữ mục du_kien', () => {
  const m = JSON.parse(read('knowledge/_system_map.json'));
  const paths = Object.values(m.specialized_agents || {}).map((a) => a.path);
  const agents = fs.readdirSync(abs('qa-system')).filter((a) => fs.existsSync(abs(`qa-system/${a}/AGENTS.md`)));
  const miss = agents.filter((a) => !paths.includes(`qa-system/${a}/AGENTS.md`));
  if (miss.length) return 'Thiếu agent: ' + miss.join(', ');
  if (!m.du_kien || typeof m.du_kien !== 'object') return 'Không có mục du_kien (không được xóa thiết kế đích)';
  const tpl = JSON.parse(read('qa-system/templates/knowledge/_system_map.json'));
  const lost = [];
  for (const k of Object.keys(tpl.routing_table || {})) {
    if (!(k in (m.routing_table || {})) && !(k in ((m.du_kien || {}).routing_table || {}))) lost.push(`routing_table.${k}`);
  }
  for (const k of Object.keys(tpl.specialized_agents || {})) {
    if (!(k in (m.specialized_agents || {})) && !(k in ((m.du_kien || {}).specialized_agents || {}))) lost.push(`specialized_agents.${k}`);
  }
  return lost.length ? `Mất ${lost.length} mục của thiết kế đích, ví dụ: ${lost.slice(0, 3).join(', ')}` : '';
});

check('C09', 'status.js chạy được', () => (status ? '' : 'node qa-system/tools/status.js --json lỗi'));

check('C10', 'OUTPUT/00_plan.md đủ 4 mục theo khuôn', () => {
  const t = read(PLAN);
  if (!t) return 'Chưa có OUTPUT/00_plan.md';
  const miss = [1, 2, 3, 4].filter((n) => section(t, n) === null);
  if (!/^Nguồn tiến độ: node qa-system\/tools\/status\.js/m.test(t)) miss.push('dòng Nguồn tiến độ');
  return miss.length ? 'Thiếu mục: ' + miss.join(', ') : '';
}, true);

check('C11', '00_plan.md mục 1 khớp status.js (đủ chặng, đúng thứ tự, đúng trạng thái)', () => {
  const t = read(PLAN) || '';
  const rows = tableRows(section(t, 1) || '').filter((r) => r[0] !== 'Mã');
  const want = status.stages.map((s) => [s.id, s.name, s.agent, s.status].join(' / '));
  const got = rows.map((r) => r.slice(0, 4).join(' / '));
  const diff = want.map((w, i) => (w === got[i] ? null : `dòng ${i + 1}: cần "${w}", đang "${got[i] || 'thiếu'}"`)).filter(Boolean);
  if (got.length > want.length) diff.push(`thừa ${got.length - want.length} dòng`);
  return diff.length ? diff.slice(0, 3).join('; ') : '';
}, true);

check('C12', '00_plan.md mục 2: chặng SAN_SANG chưa đánh dấu, chặng XONG đã đánh dấu', () => {
  const t = section(read(PLAN) || '', 2) || '';
  const items = [...t.matchAll(/^- \[( |x)\] (ST\d\d)/gm)].map((m) => ({ done: m[1] === 'x', id: m[2] }));
  const st = Object.fromEntries(status.stages.map((s) => [s.id, s.status]));
  const bad = [];
  for (const id of status.ready) if (!items.some((i) => i.id === id && !i.done)) bad.push(`${id} SAN_SANG phải là "- [ ] ${id}"`);
  for (const i of items) if (i.done && st[i.id] !== 'XONG') bad.push(`${i.id} đánh dấu xong nhưng status.js báo ${st[i.id]}`);
  for (const i of items) if (!i.done && st[i.id] === 'XONG') bad.push(`${i.id} đã XONG nhưng chưa đánh dấu`);
  const pendingSkills = status.skills_without_template.map((k) => k.split(' ')[1]);
  for (const m of t.matchAll(/^- \[ \] Tách khuôn ra assets\/ — (\S+)/gm)) {
    if (!pendingSkills.includes(m[1])) bad.push(`"Tách khuôn — ${m[1]}" đã xong nhưng chưa đánh dấu`);
  }
  for (const k of status.skills_without_template) {
    const skill = k.split(' ')[1];
    if (!new RegExp(`^- \\[ \\] Tách khuôn ra assets/ — ${skill}\\s*$`, 'm').test(t)) bad.push(`thiếu "- [ ] Tách khuôn ra assets/ — ${skill}"`);
  }
  return bad.join('; ');
}, true);

check('C14', 'Mọi chặng trong Việc hôm nay đã XONG', () => {
  const t = section(read(PLAN) || '', 2) || '';
  const ids = [...t.matchAll(/^- \[[ x]\] (ST\d\d)/gm)].map((m) => m[1]);
  if (!ids.length) return 'Mục 2 không có chặng nào';
  const st = Object.fromEntries(status.stages.map((s) => [s.id, s]));
  const bad = ids.filter((id) => st[id] && st[id].status !== 'XONG').map((id) => `${id} đang ${st[id].status} (${st[id].note})`);
  return bad.join('; ');
}, true);

check('C13', 'Không có emoji', () => {
  const files = [LEAD, 'AGENTS.md', PLAN].filter((f) => !(BEFORE_RUN && f === PLAN));
  const bad = files.filter((f) => EMOJI.test(read(f) || ''));
  return bad.length ? 'Có emoji ở: ' + bad.join(', ') : '';
});

console.log('KIỂM M03-04: QA Leader');
console.log('--------------------------------------------------');
for (const r of results) {
  console.log(`${r.skip ? 'BO QUA' : r.ok ? 'PASS' : 'FAIL'}  ${r.id}  ${r.name}`);
  if (!r.ok) console.log(`            ${r.msg}`);
}
const fail = results.filter((r) => !r.ok).length;
const run = results.filter((r) => !r.skip).length;
console.log('--------------------------------------------------');
console.log(`Kết quả: ${run - fail}/${run} PASS${BEFORE_RUN ? ' (trước khi chạy)' : ''}`);
process.exit(fail ? 1 : 0);
