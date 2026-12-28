#!/usr/bin/env node
// Kiểm app dashboard/: mở bằng Chrome hoặc Edge có sẵn trên máy, so với dữ liệu của dashboard.js.
// Chạy ở gốc repo: node qa-system/tools/check-dashboard.js
// Thêm --truoc-khi-noi để bỏ qua phần nối vào QA Leader.
// Máy để Chrome chỗ khác: đặt biến môi trường CHROME_PATH.
// Exit 0 khi mọi check PASS, exit 1 khi có FAIL.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');
const { buildStatus, createServer, findUi, HOST } = require('./dashboard.js');

const ROOT = process.cwd();
const read = (rel) => (fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), 'utf8').normalize('NFC') : '');
const SKIP_LINK = process.argv.includes('--truoc-khi-noi');
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2B50}\u{2B55}]/u;

function findBrowser() {
  const win = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
  return [process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...win.flatMap((d) => [path.join(d, 'Google/Chrome/Application/chrome.exe'), path.join(d, 'Microsoft/Edge/Application/msedge.exe')]),
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge',
  ].find((p) => p && fs.existsSync(p));
}

const browser = findBrowser();
const ui = findUi();
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'check-dashboard-'));

// Mở trang với dữ liệu cho trước, trả về HTML sau khi trang vẽ xong.
async function open(data, query = '', budget = 6000) {
  const server = createServer({ ui, data: () => data });
  await new Promise((ok) => server.listen(0, HOST, ok));
  const url = `http://${HOST}:${server.address().port}/${query}`;
  try {
    return await new Promise((ok, fail) => {
      const p = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--window-size=1440,900', `--user-data-dir=${profile}`, `--virtual-time-budget=${budget}`, '--dump-dom', url]);
      let out = '';
      const t = setTimeout(() => { p.kill(); fail(new Error('Trình duyệt không trả kết quả sau 40 giây')); }, 40000);
      p.stdout.on('data', (d) => { out += d; });
      p.on('error', fail);
      p.on('close', () => { clearTimeout(t); ok(out); });
    });
  } finally { server.closeAllConnections(); server.close(); }
}

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const textOf = (html) => decode(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
const attrs = (html, name) => [...html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '').matchAll(new RegExp(`<[a-zA-Z][^>]*?\\s${name}="([^"]*)"[^>]*>`, 'g'))].map((m) => ({ value: decode(m[1]), tag: m[0] }));
const attr = (tag, name) => decode((tag.match(new RegExp(`\\s${name}="([^"]*)"`)) || [])[1] || '');

function compareStages(html, data) {
  const got = attrs(html, 'data-stage');
  if (!got.length) return 'Trang không có phần tử data-stage nào';
  const bad = [];
  const seen = {};
  got.forEach((g) => { seen[g.value] = (seen[g.value] || 0) + 1; });
  data.stages.forEach((s) => {
    const g = got.find((x) => x.value === s.id);
    if (!g) bad.push(`thiếu ga ${s.id}`);
    else if (attr(g.tag, 'data-state') !== s.state) bad.push(`${s.id}: data-state là "${attr(g.tag, 'data-state')}", cần "${s.state}"`);
    if (seen[s.id] > 1) bad.push(`${s.id}: data-stage lặp ${seen[s.id]} lần`);
  });
  Object.keys(seen).filter((id) => !data.stages.some((s) => s.id === id)).forEach((id) => bad.push(`thừa ga ${id}`));
  return bad.slice(0, 5).join('; ');
}
const diff = (label, want, got) => {
  const miss = want.filter((x) => !got.includes(x));
  const extra = got.filter((x) => !want.includes(x));
  return [miss.length ? `thiếu ${label} ${miss.slice(0, 4).join(', ')}` : '', extra.length ? `thừa ${label} ${extra.slice(0, 4).join(', ')}` : ''].filter(Boolean).join('; ');
};
const recount = (d) => ({ ...d, total: d.stages.length, done: d.stages.filter((s) => s.state === 'done').length, lanes: [...new Set(d.stages.map((s) => s.lane))] });

const results = [];
async function check(id, name, fn) {
  let msg = '';
  try { msg = await fn(); } catch (e) { msg = 'Lỗi: ' + e.message; }
  results.push({ id, name, msg: msg || '' });
}

(async () => {
  const live = buildStatus();
  // Dữ liệu thử 1: dừng ở chặng cần người duyệt gần cuối.
  const stop = live.stages.filter((s) => s.human && s.files.length && live.stages.some((x) => x.after.includes(s.id))).pop();
  const at = live.stages.indexOf(stop);
  const waiting = recount({ ...live, stages: live.stages.map((s, i) => ({ ...s, state: i < at ? 'done' : i === at ? 'you' : 'wait', say: i === at ? `Đã duyệt ${s.files.join(', ')}. Làm tiếp.` : '' })) });
  // Dữ liệu thử 2: dự án khác, thêm 1 agent mới, có ga thiếu đầu vào và ga tới lượt.
  const evil = 'Du An Thu <b data-xss="1">x</b>';
  const other = recount({ ...live, project: evil, stages: live.stages.map((s) => ({ ...s, state: 'done', say: '' })).concat(
    { id: 'ZZ01', name: 'Thử 1', lane: 'qa-thu-nghiem', after: [live.stages[0].id], state: 'missing', human: false, files: ['thu1.md'], say: '' },
    { id: 'ZZ02', name: 'Thử 2', lane: 'qa-thu-nghiem', after: [], state: 'next', human: false, files: ['thu2.md'], say: 'Đọc AGENTS.md. Làm tiếp.' },
    { id: 'ZZ03', name: 'Thử 3', lane: 'qa-thu-nghiem', after: ['ZZ01', 'ZZ02'], state: 'wait', human: false, files: [], say: '' }) });

  await check('A01', 'Có giao diện: dashboard/dist/index.html (đã build) hoặc dashboard/index.html (HTML thuần)', () => (ui ? '' : fs.existsSync(path.join(ROOT, 'dashboard/package.json')) ? 'Có dashboard/ nhưng chưa build. Chạy npm install và npm run build trong dashboard/' : 'Chưa có dashboard/. Giải nén code AI Studio vào đây, hoặc chép bản dự phòng'));
  await check('A02', 'Có Chrome hoặc Edge để mở trang', () => (browser ? '' : 'Không tìm thấy. Đặt biến CHROME_PATH trỏ tới file chạy của Chrome'));

  if (ui && browser) {
    const page = {};
    await check('A03', 'Trang vẽ đủ ga, đúng trạng thái như status.js', async () => { page.live = await open(live); return compareStages(page.live, live); });
    await check('A04', 'Đủ tuyến (data-lane), đủ đường nối (data-edge), đúng số xong / tổng', () => {
      const t = attrs(page.live || '', 'data-total')[0];
      return [diff('tuyến', live.lanes, attrs(page.live || '', 'data-lane').map((x) => x.value)),
        diff('đường nối', live.stages.flatMap((s) => s.after.map((a) => `${a}-${s.id}`)), attrs(page.live || '', 'data-edge').map((x) => x.value)),
        !t ? 'thiếu phần tử có data-done và data-total' : attr(t.tag, 'data-done') !== String(live.done) || t.value !== String(live.total) ? `số xong / tổng là ${attr(t.tag, 'data-done')}/${t.value}, cần ${live.done}/${live.total}` : ''].filter(Boolean).join('; ');
    });
    await check('A05', 'Khi chờ người: ga đúng trạng thái, có nút chép đúng câu (data-say)', async () => {
      page.wait = await open(waiting);
      const want = waiting.stages[at].say;
      return [compareStages(page.wait, waiting), attrs(page.wait, 'data-say').some((x) => x.value === want) ? '' : `thiếu nút data-say="${want}"`].filter(Boolean).join('; ');
    });
    await check('A06', 'Không viết cứng: đổi dự án và thêm agent mới thì trang tự vẽ theo', async () => {
      page.other = await open(other);
      return [compareStages(page.other, other), diff('tuyến', other.lanes, attrs(page.other, 'data-lane').map((x) => x.value)),
        textOf(page.other).includes('Du An Thu') ? '' : 'không hiện tên dự án lấy từ dữ liệu', live.project && textOf(page.other).includes(live.project) ? `còn viết cứng tên ${live.project}` : ''].filter(Boolean).join('; ');
    });
    await check('A07', 'Chữ từ dữ liệu được escape, không chạy thành HTML', () => (attrs(page.other || '', 'data-xss').length ? 'Tên dự án có thẻ HTML bị chèn thẳng vào trang' : ''));
    await check('A08', 'Chế độ /?demo=1: có nhãn Giả lập, chạy từ đầu và dừng ở cổng chờ người đầu tiên', async () => {
      const html = await open(live, '?demo=1', 20000);
      const first = live.stages.findIndex((s) => s.human);
      const want = { stages: live.stages.slice(0, first + 1).map((s, i) => ({ ...s, state: i === first ? 'you' : 'done' })) };
      const got = attrs(html, 'data-stage');
      const bad = want.stages.filter((s) => { const g = got.find((x) => x.value === s.id); return !g || attr(g.tag, 'data-state') !== s.state; }).map((s) => `${s.id} cần ${s.state}`);
      const over = got.filter((g) => live.stages.findIndex((s) => s.id === g.value) > first && attr(g.tag, 'data-state') === 'done');
      return [textOf(html).includes('Giả lập') ? '' : 'thiếu nhãn "Giả lập"', textOf(page.live || '').includes('Giả lập') ? 'trang thật cũng hiện nhãn "Giả lập"' : '', bad.join(', '), over.length ? 'chạy qua cổng khi chưa ai bấm' : ''].filter(Boolean).join('; ');
    });
    const src = [];
    (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === 'node_modules') continue; const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(html|css|js|jsx|ts|tsx|json|env|local)$|^\.env/.test(e.name)) src.push(f); } })(path.join(ROOT, 'dashboard'));
    await check('A09', 'Có prefers-reduced-motion, không có emoji', () => {
      const built = src.filter((f) => f.startsWith(ui)).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
      return [/prefers-reduced-motion/.test(built) ? '' : 'chưa tôn trọng prefers-reduced-motion', Object.values(page).some((h) => EMOJI.test(textOf(h))) ? 'trang có emoji' : ''].filter(Boolean).join('; ');
    });
    await check('A10', 'Không có API key trong dashboard/', () => {
      const hit = src.filter((f) => /AIza[0-9A-Za-z_-]{30,}/.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(ROOT, f));
      return hit.length ? `Có API key ở ${hit.join(', ')}. Xóa khỏi file, thu hồi key ở AI Studio rồi tạo key mới` : '';
    });
  }
  if (!SKIP_LINK) {
    await check('A11', 'Đã nối vào QA Leader: bảng Repo, Bảng Nhận việc, _system_map.json', () => {
      const cmd = 'node qa-system/tools/dashboard.js';
      const map = JSON.parse(read('knowledge/_system_map.json'));
      return [/^\|\s*dashboard\/\s*\|/m.test(read('AGENTS.md')) ? '' : 'AGENTS.md chưa có dòng dashboard/ trong bảng Repo',
        read('qa-system/qa-lead/skills/qa-orchestration/SKILL.md').includes(cmd) ? '' : `qa-orchestration/SKILL.md chưa nhắc ${cmd}`,
        (map.routing_table || {}).dashboard_command === cmd ? '' : '_system_map.json thiếu routing_table.dashboard_command'].filter(Boolean).join('; ');
    });
  }

  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  console.log(`KIỂM APP: dashboard${SKIP_LINK ? ' (trước khi nối QA Leader)' : ''}`);
  console.log('--------------------------------------------------');
  for (const r of results) { console.log(`${r.msg ? 'FAIL' : 'PASS'}  ${r.id}  ${r.name}`); if (r.msg) console.log(`            ${r.msg}`); }
  const fail = results.filter((r) => r.msg).length;
  console.log('--------------------------------------------------');
  console.log(`Kết quả: ${results.length - fail}/${results.length} PASS`);
  process.exit(fail ? 1 : 0);
})();
