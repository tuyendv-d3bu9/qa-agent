#!/usr/bin/env node
// Server cho dashboard xem tiến độ hệ thống QA. Chỉ đọc, không ghi file, không cần cài thư viện.
// Chạy ở gốc repo:
//   node qa-system/tools/dashboard.js              mở http://127.0.0.1:4173
//   node qa-system/tools/dashboard.js --port 5000  đổi cổng
//   node qa-system/tools/dashboard.js --json       in dữ liệu mà giao diện nhận được
// Giao diện lấy từ dashboard/dist/ (bản đã build) hoặc dashboard/ (bản HTML thuần).
const fs = require('fs');
const http = require('http');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.cwd();
const HOST = '127.0.0.1';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.map': 'application/json' };

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

// Trạng thái cho giao diện: done (xong), next (tới lượt), you (chờ người), wait (chưa tới), missing (thiếu đầu vào hoặc skill).
function buildStatus() {
  const rows = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'status.js'), '--json'], { cwd: ROOT, encoding: 'utf8' })).stages;
  const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'stages.json'), 'utf8')).stages;
  let project = '';
  try { project = readJson('knowledge/_system_map.json').project_conventions.project_name || ''; } catch { project = ''; }

  const conf = Object.fromEntries(cfg.map((s) => [s.id, s]));
  const row = Object.fromEntries(rows.map((r) => [r.id, r]));
  const after = (id) => (conf[id].after || []).filter((a) => row[a]);
  // Cổng BA không thuộc agent nào: đặt trên tuyến của chặng đứng trước nó.
  const lane = (id) => (id === 'GATE' && after(id).length ? lane(after(id)[0]) : row[id].agent);
  const files = (r) => (r.outputs || []).map((f) => f.split('/').pop());

  const state = {};
  for (const r of rows) {
    const nextOnes = rows.filter((x) => after(x.id).includes(r.id));
    // Chặng có người duyệt mà chưa chặng sau nào xong thì coi như chưa duyệt.
    const unapproved = conf[r.id].human && nextOnes.length > 0 && !nextOnes.some((x) => x.status === 'XONG');
    if (r.status === 'XONG') state[r.id] = unapproved ? 'you' : 'done';
    else if (r.status === 'CHO_BA' || r.status === 'CHO_NGUOI') state[r.id] = 'you';
    else if (r.status === 'THIEU_DAU_VAO' || r.status === 'THIEU_SKILL') state[r.id] = 'missing';
    else if (r.status === 'SAN_SANG' && after(r.id).every((a) => state[a] === 'done')) state[r.id] = 'next';
    else state[r.id] = 'wait';
  }
  const say = (r) => {
    if (state[r.id] === 'next') return 'Đọc AGENTS.md. Làm tiếp.';
    if (state[r.id] !== 'you') return '';
    if (r.status === 'CHO_BA') return 'Cổng BA còn câu nào chưa trả lời?';
    return `${r.status === 'CHO_NGUOI' ? 'Đã kiểm xong' : 'Đã duyệt'} ${files(r).join(', ')}. Làm tiếp.`;
  };
  const stages = rows.map((r) => ({
    id: r.id, name: r.name, lane: lane(r.id), after: after(r.id), state: state[r.id],
    human: r.id === 'GATE' || Boolean(conf[r.id].human || conf[r.id].human_check), files: files(r), say: say(r),
  }));
  return { project, total: stages.length, done: stages.filter((s) => s.state === 'done').length, lanes: [...new Set(stages.map((s) => s.lane))], stages };
}

// Thư mục giao diện. dashboard/ còn package.json mà chưa có dist/ nghĩa là chưa build.
function findUi() {
  const base = path.join(ROOT, 'dashboard');
  for (const d of ['dist', 'dist/client', 'dist/public']) if (fs.existsSync(path.join(base, d, 'index.html'))) return path.join(base, d);
  if (fs.existsSync(path.join(base, 'index.html')) && !fs.existsSync(path.join(base, 'package.json'))) return base;
  return null;
}

function createServer({ ui = findUi(), data = buildStatus } = {}) {
  return http.createServer((req, res) => {
    const send = (code, type, body) => { res.writeHead(code, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(body); };
    if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || '')) return send(403, 'text/plain', 'Chi mo tren may nay');
    let url;
    try { url = decodeURIComponent(req.url.split('?')[0]); } catch { return send(400, 'text/plain', 'Duong dan sai'); }
    if (url === '/api/status') {
      try { return send(200, 'application/json', JSON.stringify(data())); } catch (e) { return send(500, 'application/json', JSON.stringify({ error: e.message })); }
    }
    if (!ui) return send(404, 'text/plain', 'Chua co giao dien. Can dashboard/dist/index.html (chay npm run build trong dashboard/) hoac dashboard/index.html.');
    const file = path.resolve(ui, '.' + (url === '/' ? '/index.html' : url));
    if (!file.startsWith(ui + path.sep) || path.basename(file).startsWith('.') || !fs.existsSync(file) || !fs.statSync(file).isFile()) return send(404, 'text/plain', 'Khong co file');
    return send(200, MIME[path.extname(file)] || 'application/octet-stream', fs.readFileSync(file));
  });
}

module.exports = { buildStatus, createServer, findUi, HOST };

if (require.main === module) {
  const i = process.argv.indexOf('--port');
  const port = i > 0 ? Number(process.argv[i + 1]) : 4173;
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(buildStatus(), null, 2));
  } else {
    const s = createServer();
    s.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Cong ${port} dang duoc dung. Dashboard co the da mo san, hoac chay lai voi --port 5000.` : e.message); process.exit(1); });
    s.listen(port, HOST, () => console.log(`Dashboard: http://${HOST}:${port}\nXem thu animation: http://${HOST}:${port}/?demo=1\nGiao dien: ${findUi() || 'CHUA CO (xem docs/KICHBAN-TAO-APP.md)'}\nDung: Ctrl+C`));
  }
}
