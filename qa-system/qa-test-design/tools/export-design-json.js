'use strict';

const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  let outDir = 'OUTPUT';
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out-dir' && i + 1 < argv.length) {
      outDir = argv[++i];
    } else if (arg.startsWith('--out-dir=')) {
      outDir = arg.slice('--out-dir='.length);
    }
  }
  return { outDir: path.resolve(process.cwd(), outDir) };
}

function readIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

function splitRow(line) {
  const trimmed = line.trim();
  const inner = trimmed.replace(/^\|/, '').replace(/\|$/, '');
  return inner.split('|').map((cell) => cell.trim());
}

function isSeparatorRow(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|')) return false;
  const cells = splitRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function parseTables(markdown) {
  if (!markdown) return [];
  const lines = markdown.split(/\r?\n/);
  const tables = [];
  let i = 0;

  while (i < lines.length - 1) {
    const line = lines[i].trim();
    if (line.startsWith('|') && isSeparatorRow(lines[i + 1])) {
      const headers = splitRow(line);
      const rows = [];
      i += 2;
      while (i < lines.length) {
        const rowLine = lines[i].trim();
        if (!rowLine.startsWith('|')) break;
        const cells = splitRow(rowLine);
        const rowObj = {};
        for (let col = 0; col < headers.length; col++) {
          rowObj[headers[col]] = cells[col] !== undefined ? cells[col] : '';
        }
        rows.push(rowObj);
        i++;
      }
      tables.push({ headers, rows });
    } else {
      i++;
    }
  }

  return tables;
}

function findTable(tables, requiredColumns) {
  return tables.find((t) =>
    requiredColumns.every((col) => t.headers.includes(col))
  ) || null;
}

function splitCommaList(value) {
  if (!value) return [];
  return value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildTestCases(markdown) {
  const tables = parseTables(markdown);
  const table = findTable(tables, ['TC_ID']);
  const byId = {};
  const needsDataIds = [];
  const byPriority = { CRITICAL: [], HIGH: [], MEDIUM: [], LOW: [] };
  const byTag = {};

  if (table) {
    for (const row of table.rows) {
      const id = row['TC_ID'];
      if (!id) continue;

      const precondition = row['Precondition'] || '';
      const testData = row['Test Data'] || '';
      const needsData =
        testData.includes('[CAN_DU_LIEU]') ||
        precondition.includes('[CAN_DU_LIEU]');
      const priority = (row['Priority'] || '').toUpperCase();
      const steps = (row['Test Steps'] || '')
        .split(/<br\s*\/?>/i)
        .map((s) => s.trim())
        .filter(Boolean);
      const tags = (row['Tags'] || '')
        .replace(/`/g, '')
        .split(/\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const sources = splitCommaList(row['Nguồn']);

      byId[id] = {
        id,
        title: row['Title'] || '',
        precondition,
        steps,
        test_data: testData,
        needs_data: needsData,
        expected_result: row['Expected Result'] || '',
        priority,
        tags,
        sources,
      };

      if (needsData) {
        needsDataIds.push(id);
      }

      if (priority) {
        if (!byPriority[priority]) byPriority[priority] = [];
        byPriority[priority].push(id);
      }

      for (const tag of tags) {
        if (!byTag[tag]) byTag[tag] = [];
        byTag[tag].push(id);
      }
    }
  }

  const total = Object.keys(byId).length;
  return {
    schema_version: '1.0.0',
    source_file: 'OUTPUT/test_cases.md',
    generated_at: new Date().toISOString(),
    meta: {
      total,
      needs_data_count: needsDataIds.length,
    },
    needs_data_ids: needsDataIds,
    by_priority: byPriority,
    by_tag: byTag,
    by_id: byId,
  };
}

function parseViewpoints(markdown) {
  const result = { top3: [], by_id: {} };
  if (!markdown) return result;

  const top3Match = markdown.match(/##\s*3\.\s*Top 3[^\n]*\n([\s\S]*?)(?=\n##\s|$)/i);
  if (top3Match) {
    const lines = top3Match[1].split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*\d+\.\s*(VP-\d+)/);
      if (m) result.top3.push(m[1]);
    }
  }

  const tables = parseTables(markdown);
  const table = findTable(tables, ['Viewpoint']);
  if (table) {
    for (const row of table.rows) {
      const id = row['ID'];
      if (!id) continue;
      result.by_id[id] = {
        id,
        name: row['Viewpoint'] || '',
        goal: row['Mục tiêu'] || '',
        d_codes: splitCommaList(row['Điểm chưa rõ']),
        risk: row['Rủi ro nếu bỏ qua'] || '',
      };
    }
  }

  return result;
}

function parseCoverageStrategy(markdown) {
  const byPriority = { P1: [], P2: [], P3: [] };
  if (!markdown) return { by_priority: byPriority };

  const tables = parseTables(markdown);
  const table = findTable(tables, ['Vùng rủi ro']);
  if (table) {
    for (const row of table.rows) {
      const area = row['Vùng rủi ro'];
      if (!area) continue;
      const priority = (row['Ưu tiên'] || '').toUpperCase();
      const entry = {
        area,
        d_codes: splitCommaList(row['D-code']),
        likelihood: row['Khả năng'] || '',
        impact: row['Ảnh hưởng'] || '',
        priority,
      };
      if (priority) {
        if (!byPriority[priority]) byPriority[priority] = [];
        byPriority[priority].push(entry);
      }
    }
  }

  return { by_priority: byPriority };
}

function parseTechniqueSelection(markdown) {
  const byField = {};
  if (!markdown) return { by_field: byField };

  const tables = parseTables(markdown);
  const table = findTable(tables, ['Field hoặc rule', 'Vùng rủi ro']);
  if (table) {
    for (const row of table.rows) {
      const fieldOrRule = row['Field hoặc rule'];
      if (!fieldOrRule) continue;
      byField[fieldOrRule] = {
        field_or_rule: fieldOrRule,
        risk_area: row['Vùng rủi ro'] || '',
        priority: (row['Ưu tiên'] || '').toUpperCase(),
        techniques: splitCommaList(row['Kỹ thuật']),
        reason: row['Lý do'] || '',
        rule_refs: splitCommaList(row['Nguồn rule']),
      };
    }
  }

  return { by_field: byField };
}

function parseTestScenarios(markdown) {
  const boundaries = [];
  const byId = {};
  const byGroup = { BOUNDARY: [], VALIDATION: [], NEGATIVE: [] };
  if (!markdown) {
    return { boundaries, by_id: byId, by_group: byGroup };
  }

  const tables = parseTables(markdown);

  const boundaryTable = findTable(tables, ['Partition']);
  if (boundaryTable) {
    for (const row of boundaryTable.rows) {
      if (!row['Field'] && !row['Partition']) continue;
      boundaries.push({
        field: row['Field'] || '',
        partition: row['Partition'] || '',
        test_value: row['Giá trị test'] || '',
        expected: row['Kết quả mong đợi'] || '',
        sources: splitCommaList(row['Nguồn']),
      });
    }
  }

  const scenarioTable = findTable(tables, ['SC-ID']);
  if (scenarioTable) {
    for (const row of scenarioTable.rows) {
      const id = row['SC-ID'];
      if (!id) continue;
      const group = (row['Nhóm'] || '').toUpperCase();
      byId[id] = {
        id,
        step: row['Bước checkout'] || '',
        group,
        scenario: row['Scenario'] || '',
        technique: row['Kỹ thuật'] || '',
        sources: splitCommaList(row['Nguồn']),
        priority: (row['Ưu tiên'] || '').toUpperCase(),
      };
      if (group) {
        if (!byGroup[group]) byGroup[group] = [];
        byGroup[group].push(id);
      }
    }
  }

  return { boundaries, by_id: byId, by_group: byGroup };
}

function main() {
  const { outDir } = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const writtenFiles = [];
  let totalTestCases = 0;
  let needsDataCount = 0;

  const testCasesMd = readIfExists(path.join(outDir, 'test_cases.md'));
  if (testCasesMd !== null) {
    const testCasesJson = buildTestCases(testCasesMd);
    totalTestCases = testCasesJson.meta.total;
    needsDataCount = testCasesJson.meta.needs_data_count;
    const outPath = path.join(outDir, 'test_cases.json');
    fs.writeFileSync(outPath, JSON.stringify(testCasesJson, null, 2) + '\n', 'utf8');
    writtenFiles.push(path.relative(process.cwd(), outPath) || outPath);
  }

  const viewpointsMd = readIfExists(path.join(outDir, 'viewpoints.md'));
  const coverageMd = readIfExists(path.join(outDir, 'coverage_strategy.md'));
  const techniqueMd = readIfExists(path.join(outDir, 'technique_selection.md'));
  const scenariosMd = readIfExists(path.join(outDir, 'test_scenarios.md'));

  const indexJson = {
    schema_version: '1.0.0',
    generated_at: new Date().toISOString(),
    viewpoints: parseViewpoints(viewpointsMd),
    coverage_strategy: parseCoverageStrategy(coverageMd),
    technique_selection: parseTechniqueSelection(techniqueMd),
    test_scenarios: parseTestScenarios(scenariosMd),
  };

  const indexOutPath = path.join(outDir, 'test_design_index.json');
  fs.writeFileSync(indexOutPath, JSON.stringify(indexJson, null, 2) + '\n', 'utf8');
  writtenFiles.push(path.relative(process.cwd(), indexOutPath) || indexOutPath);

  console.log(
    JSON.stringify(
      {
        written_files: writtenFiles,
        total_test_cases: totalTestCases,
        needs_data_count: needsDataCount,
      },
      null,
      2
    )
  );
}

main();
