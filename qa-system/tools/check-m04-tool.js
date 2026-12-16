#!/usr/bin/env node
// Kiểm bài M04 buổi 2: tool data-gen.js, export-design-json.js và 5 skill gọi tool.
// Chạy ở gốc repo: node qa-system/tools/check-m04-tool.js
// Thêm --truoc-khi-chay để bỏ qua các kiểm cần OUTPUT/test_data/ (dùng ngay sau khi viết tool).
// Thêm --chi-tool để chỉ kiểm 2 tool và spec (T01 đến T14).
// Kiểm theo kết quả chạy, không kiểm cách viết code. Tool được thử trong 1 dự án giả ở thư mục tạm, không đụng OUTPUT/.
// Exit 0 khi mọi check PASS, exit 1 khi có FAIL.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = process.cwd();
const GEN = path.join(ROOT, 'qa-system/qa-test-data/tools/data-gen.js');
const EXP = path.join(ROOT, 'qa-system/qa-test-design/tools/export-design-json.js');
const AGENT = 'qa-system/qa-test-data';
const DATA = 'OUTPUT/test_data';
const ONLY_TOOL = process.argv.includes('--chi-tool');
const BEFORE_RUN = ONLY_TOOL || process.argv.includes('--truoc-khi-chay');
const read = (rel) => (fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), 'utf8').normalize('NFC').replace(/\r\n/g, '\n') : null);

const results = [];
const check = (id, name, fn, skip = false) => {
  if (skip) { results.push({ id, name, skip: true, ok: true }); return; }
  let msg = '';
  try { msg = fn() || ''; } catch (e) { msg = e.message; }
  results.push({ id, name, ok: msg === '', msg });
};
const need = (cond, msg) => { if (!cond) throw new Error(msg); };
const same = (got, want, what) => need(JSON.stringify(got) === JSON.stringify(want), `${what}: ra ${JSON.stringify(got)}, cần ${JSON.stringify(want)}`);

// ---------- Dự án giả: field khác hẳn dự án mẫu để phát hiện tool viết cứng ----------
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'check-m04-tool-'));
process.on('exit', () => fs.rmSync(TMP, { recursive: true, force: true }));
const put = (rel, text) => {
  const f = path.join(TMP, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, typeof text === 'string' ? text : JSON.stringify(text));
};
put('knowledge/_data_spec.json', {
  specs: {
    ticket: {
      entity: 'tickets', primary_key: 'sku',
      fields: {
        sku: { label: 'Mã vé', type: 'string', required: true, minLength: 4, maxLength: 8, pattern: '^[A-Z0-9]{4,8}$' },
        price: { label: 'Giá', type: 'number', required: true, variant_by: 'kind', variants: {
          Paid: { min: 1000, max: 900000, step: 1000, gen_min: 50000, gen_max: 90000 }, Free: { required: false, value: null } } },
        start: { label: 'Ngày', type: 'date', required: true, variant_by: 'state', variants: {
          Open: { min_days: 0, gen_max_days: 20 }, Closed: { max_days: -1, gen_min_days: -20 } } },
        sold: { label: 'Đã bán', type: 'integer', required: true, min: 0, max_ref: 'quota' },
        quota: { label: 'Số vé', type: 'integer', required: true, min: 1, max: 5000, gen_min: 10, gen_max: 40 },
        fee: { label: 'Phí', type: 'number', required: true, min: 0, default: 15000 },
        kind: { label: 'Loại vé', type: 'enum', required: true, enum: ['Paid', 'Free'] },
        state: { label: 'Tình trạng', type: 'enum', required: true, enum: ['Open', 'Closed'] },
      },
    },
  },
});
put('OUTPUT/test_cases.md', [
  '# Test cases', '',
  '| TC_ID | Title | Precondition | Test Steps | Test Data | Expected Result | Priority | Tags | Nguồn |',
  '|---|---|---|---|---|---|---|---|---|',
  '| TIX-001 | Verify mua vé | Đã đăng nhập | 1. Mở trang<br>2. Bấm Mua | [CAN_DU_LIEU] Vé còn chỗ | Mua được | High | `@ticket` `@smoke` | BR-01, Q-01 |',
  '| TIX-002 | Verify xem vé | - | 1. Mở trang | Không cần | Thấy vé | Low | `@ticket` | BR-02 |',
  '| TIX-003 | Verify vé hết hạn | [CAN_DU_LIEU] Vé đã đóng | 1. Mở trang | - | Báo lỗi | Critical | `@ticket` | BR-03 |', '',
].join('\n'));
put('OUTPUT/test_scenarios.md', [
  '# Scenario', '', '| Field | Partition | Giá trị test | Kết quả mong đợi | Nguồn |', '|---|---|---|---|---|', '| Giá | Tại min | 1000 | Nhận | BR-01 |', '',
  '| SC-ID | Bước checkout | Nhóm | Scenario | Kỹ thuật | Nguồn | Ưu tiên |', '|---|---|---|---|---|---|---|', '| SC-01 | Mua | BOUNDARY | Giá tại min | BVA | BR-01 | P1 |', '',
].join('\n'));

const run = (tool, args, cwd = TMP, env = {}) => {
  const r = spawnSync(process.execPath, [tool, ...args], { cwd, encoding: 'utf8', env: { ...process.env, ...env } });
  return { code: r.status, out: (r.stdout || '').trim(), err: (r.stderr || '').trim() };
};
let seq = 0;
const gen = (schema, args = [], env = {}) => {
  const f = `schema-${++seq}.json`;
  put(f, schema);
  return run(GEN, ['--schema', f, ...args], TMP, env);
};
const rows = (schema, args = []) => {
  const r = gen(schema, args);
  need(r.code === 0, `tool báo lỗi: ${r.err.split('\n')[0]}`);
  return JSON.parse(r.out);
};
const fails = (schema, what) => {
  const r = gen(schema, ['--out', 'khong-duoc-ghi.json']);
  need(r.code === 1, `${what}: cần báo lỗi và thoát mã 1, đang thoát mã ${r.code}`);
  need(/LOI/.test(r.err), `${what}: cần in "LOI: <lý do>" ra stderr`);
  need(!fs.existsSync(path.join(TMP, 'khong-duoc-ghi.json')), `${what}: có lỗi mà vẫn ghi file`);
};
const DAY = '2026-12-16';
const ds = (groups, extra = {}) => ({ entity: 'ticket', seed: 7, run_date: DAY, groups, ...extra });
const BASE = { sku: 'gen:template(VE{n})', price: 'const:60000', start: 'calc:run_date + 5d', sold: 'const:0', quota: 'const:20', fee: 'const:0', kind: 'const:Paid', state: 'const:Open' };
const cs = (cases) => ({ entity: 'ticket', seed: 7, run_date: DAY, base: BASE, cases });
const one = (overrides, more = {}) => ({ data_class: 'INVALID', test_purpose: 'x', overrides, ...more });
const free = (fields, extra = {}) => ({ table: 'people', seed: 7, run_date: DAY, fields, ...extra });

// ---------- Tool ----------
check('T01', 'Đã cài @faker-js/faker trong package.json, có 2 file tool', () => {
  const p = JSON.parse(read('package.json') || '{}');
  need((p.dependencies || {})['@faker-js/faker'], 'package.json chưa có @faker-js/faker ở dependencies');
  need(fs.existsSync(path.join(ROOT, 'node_modules/@faker-js/faker')), 'chưa cài, chạy npm install');
  need(fs.existsSync(GEN), 'chưa có qa-system/qa-test-data/tools/data-gen.js');
  need(fs.existsSync(EXP), 'chưa có qa-system/qa-test-design/tools/export-design-json.js');
  need(!/\beval\s*\(|\bFunction\s*\(/.test(fs.readFileSync(GEN, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')), 'data-gen.js còn dùng eval hoặc Function');
});

check('T02', 'export-design-json.js: test_cases.json có by_id, needs_data_ids, steps, tags; test_design_index.json có scenario', () => {
  const r = run(EXP, []);
  need(r.code === 0, r.err.split('\n')[0]);
  const t = JSON.parse(fs.readFileSync(path.join(TMP, 'OUTPUT/test_cases.json'), 'utf8'));
  same(t.needs_data_ids, ['TIX-001', 'TIX-003'], 'needs_data_ids');
  same([t.meta.total, t.meta.needs_data_count], [3, 2], 'meta');
  const a = t.by_id['TIX-001'];
  same([a.steps.length, a.tags, a.priority, a.sources, a.needs_data], [2, ['@ticket', '@smoke'], 'HIGH', ['BR-01', 'Q-01'], true], 'by_id TIX-001');
  same([t.by_priority.LOW, t.by_tag['@smoke']], [['TIX-002'], ['TIX-001']], 'by_priority, by_tag');
  const x = JSON.parse(fs.readFileSync(path.join(TMP, 'OUTPUT/test_design_index.json'), 'utf8')).test_scenarios;
  same([x.by_id['SC-01'].group, x.by_group.BOUNDARY, x.boundaries[0].test_value], ['BOUNDARY', ['SC-01'], '1000'], 'test_scenarios');
});

check('T03', 'Lệnh tra cứu: --list-needs-data, --lookup-tc, --lookup-sc, --lookup-spec; không có thì báo lỗi', () => {
  const j = (...a) => { const r = run(GEN, a); need(r.code === 0, `${a[0]}: ${r.err.split('\n')[0]}`); return JSON.parse(r.out); };
  const l = j('--list-needs-data');
  same([l.total, l.items.map((i) => i.id)], [2, ['TIX-001', 'TIX-003']], '--list-needs-data');
  same(j('--lookup-tc', 'TIX-002').id, 'TIX-002', '--lookup-tc');
  same(j('--lookup-sc', 'SC-01').id, 'SC-01', '--lookup-sc');
  same(j('--lookup-spec', 'ticket.price(Paid).max'), 900000, '--lookup-spec');
  [['--lookup-tc', 'TIX-999'], ['--lookup-sc', 'SC-99'], ['--lookup-spec', 'ticket.khong_co.min'], ['--la-gi', 'x']].forEach((a) => need(run(GEN, a).code === 1, `${a.join(' ')} cần thoát mã 1`));
});

check('T04', 'gen: tên, số điện thoại, email, địa chỉ, tiền, số, ngày, danh sách, regex, uuid, template', () => {
  const list = rows(free({
    name: 'gen:name_vn', phone: 'gen:phone_vn', email: 'gen:email', addr: 'gen:address_vn', money: 'gen:money_vnd(20000,90000,5000)',
    age: 'gen:int(18,20)', day: 'gen:date_rel(1,3)', lv: 'gen:enum(10,20)', re: 'gen:string(^[A-Z]{2,3}-[0-9]{4}$)', id: 'gen:uuid', tag: 'gen:template(GIAM{money:k}K_{n}_{age})',
  }, { count: 40 }));
  same(list.length, 40, 'số bản ghi');
  list.forEach((r, i) => {
    need(r.name.trim().includes(' ') && r.addr.length > 5, `name_vn, address_vn: ${r.name}, ${r.addr}`);
    need(/^0[35789]\d{8}$/.test(r.phone), `phone_vn: ${r.phone}`);
    need(/^[^@\s]+@example\.\w+$/.test(r.email) && r.email === r.email.toLowerCase(), `email: ${r.email}`);
    need(r.money >= 20000 && r.money <= 90000 && r.money % 5000 === 0, `money_vnd: ${r.money}`);
    need([18, 19, 20].includes(r.age), `int: ${r.age}`);
    need(r.day >= '2026-12-17' && r.day <= '2026-12-19', `date_rel: ${r.day}`);
    need([10, 20].includes(r.lv), `enum phải ra số: ${JSON.stringify(r.lv)}`);
    need(/^[A-Z]{2,3}-\d{4}$/.test(r.re), `string: ${r.re}`);
    need(/^[0-9a-f-]{36}$/.test(r.id), `uuid: ${r.id}`);
    same(r.tag, `GIAM${r.money / 1000}K_${String(i + 1).padStart(3, '0')}_${r.age}`, 'template');
  });
  need(new Set(list.map((r) => r.name)).size > 10, 'name_vn lặp quá nhiều');
});

check('T05', 'Cùng seed ra giống hệt, khác seed ra khác, thiếu seed báo lỗi, --seed và --run-date ghi đè', () => {
  const s = ds([{ count: 10 }]);
  const a = gen(s).out;
  need(a && a === gen(s).out, 'cùng seed mà ra khác nhau');
  need(a !== gen(s, ['--seed', '8']).out, 'khác seed mà ra giống nhau, hoặc --seed không có tác dụng');
  same(rows(free({ d: 'calc:run_date' }), ['--run-date', '2027-02-01'])[0].d, '2027-02-01', '--run-date');
  fails({ ...s, seed: undefined }, 'thiếu seed');
});

check('T06', 'Không có run_date thì lấy hôm nay theo GMT+7, ở múi giờ nào cũng đúng', () => {
  const want = () => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
  ['Asia/Ho_Chi_Minh', 'America/Los_Angeles', 'Pacific/Kiritimati'].forEach((TZ) => {
    const before = want();
    const r = gen(free({ d: 'calc:run_date' }, { run_date: undefined }), [], { TZ });
    need(r.code === 0, r.err.split('\n')[0]);
    const d = JSON.parse(r.out)[0].d;
    need([before, want()].includes(d), `máy ở ${TZ}: ra ${d}, cần ${before}`);
  });
  const src = fs.readFileSync(GEN, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  need(!/getTimezoneOffset/.test(src), 'data-gen.js còn dùng getTimezoneOffset, ngày sai từ 0h đến 7h sáng');
});

check('T07', 'calc: và const: ngày, phép tính, row, spec, repeat, NULL, EMPTY, số, chuỗi', () => {
  const r = rows(free({
    b: 'calc:row.a * 2 - 1', a: 'const:10', c: 'calc:(2 + 3) * 4 / 2', d: 'calc:run_date - 1d', e: 'calc:run_date + 20d',
    f: 'calc:spec:ticket.price(Paid).min - 1', g: 'calc:repeat("A", spec:ticket.sku.maxLength + 1)', h: 'const:NULL', i: 'const:EMPTY', j: 'const:"10"', k: 'const:-1.5', l: 'const:SALE@20', m: 'spec:ticket.quota.max',
  }))[0];
  same(r, { b: 19, a: 10, c: 10, d: '2026-12-15', e: '2027-01-05', f: 999, g: 'AAAAAAAAA', h: null, i: '', j: '10', k: -1.5, l: 'SALE@20', m: 5000 }, 'calc, const');
  fails(free({ a: 'calc:process.exit(0)' }), 'calc có chữ lạ');
  fails(free({ a: 'calc:row.b', b: 'calc:row.a' }), 'phụ thuộc vòng tròn');
  fails(free({ a: 'spec:ticket.sku.khong_co' }), 'spec không có khóa');
  fails(free({ a: 'Active' }), 'giá trị thiếu tiền tố');
});

check('T08', 'Sinh 300 bản ghi theo spec: đúng loại, ngày khớp tình trạng, đã bán không quá số vé, dùng gen_min và default', () => {
  const list = rows(ds([{ count: 300 }]));
  same(list.length, 300, 'số bản ghi');
  same(Object.keys(list[0]), ['sku', 'price', 'start', 'sold', 'quota', 'fee', 'kind', 'state'], 'thứ tự cột');
  same(new Set(list.map((r) => r.sku)).size, 300, 'khóa không trùng');
  list.forEach((r) => {
    const at = JSON.stringify(r);
    need(/^[A-Z0-9]{4,8}$/.test(r.sku), `sai pattern: ${at}`);
    need(r.kind === 'free' ? r.price === null : r.price >= 50000 && r.price <= 90000 && r.price % 1000 === 0, `giá không khớp loại, hoặc bỏ qua gen_min: ${at}`);
    need(r.state === 'open' ? r.start >= DAY && r.start <= '2027-01-05' : r.start < DAY && r.start >= '2026-11-26', `ngày không khớp tình trạng: ${at}`);
    need(r.quota >= 10 && r.quota <= 40 && r.sold >= 0 && r.sold <= r.quota, `đã bán, số vé: ${at}`);
    need(r.fee === 15000, `bỏ qua default: ${at}`);
  });
  need(new Set(list.map((r) => r.kind + r.state)).size === 4, 'chưa đủ các tổ hợp loại và tình trạng');
});

check('T09', 'Dataset: ghi đè theo nhóm; trùng khóa, trái spec, field lạ thì báo lỗi, không trả thiếu', () => {
  const list = rows(ds([{ count: 3, fields: { sku: 'gen:template(VE{price:k})', kind: 'const:Paid', price: 'gen:enum(50000,60000,70000)' } }, { fields: { sku: 'const:HETVE', sold: 'calc:row.quota' } }]));
  same(list.length, 4, 'số bản ghi');
  list.slice(0, 3).forEach((r) => same(r.sku, `VE${r.price / 1000}`, 'khóa khớp giá'));
  need(new Set(list.map((r) => r.sku)).size === 4, 'khóa trùng giữa các bản ghi');
  same(list[3].sold, list[3].quota, 'calc:row.quota');
  fails(ds([{ count: 2, fields: { sku: 'const:VEMOT' } }]), 'khóa không đủ giá trị khác nhau');
  fails(ds([{ fields: { state: 'const:Open', start: 'calc:run_date - 1d' } }]), 'ngày đã qua mà còn mở');
  fails(ds([{ fields: { quota: 'const:5', sold: 'const:6' } }]), 'đã bán lớn hơn số vé');
  fails(ds([{ fields: { kind: 'const:Free', price: 'const:60000' } }]), 'loại phải để trống giá mà có giá');
  fails(ds([{ fields: { quota: 'const:5001' } }]), 'vượt max');
  fails(ds([{ fields: { mau_sac: 'const:do' } }]), 'field lạ');
});

check('T10', 'Nối test case: tc_linked, tc_missing đúng; ID không có thì báo lỗi', () => {
  const r = gen(ds([{ count: 2, note: 'Vé còn chỗ', tc: ['TIX-001'] }]), ['--format', 'md', '--out', 'a/b/ds.md']);
  need(r.code === 0, r.err.split('\n')[0]);
  const j = JSON.parse(r.out);
  same([j.count, j.tc_linked, j.tc_missing], [2, ['TIX-001'], ['TIX-003']], 'count, tc_linked, tc_missing');
  const md = fs.readFileSync(path.join(TMP, 'a/b/ds.md'), 'utf8');
  need((md.match(/\| Vé còn chỗ\. Dùng cho TIX-001 \|/g) || []).length === 2, 'cột Ghi chú cần là "Vé còn chỗ. Dùng cho TIX-001"');
  fails(ds([{ tc: ['TIX-999'] }]), 'ID test case không có');
});

check('T11', 'Dataset biên: mỗi ca chỉ sai field trong overrides; sai luật thì báo lỗi', () => {
  const list = rows(cs([
    one({ price: 'calc:spec:ticket.price(Paid).min - 1' }, { test_purpose: 'Giá dưới min' }),
    one({ sku: 'const:NULL' }, { test_purpose: 'Mã trống', data_class: 'NULL_EMPTY' }),
    one({ quota: 'const:-1' }, { test_purpose: 'Số vé âm' }),
    one({ start: 'calc:run_date - 1d' }, { test_purpose: 'Đã qua mà còn mở' }),
    one({ fee: 'const:1.5' }, { test_purpose: 'Vé miễn phí, phí lẻ', data_class: 'SPECIAL', setup: { kind: 'const:Free', price: 'const:NULL' } }),
    one({ state: 'const:Closed' }, { test_purpose: 'Đóng sớm' }),
  ]));
  same(list.map((r) => r.id), ['B-01', 'B-02', 'B-03', 'B-04', 'B-05', 'B-06'], 'đánh số');
  same([list[0].price, list[0].sku, list[1].sku, list[2].quota, list[3].start, list[3].state, list[4].kind, list[4].fee], [999, 'VE001', null, -1, '2026-12-15', 'open', 'free', 1.5], 'giá trị ghi đè');
  same([Object.keys(list[0])[0], Object.keys(list[0]).slice(-2)], ['id', ['data_class', 'test_purpose']], 'cột id, data_class, test_purpose');
  fails(cs([one({ price: 'const:1', quota: 'const:0' })]), 'overrides 2 field');
  fails(cs([one({ price: 'const:1' }, { setup: { quota: 'const:0' } })]), 'field trong setup cũng sai');
  fails(cs([one({ price: 'const:1' }, { data_class: 'VALID' })]), 'data_class ngoài 4 lớp');
  fails(cs([one({ price: 'const:1' }, { test_purpose: undefined })]), 'thiếu test_purpose');
  fails(cs([one({ price: 'const:1' }), one({ price: 'const:2' })]), 'trùng test_purpose');
});

check('T12', 'Định dạng md: tên cột là label, số có dấu chấm, NULL chỉ ở field đang test', () => {
  const md = gen(cs([one({ price: 'const:NULL' }, { test_purpose: 'Giá trống' }), one({ fee: 'const:10.5' }, { test_purpose: 'Phí lẻ', setup: { kind: 'const:Free', price: 'const:NULL' } })]), ['--format', 'md']).out.split('\n');
  same(md.slice(0, 5), ['# Dataset biên và dữ liệu sai: ticket', '', `Ngày chạy: ${DAY}`, '', '| # | Mã vé | Giá | Ngày | Đã bán | Số vé | Phí | Loại vé | Tình trạng | Lớp | Test Purpose |'], '5 dòng đầu');
  const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  same(cells(md[6]), ['B-01', 'VE001', 'NULL', '2026-12-21', '0', '20', '0', 'Paid', 'Open', 'INVALID', 'Giá trống'], 'dòng B-01');
  same(cells(md[7]).slice(2, 7), ['', '2026-12-21', '0', '20', '10.5'], 'dòng B-02');
  const d = gen(ds([{ note: 'Ghi', fields: { kind: 'const:Paid', price: 'const:60000' } }]), ['--format', 'md']).out.split('\n');
  need(d[0] === '# Dataset thực tế: ticket' && d[4].endsWith('| Tình trạng | Ghi chú |'), `dataset md: ${d[0]}, ${d[4]}`);
  same(cells(d[6])[1], '60.000', 'dấu chấm nghìn');
});

check('T13', 'Định dạng csv, sql, json: tên cột gốc, danh sách viết thường, escape đúng', () => {
  const s = cs([one({ kind: 'const:Vip' }, { test_purpose: 'Loại lạ, "ngoài" danh sách' }), one({ sku: "const:O'NEIL" }, { test_purpose: 'Nháy đơn' })]);
  const csv = gen(s, ['--format', 'csv']).out.split('\n');
  same(csv[0], 'id,sku,price,start,sold,quota,fee,kind,state,data_class,test_purpose', 'dòng đầu csv');
  same(csv[1], 'B-01,VE001,60000,2026-12-21,0,20,0,Vip,open,INVALID,"Loại lạ, ""ngoài"" danh sách"', 'csv B-01');
  const sql = gen(ds([{ fields: { sku: 'const:MIENPHI', kind: 'const:Free', state: 'const:Open', start: 'calc:run_date', quota: 'const:10', sold: 'const:1' } }]), ['--format', 'sql']).out;
  same(sql, "INSERT INTO tickets (sku, price, start, sold, quota, fee, kind, state) VALUES ('MIENPHI', NULL, '2026-12-16', 1, 10, 15000, 'free', 'open');", 'sql');
  need(gen(s, ['--format', 'sql']).out.includes("'O''NEIL'"), 'sql: nháy đơn phải nhân đôi');
  need(gen(s, ['--format', 'xml']).code === 1, '--format lạ cần báo lỗi');
});

check('T14', 'knowledge/_data_spec.json khớp knowledge/test-data-conventions.md, dùng được với tool', () => {
  const spec = JSON.parse(read('knowledge/_data_spec.json') || 'null');
  need(spec, 'chưa có knowledge/_data_spec.json');
  const conv = [...(read('knowledge/test-data-conventions.md') || '').matchAll(/^\| ([^|]+) \| ([a-z][a-z0-9_]*) \| (?:Chuỗi|Danh sách|Số|Số nguyên|Ngày) \|/gm)].map((m) => [m[1].trim(), m[2]]);
  need(conv.length, 'không đọc được bảng field của quy ước');
  const ent = Object.entries(spec.specs).find(([, e]) => JSON.stringify(Object.entries(e.fields).map(([k, f]) => [f.label, k])) === JSON.stringify(conv));
  need(ent, 'không có spec nào có field, label đúng tên và đúng thứ tự như quy ước');
  const f = path.join(TMP, 'that.json');
  fs.writeFileSync(f, JSON.stringify({ entity: ent[0], seed: 1, run_date: DAY, groups: [{ count: 200 }] }));
  const r = run(GEN, ['--schema', f], ROOT);
  need(r.code === 0, r.err.split('\n')[0]);
});

// ---------- Skill ----------
const CALLS = { 'realistic-dataset': 'dataset.schema.json', 'boundary-negative-dataset': 'boundary.schema.json', 'data-validation': '--lookup-tc', 'structured-export': '--format csv', 'data-traceability': '--list-needs-data' };
check('T15', '5 skill có mục "Gọi tool", không nhắc tool ngoài mục đó', () => {
  const bad = [];
  for (const [s, k] of Object.entries(CALLS)) {
    const t = read(`${AGENT}/skills/${s}/SKILL.md`) || '';
    const parts = t.split(/^(?=## )/m);
    const tool = parts.filter((p) => p.startsWith('## Gọi tool'));
    if (tool.length !== 1) { bad.push(`${s}: cần đúng 1 mục "## Gọi tool"`); continue; }
    if (!tool[0].includes('data-gen.js') || !tool[0].includes(k)) bad.push(`${s}: mục Gọi tool thiếu data-gen.js hoặc ${k}`);
    if (parts.some((p) => p !== tool[0] && p.includes('data-gen.js'))) bad.push(`${s}: còn nhắc data-gen.js ngoài mục Gọi tool`);
  }
  return bad.join('; ');
}, ONLY_TOOL);

check('T16', 'AGENTS.md của qa-test-data và gốc, qa-test-design, qa-analyst, bản đồ hệ thống đã biết tool và spec', () => {
  const miss = [];
  const has = (f, ...ks) => ks.forEach((k) => { if (!(read(f) || '').includes(k)) miss.push(`${f}: thiếu ${k}`); });
  has(`${AGENT}/AGENTS.md`, 'data-gen.js', 'export-design-json.js', 'knowledge/_data_spec.json', 'dataset.schema.json', 'boundary.schema.json');
  has('AGENTS.md', 'knowledge/_data_spec.json');
  has('qa-system/qa-test-design/AGENTS.md', 'export-design-json.js');
  has('qa-system/qa-analyst/skills/project-knowledge/SKILL.md', 'knowledge/_data_spec.json');
  has('knowledge/_system_map.json', 'knowledge/_data_spec.json', 'qa-system/qa-test-data/tools/data-gen.js');
  if (/sửa dataset\.md và boundary_negative\.md theo/.test(read(`${AGENT}/AGENTS.md`) || '')) miss.push(`${AGENT}/AGENTS.md: còn dặn sửa dataset.md bằng tay, cần sửa file .schema.json`);
  JSON.parse(read('knowledge/_system_map.json'));
  return miss.join('; ');
}, ONLY_TOOL);

// ---------- Sau khi chạy ----------
const DS = `${DATA}/dataset.schema.json`;
const BS = `${DATA}/boundary.schema.json`;
check('T17', 'Chạy lại 2 schema ra đúng y 6 file trong OUTPUT/test_data/: không file nào bị gõ tay', () => {
  const bad = [];
  [[DS, 'md', 'dataset.md'], [DS, 'csv', 'dataset.csv'], [DS, 'sql', 'dataset.sql'], [DS, 'json', 'dataset.json'], [BS, 'md', 'boundary_negative.md'], [BS, 'csv', 'boundary_negative.csv']].forEach(([s, f, o]) => {
    const schema = JSON.parse(read(s) || 'null');
    if (!schema) { bad.push(`chưa có ${s}`); return; }
    if (!schema.run_date) bad.push(`${s}: thiếu run_date, hôm sau chạy lại sẽ ra khác`);
    const r = run(GEN, ['--schema', s, '--format', f], ROOT);
    if (r.code !== 0) bad.push(`${s}: ${r.err.split('\n')[0]}`);
    else if (r.out !== (read(`${DATA}/${o}`) || '').trim()) bad.push(`${o} khác kết quả tool sinh ra`);
  });
  return [...new Set(bad)].slice(0, 4).join('; ');
}, BEFORE_RUN);

check('T18', 'Dữ liệu đã nối test case, bảng truy vết có đủ các cặp đã nối', () => {
  const s = JSON.parse(read(DS));
  const ids = [...new Set((s.groups || []).flatMap((g) => g.tc || []))];
  need(ids.length >= 10, `mới nối ${ids.length} test case trong dataset.schema.json, cần từ 10`);
  const t = read(`${DATA}/traceability.md`) || '';
  const lost = ids.filter((id) => !new RegExp(`^\\|\\s*${id}\\s*\\|.*\\|\\s*dataset\\s*\\|`, 'm').test(t));
  return lost.length ? `traceability.md chưa nối với dataset: ${lost.join(', ')}` : '';
}, BEFORE_RUN);

// Kiểm riêng cho dự án mẫu ShopGo, theo mục "Dataset thực tế bắt buộc có" và "Dataset biên bắt buộc có".
const isSample = (JSON.parse(read(DS) || '{}').entity === 'voucher');
check('T19', 'Dự án mẫu: dataset thực tế đủ mục bắt buộc có', () => {
  const v = JSON.parse(read(`${DATA}/dataset.json`) || 'null');
  need(v, 'chưa có dataset.json, chặng ST19 chưa chạy');
  const day = JSON.parse(read(DS)).run_date;
  const week = new Date(Date.parse(`${day}T00:00:00Z`) + 7 * 86400000).toISOString().slice(0, 10);
  const n = (f) => v.filter(f).length;
  const bad = [];
  if (v.length < 20) bad.push('từ 20 bản ghi');
  if (n((x) => x.discount_type === 'freeship') < 2) bad.push('2 mã Freeship');
  if (n((x) => x.discount_type === 'percent') < 2 || n((x) => x.discount_type === 'fixed') < 2) bad.push('nhiều mã Percent và Fixed');
  if (n((x) => x.status === 'active' && x.expiry_date >= day && x.expiry_date <= week) < 2) bad.push('2 mã sắp hết hạn trong 7 ngày');
  if (n((x) => x.used_count > 0.95 * x.usage_limit && x.used_count < x.usage_limit) < 2) bad.push('2 mã còn dưới 5% lượt');
  if (!n((x) => x.status === 'expired')) bad.push('1 mã Expired');
  if (!n((x) => x.status === 'disabled')) bad.push('1 mã Disabled');
  return bad.length ? `Thiếu: ${bad.join(', ')}` : '';
}, BEFORE_RUN || !isSample);

check('T20', 'Dự án mẫu: dataset biên đủ mục bắt buộc có', () => {
  const b = JSON.parse(run(GEN, ['--schema', BS], ROOT).out);
  const s = JSON.parse(read(BS));
  const has = (f, val, when = () => true) => b.some((x, i) => Object.keys(s.cases[i].overrides)[0] === f && x[f] === val && when(x));
  const pct = (x) => x.discount_type === 'percent';
  const yesterday = new Date(Date.parse(`${s.run_date}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
  const bad = [];
  [1, 100, 0, 101, 10.5].forEach((k) => { if (!has('discount_value', k, pct)) bad.push(`giá trị giảm ${k} (Percent)`); });
  if (!has('discount_value', null)) bad.push('giá trị giảm NULL');
  [0, -1].forEach((k) => { if (!has('min_order', k)) bad.push(`đơn tối thiểu ${k}`); });
  if (!has('usage_limit', 0)) bad.push('lượt dùng 0');
  if (!has('code', null)) bad.push('mã NULL');
  if (!has('code', 'SALE@20')) bad.push('mã SALE@20');
  if (!has('expiry_date', yesterday, (x) => x.status === 'active')) bad.push('hết hạn hôm qua mà Active');
  return bad.length ? `Thiếu: ${bad.join(', ')}` : '';
}, BEFORE_RUN || !isSample);

console.log('KIỂM M04 BUỔI 2: tool sinh dữ liệu');
console.log('--------------------------------------------------');
for (const r of results) {
  console.log(`${r.skip ? 'BO QUA' : r.ok ? 'PASS' : 'FAIL'}  ${r.id}  ${r.name}`);
  if (!r.ok) console.log(`            ${r.msg}`);
}
const ran = results.filter((r) => !r.skip);
const ok = ran.filter((r) => r.ok).length;
console.log('--------------------------------------------------');
console.log(`Kết quả: ${ok}/${ran.length} PASS${ONLY_TOOL ? ' (chỉ tool)' : BEFORE_RUN ? ' (trước khi chạy)' : ''}`);
process.exit(ok === ran.length ? 0 : 1);
