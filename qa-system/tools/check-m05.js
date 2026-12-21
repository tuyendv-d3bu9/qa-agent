#!/usr/bin/env node
// Kiểm bài M05: agent qa-reporter, nối vào QA Leader, báo cáo trong OUTPUT/reports/.
// Chạy ở gốc repo: node qa-system/tools/check-m05.js
// Thêm --buoi-1 để chỉ kiểm phần Buổi 1 (bug-report, daily-summary, ST21, ST22).
// Thêm --truoc-khi-chay để bỏ qua các kiểm cần OUTPUT/reports/ (dùng ngay sau khi dựng xong, chưa chạy).
// Số liệu đối chiếu lấy từ INPUT/sprint/, không viết cứng.
// Exit 0 khi mọi check PASS, exit 1 khi có FAIL.
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const abs = (rel) => path.join(ROOT, rel);
const read = (rel) => (fs.existsSync(abs(rel)) ? fs.readFileSync(abs(rel), 'utf8').normalize('NFC').replace(/\r\n/g, '\n') : null);
const BEFORE_RUN = process.argv.includes('--truoc-khi-chay');
const BUOI_1 = process.argv.includes('--buoi-1');
const AGENT = 'qa-system/qa-reporter';
const REP = 'OUTPUT/reports';
const SPRINT = 'INPUT/sprint';
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u;

// skill -> file khuôn trong assets/
const ALL_SKILLS = {
  'bug-report': 'bug_reports.md',
  'daily-summary': 'daily_summary.md',
  'log-summary': 'log_summary.md',
  'rca': 'rca.md',
  'release-note': 'release_note.md',
  'sprint-report': 'sprint_report.md',
  'communication': 'messages.md',
};
const ALL_STAGES = {
  ST21: { skill: 'bug-report', out: ['bug_reports.md'], after: ['ST04'], input: ['bug_descriptions.md'], human: true },
  ST22: { skill: 'daily-summary', out: ['daily_summary_dev.md', 'daily_summary_pm.md'], after: ['ST21'], input: ['sprint_data.json'] },
  ST23: { skill: 'log-summary', out: ['log_summary.md'], after: [], input: ['test_log.txt'] },
  ST24: { skill: 'rca', out: ['rca.md'], after: ['ST21'], input: ['bug_descriptions.md'] },
  ST25: { skill: 'release-note', out: ['release_note.md'], after: ['ST21'], input: ['sprint_data.json'] },
  ST26: { skill: 'sprint-report', out: ['sprint_report.md'], after: ['ST23', 'ST24'], input: ['sprint_data.json'] },
  ST27: { skill: 'communication', out: ['messages.md'], after: ['ST25', 'ST26'], input: ['sprint_data.json'], human: true },
};
const B1 = ['bug-report', 'daily-summary'];
const SKILLS = Object.fromEntries(Object.entries(ALL_SKILLS).filter(([s]) => !BUOI_1 || B1.includes(s)));
const STAGES = Object.fromEntries(Object.entries(ALL_STAGES).filter(([, v]) => v.skill in SKILLS));
const LAST = Object.keys(STAGES).pop();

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
// Cắt văn bản theo tiêu đề có tiền tố `prefix` (ví dụ "## BUG-") -> [{ title, body }].
function sections(text, re) {
  const out = [];
  let cur = null;
  for (const line of (text || '').split('\n')) {
    const m = line.match(re);
    if (m) { cur = { title: m[1], body: '' }; out.push(cur); continue; }
    if (cur) cur.body += line + '\n';
  }
  return out;
}
const words = (t) => (t || '').replace(/[|#*`>-]/g, ' ').split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const fieldOf = (body, name) => {
  const m = body.match(new RegExp(`^\\|\\s*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\|(.*)\\|\\s*$`, 'm'));
  return m ? m[1].trim() : null;
};

function sprint() {
  const t = read(`${SPRINT}/sprint_data.json`);
  if (!t) throw new Error(`Chưa có ${SPRINT}/sprint_data.json`);
  return JSON.parse(t);
}
// Đếm kết quả trong log Playwright (reporter list): dòng "ok N", "x N", "- N".
function logCounts() {
  const t = read(`${SPRINT}/test_log.txt`);
  if (!t) throw new Error(`Chưa có ${SPRINT}/test_log.txt`);
  const lines = t.split('\n');
  const n = (re) => lines.filter((l) => re.test(l)).length;
  return { passed: n(/^\s*ok\s+\d+\s/), failed: n(/^\s*x\s+\d+\s/), skipped: n(/^\s*-\s+\d+\s/) };
}
const projectName = () => ((JSON.parse(read('knowledge/_system_map.json')).project_conventions || {}).project_name || '');

check('R01', 'Có dữ liệu sprint trong INPUT/sprint/: đủ 3 file, sprint_data.json đủ khóa, số liệu khớp nhau', () => {
  const miss = ['bug_descriptions.md', 'sprint_data.json', 'test_log.txt'].filter((f) => read(`${SPRINT}/${f}`) === null);
  if (miss.length) return 'Thiếu: ' + miss.map((f) => `${SPRINT}/${f}`).join(', ') + '. Chạy lại bước chép dữ liệu sprint';
  const d = sprint();
  const keys = ['sprint_name', 'tested_today', 'bugs_found', 'blockers', 'next_actions', 'total_test_cases', 'passed', 'failed', 'blocked', 'bugs', 'previous_sprint',
    'release_version', 'new_features', 'bug_fixes', 'known_issues'];
  const lost = keys.filter((k) => !(k in d));
  if (lost.length) return 'sprint_data.json thiếu khóa: ' + lost.join(', ');
  if (d.passed + d.failed + d.blocked !== d.total_test_cases) return 'passed + failed + blocked khác total_test_cases';
  return '';
});

check('R02', `Đủ ${Object.keys(SKILLS).length} skill, frontmatter có name trùng thư mục và description`, () => {
  const bad = [];
  for (const s of Object.keys(SKILLS)) {
    const t = read(`${AGENT}/skills/${s}/SKILL.md`);
    if (!t) { bad.push(`thiếu ${s}/SKILL.md`); continue; }
    const fm = (t.match(/^---\n([\s\S]*?)\n---/) || [])[1] || '';
    if (!new RegExp(`^name:\\s*${s}\\s*$`, 'm').test(fm)) bad.push(`${s}: name cần là ${s}`);
    if (!/^description:\s*\S/m.test(fm)) bad.push(`${s}: thiếu description`);
  }
  return bad.join('; ');
});

check('R03', 'Khuôn đã tách ra assets/, SKILL.md trỏ tới khuôn, đã bỏ mục "Dùng cho phần sau"', () => {
  const bad = [];
  for (const [s, f] of Object.entries(SKILLS)) {
    const t = read(`${AGENT}/skills/${s}/SKILL.md`) || '';
    if (!read(`${AGENT}/skills/${s}/assets/${f}`)) bad.push(`thiếu ${s}/assets/${f}`);
    if (!t.includes(`assets/${f}`)) bad.push(`${s}: SKILL.md chưa trỏ assets/${f}`);
    if (/^## Dùng cho phần sau/m.test(t)) bad.push(`${s}: còn mục Dùng cho phần sau`);
  }
  return bad.slice(0, 4).join('; ');
});

check('R04', 'Không gắn cứng dự án: khuôn không ghi tên dự án, không trỏ file rule của 1 feature', () => {
  const bad = [];
  const name = projectName();
  const files = [`${AGENT}/AGENTS.md`].concat(Object.entries(SKILLS).flatMap(([s, f]) => [`${AGENT}/skills/${s}/SKILL.md`, `${AGENT}/skills/${s}/assets/${f}`]));
  files.forEach((f) => {
    const x = read(f) || '';
    if (/knowledge\/features\/(?!<feature>)[\w-]+\.md/.test(x)) bad.push(`${f}: ghi thẳng file rule của 1 feature, cần knowledge/features/<feature>.md`);
    if (x.includes('project_knowledge')) bad.push(`${f}: còn nhắc project_knowledge.md (file không có)`);
    if (name && f.includes('/assets/') && x.includes(name)) bad.push(`${f}: khuôn ghi cứng tên dự án ${name}`);
  });
  return bad.slice(0, 4).join('; ');
});

check('R05', 'AGENTS.md của qa-reporter: đủ skill, đúng đầu vào, ghi vào OUTPUT/reports/, có điểm dừng', () => {
  const t = read(`${AGENT}/AGENTS.md`);
  if (!t) return 'Chưa có file';
  const need = Object.keys(SKILLS).map((s) => `skills/${s}/SKILL.md`)
    .concat(['INPUT/sprint/', 'knowledge/features/<feature>.md', 'features_inventory', 'OUTPUT/reports/']);
  const miss = need.filter((k) => !t.includes(k));
  if (!/duyệt/i.test(t)) miss.push('điểm dừng chờ người duyệt bug_reports.md');
  if (!BUOI_1 && !/không (tự )?gửi/i.test(t)) miss.push('ràng buộc tin nhắn chỉ soạn, không tự gửi');
  return miss.length ? 'Thiếu: ' + miss.join(', ') : '';
});

check('R06', 'AGENTS.md gốc: có dòng qa-reporter trong bảng Agent', () => {
  const t = read('AGENTS.md') || '';
  const miss = [];
  if (!/^\|\s*qa-reporter\s*\|/m.test(t)) miss.push('dòng qa-reporter trong bảng Agent');
  if (!t.includes('qa-system/qa-reporter/AGENTS.md')) miss.push('đường dẫn qa-system/qa-reporter/AGENTS.md');
  return miss.length ? 'Thiếu: ' + miss.join('; ') : '';
});

check('R07', `stages.json có ${Object.keys(STAGES)[0]} đến ${LAST} của qa-reporter, đúng outputs, after, needs_input, điểm dừng`, () => {
  const st = JSON.parse(read('qa-system/tools/stages.json')).stages;
  const bad = [];
  for (const [id, v] of Object.entries(STAGES)) {
    const s = st.find((x) => x.id === id);
    if (!s) { bad.push(`thiếu ${id}`); continue; }
    if (s.agent !== 'qa-reporter' || s.skill !== v.skill) bad.push(`${id}: cần qa-reporter / ${v.skill}`);
    const want = v.out.map((f) => `${REP}/${f}`).sort().join(', ');
    if ((s.outputs || []).slice().sort().join(', ') !== want) bad.push(`${id}: outputs cần là ${want}`);
    if ((s.after || []).slice().sort().join(', ') !== v.after.join(', ')) bad.push(`${id}: after cần là ${v.after.join(', ') || '[]'}`);
    (v.input || []).forEach((f) => { if (!(s.needs_input || []).includes(`${SPRINT}/${f}`)) bad.push(`${id}: needs_input thiếu ${SPRINT}/${f}`); });
    if (v.human && !s.human) bad.push(`${id}: thiếu "human"`);
  }
  return bad.slice(0, 5).join('; ');
});

check('R08', 'QA Leader và bản đồ hệ thống đã biết qa-reporter', () => {
  const miss = [];
  const lead = read('qa-system/qa-lead/AGENTS.md') || '';
  if (!lead.includes('qa-system/qa-reporter/AGENTS.md')) miss.push('qa-lead/AGENTS.md chưa có qa-system/qa-reporter/AGENTS.md');
  if (!new RegExp(`ST01\`?\\s*[–-]\\s*\`?${LAST}\\b`).test(lead)) miss.push(`qa-lead/AGENTS.md chưa đổi thành ST01–${LAST}`);
  const m = JSON.parse(read('knowledge/_system_map.json'));
  const a = (m.specialized_agents || {}).qa_reporter;
  if (!a) miss.push('_system_map.json: qa_reporter chưa nằm trong specialized_agents');
  else {
    if (a.path !== 'qa-system/qa-reporter/AGENTS.md') miss.push('_system_map.json: path của qa_reporter sai');
    const lost = Object.keys(SKILLS).filter((s) => !(a.skills || []).includes(s));
    if (lost.length) miss.push('_system_map.json: skills của qa_reporter thiếu ' + lost.join(', '));
  }
  const dk = m.du_kien || {};
  if ((dk.specialized_agents || {}).qa_reporter) miss.push('_system_map.json: qa_reporter còn nằm trong du_kien');
  const rt = dk.routing_table || {};
  if (rt.generate_bug_report || rt.generate_daily_summary) miss.push('_system_map.json: du_kien.routing_table còn generate_bug_report hoặc generate_daily_summary');
  return miss.join('; ');
});

check('R09', 'Không có emoji', () => {
  const files = [`${AGENT}/AGENTS.md`].concat(Object.entries(SKILLS).flatMap(([s, f]) => [`${AGENT}/skills/${s}/SKILL.md`, `${AGENT}/skills/${s}/assets/${f}`]))
    .concat(BEFORE_RUN ? [] : Object.values(STAGES).flatMap((v) => v.out.map((f) => `${REP}/${f}`)));
  const bad = files.filter((f) => EMOJI.test(read(f) || ''));
  return bad.length ? 'Có emoji ở: ' + bad.join(', ') : '';
});

// ---------- Buổi 1: kết quả chạy ----------

const BUG_FIELDS = ['Title', 'Module', 'Environment', 'Steps to Reproduce', 'Actual Result', 'Expected Result', 'Severity', 'Priority'];
function bugReports() {
  const t = read(`${REP}/bug_reports.md`);
  if (!t) throw new Error(`Chưa có ${REP}/bug_reports.md`);
  return sections(t, /^##\s+(BUG-\d+)/);
}

check('R10', 'bug_reports.md: đủ bug của bug_descriptions.md, mỗi bug đủ 8 field, Severity và Priority đúng nhãn, Expected có số hoặc [CAN_BO_SUNG]', () => {
  const want = sections(read(`${SPRINT}/bug_descriptions.md`) || '', /^##\s+(BUG-\d+)/).map((s) => s.title);
  const got = bugReports();
  const ids = got.map((s) => s.title);
  const bad = [];
  want.filter((id) => !ids.includes(id)).forEach((id) => bad.push(`thiếu ${id}`));
  got.forEach(({ title, body }) => {
    const lost = BUG_FIELDS.concat(['Lý do Severity, Priority']).filter((f) => !fieldOf(body, f));
    if (lost.length) { bad.push(`${title} thiếu: ${lost.join(', ')}`); return; }
    if (!/^(CRITICAL|MAJOR|MINOR)\b/.test(fieldOf(body, 'Severity'))) bad.push(`${title}: Severity cần CRITICAL, MAJOR hoặc MINOR`);
    if (!/^P[123]\b/.test(fieldOf(body, 'Priority'))) bad.push(`${title}: Priority cần P1, P2 hoặc P3`);
    if (!/(^|<br>)\s*1\.\s/.test(fieldOf(body, 'Steps to Reproduce'))) bad.push(`${title}: Steps to Reproduce cần đánh số`);
    const exp = fieldOf(body, 'Expected Result');
    if (!/\d/.test(exp) && !exp.includes('[CAN_BO_SUNG]')) bad.push(`${title}: Expected Result không có số cụ thể, cũng không ghi [CAN_BO_SUNG]`);
  });
  return bad.slice(0, 5).join('; ');
}, true);

check('R11', 'Daily Summary 2 bản: đủ 4 mục, dưới 200 từ, có blocker thì dòng đầu [ACTION NEEDED], 2 bản khác nhau', () => {
  const d = sprint();
  const bad = [];
  const bodies = [];
  for (const who of ['dev', 'pm']) {
    const f = `${REP}/daily_summary_${who}.md`;
    const t = read(f);
    if (!t) { bad.push(`chưa có ${f}`); continue; }
    const miss = ['## Tiến độ hôm nay', '## Outstanding Issues', '## Blocker', '## Next Action'].filter((h) => !t.includes(h));
    if (miss.length) bad.push(`${who}: thiếu ${miss.join(', ')}`);
    const n = words(t);
    if (n >= 200) bad.push(`${who}: ${n} từ, cần dưới 200`);
    const first = t.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('# '))[0] || '';
    if ((d.blockers || []).length && !first.startsWith('[ACTION NEEDED]')) bad.push(`${who}: có ${d.blockers.length} blocker nhưng dòng đầu sau tiêu đề không phải [ACTION NEEDED]`);
    bodies.push(t.split('\n').filter((l) => !l.startsWith('# ')).join('\n').trim());
  }
  if (bodies.length === 2 && bodies[0] === bodies[1]) bad.push('2 bản chỉ khác tiêu đề');
  return bad.join('; ');
}, true);

// ---------- Buổi 2: kết quả chạy ----------

if (!BUOI_1) {
  check('R12', 'log_summary.md: tổng số khớp log, đủ 4 phần, Pattern có dạng a/b, dưới 300 từ', () => {
    const t = read(`${REP}/log_summary.md`);
    if (!t) return 'Chưa có file';
    const c = logCounts();
    const bad = [];
    const miss = ['## Tổng số', '## Test failed', '## Pattern', '## Recommendation'].filter((h) => !t.includes(h));
    if (miss.length) bad.push('thiếu ' + miss.join(', '));
    const tb = table(t, ['Passed', 'Failed', 'Skipped']);
    if (!tb || !tb.rows.length) bad.push('thiếu bảng Passed, Failed, Skipped');
    else {
      const r = tb.rows[0];
      const num = (k) => parseInt((r[tb.head.indexOf(k)] || '').replace(/\D/g, ''), 10);
      ['Passed', 'Failed', 'Skipped'].forEach((k) => {
        if (num(k) !== c[k.toLowerCase()]) bad.push(`${k} ghi ${num(k)}, log có ${c[k.toLowerCase()]}`);
      });
    }
    const failRows = table(t, ['Test', 'Lý do']);
    if (!failRows || failRows.rows.length !== c.failed) bad.push(`bảng Test failed cần ${c.failed} dòng`);
    const pat = (t.split('## Pattern')[1] || '').split('\n## ')[0];
    if (!/\d+\s*\/\s*\d+/.test(pat)) bad.push('Pattern chưa có số dạng a/b');
    const n = words(t);
    if (n >= 300) bad.push(`${n} từ, cần dưới 300`);
    return bad.join('; ');
  }, true);

  check('R13', 'rca.md: mỗi bug CRITICAL 1 mục, đủ What, 5 Whys, Root Cause, Corrective Action, Prevention, Action Items có người và hạn', () => {
    const t = read(`${REP}/rca.md`);
    if (!t) return 'Chưa có file';
    const crit = bugReports().filter((s) => /^CRITICAL/.test(fieldOf(s.body, 'Severity') || '')).map((s) => s.title);
    const bad = [];
    crit.filter((id) => !new RegExp(`^##\\s+${id}\\b`, 'm').test(t)).forEach((id) => bad.push(`thiếu mục ${id}`));
    sections(t, /^##\s+(BUG-\d+)/).forEach(({ title, body }) => {
      const miss = ['What', 'Why', 'Root Cause', 'Corrective Action', 'Prevention', 'Action Items'].filter((h) => !new RegExp(`^###\\s+${h}`, 'm').test(body));
      if (miss.length) { bad.push(`${title} thiếu: ${miss.join(', ')}`); return; }
      const ai = table(body.split(/^###\s+Action Items/m)[1], ['Việc', 'Người làm', 'Hạn']);
      if (!ai || !ai.rows.length) bad.push(`${title}: Action Items chưa có dòng nào`);
      else if (ai.rows.some((r) => !r[ai.head.indexOf('Người làm')] || !r[ai.head.indexOf('Hạn')])) bad.push(`${title}: Action Items có dòng thiếu Người làm hoặc Hạn (chưa biết thì ghi [CAN_BO_SUNG])`);
    });
    return bad.slice(0, 4).join('; ');
  }, true);

  check('R14', 'release_note.md: đủ mục, mỗi known issue có Workaround, không từ kỹ thuật, tiêu đề có tên dự án và phiên bản', () => {
    const t = read(`${REP}/release_note.md`);
    if (!t) return 'Chưa có file';
    const d = sprint();
    const bad = [];
    const miss = ['## Tính năng mới', '## Cải thiện', '## Known Issues'].filter((h) => !t.includes(h));
    if (miss.length) bad.push('thiếu ' + miss.join(', '));
    const title = (t.match(/^#\s+.*$/m) || [''])[0];
    if (!title.includes(projectName()) || !title.includes(d.release_version)) bad.push(`tiêu đề cần có ${projectName()} và ${d.release_version}`);
    const ki = table(t, ['Vấn đề', 'Workaround']);
    if (!ki) bad.push('thiếu bảng Vấn đề, Workaround');
    else {
      if (ki.rows.length < d.known_issues.length) bad.push(`Known Issues có ${ki.rows.length} dòng, dữ liệu có ${d.known_issues.length}`);
      if (ki.rows.some((r) => !r[ki.head.indexOf('Workaround')])) bad.push('có Known Issue thiếu Workaround');
    }
    const tech = ['float', 'API', 'query', 'race condition', 'backend', 'frontend', 'null', 'function', 'cache', 'database', 'deploy', 'BUG-'];
    const hit = tech.filter((w) => new RegExp(`\\b${w}`, 'i').test(t));
    if (hit.length) bad.push('còn từ kỹ thuật: ' + hit.join(', '));
    return bad.join('; ');
  }, true);

  check('R15', 'sprint_report.md: đủ 5 mục, pass rate đúng, Appendix đủ bug, Risk có Mức, Recommendation đánh số', () => {
    const t = read(`${REP}/sprint_report.md`);
    if (!t) return 'Chưa có file';
    const d = sprint();
    const bad = [];
    const miss = ['## Sprint Metrics', '## Trend Analysis', '## Risk Assessment', '## Recommendation', '## Appendix'].filter((h) => !t.includes(h));
    if (miss.length) return 'thiếu ' + miss.join(', ');
    const rate = Math.round((d.passed / d.total_test_cases) * 1000) / 10;
    const metrics = t.split('## Sprint Metrics')[1].split('\n## ')[0];
    if (!new RegExp(`${String(rate).replace('.', '[.,]')}\\s*%`).test(metrics)) bad.push(`Sprint Metrics chưa ghi pass rate ${rate}%`);
    const app = table(t.split('## Appendix')[1], ['ID', 'Severity', 'Status']);
    if (!app || app.rows.length !== d.bugs.length) bad.push(`Appendix cần ${d.bugs.length} bug`);
    const risk = table(t.split('## Risk Assessment')[1], ['Rủi ro', 'Căn cứ']);
    const iM = risk ? risk.head.findIndex((h) => h.startsWith('Mức')) : -1;
    if (!risk || iM < 0 || !risk.rows.length) bad.push('thiếu bảng Rủi ro, Mức, Căn cứ');
    else if (risk.rows.some((r) => !['CAO', 'TB', 'THAP'].includes(r[iM]))) bad.push('Mức rủi ro cần CAO, TB hoặc THAP');
    const rec = t.split('## Recommendation')[1].split('\n## ')[0];
    if (!/^\s*1\.\s+\S/m.test(rec)) bad.push('Recommendation chưa đánh số');
    if (!d.previous_sprint && !t.includes('KHONG_CO_DU_LIEU')) bad.push('không có sprint trước thì Trend ghi KHONG_CO_DU_LIEU');
    return bad.join('; ');
  }, true);

  check('R16', 'messages.md: mỗi tình huống 1 tin, có Gửi, Kênh, Tiêu đề', () => {
    const t = read(`${REP}/messages.md`);
    if (!t) return 'Chưa có file';
    const d = sprint();
    const msgs = sections(t, /^##\s+(MSG-\d+.*)$/);
    const want = (d.communication_cases || []).length || 1;
    const bad = [];
    if (msgs.length < want) bad.push(`có ${msgs.length} tin, cần ${want}`);
    msgs.forEach(({ title, body }) => {
      const miss = ['Gửi', 'Kênh', 'Tiêu đề'].filter((f) => !fieldOf(body, f));
      if (miss.length) bad.push(`${title.split(':')[0]} thiếu: ${miss.join(', ')}`);
    });
    return bad.slice(0, 4).join('; ');
  }, true);
}

console.log(`KIỂM M05: qa-reporter${BUOI_1 ? ' (buổi 1)' : ''}`);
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
