'use strict';

const fs = require('fs');
const path = require('path');
const { faker, fakerVI } = require('@faker-js/faker');

function fail(reason) {
  process.stderr.write(`LOI: ${reason}\n`);
  process.exit(1);
}

function readJsonFile(relPath) {
  const fullPath = path.resolve(process.cwd(), relPath);
  if (!fs.existsSync(fullPath)) {
    fail(`Khong tim thay file ${relPath}`);
  }
  try {
    return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    fail(`Loi doc JSON ${relPath}: ${err.message}`);
  }
}

function parseArgs(argv) {
  const args = {
    schema: null,
    format: 'json',
    out: null,
    seed: null,
    runDate: null,
    listNeedsData: false,
    lookupTc: null,
    lookupSc: null,
    lookupSpec: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--schema' && i + 1 < argv.length) {
      args.schema = argv[++i];
    } else if (arg === '--format' && i + 1 < argv.length) {
      args.format = argv[++i];
    } else if (arg === '--out' && i + 1 < argv.length) {
      args.out = argv[++i];
    } else if (arg === '--seed' && i + 1 < argv.length) {
      args.seed = argv[++i];
    } else if (arg === '--run-date' && i + 1 < argv.length) {
      args.runDate = argv[++i];
    } else if (arg === '--list-needs-data') {
      args.listNeedsData = true;
    } else if (arg === '--lookup-tc' && i + 1 < argv.length) {
      args.lookupTc = argv[++i];
    } else if (arg === '--lookup-sc' && i + 1 < argv.length) {
      args.lookupSc = argv[++i];
    } else if (arg === '--lookup-spec' && i + 1 < argv.length) {
      args.lookupSpec = argv[++i];
    } else {
      fail(`Tham so khong hop le: ${arg}`);
    }
  }

  if (!['md', 'csv', 'sql', 'json'].includes(args.format)) {
    fail(`Dinh dang khong hop le: ${args.format}`);
  }
  return args;
}

function getTodayGmt7() {
  return new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

function isValidDateStr(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const d = new Date(`${str}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === str;
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function diffDays(dateStr, baseDateStr) {
  const d1 = new Date(`${dateStr}T00:00:00Z`).getTime();
  const d2 = new Date(`${baseDateStr}T00:00:00Z`).getTime();
  return Math.round((d1 - d2) / (24 * 3600 * 1000));
}

function resolveSpecPath(dataSpec, specExpr) {
  const match = specExpr.match(/^([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)(?:\(([^)]+)\))?(?:\.([a-zA-Z0-9_]+))?$/);
  if (match) {
    const [, entityName, fieldName, variantName, propName] = match;
    const entitySpec = dataSpec.specs && dataSpec.specs[entityName];
    if (entitySpec && entitySpec.fields && entitySpec.fields[fieldName]) {
      let fieldSpec = { ...entitySpec.fields[fieldName] };
      if (variantName !== undefined) {
        if (!fieldSpec.variants || !Object.prototype.hasOwnProperty.call(fieldSpec.variants, variantName)) {
          fail(`Khong tim thay variant ${variantName} trong spec:${specExpr}`);
        }
        fieldSpec = { ...fieldSpec, ...fieldSpec.variants[variantName] };
      }
      if (propName !== undefined) {
        if (!Object.prototype.hasOwnProperty.call(fieldSpec, propName)) {
          fail(`Khong tim thay thuoc tinh ${propName} trong spec:${specExpr}`);
        }
        return fieldSpec[propName];
      }
      return fieldSpec;
    }
  }

  const parts = specExpr.split('.');
  let cur = dataSpec;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, p)) {
      cur = cur[p];
    } else {
      cur = undefined;
      break;
    }
  }
  if (cur !== undefined) return cur;

  fail(`Khong tim thay khoa spec: ${specExpr}`);
}

function handleLookupCommands(args) {
  if (args.listNeedsData) {
    const tcData = readJsonFile('OUTPUT/test_cases.json');
    const ids = Array.isArray(tcData.needs_data_ids) ? tcData.needs_data_ids : [];
    const items = ids.map((id) => {
      const tc = tcData.by_id && tcData.by_id[id];
      return {
        id,
        priority: tc ? tc.priority : '',
        test_data: tc ? tc.test_data : '',
      };
    });
    console.log(JSON.stringify({ total: items.length, items }, null, 2));
    return true;
  }

  if (args.lookupTc !== null) {
    const tcData = readJsonFile('OUTPUT/test_cases.json');
    const tc = tcData.by_id && tcData.by_id[args.lookupTc];
    if (!tc) fail(`Khong tim thay test case ${args.lookupTc}`);
    console.log(JSON.stringify(tc, null, 2));
    return true;
  }

  if (args.lookupSc !== null) {
    const idxData = readJsonFile('OUTPUT/test_design_index.json');
    const sc = idxData.test_scenarios && idxData.test_scenarios.by_id && idxData.test_scenarios.by_id[args.lookupSc];
    if (!sc) fail(`Khong tim thay scenario ${args.lookupSc}`);
    console.log(JSON.stringify(sc, null, 2));
    return true;
  }

  if (args.lookupSpec !== null) {
    const dataSpec = readJsonFile('knowledge/_data_spec.json');
    const val = resolveSpecPath(dataSpec, args.lookupSpec);
    console.log(JSON.stringify(val, null, 2));
    return true;
  }

  return false;
}

function evalConst(raw) {
  if (raw === 'NULL') return null;
  if (raw === 'EMPTY') return '';
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1);
  }
  if (/^-?0\d+$/.test(raw)) {
    return raw;
  }
  if (/^-?\d+(\.\d+)?$/.test(raw)) {
    return Number(raw);
  }
  return raw;
}

function splitTopLevelArgs(str) {
  const parts = [];
  let cur = '';
  let depth = 0;
  let quote = null;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      cur += ch;
      if (ch === quote && str[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '(') {
      depth++;
      cur += ch;
    } else if (ch === ')') {
      depth--;
      cur += ch;
    } else if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim() !== '') parts.push(cur.trim());
  return parts;
}

function evalArithmeticExpr(exprStr, row, dataSpec) {
  let resolved = exprStr.replace(/spec:([a-zA-Z0-9_.()]+)/g, (_, specPath) => {
    const v = resolveSpecPath(dataSpec, specPath);
    if (typeof v !== 'number') fail(`spec:${specPath} khong phai so trong bieu thuc calc`);
    return String(v);
  });

  resolved = resolved.replace(/row\.([a-zA-Z0-9_]+)/g, (_, fieldName) => {
    if (!Object.prototype.hasOwnProperty.call(row, fieldName)) {
      fail(`Khong tim thay row.${fieldName} trong bieu thuc calc`);
    }
    const v = row[fieldName];
    if (typeof v !== 'number') fail(`row.${fieldName} khong phai so trong bieu thuc calc`);
    return String(v);
  });

  const tokens = [];
  let i = 0;
  while (i < resolved.length) {
    const ch = resolved[i];
    if (/\s/.test(ch)) {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < resolved.length && /[0-9.]/.test(resolved[i])) {
        numStr += resolved[i++];
      }
      const num = Number(numStr);
      if (Number.isNaN(num)) fail(`So khong hop le trong calc: ${numStr}`);
      tokens.push({ type: 'num', value: num });
    } else if ('+-*/()'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
    } else {
      fail(`Ky tu khong hop le trong bieu thuc calc: ${ch}`);
    }
  }

  let pos = 0;
  function peek() {
    return tokens[pos];
  }
  function consume() {
    return tokens[pos++];
  }
  function parseExpr() {
    let left = parseTerm();
    while (peek() && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }
  function parseTerm() {
    let left = parseFactor();
    while (peek() && (peek().value === '*' || peek().value === '/')) {
      const op = consume().value;
      const right = parseFactor();
      if (op === '/' && right === 0) fail('Chia cho 0 trong calc');
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }
  function parseFactor() {
    const tok = peek();
    if (!tok) fail(`Bieu thuc calc thieu toan hang: ${exprStr}`);
    if (tok.value === '-') {
      consume();
      return -parseFactor();
    }
    if (tok.value === '+') {
      consume();
      return parseFactor();
    }
    if (tok.value === '(') {
      consume();
      const val = parseExpr();
      if (!peek() || peek().value !== ')') fail(`Thieu ngoac dong trong calc: ${exprStr}`);
      consume();
      return val;
    }
    if (tok.type === 'num') {
      consume();
      return tok.value;
    }
    fail(`Token khong hop le trong calc: ${tok.value}`);
  }

  const result = parseExpr();
  if (pos < tokens.length) fail(`Cu phap calc khong hop le: ${exprStr}`);
  return result;
}

function evalCalc(expr, row, dataSpec, runDate) {
  const trimmed = expr.trim();
  if (trimmed === 'run_date') return runDate;
  const dateRelMatch = trimmed.match(/^run_date\s*([+-])\s*(\d+)d$/);
  if (dateRelMatch) {
    const sign = dateRelMatch[1] === '+' ? 1 : -1;
    const days = Number(dateRelMatch[2]) * sign;
    return addDays(runDate, days);
  }

  const repeatMatch = trimmed.match(/^repeat\(\s*(["'])(.*?)\1\s*,\s*(.+)\s*\)$/);
  if (repeatMatch) {
    const str = repeatMatch[2];
    const count = Math.round(evalArithmeticExpr(repeatMatch[3], row, dataSpec));
    if (count < 0) fail(`So lan lap am trong repeat: ${count}`);
    return str.repeat(count);
  }

  return evalArithmeticExpr(trimmed, row, dataSpec);
}

function randomSteppedInt(min, max, step) {
  const s = step && step > 0 ? step : 1;
  const lo = Math.ceil(min / s) * s;
  const hi = Math.floor(max / s) * s;
  if (lo > hi) return min;
  const count = Math.floor((hi - lo) / s);
  return lo + faker.number.int({ min: 0, max: count }) * s;
}

function evalGen(expr, row, ctx) {
  const match = expr.match(/^([a-zA-Z0-9_]+)(?:\((.*)\))?$/);
  if (!match) fail(`Cu phap gen khong hop le: ${expr}`);
  const fn = match[1];
  const rawArgs = match[2];

  switch (fn) {
    case 'name_vn':
      return fakerVI.person.fullName();
    case 'address_vn': {
      const house = faker.number.int({ min: 1, max: 999 });
      const street = fakerVI.person.fullName();
      const city = fakerVI.location.city();
      return `${house} đường ${street}, ${city}`;
    }
    case 'phone_vn': {
      const prefixes = ['03', '05', '07', '08', '09'];
      const p = faker.helpers.arrayElement(prefixes);
      const rest = faker.string.numeric({ length: 8, allowLeadingZeros: true });
      return `${p}${rest}`;
    }
    case 'email':
      return faker.internet.exampleEmail().toLowerCase();
    case 'money_vnd': {
      const args = rawArgs ? splitTopLevelArgs(rawArgs).map(Number) : [];
      const min = args[0] !== undefined && !Number.isNaN(args[0]) ? args[0] : 10000;
      const max = args[1] !== undefined && !Number.isNaN(args[1]) ? args[1] : 500000;
      const step = args[2] !== undefined && !Number.isNaN(args[2]) ? args[2] : 1000;
      return randomSteppedInt(min, max, step);
    }
    case 'int': {
      const args = rawArgs ? splitTopLevelArgs(rawArgs).map(Number) : [];
      const min = args[0] !== undefined && !Number.isNaN(args[0]) ? args[0] : 0;
      const max = args[1] !== undefined && !Number.isNaN(args[1]) ? args[1] : 100;
      return faker.number.int({ min, max });
    }
    case 'date_rel': {
      const args = rawArgs ? splitTopLevelArgs(rawArgs).map(Number) : [];
      const a = args[0] !== undefined && !Number.isNaN(args[0]) ? args[0] : 0;
      const b = args[1] !== undefined && !Number.isNaN(args[1]) ? args[1] : 90;
      const offset = faker.number.int({ min: Math.min(a, b), max: Math.max(a, b) });
      return addDays(ctx.runDate, offset);
    }
    case 'enum': {
      if (!rawArgs) fail('gen:enum thieu danh sach gia tri');
      const items = splitTopLevelArgs(rawArgs).map(evalConst);
      return faker.helpers.arrayElement(items);
    }
    case 'string': {
      if (!rawArgs) fail('gen:string thieu regex');
      const cleaned = rawArgs.replace(/^\^/, '').replace(/\$$/, '');
      return faker.helpers.fromRegExp(cleaned);
    }
    case 'uuid':
      return faker.string.uuid();
    case 'template': {
      if (rawArgs === undefined) fail('gen:template thieu mau');
      return rawArgs.replace(/\{([a-zA-Z0-9_]+)(?::([a-zA-Z0-9_]+))?\}/g, (_, key, mod) => {
        if (key === 'n' && !mod) {
          return String(ctx.recordIndex).padStart(3, '0');
        }
        if (!Object.prototype.hasOwnProperty.call(row, key)) {
          fail(`Khong tim thay field ${key} cho gen:template(${rawArgs})`);
        }
        const val = row[key];
        if (mod === 'k') {
          if (typeof val !== 'number') fail(`Field ${key} khong phai so cho :k`);
          return String(Math.round(val / 1000));
        }
        return val === null || val === undefined ? '' : String(val);
      });
    }
    default:
      fail(`Ham gen khong duoc ho tro: ${fn}`);
  }
}

function mergeVariantSpec(fieldSpec, row) {
  if (!fieldSpec) return null;
  let merged = { ...fieldSpec };
  if (merged.variant_by && merged.variants) {
    const keyVal = row[merged.variant_by];
    if (keyVal !== undefined && keyVal !== null && Object.prototype.hasOwnProperty.call(merged.variants, String(keyVal))) {
      merged = { ...merged, ...merged.variants[String(keyVal)] };
    }
  }
  return merged;
}

function generateFromSpec(fieldSpec, row, runDate) {
  const merged = mergeVariantSpec(fieldSpec, row);

  if (Object.prototype.hasOwnProperty.call(merged, 'value')) {
    return merged.value;
  }
  if (Object.prototype.hasOwnProperty.call(merged, 'default')) {
    return merged.default;
  }

  switch (merged.type) {
    case 'enum':
      return faker.helpers.arrayElement(merged.enum);
    case 'string': {
      if (merged.pattern) {
        const cleaned = merged.pattern.replace(/^\^/, '').replace(/\$$/, '');
        return faker.helpers.fromRegExp(cleaned);
      }
      const minLen = merged.minLength || 5;
      const maxLen = merged.maxLength || 12;
      return faker.string.alphanumeric({ length: { min: minLen, max: maxLen } }).toUpperCase();
    }
    case 'integer':
    case 'number': {
      const lo = merged.gen_min !== undefined ? merged.gen_min : (merged.min !== undefined ? merged.min : 0);
      const step = merged.gen_step !== undefined ? merged.gen_step : (merged.step !== undefined ? merged.step : 1);
      let hi = merged.gen_max !== undefined ? merged.gen_max : merged.max;

      if (merged.max_ref) {
        const refVal = row[merged.max_ref];
        if (typeof refVal !== 'number' || refVal < lo) {
          hi = lo;
        } else {
          hi = hi !== undefined ? Math.min(hi, refVal) : refVal;
        }
      }

      if (hi === undefined) {
        hi = lo + 1000;
      }
      if (hi < lo) hi = lo;

      return randomSteppedInt(lo, hi, step);
    }
    case 'date': {
      let loDays = merged.gen_min_days !== undefined ? merged.gen_min_days : merged.min_days;
      let hiDays = merged.gen_max_days !== undefined ? merged.gen_max_days : merged.max_days;
      if (loDays === undefined) {
        loDays = hiDays !== undefined ? hiDays - 30 : 0;
      }
      if (hiDays === undefined) {
        hiDays = loDays + 90;
      }
      const minD = Math.min(loDays, hiDays);
      const maxD = Math.max(loDays, hiDays);
      const offset = faker.number.int({ min: minD, max: maxD });
      return addDays(runDate, offset);
    }
    default:
      fail(`Kieu du lieu spec khong duoc ho tro: ${merged.type}`);
  }
}

function getDependencies(fieldName, fieldSpec, expr, allFieldNames) {
  const deps = new Set();
  if (fieldSpec) {
    if (fieldSpec.variant_by && allFieldNames.includes(fieldSpec.variant_by)) {
      deps.add(fieldSpec.variant_by);
    }
    if (fieldSpec.max_ref && allFieldNames.includes(fieldSpec.max_ref)) {
      deps.add(fieldSpec.max_ref);
    }
  }
  if (typeof expr === 'string') {
    if (expr.startsWith('gen:template(')) {
      const inner = expr.slice('gen:template('.length, -1);
      const re = /\{([a-zA-Z0-9_]+)(?::[a-zA-Z0-9_]+)?\}/g;
      let m;
      while ((m = re.exec(inner)) !== null) {
        if (m[1] !== 'n' && allFieldNames.includes(m[1]) && m[1] !== fieldName) {
          deps.add(m[1]);
        }
      }
    } else if (expr.startsWith('calc:')) {
      const re = /row\.([a-zA-Z0-9_]+)/g;
      let m;
      while ((m = re.exec(expr)) !== null) {
        if (allFieldNames.includes(m[1]) && m[1] !== fieldName) {
          deps.add(m[1]);
        }
      }
    }
  }
  return Array.from(deps);
}

function sortFieldsTopological(fieldNames, exprMap, entityFields) {
  const visited = new Map();
  const order = [];

  function visit(name, stack) {
    const state = visited.get(name);
    if (state === 'done') return;
    if (state === 'visiting') {
      fail(`Phat hien phu thuoc vong tron tai field: ${[...stack, name].join(' -> ')}`);
    }
    visited.set(name, 'visiting');
    const deps = getDependencies(name, entityFields ? entityFields[name] : null, exprMap[name], fieldNames);
    for (const dep of deps) {
      visit(dep, [...stack, name]);
    }
    visited.set(name, 'done');
    order.push(name);
  }

  for (const name of fieldNames) {
    visit(name, []);
  }
  return order;
}

function evaluateFieldExpr(expr, fieldSpec, row, dataSpec, ctx) {
  if (typeof expr !== 'string') {
    fail(`Gia tri field phai la chuoi co tien to, nhan duoc: ${JSON.stringify(expr)}`);
  }
  if (expr.startsWith('const:')) {
    return evalConst(expr.slice('const:'.length));
  }
  if (expr.startsWith('gen:')) {
    return evalGen(expr.slice('gen:'.length), row, ctx);
  }
  if (expr.startsWith('calc:')) {
    return evalCalc(expr.slice('calc:'.length), row, dataSpec, ctx.runDate);
  }
  if (expr.startsWith('spec:')) {
    const specExpr = expr.slice('spec:'.length);
    const resolved = resolveSpecPath(dataSpec, specExpr);
    if (resolved && typeof resolved === 'object' && Object.prototype.hasOwnProperty.call(resolved, 'type')) {
      return generateFromSpec(resolved, row, ctx.runDate);
    }
    return resolved;
  }
  fail(`Thieu tien to hop le (gen:/spec:/calc:/const:) o gia tri: ${expr}`);
}

function generateRecord(fieldOrder, exprMap, entityFields, dataSpec, ctx) {
  const row = {};
  for (const fieldName of fieldOrder) {
    const fieldSpec = entityFields ? entityFields[fieldName] : null;
    row[fieldName] = evaluateFieldExpr(exprMap[fieldName], fieldSpec, row, dataSpec, ctx);
  }
  return row;
}

function validateRecord(row, entitySpec, runDate, options = {}) {
  const errors = [];
  const skipSet = new Set(options.skipFields || []);
  const fields = entitySpec.fields;

  for (const [fieldName, baseSpec] of Object.entries(fields)) {
    if (skipSet.has(fieldName)) continue;

    const merged = mergeVariantSpec(baseSpec, row);
    const val = row[fieldName];
    const isEmpty = val === null || val === undefined || val === '';

    if (Object.prototype.hasOwnProperty.call(merged, 'value') && merged.value === null) {
      if (!isEmpty) {
        errors.push(`${fieldName}: phai de trong (null)`);
      }
      continue;
    }

    if (merged.required && isEmpty) {
      errors.push(`${fieldName}: bat buoc nhung dang trong`);
      continue;
    }

    if (!merged.required && isEmpty) {
      continue;
    }

    if (merged.type === 'enum') {
      if (!Array.isArray(merged.enum) || !merged.enum.includes(val)) {
        errors.push(`${fieldName}: gia tri "${val}" khong thuoc enum [${(merged.enum || []).join(', ')}]`);
      }
    } else if (merged.type === 'string') {
      if (typeof val !== 'string') {
        errors.push(`${fieldName}: phai la chuoi`);
      } else {
        if (merged.minLength !== undefined && val.length < merged.minLength) {
          errors.push(`${fieldName}: do dai ${val.length} < minLength ${merged.minLength}`);
        }
        if (merged.maxLength !== undefined && val.length > merged.maxLength) {
          errors.push(`${fieldName}: do dai ${val.length} > maxLength ${merged.maxLength}`);
        }
        if (merged.pattern) {
          const re = new RegExp(merged.pattern);
          if (!re.test(val)) {
            errors.push(`${fieldName}: "${val}" khong khop pattern ${merged.pattern}`);
          }
        }
      }
    } else if (merged.type === 'integer' || merged.type === 'number') {
      if (typeof val !== 'number' || Number.isNaN(val)) {
        errors.push(`${fieldName}: phai la so`);
      } else {
        if (merged.type === 'integer' && !Number.isInteger(val)) {
          errors.push(`${fieldName}: phai la so nguyen`);
        }
        if (merged.min !== undefined && val < merged.min) {
          errors.push(`${fieldName}: ${val} < min ${merged.min}`);
        }
        if (merged.max !== undefined && val > merged.max) {
          errors.push(`${fieldName}: ${val} > max ${merged.max}`);
        }
        if (merged.max_ref && !skipSet.has(merged.max_ref)) {
          const refVal = row[merged.max_ref];
          if (typeof refVal === 'number' && val > refVal) {
            errors.push(`${fieldName}: ${val} > ${merged.max_ref} (${refVal})`);
          }
        }
      }
    } else if (merged.type === 'date') {
      if (typeof val !== 'string' || !isValidDateStr(val)) {
        errors.push(`${fieldName}: "${val}" khong dung dinh dang YYYY-MM-DD`);
      } else if (!(merged.variant_by && skipSet.has(merged.variant_by))) {
        const diff = diffDays(val, runDate);
        if (merged.min_days !== undefined && diff < merged.min_days) {
          errors.push(`${fieldName}: ${val} cach run_date ${diff} ngay < min_days ${merged.min_days}`);
        }
        if (merged.max_days !== undefined && diff > merged.max_days) {
          errors.push(`${fieldName}: ${val} cach run_date ${diff} ngay > max_days ${merged.max_days}`);
        }
      }
    }
  }

  return errors;
}

function buildGroupsDataset(schema, dataSpec, runDate) {
  const entityName = schema.entity;
  const entitySpec = dataSpec.specs && dataSpec.specs[entityName];
  if (!entitySpec) fail(`Khong tim thay entity "${entityName}" trong _data_spec.json`);

  const specFieldNames = Object.keys(entitySpec.fields);
  const pkField = entitySpec.primary_key;
  const usedPks = new Set();

  const tcJsonPath = path.resolve(process.cwd(), 'OUTPUT/test_cases.json');
  const hasTcJson = fs.existsSync(tcJsonPath);
  const tcJson = hasTcJson ? readJsonFile('OUTPUT/test_cases.json') : null;
  const linkedSet = new Set();

  const records = [];
  let recordCounter = 0;

  schema.groups.forEach((group, gIdx) => {
    const count = group.count !== undefined ? group.count : 1;
    if (!Number.isInteger(count) || count < 1) {
      fail(`Nhom ${gIdx + 1}: count khong hop le`);
    }

    const groupFields = group.fields || {};
    for (const f of Object.keys(groupFields)) {
      if (!specFieldNames.includes(f)) {
        fail(`Nhom ${gIdx + 1}: field la "${f}" khong co trong spec cua ${entityName}`);
      }
    }

    const groupTc = Array.isArray(group.tc) ? group.tc : [];
    if (groupTc.length > 0) {
      if (!tcJson) fail('Schema co tc nhung khong tim thay OUTPUT/test_cases.json');
      for (const tcId of groupTc) {
        if (!tcJson.by_id || !tcJson.by_id[tcId]) {
          fail(`Nhom ${gIdx + 1}: TC ID "${tcId}" khong co trong OUTPUT/test_cases.json`);
        }
        linkedSet.add(tcId);
      }
    }

    const exprMap = {};
    for (const f of specFieldNames) {
      exprMap[f] = Object.prototype.hasOwnProperty.call(groupFields, f)
        ? groupFields[f]
        : `spec:${entityName}.${f}`;
    }
    const fieldOrder = sortFieldsTopological(specFieldNames, exprMap, entitySpec.fields);

    for (let i = 0; i < count; i++) {
      recordCounter++;
      let row = null;
      let attempts = 0;

      while (attempts < 500) {
        attempts++;
        const candidate = generateRecord(fieldOrder, exprMap, entitySpec.fields, dataSpec, {
          runDate,
          recordIndex: recordCounter,
        });
        if (pkField) {
          const pkVal = candidate[pkField];
          if (usedPks.has(pkVal)) continue;
        }
        row = candidate;
        break;
      }

      if (!row) {
        fail(`Nhom ${gIdx + 1}: trung khoa chinh "${pkField}" qua 500 lan thu`);
      }

      const errs = validateRecord(row, entitySpec, runDate);
      if (errs.length > 0) {
        const label = group.note ? `Nhom ${gIdx + 1} (${group.note})` : `Nhom ${gIdx + 1}`;
        fail(`${label} sai rule: ${errs.join('; ')}`);
      }

      if (pkField) usedPks.add(row[pkField]);

      const noteParts = [];
      if (group.note) noteParts.push(group.note);
      if (groupTc.length > 0) noteParts.push(`Dùng cho ${groupTc.join(', ')}`);

      records.push({
        row,
        meta: {
          note: noteParts.join('. '),
        },
      });
    }
  });

  let tcMissing = [];
  if (tcJson && Array.isArray(tcJson.needs_data_ids)) {
    tcMissing = tcJson.needs_data_ids.filter((id) => !linkedSet.has(id));
  }

  return {
    schemaType: 'groups',
    entityName,
    entitySpec,
    columns: specFieldNames,
    records,
    tcLinked: Array.from(linkedSet),
    tcMissing,
  };
}

const VALID_DATA_CLASSES = ['BOUNDARY', 'INVALID', 'NULL_EMPTY', 'SPECIAL'];

function buildCasesDataset(schema, dataSpec, runDate) {
  const entityName = schema.entity;
  const entitySpec = dataSpec.specs && dataSpec.specs[entityName];
  if (!entitySpec) fail(`Khong tim thay entity "${entityName}" trong _data_spec.json`);

  const specFieldNames = Object.keys(entitySpec.fields);
  const baseFields = schema.base || {};
  for (const f of Object.keys(baseFields)) {
    if (!specFieldNames.includes(f)) {
      fail(`base: field la "${f}" khong co trong spec cua ${entityName}`);
    }
  }

  const seenPurposes = new Set();
  const records = [];

  schema.cases.forEach((c, idx) => {
    if (!VALID_DATA_CLASSES.includes(c.data_class)) {
      fail(`Ca ${idx + 1}: data_class khong hop le "${c.data_class}"`);
    }
    if (!c.test_purpose || typeof c.test_purpose !== 'string' || !c.test_purpose.trim()) {
      fail(`Ca ${idx + 1}: thieu test_purpose`);
    }
    if (seenPurposes.has(c.test_purpose)) {
      fail(`Ca ${idx + 1}: trung test_purpose "${c.test_purpose}"`);
    }
    seenPurposes.add(c.test_purpose);

    const setupFields = c.setup || {};
    for (const f of Object.keys(setupFields)) {
      if (!specFieldNames.includes(f)) {
        fail(`Ca ${idx + 1} setup: field la "${f}" khong co trong spec cua ${entityName}`);
      }
    }

    const overrideFields = c.overrides || {};
    const overrideKeys = Object.keys(overrideFields);
    if (overrideKeys.length !== 1) {
      fail(`Ca ${idx + 1} (${c.test_purpose}): overrides phai co dung 1 field, hien co ${overrideKeys.length}`);
    }
    if (!specFieldNames.includes(overrideKeys[0])) {
      fail(`Ca ${idx + 1} overrides: field la "${overrideKeys[0]}" khong co trong spec cua ${entityName}`);
    }

    const exprMap = {};
    for (const f of specFieldNames) {
      exprMap[f] = `spec:${entityName}.${f}`;
    }
    Object.assign(exprMap, baseFields, setupFields, overrideFields);

    const fieldOrder = sortFieldsTopological(specFieldNames, exprMap, entitySpec.fields);
    const row = generateRecord(fieldOrder, exprMap, entitySpec.fields, dataSpec, {
      runDate,
      recordIndex: idx + 1,
    });

    const errs = validateRecord(row, entitySpec, runDate, { skipFields: overrideKeys });
    if (errs.length > 0) {
      fail(`Ca ${idx + 1} (${c.test_purpose}) sai rule: ${errs.join('; ')}`);
    }

    const caseId = `B-${String(idx + 1).padStart(2, '0')}`;
    records.push({
      row,
      meta: {
        id: caseId,
        data_class: c.data_class,
        test_purpose: c.test_purpose,
        overrideField: overrideKeys[0],
      },
    });
  });

  return {
    schemaType: 'cases',
    entityName,
    entitySpec,
    columns: specFieldNames,
    records,
  };
}

function buildTableDataset(schema, dataSpec, runDate) {
  const tableName = schema.table;
  const fieldsObj = schema.fields || {};
  const fieldNames = Object.keys(fieldsObj);
  if (fieldNames.length === 0) fail('Schema table thieu fields');

  const count = schema.count !== undefined ? schema.count : 1;
  if (!Number.isInteger(count) || count < 1) fail('count khong hop le');

  const fieldOrder = sortFieldsTopological(fieldNames, fieldsObj, null);
  const records = [];

  for (let i = 0; i < count; i++) {
    const row = generateRecord(fieldOrder, fieldsObj, null, dataSpec, {
      runDate,
      recordIndex: i + 1,
    });
    records.push({ row, meta: {} });
  }

  return {
    schemaType: 'table',
    entityName: tableName,
    entitySpec: null,
    columns: fieldNames,
    records,
  };
}

function formatNumberMd(val) {
  if (Number.isInteger(val)) {
    const sign = val < 0 ? '-' : '';
    const digits = String(Math.abs(val)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${sign}${digits}`;
  }
  return String(val);
}

function formatCellMd(val, isOverrideNull) {
  if (val === null || val === undefined) {
    return isOverrideNull ? 'NULL' : '';
  }
  if (val === '') return '';
  if (typeof val === 'number') return formatNumberMd(val);
  return String(val);
}

function normalizeMachineValue(val, fieldSpec) {
  if (val === null || val === undefined) return null;
  if (typeof val === 'string' && fieldSpec && fieldSpec.type === 'enum' && Array.isArray(fieldSpec.enum)) {
    if (fieldSpec.enum.includes(val)) {
      return val.toLowerCase();
    }
  }
  return val;
}

function formatMd(dataset, runDate) {
  const { schemaType, entityName, entitySpec, columns, records } = dataset;
  const lines = [];

  if (schemaType === 'groups') {
    lines.push(`# Dataset thực tế: ${entityName}`);
  } else if (schemaType === 'cases') {
    lines.push(`# Dataset biên và dữ liệu sai: ${entityName}`);
  } else {
    lines.push(`# Dữ liệu: ${entityName}`);
  }
  lines.push('');
  lines.push(`Ngày chạy: ${runDate}`);
  lines.push('');

  const headers = [];
  if (schemaType === 'cases') headers.push('#');
  for (const col of columns) {
    const label = entitySpec && entitySpec.fields[col] && entitySpec.fields[col].label
      ? entitySpec.fields[col].label
      : col;
    headers.push(label);
  }
  if (schemaType === 'groups') headers.push('Ghi chú');
  if (schemaType === 'cases') {
    headers.push('Lớp');
    headers.push('Test Purpose');
  }

  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`|${headers.map(() => '---').join('|')}|`);

  for (const rec of records) {
    const cells = [];
    if (schemaType === 'cases') cells.push(rec.meta.id);
    for (const col of columns) {
      const isOverrideNull =
        schemaType === 'cases' &&
        rec.meta.overrideField === col &&
        rec.row[col] === null;
      cells.push(formatCellMd(rec.row[col], isOverrideNull));
    }
    if (schemaType === 'groups') cells.push(rec.meta.note || '');
    if (schemaType === 'cases') {
      cells.push(rec.meta.data_class);
      cells.push(rec.meta.test_purpose);
    }
    lines.push(`| ${cells.join(' | ')} |`);
  }

  return lines.join('\n') + '\n';
}

function buildMachineRows(dataset) {
  const { schemaType, entitySpec, columns, records } = dataset;
  return records.map((rec) => {
    const obj = {};
    if (schemaType === 'cases') obj.id = rec.meta.id;
    for (const col of columns) {
      const fSpec = entitySpec ? entitySpec.fields[col] : null;
      obj[col] = normalizeMachineValue(rec.row[col], fSpec);
    }
    if (schemaType === 'cases') {
      obj.data_class = rec.meta.data_class;
      obj.test_purpose = rec.meta.test_purpose;
    }
    return obj;
  });
}

function escapeCsvCell(val) {
  if (val === null || val === undefined) return '';
  const str = String(val);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatCsv(dataset) {
  const rows = buildMachineRows(dataset);
  const cols = dataset.schemaType === 'cases'
    ? ['id', ...dataset.columns, 'data_class', 'test_purpose']
    : [...dataset.columns];

  const lines = [cols.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(cols.map((c) => escapeCsvCell(r[c])).join(','));
  }
  return lines.join('\n') + '\n';
}

function formatSqlValue(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function formatSql(dataset) {
  const rows = buildMachineRows(dataset);
  const cols = dataset.schemaType === 'cases'
    ? ['id', ...dataset.columns, 'data_class', 'test_purpose']
    : [...dataset.columns];
  const tableName = dataset.entitySpec && dataset.entitySpec.entity
    ? dataset.entitySpec.entity
    : dataset.entityName;

  const lines = rows.map((r) => {
    const vals = cols.map((c) => formatSqlValue(r[c]));
    return `INSERT INTO ${tableName} (${cols.join(', ')}) VALUES (${vals.join(', ')});`;
  });
  return lines.join('\n') + '\n';
}

function formatJson(dataset) {
  return JSON.stringify(buildMachineRows(dataset), null, 2) + '\n';
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (handleLookupCommands(args)) return;

  if (!args.schema) {
    fail('Thieu --schema <file>');
  }

  const schema = readJsonFile(args.schema);

  const rawSeed = args.seed !== null ? Number(args.seed) : schema.seed;
  if (rawSeed === undefined || rawSeed === null || !Number.isInteger(rawSeed)) {
    fail('seed bat buoc va phai la so nguyen');
  }
  faker.seed(rawSeed);
  fakerVI.seed(rawSeed);

  const runDate = args.runDate !== null
    ? args.runDate
    : (schema.run_date || getTodayGmt7());
  if (!isValidDateStr(runDate)) {
    fail(`run_date khong hop le (YYYY-MM-DD): ${runDate}`);
  }

  const dataSpecPath = path.resolve(process.cwd(), 'knowledge/_data_spec.json');
  const dataSpec = fs.existsSync(dataSpecPath)
    ? JSON.parse(fs.readFileSync(dataSpecPath, 'utf8'))
    : { specs: {} };

  let dataset;
  if (Array.isArray(schema.groups)) {
    dataset = buildGroupsDataset(schema, dataSpec, runDate);
  } else if (Array.isArray(schema.cases)) {
    dataset = buildCasesDataset(schema, dataSpec, runDate);
  } else if (schema.table && schema.fields) {
    dataset = buildTableDataset(schema, dataSpec, runDate);
  } else {
    fail('Schema phai la 1 trong 3 loai: groups, cases, hoac table + fields');
  }

  let outputText;
  switch (args.format) {
    case 'md':
      outputText = formatMd(dataset, runDate);
      break;
    case 'csv':
      outputText = formatCsv(dataset);
      break;
    case 'sql':
      outputText = formatSql(dataset);
      break;
    case 'json':
    default:
      outputText = formatJson(dataset);
      break;
  }

  if (args.out) {
    const outPath = path.resolve(process.cwd(), args.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, outputText, 'utf8');

    const summary = {
      written: args.out,
      count: dataset.records.length,
    };
    if (dataset.schemaType === 'groups') {
      summary.tc_linked = dataset.tcLinked;
      summary.tc_missing = dataset.tcMissing;
    }
    console.log(JSON.stringify(summary, null, 2));
  } else {
    process.stdout.write(outputText);
  }
}

main();
