#!/usr/bin/env node
// Tiến độ hệ thống QA của dự án đang kiểm thử, tính bằng máy từ qa-system/tools/stages.json.
// Tên dự án ở dòng tiêu đề đọc từ knowledge/_system_map.json (project_conventions.project_name).
// Chạy ở gốc repo:
//   node qa-system/tools/status.js          in bảng chặng
//   node qa-system/tools/status.js --json   in JSON cho agent đọc
// Chỉ đọc, không ghi file. Cùng một repo thì mọi máy in ra giống hệt nhau
// (không dùng giờ hệ thống, không dùng thời gian sửa file).
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const STAGES_FILE = path.join(__dirname, 'stages.json');

const abs = (rel) => path.join(ROOT, rel);
const read = (rel) => (fs.existsSync(abs(rel)) ? fs.readFileSync(abs(rel), 'utf8').normalize('NFC') : null);

// File coi là đã có khi tồn tại, không rỗng, và không còn chỗ giữ chỗ của khuôn.
function outputReady(rel) {
  const t = read(rel);
  if (t === null || t.trim() === '') return false;
  if (rel.endsWith('_sut.json')) {
    try {
      const url = JSON.parse(t).url || '';
      return url !== '' && !url.startsWith('<');
    } catch {
      return false;
    }
  }
  return true;
}

function gateState() {
  // Repo cũ để gate_status.json ở gốc: vẫn đọc được, gate.js sẽ chuyển vào knowledge/ ở lần chạy tới.
  const t = read('knowledge/gate_status.json') ?? read('gate_status.json');
  if (t === null) return { done: false, note: 'Chưa có knowledge/gate_status.json' };
  let q = [];
  try {
    q = JSON.parse(t).questions || [];
  } catch {
    return { done: false, note: 'knowledge/gate_status.json hỏng' };
  }
  const open = q.filter((x) => x.status !== 'RESOLVED').length;
  if (q.length === 0) return { done: false, note: 'Chưa có câu hỏi nào' };
  return open === 0
    ? { done: true, note: `${q.length}/${q.length} câu đã trả lời` }
    : { done: false, note: `${open}/${q.length} câu chưa trả lời` };
}

// Đếm số dòng bảng còn giá trị `pending` ở cột `column`.
function pendingRows(rel, column, pending) {
  const t = read(rel);
  if (t === null) return 0;
  let idx = -1;
  let n = 0;
  for (const line of t.split('\n')) {
    if (!line.trim().startsWith('|')) { idx = -1; continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (cells.includes(column)) { idx = cells.indexOf(column); continue; }
    if (idx < 0 || /^-+$/.test(cells[0].replace(/:/g, ''))) continue;
    if ((cells[idx] || '') === pending) n += 1;
  }
  return n;
}

function skillPath(s) {
  return `qa-system/${s.agent}/skills/${s.skill}/SKILL.md`;
}

function compute() {
  const cfg = JSON.parse(fs.readFileSync(STAGES_FILE, 'utf8'));
  const done = {};
  const rows = [];
  for (const s of cfg.stages) {
    const row = { id: s.id, name: s.name, agent: s.agent, skill: s.skill || s.tool, outputs: s.outputs || [], status: '', note: '' };
    const waiting = (s.after || []).filter((d) => !done[d]);
    if (s.id === 'GATE') {
      const g = gateState();
      row.status = g.done ? 'XONG' : (waiting.length ? 'CHO' : 'CHO_BA');
      row.note = waiting.length ? `Chờ ${waiting.join(', ')}` : g.note;
    } else if (s.skill && !fs.existsSync(abs(skillPath(s)))) {
      row.status = 'THIEU_SKILL';
      row.note = `Chưa có ${skillPath(s)}`;
    } else if (row.outputs.length && row.outputs.every(outputReady)) {
      row.status = 'XONG';
      if (s.human_check) {
        const n = pendingRows(s.human_check.file, s.human_check.column, s.human_check.pending);
        if (n > 0) {
          row.status = 'CHO_NGUOI';
          row.note = `${n} dòng cột "${s.human_check.column}" còn ${s.human_check.pending}`;
        }
      }
      if (s.human && row.status === 'XONG') row.note = s.human;
    } else {
      const missIn = (s.needs_input || []).filter((f) => read(f) === null);
      if (missIn.length) {
        row.status = 'THIEU_DAU_VAO';
        row.note = `Thiếu ${missIn.join(', ')}`;
      } else if (waiting.length) {
        row.status = 'CHO';
        row.note = `Chờ ${waiting.join(', ')}`;
      } else {
        row.status = 'SAN_SANG';
        row.note = `Thiếu ${row.outputs.filter((o) => !outputReady(o)).join(', ')}`;
      }
    }
    done[s.id] = row.status === 'XONG';
    rows.push(row);
  }

  // Skill của chặng có ghi file đầu ra, nhưng khuôn chưa tách ra assets/ (quy ước M02, M03).
  const noTemplate = cfg.stages
    .filter((s) => s.skill && (s.outputs || []).length && fs.existsSync(abs(skillPath(s))))
    .filter((s) => !fs.existsSync(abs(`qa-system/${s.agent}/skills/${s.skill}/assets`)))
    .map((s) => `${s.id} ${s.skill}`);

  return {
    stages: rows,
    ready: rows.filter((r) => r.status === 'SAN_SANG').map((r) => r.id),
    waiting_human: rows.filter((r) => ['CHO_NGUOI', 'CHO_BA'].includes(r.status)).map((r) => r.id),
    skills_without_template: noTemplate,
  };
}

const res = compute();
if (process.argv.includes('--json')) {
  console.log(JSON.stringify(res, null, 2));
} else {
  let projectName = '';
  try {
    projectName = (JSON.parse(read('knowledge/_system_map.json')).project_conventions.project_name || '').trim();
  } catch {
    projectName = '';
  }
  console.log(projectName ? `TIEN DO HE THONG QA — ${projectName}` : 'TIEN DO HE THONG QA');
  console.log('Nguon: qa-system/tools/stages.json');
  console.log('');
  console.log('| Ma | Chang | Agent | Skill | Trang thai | Ghi chu |');
  console.log('|---|---|---|---|---|---|');
  for (const r of res.stages) {
    console.log(`| ${r.id} | ${r.name} | ${r.agent} | ${r.skill} | ${r.status} | ${r.note} |`);
  }
  console.log('');
  console.log(`San sang lam: ${res.ready.length ? res.ready.join(', ') : 'khong co'}`);
  console.log(`Cho nguoi: ${res.waiting_human.length ? res.waiting_human.join(', ') : 'khong co'}`);
  console.log(`Khuon chua tach ra assets/: ${res.skills_without_template.length ? res.skills_without_template.join(', ') : 'khong co'}`);
  console.log('');
  console.log('Trang thai: XONG · SAN_SANG (du dieu kien, chua lam) · CHO (cho chang truoc) · CHO_BA · CHO_NGUOI · THIEU_DAU_VAO · THIEU_SKILL');
}
