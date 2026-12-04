#!/usr/bin/env node
// Kiểm bài M04: agent qa-test-data, nối vào QA Leader, dữ liệu test trong OUTPUT/test_data/.
// Chạy ở gốc repo: node qa-system/tools/check-m04.js
// Thêm --truoc-khi-chay để bỏ qua các kiểm cần OUTPUT/test_data/ (dùng ngay sau khi dựng xong, chưa chạy).
// Exit 0 khi mọi check PASS, exit 1 khi có FAIL.
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const abs = (rel) => path.join(ROOT, rel);
const read = (rel) => (fs.existsSync(abs(rel)) ? fs.readFileSync(abs(rel), 'utf8').normalize('NFC').replace(/\r\n/g, '\n') : null);
const BEFORE_RUN = process.argv.includes('--truoc-khi-chay');
const AGENT = 'qa-system/qa-test-data';
const DATA = 'OUTPUT/test_data';
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;

// skill -> file khuôn trong assets/
const SKILLS = {
  'data-class-analysis': 'data_class.md',
  'realistic-dataset': 'vouchers.md',
  'boundary-negative-dataset': 'boundary_negative.md',
  'data-validation': 'validation_report.md',
  'structured-export': 'vouchers.csv',
  'data-traceability': 'traceability.md',
};
const STAGES = {
  ST15: 'data-class-analysis', ST16: 'realistic-dataset', ST17: 'boundary-negative-dataset',
  ST18: 'data-validation', ST19: 'structured-export', ST20: 'data-traceability',
};
const AFTER = { ST15: ['ST10'], ST16: ['ST15'], ST17: ['ST15'], ST18: ['ST16', 'ST17'], ST19: ['ST18'], ST20: ['ST19'] };
const OUT = {
  ST15: ['data_class.md'], ST16: ['vouchers.md'], ST17: ['boundary_negative.md'], ST18: ['validation_report.md'],
  ST19: ['vouchers.csv', 'vouchers.sql', 'vouchers.json', 'boundary_negative.csv'], ST20: ['traceability.md'],
};
const CLASSES = ['VALID', 'BOUNDARY', 'INVALID', 'NULL_EMPTY', 'SPECIAL'];

const results = [];
const check = (id, name, fn, needsRun = false) => {
  if (needsRun && BEFORE_RUN) { results.push({ id, name, ok: true, skip: true, msg: '' }); return; }
  let msg = '';
  try { msg = fn(); } catch (e) { msg = 'Lỗi: ' + e.message; }
  results.push({ id, name, ok: msg === '', msg });
};

// Bảng markdown đầu tiên có đủ các cột `need` -> { head, rows } (rows là mảng ô).
function table(text, need) {
  let head = null;
  const rows = [];
  for (const line of (text || '').split('\n')) {
    if (!line.trim().startsWith('|')) { if (head) break; continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!head) { if (need.every((n) => cells.includes(n))) head = cells; continue; }
    if (/^:?-+:?$/.test(cells[0])) continue;
    rows.push(cells);
  }
  return head ? { head, rows } : null;
}
const csvRows = (rel) => (read(rel) || '').split('\n').filter((l) => l.trim() !== '');

check('M01', 'Có knowledge/test-data-conventions.md, đủ field quy ước', () => {
  const t = read('knowledge/test-data-conventions.md');
  if (!t) return 'Chưa có file';
  const miss = ['Mã voucher', 'Loại giảm giá', 'Giá trị giảm', 'Trần giảm', 'Đơn hàng tối thiểu', 'Ngày hết hạn', 'Giới hạn lượt dùng', 'Lượt đã dùng', 'Trạng thái'].filter((k) => !t.includes(k));
  return miss.length ? 'Thiếu field: ' + miss.join(', ') : '';
});

check('M02', 'Đủ 6 skill, frontmatter có name trùng thư mục và description', () => {
  const bad = [];
  for (const s of Object.keys(SKILLS)) {
    const t = read(`${AGENT}/skills/${s}/SKILL.md`);
    if (!t) { bad.push(`${s}: chưa có SKILL.md`); continue; }
    const fm = t.match(/^---\n([\s\S]*?)\n---/);
    if (!fm) { bad.push(`${s}: thiếu frontmatter`); continue; }
    if (!new RegExp(`^name:\\s*${s}\\s*$`, 'm').test(fm[1])) bad.push(`${s}: name không trùng thư mục`);
    if (!/^description:\s*\S/m.test(fm[1])) bad.push(`${s}: thiếu description`);
  }
  return bad.join('; ');
});

check('M03', 'Khuôn đã tách ra assets/, SKILL.md trỏ tới khuôn, đã bỏ mục "Dùng cho phần sau"', () => {
  const bad = [];
  for (const [s, f] of Object.entries(SKILLS)) {
    const t = read(`${AGENT}/skills/${s}/SKILL.md`) || '';
    if (!(read(`${AGENT}/skills/${s}/assets/${f}`) || '').trim()) bad.push(`${s}: thiếu hoặc rỗng assets/${f}`);
    if (s !== 'structured-export' && !t.includes(`assets/${f}`)) bad.push(`${s}: SKILL.md chưa ghi "Dùng khuôn assets/${f}"`);
    if (/^## Dùng cho phần sau/m.test(t)) bad.push(`${s}: còn mục "Dùng cho phần sau"`);
  }
  return bad.join('; ');
});

check('M04', 'Quy ước nằm 1 chỗ: skill data-class-analysis trỏ knowledge/test-data-conventions.md', () => {
  const t = read(`${AGENT}/skills/data-class-analysis/SKILL.md`) || '';
  if (!t.includes('knowledge/test-data-conventions.md')) return 'SKILL.md chưa trỏ knowledge/test-data-conventions.md';
  return /^\|\s*Giới hạn lượt dùng\s*\|/m.test(t) ? 'SKILL.md còn chép lại bảng quy ước' : '';
});

check('M05', 'AGENTS.md của qa-test-data: đủ 6 skill, đúng đầu vào, có điểm dừng', () => {
  const t = read(`${AGENT}/AGENTS.md`);
  if (!t) return 'Chưa có file';
  const miss = Object.keys(SKILLS).map((s) => `skills/${s}/SKILL.md`)
    .concat(['knowledge/features/voucher.md', 'knowledge/test-data-conventions.md', 'OUTPUT/test_cases.md', 'OUTPUT/test_data/'])
    .filter((k) => !t.includes(k));
  if (t.includes('project_knowledge')) miss.push('còn nhắc project_knowledge.md (file không còn)');
  if (!/chờ người duyệt/i.test(t)) miss.push('điểm dừng chờ người duyệt');
  return miss.length ? 'Thiếu: ' + miss.join(', ') : '';
});

check('M06', 'AGENTS.md gốc: có dòng qa-test-data và file quy ước trong bảng Tri thức', () => {
  const t = read('AGENTS.md') || '';
  const miss = [];
  if (!/^\|\s*qa-test-data\s*\|/m.test(t)) miss.push('dòng qa-test-data trong bảng Agent');
  if (!t.includes('qa-system/qa-test-data/AGENTS.md')) miss.push('đường dẫn qa-system/qa-test-data/AGENTS.md');
  if (!t.includes('knowledge/test-data-conventions.md')) miss.push('knowledge/test-data-conventions.md trong bảng Tri thức');
  return miss.length ? 'Thiếu: ' + miss.join('; ') : '';
});

check('M07', 'stages.json có ST15 đến ST20 của qa-test-data, ST18 có điểm dừng người duyệt', () => {
  const st = JSON.parse(read('qa-system/tools/stages.json')).stages;
  const bad = [];
  for (const [id, skill] of Object.entries(STAGES)) {
    const s = st.find((x) => x.id === id);
    if (!s) { bad.push(`thiếu ${id}`); continue; }
    if (s.agent !== 'qa-test-data' || s.skill !== skill) bad.push(`${id}: cần qa-test-data / ${skill}`);
    const wantOut = OUT[id].map((f) => `${DATA}/${f}`).sort().join(', ');
    if ((s.outputs || []).slice().sort().join(', ') !== wantOut) bad.push(`${id}: outputs cần là ${wantOut}`);
    if ((s.after || []).slice().sort().join(', ') !== AFTER[id].join(', ')) bad.push(`${id}: after cần là ${AFTER[id].join(', ')}`);
  }
  const s18 = st.find((x) => x.id === 'ST18');
  if (s18 && !s18.human) bad.push('ST18: thiếu "human"');
  return bad.join('; ');
});

check('M08', 'QA Leader và bản đồ hệ thống đã biết qa-test-data', () => {
  const miss = [];
  if (!(read('qa-system/qa-lead/AGENTS.md') || '').includes('qa-system/qa-test-data/AGENTS.md')) miss.push('qa-lead/AGENTS.md chưa có qa-system/qa-test-data/AGENTS.md');
  const m = JSON.parse(read('knowledge/_system_map.json'));
  const a = (m.specialized_agents || {}).qa_test_data;
  if (!a) miss.push('_system_map.json: qa_test_data chưa nằm trong specialized_agents');
  else if (a.path !== 'qa-system/qa-test-data/AGENTS.md') miss.push('_system_map.json: path của qa_test_data sai');
  if (((m.du_kien || {}).specialized_agents || {}).qa_test_data) miss.push('_system_map.json: qa_test_data còn nằm trong du_kien');
  return miss.join('; ');
});

check('M09', 'Không có emoji', () => {
  const files = [`${AGENT}/AGENTS.md`, 'knowledge/test-data-conventions.md']
    .concat(Object.keys(SKILLS).map((s) => `${AGENT}/skills/${s}/SKILL.md`));
  const bad = files.filter((f) => EMOJI.test(read(f) || ''));
  return bad.length ? 'Có emoji ở: ' + bad.join(', ') : '';
});

check('M10', 'data_class.md: đủ 5 lớp, dòng nào cũng có Nguồn', () => {
  const t = table(read(`${DATA}/data_class.md`), ['Field'].concat(CLASSES, ['Nguồn']));
  if (!t) return 'Chưa có file hoặc bảng thiếu cột Field, 5 lớp, Nguồn';
  if (t.rows.length < 9) return `Mới có ${t.rows.length} field trong bảng đầu tiên, cần từ 9 (gộp mọi field vào 1 bảng)`;
  const i = t.head.indexOf('Nguồn');
  const n = t.rows.filter((r) => !(r[i] || '').trim()).length;
  if (n) return `${n} dòng thiếu Nguồn`;
  const empty = t.rows.filter((r) => CLASSES.some((c) => !(r[t.head.indexOf(c)] || '').trim())).length;
  return empty ? `${empty} field còn ô lớp để trống (không áp dụng thì ghi KHONG_AP_DUNG)` : '';
}, true);

check('M11', 'vouchers.md: từ 20 bản ghi, có cột Trần giảm và Đã dùng, mã không trùng', () => {
  const t = table(read(`${DATA}/vouchers.md`), ['Mã', 'Loại', 'Trần giảm', 'Đã dùng', 'Trạng thái']);
  if (!t) return 'Chưa có file hoặc bảng thiếu cột Mã, Loại, Trần giảm, Đã dùng, Trạng thái';
  if (t.rows.length < 20) return `Mới có ${t.rows.length} bản ghi, cần từ 20`;
  const codes = t.rows.map((r) => r[t.head.indexOf('Mã')]);
  if (new Set(codes).size !== codes.length) return 'Có mã trùng';
  const count = (col, v) => t.rows.filter((r) => (r[t.head.indexOf(col)] || '').toLowerCase() === v).length;
  const miss = [];
  if (count('Loại', 'freeship') < 2) miss.push('từ 2 mã Freeship');
  if (count('Trạng thái', 'expired') < 1) miss.push('1 mã Expired');
  if (count('Trạng thái', 'disabled') < 1) miss.push('1 mã Disabled');
  return miss.length ? 'Thiếu: ' + miss.join(', ') : '';
}, true);

check('M12', 'boundary_negative.md: từ 12 bản ghi, đủ # B-xx, Lớp hợp lệ, Test Purpose', () => {
  const t = table(read(`${DATA}/boundary_negative.md`), ['#', 'Lớp', 'Test Purpose']);
  if (!t) return 'Chưa có file hoặc bảng thiếu cột #, Lớp, Test Purpose';
  if (t.rows.length < 12) return `Mới có ${t.rows.length} bản ghi, cần từ 12`;
  const [iId, iC, iP] = ['#', 'Lớp', 'Test Purpose'].map((k) => t.head.indexOf(k));
  const bad = [];
  t.rows.forEach((r) => {
    if (!/^B-\d+$/.test(r[iId] || '')) bad.push(`# "${r[iId]}" không phải dạng B-01`);
    if (!CLASSES.slice(1).includes(r[iC])) bad.push(`${r[iId]}: Lớp "${r[iC]}"`);
    if (!(r[iP] || '').trim()) bad.push(`${r[iId]}: thiếu Test Purpose`);
  });
  return bad.slice(0, 4).join('; ');
}, true);

check('M13', 'validation_report.md: có Kết luận và đã duyệt (Duyệt: DA_DUYET)', () => {
  const t = read(`${DATA}/validation_report.md`);
  if (!t) return 'Chưa có file';
  if (!/^\**Kết luận:\**\s*(DAT|KHONG_DAT)\b/m.test(t)) return 'Thiếu dòng "Kết luận: DAT" hoặc "Kết luận: KHONG_DAT"';
  return /^\**Duyệt:\**\s*DA_DUYET\b/m.test(t) ? '' : 'Dòng Duyệt chưa là DA_DUYET';
}, true);

check('M14', 'Xuất file: CSV, SQL, JSON cùng số bản ghi với vouchers.md; boundary_negative.csv khớp bảng biên', () => {
  const v = table(read(`${DATA}/vouchers.md`), ['Mã', 'Loại']);
  const b = table(read(`${DATA}/boundary_negative.md`), ['#', 'Lớp']);
  if (!v || !b) return 'Chưa có vouchers.md hoặc boundary_negative.md';
  const bad = [];
  const csv = csvRows(`${DATA}/vouchers.csv`);
  const want = 'code,discount_type,discount_value,max_discount,min_order,expiry_date,usage_limit,used_count,status';
  if (!csv.length) bad.push('thiếu vouchers.csv');
  else {
    if (csv[0].replace(/\s/g, '') !== want) bad.push('dòng đầu vouchers.csv sai tên cột');
    if (csv.length - 1 !== v.rows.length) bad.push(`vouchers.csv ${csv.length - 1} dòng, vouchers.md ${v.rows.length}`);
  }
  const sql = (read(`${DATA}/vouchers.sql`) || '').match(/INSERT INTO/gi) || [];
  if (sql.length !== v.rows.length) bad.push(`vouchers.sql ${sql.length} câu INSERT, cần ${v.rows.length}`);
  let json = null;
  try { json = JSON.parse(read(`${DATA}/vouchers.json`)); } catch (e) { json = null; }
  if (!Array.isArray(json)) bad.push('vouchers.json không phải mảng JSON hợp lệ');
  else if (json.length !== v.rows.length) bad.push(`vouchers.json ${json.length} bản ghi, cần ${v.rows.length}`);
  else if (!json.every((o) => o && typeof o === 'object' && 'code' in o && 'status' in o)) bad.push('vouchers.json: mỗi bản ghi phải là object có code, status');
  const bcsv = csvRows(`${DATA}/boundary_negative.csv`);
  if (!bcsv.length) bad.push('thiếu boundary_negative.csv');
  else {
    const h = bcsv[0].replace(/\s/g, '');
    if (!h.startsWith('id,code,') || !h.endsWith(',data_class,test_purpose')) bad.push('dòng đầu boundary_negative.csv cần id ở đầu, data_class,test_purpose ở cuối');
    if (bcsv.length - 1 !== b.rows.length) bad.push(`boundary_negative.csv ${bcsv.length - 1} dòng, bảng biên ${b.rows.length}`);
  }
  return bad.join('; ');
}, true);

check('M15', 'traceability.md: đủ 3 bảng, mọi test case có [CAN_DU_LIEU] đều có mặt', () => {
  const t = read(`${DATA}/traceability.md`);
  if (!t) return 'Chưa có file';
  const miss = ['## Test case thiếu dữ liệu', '## Bản ghi không gắn test case'].filter((h) => !t.includes(h));
  const main = table(t, ['TC_ID', 'Bản ghi', 'Bảng', 'Lớp']);
  if (!main) miss.push('bảng TC_ID, Bản ghi, Bảng, Lớp');
  if (miss.length) return 'Thiếu: ' + miss.join(', ');
  if (!main.rows.length) return 'Bảng truy vết chính chưa có dòng nào';
  const ids = [...(read('OUTPUT/test_cases.md') || '').matchAll(/^\|\s*([A-Z]+-\d+)\s*\|.*\[CAN_DU_LIEU/gm)].map((m) => m[1]);
  const lost = ids.filter((id) => !t.includes(id));
  return lost.length ? `${lost.length} test case chưa có trong bảng truy vết, ví dụ: ${lost.slice(0, 3).join(', ')}` : '';
}, true);

console.log('KIỂM M04: qa-test-data');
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
