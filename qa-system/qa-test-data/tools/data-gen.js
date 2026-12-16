#!/usr/bin/env node
/**
 * data-gen.js: sinh dữ liệu test từ schema do agent qa-test-data viết.
 * Chạy ở gốc repo. Mọi đường dẫn tính từ thư mục đang đứng.
 *
 *   node qa-system/qa-test-data/tools/data-gen.js --schema <file> [--format md|csv|sql|json] [--out <file>]
 *   node qa-system/qa-test-data/tools/data-gen.js --list-needs-data | --lookup-tc <ID> | --lookup-sc <ID> | --lookup-spec <khóa>
 *
 * Giá trị trong schema dùng 1 trong 4 tiền tố: gen:, spec:, calc:, const:
 * Sai schema, sai spec, trùng khóa: in lỗi, không ghi file, thoát mã 1.
 */
const fs = require('fs');
const path = require('path');
const { faker, fakerVI } = require('@faker-js/faker');

const SPEC_FILE = 'knowledge/_data_spec.json';
const TC_FILE = 'OUTPUT/test_cases.json';
const INDEX_FILE = 'OUTPUT/test_design_index.json';
const CLASSES = ['BOUNDARY', 'INVALID', 'NULL_EMPTY', 'SPECIAL'];
const MAX_TRY = 500;

// ---------- Tiện ích ----------
function loadJson(file) {
  if (!fs.existsSync(file)) throw new Error(`Không tìm thấy file: ${file}`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

// Ngày hôm nay theo GMT+7, không phụ thuộc múi giờ của máy.
function todayGmt7() {
  return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
}

function isDate(s) {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function randomStep(min, max, step) {
  const lo = Math.ceil(min / step);
  const hi = Math.floor(max / step);
  if (hi < lo) throw new Error(`Khoảng sinh không hợp lệ: ${min} đến ${max}, bước ${step}`);
  return faker.number.int({ min: lo, max: hi }) * step;
}

// ---------- spec: ----------
function getEntity(spec, name) {
  const entity = spec.specs && spec.specs[name];
  if (!entity) throw new Error(`Không tìm thấy spec: ${name}`);
  return entity;
}

// Khóa: entity | entity.field | entity.field.prop | entity.field(Variant).prop
function lookupSpec(spec, key) {
  const m = key.match(/^(\w+)(?:\.(\w+)(?:\((\w+)\))?(?:\.(\w+))?)?$/);
  if (!m) throw new Error(`Khóa spec không hợp lệ: ${key}`);
  const [, entityName, fieldName, variant, prop] = m;
  const entity = getEntity(spec, entityName);
  if (!fieldName) return entity;
  let field = entity.fields[fieldName];
  if (!field) throw new Error(`Không tìm thấy spec: ${key}`);
  if (variant) {
    if (!field.variants || !field.variants[variant]) throw new Error(`Không tìm thấy spec: ${key}`);
    field = { ...field, ...field.variants[variant] };
  }
  if (!prop) return field;
  if (field[prop] === undefined) throw new Error(`Không tìm thấy spec: ${key}`);
  return field[prop];
}

// Ghép phần variant đúng với giá trị của field variant_by trong bản ghi.
function applyVariant(fieldSpec, get) {
  if (!fieldSpec.variant_by || !fieldSpec.variants) return fieldSpec;
  return { ...fieldSpec, ...(fieldSpec.variants[get(fieldSpec.variant_by)] || {}) };
}

function generateFromSpec(fieldSpec, ctx) {
  const s = applyVariant(fieldSpec, ctx.get);
  if (s.value !== undefined) return s.value;
  if (s.default !== undefined) return s.default;
  const min = s.gen_min ?? s.min ?? 0;
  switch (s.type) {
    case 'enum':
      return faker.helpers.arrayElement(s.enum);
    case 'integer':
    case 'number': {
      let max = s.gen_max ?? s.max ?? min + 1000;
      if (s.max_ref) {
        const ref = ctx.get(s.max_ref);
        max = typeof ref === 'number' ? Math.max(min, Math.min(ref, s.gen_max ?? ref)) : min;
      }
      return randomStep(min, max, s.gen_step ?? s.step ?? 1);
    }
    case 'date': {
      const from = s.gen_min_days ?? s.min_days ?? (s.max_days !== undefined ? s.max_days - 30 : 0);
      const to = s.gen_max_days ?? s.max_days ?? from + 90;
      return addDays(ctx.runDate, randomStep(from, to, 1));
    }
    case 'string':
      if (s.pattern) return fromPattern(s.pattern);
      return faker.string.alphanumeric({ length: { min: s.minLength ?? 5, max: s.maxLength ?? 12 }, casing: 'upper' });
    default:
      throw new Error(`Spec có type chưa hỗ trợ: ${s.type}`);
  }
}

// ---------- gen: ----------
function fromPattern(pattern) {
  return faker.helpers.fromRegExp(pattern.replace(/^\^/, '').replace(/\$$/, ''));
}

function runTemplate(tpl, ctx) {
  return tpl.replace(/\{(\w+)(:k)?\}/g, (_, name, k) => {
    if (name === 'n') return String(ctx.n).padStart(3, '0');
    const v = ctx.get(name);
    return String(k ? Math.round(v / 1000) : v);
  });
}

function runGen(expr, ctx) {
  const m = expr.match(/^(\w+)(?:\(([\s\S]*)\))?$/);
  if (!m) throw new Error(`Cú pháp gen: không hợp lệ: ${expr}`);
  const raw = m[2] || '';
  const args = raw.split(',').map((a) => a.trim()).filter((a) => a !== '');
  const num = (i, fallback) => {
    if (args[i] === undefined) return fallback;
    const v = Number(args[i]);
    if (Number.isNaN(v)) throw new Error(`gen:${expr}: tham số "${args[i]}" không phải số`);
    return v;
  };
  switch (m[1]) {
    case 'name_vn': return `${fakerVI.person.lastName()} ${fakerVI.person.firstName()}`;
    case 'phone_vn': return fakerVI.helpers.fromRegExp('0[35789][0-9]{8}');
    case 'email': return faker.internet.exampleEmail().toLowerCase();
    case 'address_vn': return `${faker.number.int({ min: 1, max: 999 })} đường ${fakerVI.person.lastName()} ${fakerVI.person.firstName()}, ${fakerVI.location.city()}`;
    case 'money_vnd': return randomStep(num(0, 10000), num(1, 500000), num(2, 1000));
    case 'int': return randomStep(num(0, 0), num(1, 100), 1);
    case 'date_rel': return addDays(ctx.runDate, randomStep(num(0, 0), num(1, 90), 1));
    case 'enum':
      if (!args.length) throw new Error('gen:enum cần ít nhất 1 giá trị');
      return runConst(faker.helpers.arrayElement(args));
    case 'string': return fromPattern(raw);
    case 'uuid': return faker.string.uuid();
    case 'template': return runTemplate(raw, ctx);
    default: throw new Error(`Không hỗ trợ gen:${m[1]}`);
  }
}

// ---------- calc: ----------
// Máy tính nhỏ cho + - * / và ngoặc. Không dùng eval.
function arithmetic(expr) {
  const tokens = expr.match(/\d+(?:\.\d+)?|[-+*/()]/g) || [];
  if (!tokens.length || tokens.join('') !== expr.replace(/\s/g, '')) throw new Error(`Phép tính không hợp lệ: ${expr}`);
  let i = 0;
  const factor = () => {
    const t = tokens[i++];
    if (t === '-') return -factor();
    if (t === '(') {
      const v = sum();
      if (tokens[i++] !== ')') throw new Error(`Thiếu dấu ngoặc: ${expr}`);
      return v;
    }
    if (t === undefined || !/^\d/.test(t)) throw new Error(`Phép tính không hợp lệ: ${expr}`);
    return Number(t);
  };
  const product = () => {
    let v = factor();
    while (tokens[i] === '*' || tokens[i] === '/') v = tokens[i++] === '*' ? v * factor() : v / factor();
    return v;
  };
  const sum = () => {
    let v = product();
    while (tokens[i] === '+' || tokens[i] === '-') v = tokens[i++] === '+' ? v + product() : v - product();
    return v;
  };
  const value = sum();
  if (i !== tokens.length || !Number.isFinite(value)) throw new Error(`Phép tính không hợp lệ: ${expr}`);
  return value;
}

function runCalc(expr, ctx) {
  const s = expr.trim();
  const day = s.match(/^run_date(?:\s*([+-])\s*(\d+)d)?$/);
  if (day) return addDays(ctx.runDate, day[1] ? Number(`${day[1]}${day[2]}`) : 0);

  const asNumber = (value, name) => {
    if (typeof value !== 'number') throw new Error(`calc: ${name} không phải số`);
    return `(${value})`;
  };
  const replaced = s
    .replace(/spec:(\w+\.\w+(?:\(\w+\))?\.\w+)/g, (_, key) => asNumber(lookupSpec(ctx.spec, key), key))
    .replace(/row\.(\w+)/g, (_, name) => asNumber(ctx.get(name), name));

  const rep = replaced.match(/^repeat\(\s*"([^"]*)"\s*,([\s\S]+)\)$/);
  if (rep) return rep[1].repeat(Math.max(0, Math.floor(arithmetic(rep[2]))));
  return arithmetic(replaced);
}

// ---------- const: ----------
function runConst(raw) {
  if (raw === 'NULL') return null;
  if (raw === 'EMPTY') return '';
  if (/^"[\s\S]*"$/.test(raw)) return raw.slice(1, -1);
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(raw)) return Number(raw);
  return raw;
}

function evaluate(expr, ctx) {
  const m = typeof expr === 'string' && expr.match(/^(gen|spec|calc|const):([\s\S]*)$/);
  if (!m) throw new Error(`Giá trị "${expr}" thiếu tiền tố gen:, spec:, calc: hoặc const:`);
  const [, prefix, body] = m;
  if (prefix === 'gen') return runGen(body, ctx);
  if (prefix === 'calc') return runCalc(body, ctx);
  if (prefix === 'const') return runConst(body);
  const found = lookupSpec(ctx.spec, body);
  if (found && typeof found === 'object' && found.fields) throw new Error(`spec:${body} phải trỏ tới field`);
  return found && typeof found === 'object' && found.type ? generateFromSpec(found, ctx) : found;
}

// ---------- Sinh 1 bản ghi ----------
// Field cần field khác (variant_by, max_ref, {field}, row.field) thì field kia được tính trước, dù đứng sau.
function buildRow(exprs, spec, runDate, n) {
  const done = {};
  const running = new Set();
  const ctx = { spec, runDate, n };
  ctx.get = (name) => {
    if (name in done) return done[name];
    if (!(name in exprs)) throw new Error(`Không có field "${name}" trong bản ghi`);
    if (running.has(name)) throw new Error(`Field "${name}" phụ thuộc vòng tròn`);
    running.add(name);
    done[name] = evaluate(exprs[name], ctx);
    return done[name];
  };
  const row = {};
  for (const name of Object.keys(exprs)) row[name] = ctx.get(name);
  return row;
}

// ---------- Kiểm bản ghi theo spec ----------
function violations(row, entity, runDate, skip = []) {
  const out = [];
  for (const [name, raw] of Object.entries(entity.fields)) {
    if (skip.includes(name)) continue;
    const s = applyVariant(raw, (f) => row[f]);
    const v = row[name];
    const bad = (msg) => out.push(`${name} = ${v}: ${msg}`);
    if (s.value === null) { if (v !== null) bad('phải để trống'); continue; }
    if (v === null || v === '') { if (s.required) bad('bắt buộc có giá trị'); continue; }
    if (s.type === 'enum' && !s.enum.includes(v)) bad(`không thuộc ${s.enum.join(', ')}`);
    if (s.type === 'string') {
      if (typeof v !== 'string') { bad('phải là chuỗi'); continue; }
      if (s.pattern && !new RegExp(s.pattern).test(v)) bad(`sai định dạng ${s.pattern}`);
      if (v.length < (s.minLength ?? 0) || v.length > (s.maxLength ?? Infinity)) bad('sai độ dài');
    }
    if (s.type === 'number' || s.type === 'integer') {
      if (typeof v !== 'number') { bad('phải là số'); continue; }
      if (s.type === 'integer' && !Number.isInteger(v)) bad('phải là số nguyên');
      if (s.min !== undefined && v < s.min) bad(`nhỏ hơn min ${s.min}`);
      if (s.max !== undefined && v > s.max) bad(`lớn hơn max ${s.max}`);
      // Field tham chiếu đang cố ý sai thì không so với nó.
      if (s.max_ref && !skip.includes(s.max_ref) && v > row[s.max_ref]) bad(`lớn hơn ${s.max_ref}`);
    }
    if (s.type === 'date') {
      if (!isDate(v)) { bad('phải là ngày YYYY-MM-DD'); continue; }
      // Field quyết định variant đang cố ý sai thì không so ngày với nó.
      if (skip.includes(s.variant_by)) continue;
      if (s.min_days !== undefined && v < addDays(runDate, s.min_days)) bad('sớm hơn mức cho phép');
      if (s.max_days !== undefined && v > addDays(runDate, s.max_days)) bad('muộn hơn mức cho phép');
    }
  }
  return out;
}

function entityExprs(entityName, entity, ...overrides) {
  const exprs = {};
  for (const f of Object.keys(entity.fields)) exprs[f] = `spec:${entityName}.${f}`;
  for (const o of overrides) {
    for (const [f, expr] of Object.entries(o || {})) {
      if (!(f in exprs)) throw new Error(`Field "${f}" không có trong spec ${entityName}`);
      exprs[f] = expr;
    }
  }
  return exprs;
}

// ---------- 3 loại schema ----------
function buildDataset(schema, spec, runDate) {
  const entity = getEntity(spec, schema.entity);
  const key = entity.primary_key;
  const seen = new Set();
  const records = [];
  schema.groups.forEach((g, gi) => {
    const exprs = entityExprs(schema.entity, entity, g.fields);
    for (let c = 0; c < (g.count ?? 1); c++) {
      let row;
      let tries = 0;
      do {
        if (tries++ >= MAX_TRY) throw new Error(`Nhóm ${gi + 1}: không sinh đủ ${g.count ?? 1} bản ghi có ${key} không trùng`);
        row = buildRow(exprs, spec, runDate, records.length + 1);
      } while (seen.has(row[key]));
      seen.add(row[key]);
      const bad = violations(row, entity, runDate);
      if (bad.length) throw new Error(`Nhóm ${gi + 1}: ${bad.join('; ')}`);
      const tc = g.tc || [];
      const note = [g.note, tc.length ? `Dùng cho ${tc.join(', ')}` : ''].filter(Boolean).join('. ');
      records.push({ row, note });
    }
  });
  return { kind: 'dataset', name: schema.entity, entity, records, table: entity.entity };
}

function buildCases(schema, spec, runDate) {
  const entity = getEntity(spec, schema.entity);
  const purposes = new Set();
  const records = schema.cases.map((c, i) => {
    const id = `B-${String(i + 1).padStart(2, '0')}`;
    const wrong = Object.keys(c.overrides || {});
    if (wrong.length !== 1) throw new Error(`${id}: overrides phải có đúng 1 field, đang có ${wrong.length}`);
    if (!CLASSES.includes(c.data_class)) throw new Error(`${id}: data_class phải là ${CLASSES.join(', ')}`);
    if (!c.test_purpose) throw new Error(`${id}: thiếu test_purpose`);
    if (purposes.has(c.test_purpose)) throw new Error(`${id}: test_purpose trùng với bản ghi trước`);
    purposes.add(c.test_purpose);
    const row = buildRow(entityExprs(schema.entity, entity, schema.base, c.setup, c.overrides), spec, runDate, i + 1);
    const bad = violations(row, entity, runDate, wrong);
    if (bad.length) throw new Error(`${id}: ngoài ${wrong[0]} còn field khác sai: ${bad.join('; ')}`);
    return { id, row, wrong: wrong[0], data_class: c.data_class, test_purpose: c.test_purpose };
  });
  return { kind: 'cases', name: schema.entity, entity, records, table: entity.entity };
}

function buildFree(schema, spec, runDate) {
  const records = [];
  for (let i = 0; i < (schema.count ?? 1); i++) records.push({ row: buildRow(schema.fields, spec, runDate, i + 1) });
  return { kind: 'free', name: schema.table, records, table: schema.table };
}

// ---------- Định dạng ----------
// 200000 -> 200.000; 10.5 giữ nguyên
function viNumber(v) {
  if (!Number.isInteger(v)) return String(v);
  return String(v).replace(/\B(?=(\d{3})+$)/g, '.');
}

function toMd(data, runDate) {
  const fields = Object.keys(data.records[0].row);
  const labels = fields.map((f) => (data.entity ? data.entity.fields[f].label : f));
  const isCases = data.kind === 'cases';
  const title = { dataset: 'Dataset thực tế', cases: 'Dataset biên và dữ liệu sai', free: 'Dữ liệu' }[data.kind];
  const head = isCases ? ['#', ...labels, 'Lớp', 'Test Purpose'] : data.kind === 'dataset' ? [...labels, 'Ghi chú'] : labels;
  const cell = (v, forceNull) => {
    if (v === null) return forceNull ? 'NULL' : '';
    return typeof v === 'number' ? viNumber(v) : String(v).replace(/\|/g, '\\|');
  };
  const lines = data.records.map((r) => {
    const cells = fields.map((f) => cell(r.row[f], r.wrong === f));
    if (isCases) return [r.id, ...cells, r.data_class, cell(r.test_purpose)];
    return data.kind === 'dataset' ? [...cells, cell(r.note)] : cells;
  });
  const row = (cells) => `| ${cells.join(' | ')} |`;
  return [`# ${title}: ${data.name}`, '', `Ngày chạy: ${runDate}`, '', row(head), `|${head.map(() => '---').join('|')}|`, ...lines.map(row)].join('\n');
}

// Bản ghi cho máy đọc: khóa là tên cột, giá trị danh sách viết thường, giá trị ngoài danh sách giữ nguyên.
function exportRows(data) {
  return data.records.map((r) => {
    const row = {};
    for (const [f, v] of Object.entries(r.row)) {
      const s = data.entity && data.entity.fields[f];
      row[f] = s && s.type === 'enum' && s.enum.includes(v) ? v.toLowerCase() : v;
    }
    return data.kind === 'cases' ? { id: r.id, ...row, data_class: r.data_class, test_purpose: r.test_purpose } : row;
  });
}

function toCsv(rows) {
  const esc = (v) => {
    const s = v === null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = Object.keys(rows[0]);
  return [head.join(','), ...rows.map((r) => head.map((h) => esc(r[h])).join(','))].join('\n');
}

function toSql(rows, table) {
  const esc = (v) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
  const head = Object.keys(rows[0]);
  return rows.map((r) => `INSERT INTO ${table} (${head.join(', ')}) VALUES (${head.map((h) => esc(r[h])).join(', ')});`).join('\n');
}

function render(data, format, runDate) {
  if (format === 'md') return toMd(data, runDate);
  const rows = exportRows(data);
  if (format === 'csv') return toCsv(rows);
  if (format === 'sql') return toSql(rows, data.table);
  if (format === 'json') return JSON.stringify(rows, null, 2);
  throw new Error(`Không hỗ trợ --format ${format}`);
}

// ---------- Nối với test case ----------
function linkTestCases(schema) {
  const linked = [...new Set((schema.groups || []).flatMap((g) => g.tc || []))];
  if (!linked.length && !fs.existsSync(TC_FILE)) return { tc_linked: [], tc_missing: [] };
  const tc = loadJson(TC_FILE);
  const unknown = linked.filter((id) => !tc.by_id[id]);
  if (unknown.length) throw new Error(`Không có test case: ${unknown.join(', ')}`);
  return { tc_linked: linked, tc_missing: tc.needs_data_ids.filter((id) => !linked.includes(id)) };
}

// ---------- Lệnh ----------
function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i].replace(/^--/, '');
    if (name === 'list-needs-data') { args[name] = true; continue; }
    if (!['schema', 'format', 'out', 'seed', 'run-date', 'lookup-tc', 'lookup-sc', 'lookup-spec'].includes(name) || argv[i + 1] === undefined) {
      throw new Error(`Tham số không hợp lệ: ${argv[i]}`);
    }
    args[name] = argv[++i];
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const print = (o) => console.log(JSON.stringify(o, null, 2));

  if (args['list-needs-data']) {
    const tc = loadJson(TC_FILE);
    const items = tc.needs_data_ids.map((id) => ({ id, priority: tc.by_id[id].priority, test_data: tc.by_id[id].test_data }));
    return print({ total: items.length, items });
  }
  if (args['lookup-tc']) {
    const found = loadJson(TC_FILE).by_id[args['lookup-tc']];
    if (!found) throw new Error(`Không có test case: ${args['lookup-tc']}`);
    return print(found);
  }
  if (args['lookup-sc']) {
    const found = loadJson(INDEX_FILE).test_scenarios.by_id[args['lookup-sc']];
    if (!found) throw new Error(`Không có scenario: ${args['lookup-sc']}`);
    return print(found);
  }
  if (args['lookup-spec']) return print(lookupSpec(loadJson(SPEC_FILE), args['lookup-spec']));

  if (!args.schema) throw new Error('Thiếu --schema <file.json>');
  const schema = loadJson(args.schema);
  const spec = loadJson(SPEC_FILE);
  const seed = Number(args.seed ?? schema.seed ?? NaN);
  if (!Number.isInteger(seed)) throw new Error('Thiếu seed (số nguyên) trong schema hoặc --seed');
  const runDate = args['run-date'] || schema.run_date || todayGmt7();
  if (!isDate(runDate)) throw new Error(`Ngày chạy không hợp lệ: ${runDate}`);
  faker.seed(seed);
  fakerVI.seed(seed);

  let data;
  if (schema.groups) data = buildDataset(schema, spec, runDate);
  else if (schema.cases) data = buildCases(schema, spec, runDate);
  else if (schema.fields && schema.table) data = buildFree(schema, spec, runDate);
  else throw new Error('Schema cần có groups, cases, hoặc table và fields');
  if (!data.records.length) throw new Error('Schema không sinh ra bản ghi nào');

  const link = data.kind === 'dataset' ? linkTestCases(schema) : {};
  const text = render(data, args.format || 'json', runDate);
  if (!args.out) return console.log(text);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, `${text}\n`, 'utf8');
  print({ written: args.out, count: data.records.length, ...link });
}

try {
  main();
} catch (e) {
  console.error(`LOI: ${e.message}`);
  process.exit(1);
}
