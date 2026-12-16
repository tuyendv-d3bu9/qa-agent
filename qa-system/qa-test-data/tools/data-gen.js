#!/usr/bin/env node
/**
 * data-gen.js
 * Công cụ sinh dữ liệu test DÀNH RIÊNG cho agent qa-test-data.
 * Hỗ trợ DSL tiền tố:
 *   - gen:<type>(...)   : Sinh bằng @faker-js/faker + logic nghiệp vụ/Việt Nam
 *   - spec:<key>        : Đọc cấu hình từ knowledge/_data_spec.json
 *   - calc:<expr>       : Tính toán giá trị biên/ngày/độ dài từ spec và run_date
 *   - const:<value>     : Giá trị cố định (NULL, EMPTY, chuỗi, số)
 *
 * Hỗ trợ tra cứu nhanh JSON của qa-test-design:
 *   --lookup-tc <TC_ID>
 *   --list-needs-data
 *   --lookup-sc <SC_ID>
 *   --lookup-spec <key>
 */

const fs = require('fs');
const path = require('path');
const { faker, fakerVI } = require('@faker-js/faker');

function getTodayGmt7() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const gmt7 = new Date(utc + 7 * 3600000);
  return gmt7.toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function parseArgs(argv) {
  const args = {
    mode: null,
    count: 20,
    seed: null,
    runDate: getTodayGmt7(),
    specFile: 'knowledge/_data_spec.json',
    format: 'json',
    schemaFile: null,
    inlineSchema: null,
    outFile: null,
    table: null,
    lookupTc: null,
    listNeedsData: false,
    lookupSc: null,
    lookupSpec: null
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--mode' && argv[i + 1]) args.mode = argv[++i];
    else if (a === '--count' && argv[i + 1]) args.count = parseInt(argv[++i], 10);
    else if (a === '--seed' && argv[i + 1]) args.seed = parseInt(argv[++i], 10);
    else if (a === '--run-date' && argv[i + 1]) args.runDate = argv[++i];
    else if (a === '--spec-file' && argv[i + 1]) args.specFile = argv[++i];
    else if (a === '--format' && argv[i + 1]) args.format = argv[++i].toLowerCase();
    else if (a === '--schema' && argv[i + 1]) args.schemaFile = argv[++i];
    else if (a === '--inline' && argv[i + 1]) args.inlineSchema = argv[++i];
    else if (a === '--out' && argv[i + 1]) args.outFile = argv[++i];
    else if (a === '--table' && argv[i + 1]) args.table = argv[++i];
    else if (a === '--lookup-tc' && argv[i + 1]) args.lookupTc = argv[++i];
    else if (a === '--list-needs-data') args.listNeedsData = true;
    else if (a === '--lookup-sc' && argv[i + 1]) args.lookupSc = argv[++i];
    else if (a === '--lookup-spec' && argv[i + 1]) args.lookupSpec = argv[++i];
  }
  return args;
}

function loadJson(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Không tìm thấy file: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

// --- Vietnamese & custom faker helpers (100% @faker-js/faker) ---
function stripAccents(str) {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function pick(arr) {
  return faker.helpers.arrayElement(arr);
}

function genFromPattern(pattern) {
  return faker.helpers.fromRegExp(pattern.replace(/^\^|\$$/g, ''));
}

function runGen(expr, rowContext, runDate) {
  const m = expr.match(/^([a-zA-Z0-9_]+)(?:\((.*)\))?$/);
  if (!m) throw new Error(`Cú pháp gen: không hợp lệ: ${expr}`);
  const fn = m[1];
  const rawArgs = m[2]
    ? m[2].split(',').map((s) => s.trim().replace(/^["']|["']$/g, ''))
    : [];

  switch (fn) {
    case 'name_vn': {
      return `${fakerVI.person.lastName()} ${fakerVI.person.firstName()}`;
    }
    case 'phone_vn': {
      return fakerVI.helpers.fromRegExp('0[35789][0-9]{8}');
    }
    case 'email': {
      const baseName = rowContext.name || rowContext.full_name || rowContext.name_vn || rowContext.customer_name;
      if (baseName) {
        const slug = stripAccents(baseName).toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
        return faker.internet.email({ firstName: slug, lastName: '' }).toLowerCase();
      }
      return faker.internet.email().toLowerCase();
    }
    case 'address_vn': {
      return `${fakerVI.location.streetAddress()}, ${fakerVI.location.city()}`;
    }
    case 'money_vnd': {
      const min = rawArgs[0] !== undefined ? Number(rawArgs[0]) : 10000;
      const max = rawArgs[1] !== undefined ? Number(rawArgs[1]) : 500000;
      const step = rawArgs[2] !== undefined ? Number(rawArgs[2]) : 1000;
      const minStep = Math.ceil(min / step);
      const maxStep = Math.floor(max / step);
      const val = faker.number.int({ min: minStep, max: Math.max(minStep, maxStep) }) * step;
      return val;
    }
    case 'date_rel': {
      const minD = rawArgs[0] !== undefined ? Number(rawArgs[0]) : 0;
      const maxD = rawArgs[1] !== undefined ? Number(rawArgs[1]) : 90;
      const offset = faker.number.int({ min: minD, max: Math.max(minD, maxD) });
      return addDays(runDate, offset);
    }
    case 'int': {
      const min = rawArgs[0] !== undefined ? Number(rawArgs[0]) : 0;
      const max = rawArgs[1] !== undefined ? Number(rawArgs[1]) : 100;
      return faker.number.int({ min, max: Math.max(min, max) });
    }
    case 'decimal': {
      const min = rawArgs[0] !== undefined ? Number(rawArgs[0]) : 0;
      const max = rawArgs[1] !== undefined ? Number(rawArgs[1]) : 100;
      const precision = rawArgs[2] !== undefined ? Number(rawArgs[2]) : 2;
      return Number(faker.number.float({ min, max, fractionDigits: precision }).toFixed(precision));
    }
    case 'string': {
      if (rawArgs[0] && /^\d+$/.test(rawArgs[0])) {
        return faker.string.alphanumeric({ length: Number(rawArgs[0]), casing: 'upper' });
      }
      if (rawArgs[0]) return genFromPattern(rawArgs[0]);
      return faker.string.alphanumeric({ length: 8, casing: 'upper' });
    }
    case 'enum': {
      if (rawArgs.length === 0) throw new Error('gen:enum cần ít nhất 1 giá trị');
      return pick(rawArgs);
    }
    case 'uuid': {
      return faker.string.uuid();
    }
    default:
      throw new Error(`Không hỗ trợ generator: gen:${fn}`);
  }
}

// --- Spec resolution ---
function resolveSpecPath(specObj, keyPath) {
  // Hỗ trợ: voucher.discount_value(Percent).min hoặc voucher.discount_value.min
  const parts = keyPath.split('.');
  const entityName = parts[0];
  const entity = specObj.specs && specObj.specs[entityName];
  if (!entity) throw new Error(`Không tìm thấy spec entity: ${entityName}`);

  if (parts.length === 1) return { kind: 'entity', entityName, entity };

  const fieldRaw = parts[1];
  const varMatch = fieldRaw.match(/^([^(]+)\(([^)]+)\)$/);
  const fieldName = varMatch ? varMatch[1] : fieldRaw;
  const variantName = varMatch ? varMatch[2] : null;

  const fieldSpec = entity.fields && entity.fields[fieldName];
  if (!fieldSpec) throw new Error(`Không tìm thấy field ${fieldName} trong spec ${entityName}`);

  let target = fieldSpec;
  if (variantName) {
    if (!fieldSpec.variants || !fieldSpec.variants[variantName]) {
      throw new Error(`Không tìm thấy variant ${variantName} trong ${entityName}.${fieldName}`);
    }
    target = { ...fieldSpec, ...fieldSpec.variants[variantName] };
  }

  if (parts.length === 2) {
    return { kind: 'field', entityName, entity, fieldName, variantName, fieldSpec: target };
  }

  // Lấy thuộc tính cụ thể (min, max, step, minLength, maxLength, default...)
  const prop = parts.slice(2).join('.');
  if (target[prop] === undefined) {
    throw new Error(`Không tìm thấy thuộc tính '${prop}' tại spec:${keyPath}`);
  }
  return { kind: 'prop', value: target[prop] };
}

function generateFromFieldSpec(fieldSpec, rowContext, runDate) {
  if (fieldSpec.nullable && fieldSpec.value === null) return null;
  if (fieldSpec.value !== undefined) return fieldSpec.value;

  // Chọn variant tự động theo rowContext nếu có
  let effective = fieldSpec;
  if (fieldSpec.variants) {
    for (const [vKey, vObj] of Object.entries(fieldSpec.variants)) {
      if (Object.values(rowContext).includes(vKey)) {
        effective = { ...fieldSpec, ...vObj };
        if (effective.nullable && effective.value === null) return null;
        break;
      }
    }
  }

  switch (effective.type) {
    case 'enum':
      return pick(effective.enum);
    case 'integer': {
      const min = effective.min !== undefined ? effective.min : 0;
      let max = effective.max !== undefined ? effective.max : 1000;
      if (effective.max_ref && rowContext[effective.max_ref] !== undefined) {
        max = Number(rowContext[effective.max_ref]);
      }
      return faker.number.int({ min, max: Math.max(min, max) });
    }
    case 'number': {
      const min = effective.min !== undefined ? effective.min : 0;
      const max = effective.max !== undefined ? effective.max : 100000;
      const step = effective.step || 1;
      const minStep = Math.ceil(min / step);
      const maxStep = Math.floor(max / step);
      return faker.number.int({ min: minStep, max: Math.max(minStep, maxStep) }) * step;
    }
    case 'date': {
      const minD = effective.offset_days_min !== undefined ? effective.offset_days_min : 0;
      const maxD = effective.offset_days_max !== undefined ? effective.offset_days_max : 90;
      const offset = faker.number.int({ min: minD, max: Math.max(minD, maxD) });
      return addDays(runDate, offset);
    }
    case 'string': {
      if (effective.pattern) return genFromPattern(effective.pattern);
      const minL = effective.minLength || 5;
      const maxL = effective.maxLength || 12;
      const len = faker.number.int({ min: minL, max: maxL });
      return faker.string.alphanumeric({ length: len, casing: 'upper' });
    }
    default:
      return effective.examples ? pick(effective.examples) : '';
  }
}

// --- calc: evaluator ---
function evaluateCalc(expr, specObj, runDate) {
  let s = expr.trim();

  // 1. Xử lý ngày tương đối: run_date +/- Nd
  const dateMatch = s.match(/^run_date\s*([+-])\s*(\d+)\s*d$/i);
  if (dateMatch) {
    const sign = dateMatch[1] === '-' ? -1 : 1;
    const days = parseInt(dateMatch[2], 10) * sign;
    return addDays(runDate, days);
  }
  if (s === 'run_date') return runDate;

  // 2. Thay thế mọi spec:... bên trong biểu thức bằng giá trị số
  s = s.replace(/spec:([a-zA-Z0-9_.\(\)]+)/g, (_, keyPath) => {
    const resolved = resolveSpecPath(specObj, keyPath);
    if (resolved.kind !== 'prop') {
      throw new Error(`calc: yêu cầu trỏ tới thuộc tính cụ thể (vd .min, .max), không phải ${keyPath}`);
    }
    return String(resolved.value);
  });

  // 3. Hỗ trợ repeat("char", arithmetic_expr)
  const repeatMatch = s.match(/^repeat\(\s*["']([^"']*)["']\s*,\s*(.+)\)$/);
  if (repeatMatch) {
    const ch = repeatMatch[1];
    const count = evalArithmetic(repeatMatch[2]);
    return ch.repeat(Math.max(0, Math.floor(count)));
  }

  // 4. Tính biểu thức số học an toàn
  return evalArithmetic(s);
}

function evalArithmetic(expr) {
  const cleaned = expr.trim();
  if (!/^[0-9+\-*/().\s]+$/.test(cleaned)) {
    throw new Error(`Biểu thức calc: không hợp lệ hoặc chứa ký tự không an toàn: ${expr}`);
  }
  // eslint-disable-next-line no-new-func
  const val = Function(`"use strict"; return (${cleaned});`)();
  if (typeof val !== 'number' || Number.isNaN(val)) {
    throw new Error(`Kết quả calc: không phải số hợp lệ: ${expr}`);
  }
  return val;
}

// --- const: evaluator ---
function evaluateConst(raw) {
  if (raw === 'NULL' || raw === 'null') return null;
  if (raw === 'EMPTY') return '';
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1);
  }
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return raw;
}

function evaluateFieldExpr(expr, rowContext, specObj, runDate) {
  if (expr === null || typeof expr !== 'string') return expr;

  if (expr.startsWith('const:')) {
    return evaluateConst(expr.slice(6));
  }
  if (expr.startsWith('calc:')) {
    return evaluateCalc(expr.slice(5), specObj, runDate);
  }
  if (expr.startsWith('gen:')) {
    return runGen(expr.slice(4), rowContext, runDate);
  }
  if (expr.startsWith('spec:')) {
    const resolved = resolveSpecPath(specObj, expr.slice(5));
    if (resolved.kind === 'prop') return resolved.value;
    if (resolved.kind === 'field') return generateFromFieldSpec(resolved.fieldSpec, rowContext, runDate);
    throw new Error(`spec:${expr.slice(5)} là entity; hãy dùng ở cấp schema hoặc trỏ tới field`);
  }
  return expr;
}

function expandEntitySchema(entityName, specObj) {
  const { entity } = resolveSpecPath(specObj, entityName);
  const fields = {};
  for (const fieldName of Object.keys(entity.fields)) {
    fields[fieldName] = `spec:${entityName}.${fieldName}`;
  }
  return fields;
}

function generateRow(fieldMap, specObj, runDate) {
  const row = {};
  for (const [col, expr] of Object.entries(fieldMap)) {
    row[col] = evaluateFieldExpr(expr, row, specObj, runDate);
  }
  return row;
}

// --- Formatters ---
function toCsv(rows) {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const esc = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [headers.join(',')];
  for (const r of rows) {
    lines.push(headers.map((h) => esc(r[h])).join(','));
  }
  return lines.join('\n');
}

function toSql(rows, tableName) {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escSql = (v) => {
    if (v === null || v === undefined) return 'NULL';
    if (typeof v === 'number' || typeof v === 'boolean') return String(v);
    return `'${String(v).replace(/'/g, "''")}'`;
  };
  return rows
    .map(
      (r) =>
        `INSERT INTO ${tableName} (${headers.join(', ')}) VALUES (${headers.map((h) => escSql(r[h])).join(', ')});`
    )
    .join('\n');
}

function toMarkdown(rows) {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const lines = [
    `| ${headers.join(' | ')} |`,
    `|${headers.map(() => '---').join('|')}|`
  ];
  for (const r of rows) {
    const cells = headers.map((h) => (r[h] === null || r[h] === undefined ? '' : String(r[h])));
    lines.push(`| ${cells.join(' | ')} |`);
  }
  return lines.join('\n');
}

function formatOutput(rows, format, tableName) {
  switch (format) {
    case 'csv':
      return toCsv(rows);
    case 'sql':
      return toSql(rows, tableName || 'records');
    case 'md':
      return toMarkdown(rows);
    case 'json':
    default:
      return JSON.stringify(rows, null, 2);
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.seed !== null && !Number.isNaN(args.seed)) {
    faker.seed(args.seed);
    fakerVI.seed(args.seed);
  }

  // --- Quick JSON lookups for qa-test-data ---
  if (args.lookupTc) {
    const tcJson = loadJson('OUTPUT/test_cases.json');
    const tc = tcJson.by_id && tcJson.by_id[args.lookupTc];
    if (!tc) {
      console.error(`Không tìm thấy TC_ID: ${args.lookupTc}`);
      process.exit(1);
    }
    console.log(JSON.stringify(tc, null, 2));
    return;
  }

  if (args.listNeedsData) {
    const tcJson = loadJson('OUTPUT/test_cases.json');
    const summary = (tcJson.needs_data_ids || []).map((id) => ({
      id,
      priority: tcJson.by_id[id].priority,
      test_data: tcJson.by_id[id].test_data
    }));
    console.log(JSON.stringify({ total: summary.length, items: summary }, null, 2));
    return;
  }

  if (args.lookupSc) {
    const idxJson = loadJson('OUTPUT/test_design_index.json');
    const sc = idxJson.test_scenarios && idxJson.test_scenarios.by_id && idxJson.test_scenarios.by_id[args.lookupSc];
    if (!sc) {
      console.error(`Không tìm thấy SC_ID: ${args.lookupSc}`);
      process.exit(1);
    }
    console.log(JSON.stringify(sc, null, 2));
    return;
  }

  if (args.lookupSpec) {
    const specObj = loadJson(args.specFile);
    const resolved = resolveSpecPath(specObj, args.lookupSpec);
    console.log(JSON.stringify(resolved, null, 2));
    return;
  }

  // --- Data generation ---
  let schema;
  if (args.schemaFile) schema = loadJson(args.schemaFile);
  else if (args.inlineSchema) schema = JSON.parse(args.inlineSchema);
  else {
    console.error('Thiếu --schema <file.json> hoặc --inline <json> (hoặc dùng cờ --lookup-*)');
    process.exit(1);
  }

  const specObj = loadJson(args.specFile);
  const mode = args.mode || (Array.isArray(schema.cases) ? 'cases' : 'dataset');
  let tableName = args.table || schema.table || 'records';

  let rows = [];
  if (mode === 'cases') {
    const baseFields = schema.base_entity
      ? expandEntitySchema(schema.base_entity, specObj)
      : schema.base_fields || {};
    if (schema.base_entity && !args.table && !schema.table) {
      const { entity } = resolveSpecPath(specObj, schema.base_entity);
      tableName = entity.entity || tableName;
    }

    for (const c of schema.cases || []) {
      const merged = { ...baseFields, ...(c.overrides || c.fields || {}) };
      const row = generateRow(merged, specObj, args.runDate);
      if (c.id !== undefined) row.id = c.id;
      if (c.data_class !== undefined) row.data_class = c.data_class;
      if (c.test_purpose !== undefined) row.test_purpose = c.test_purpose;
      rows.push(row);
    }
  } else {
    let fieldMap = schema.fields || {};
    if (schema.entity) {
      const { entity } = resolveSpecPath(specObj, schema.entity);
      tableName = args.table || schema.table || entity.entity || tableName;
      fieldMap = { ...expandEntitySchema(schema.entity, specObj), ...fieldMap };
    }
    const count = schema.count || args.count || 20;
    const uniqueKey = schema.unique_key || Object.keys(fieldMap)[0];
    const seen = new Set();

    let attempts = 0;
    while (rows.length < count && attempts < count * 20) {
      attempts++;
      const row = generateRow(fieldMap, specObj, args.runDate);
      if (uniqueKey && row[uniqueKey] !== undefined && row[uniqueKey] !== null) {
        const k = String(row[uniqueKey]);
        if (seen.has(k)) continue;
        seen.add(k);
      }
      rows.push(row);
    }
  }

  const output = formatOutput(rows, args.format, tableName);
  if (args.outFile) {
    fs.mkdirSync(path.dirname(args.outFile), { recursive: true });
    fs.writeFileSync(args.outFile, output, 'utf8');
    console.log(JSON.stringify({ written: true, path: args.outFile, count: rows.length, format: args.format }));
  } else {
    console.log(output);
  }
}

main();
