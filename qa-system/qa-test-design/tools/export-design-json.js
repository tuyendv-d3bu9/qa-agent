#!/usr/bin/env node
/**
 * export-design-json.js
 * Chuyển đổi các file Markdown đầu ra của qa-test-design trong OUTPUT/
 * thành JSON đánh chỉ mục theo ID (key:value) để tool và agent tra cứu nhanh:
 *   - OUTPUT/test_cases.json
 *   - OUTPUT/test_design_index.json
 *
 * Cách dùng:
 *   node qa-system/qa-test-design/tools/export-design-json.js [--out-dir OUTPUT]
 */

const fs = require('fs');
const path = require('path');

function parseArgs(argv) {
  const args = { outDir: 'OUTPUT' };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--out-dir' && argv[i + 1]) {
      args.outDir = argv[++i];
    }
  }
  return args;
}

function readIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

function splitRow(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith('|')) return null;
  const parts = trimmed.split('|');
  // Bỏ phần rỗng đầu/cuối do '|' ở 2 đầu dòng
  const cells = parts.slice(1, parts.length - 1).map((c) => c.trim());
  return cells;
}

function isSeparatorRow(cells) {
  return cells.every((c) => /^:?-+:?$/.test(c));
}

/**
 * Parse mọi bảng Markdown trong một đoạn text (hoặc theo section heading ##)
 */
function parseMarkdownTables(md) {
  const lines = md.split(/\r?\n/);
  const tables = [];
  let currentSection = '_root';
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      currentSection = headingMatch[1].trim();
      i++;
      continue;
    }

    if (line.trim().startsWith('|') && i + 1 < lines.length) {
      const header = splitRow(line);
      const sep = splitRow(lines[i + 1]);
      if (header && sep && header.length === sep.length && isSeparatorRow(sep)) {
        const rows = [];
        let j = i + 2;
        while (j < lines.length && lines[j].trim().startsWith('|')) {
          const row = splitRow(lines[j]);
          if (row && row.length === header.length) {
            const obj = {};
            header.forEach((h, idx) => {
              obj[h] = row[idx];
            });
            rows.push(obj);
          }
          j++;
        }
        tables.push({ section: currentSection, headers: header, rows });
        i = j;
        continue;
      }
    }
    i++;
  }
  return tables;
}

function splitList(text) {
  if (!text) return [];
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function buildTestCasesJson(outDir) {
  const mdPath = path.join(outDir, 'test_cases.md');
  const md = readIfExists(mdPath);
  if (!md) {
    return { written: false, reason: 'Không tìm thấy OUTPUT/test_cases.md' };
  }

  const tables = parseMarkdownTables(md);
  const mainTable = tables.find((t) => t.headers.includes('TC_ID'));
  const pendingTable = tables.find((t) => t.headers.includes('TI-ID'));

  const byId = {};
  const needsDataIds = [];
  const byPriority = { CRITICAL: [], HIGH: [], MEDIUM: [], LOW: [] };
  const byTag = {};

  if (mainTable) {
    for (const r of mainTable.rows) {
      const id = r['TC_ID'];
      if (!id) continue;
      const steps = (r['Test Steps'] || '')
        .split(/<br\s*\/?>/i)
        .map((s) => s.trim())
        .filter(Boolean);
      const testData = r['Test Data'] || '';
      const precondition = r['Precondition'] || '';
      const needsData =
        testData.includes('[CAN_DU_LIEU]') || precondition.includes('[CAN_DU_LIEU]');
      const tags = (r['Tags'] || '')
        .replace(/`/g, '')
        .split(/\s+/)
        .map((t) => t.trim())
        .filter(Boolean);
      const priority = (r['Priority'] || '').toUpperCase();

      byId[id] = {
        id,
        title: r['Title'] || '',
        precondition,
        steps,
        test_data: testData,
        needs_data: needsData,
        expected_result: r['Expected Result'] || '',
        priority,
        tags,
        sources: splitList(r['Nguồn'])
      };

      if (needsData) needsDataIds.push(id);
      if (byPriority[priority]) byPriority[priority].push(id);
      for (const tag of tags) {
        if (!byTag[tag]) byTag[tag] = [];
        byTag[tag].push(id);
      }
    }
  }

  const pendingIdeas = (pendingTable ? pendingTable.rows : []).map((r) => ({
    ti_id: r['TI-ID'] || '',
    conflict: r['Mâu thuẫn'] || '',
    q_ids: splitList(r['Q-ID liên quan']),
    note: r['Điểm cần BA xác nhận'] || ''
  }));

  const payload = {
    schema_version: '1.0.0',
    source_file: mdPath,
    generated_at: new Date().toISOString(),
    meta: {
      total: Object.keys(byId).length,
      needs_data_count: needsDataIds.length,
      pending_ideas_count: pendingIdeas.length
    },
    needs_data_ids: needsDataIds,
    by_priority: byPriority,
    by_tag: byTag,
    by_id: byId,
    pending_ideas: pendingIdeas
  };

  const outPath = path.join(outDir, 'test_cases.json');
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
  return { written: true, path: outPath, total: payload.meta.total, needs_data: needsDataIds.length };
}

function buildTestDesignIndexJson(outDir) {
  const index = {
    schema_version: '1.0.0',
    generated_at: new Date().toISOString(),
    viewpoints: { top3: [], by_id: {} },
    coverage_strategy: { by_priority: { P1: [], P2: [], P3: [] }, p1_details: [], open_conflicts: [] },
    technique_selection: { by_field: {} },
    test_scenarios: { boundaries: [], by_id: {}, by_group: { BOUNDARY: [], VALIDATION: [], NEGATIVE: [] } }
  };

  // 1. viewpoints.md
  const vpMd = readIfExists(path.join(outDir, 'viewpoints.md'));
  if (vpMd) {
    const tables = parseMarkdownTables(vpMd);
    const vpTable = tables.find((t) => t.headers.includes('Viewpoint'));
    if (vpTable) {
      for (const r of vpTable.rows) {
        const id = r['ID'];
        if (!id) continue;
        index.viewpoints.by_id[id] = {
          id,
          name: r['Viewpoint'] || '',
          goal: r['Mục tiêu'] || '',
          d_codes: splitList(r['Điểm chưa rõ']),
          risk: r['Rủi ro nếu bỏ qua'] || ''
        };
      }
    }
    const top3Match = vpMd.match(/## 3\. Top 3[\s\S]*$/);
    if (top3Match) {
      const lines = top3Match[0].split(/\r?\n/);
      for (const l of lines) {
        const m = l.match(/^\d+\.\s+(VP-\d+)/);
        if (m) index.viewpoints.top3.push(m[1]);
      }
    }
  }

  // 2. coverage_strategy.md
  const csMd = readIfExists(path.join(outDir, 'coverage_strategy.md'));
  if (csMd) {
    const tables = parseMarkdownTables(csMd);
    const matrixTable = tables.find((t) => t.headers.includes('Vùng rủi ro'));
    if (matrixTable) {
      for (const r of matrixTable.rows) {
        const p = (r['Ưu tiên'] || '').trim();
        const entry = {
          area: r['Vùng rủi ro'] || '',
          d_codes: splitList(r['D-code']),
          likelihood: r['Khả năng'] || '',
          impact: r['Ảnh hưởng'] || '',
          priority: p
        };
        if (index.coverage_strategy.by_priority[p]) {
          index.coverage_strategy.by_priority[p].push(entry);
        }
      }
    }
    const p1Table = tables.find((t) => t.headers.includes('Vùng') && t.headers.includes('Kỹ thuật'));
    if (p1Table) {
      index.coverage_strategy.p1_details = p1Table.rows.map((r) => ({
        area: r['Vùng'] || '',
        test_types: splitList(r['Loại test đề xuất']),
        techniques: splitList(r['Kỹ thuật']),
        viewpoints: splitList(r['Viewpoint']),
        depth: r['Mức độ'] || ''
      }));
    }
    const conflictTable = tables.find((t) => t.headers.includes('Mâu thuẫn'));
    if (conflictTable) {
      index.coverage_strategy.open_conflicts = conflictTable.rows.map((r) => ({
        area: r['Vùng'] || '',
        conflicts: r['Mâu thuẫn'] || '',
        source: r['Nguồn'] || ''
      }));
    }
  }

  // 3. technique_selection.md
  const tsMd = readIfExists(path.join(outDir, 'technique_selection.md'));
  if (tsMd) {
    const tables = parseMarkdownTables(tsMd);
    const techTable = tables.find((t) => t.headers.includes('Field hoặc rule'));
    if (techTable) {
      for (const r of techTable.rows) {
        const key = r['Field hoặc rule'];
        if (!key) continue;
        index.technique_selection.by_field[key] = {
          field_or_rule: key,
          risk_area: r['Vùng rủi ro'] || '',
          priority: r['Ưu tiên'] || '',
          techniques: splitList(r['Kỹ thuật']),
          reason: r['Lý do'] || '',
          rule_refs: splitList(r['Nguồn rule'])
        };
      }
    }
  }

  // 4. test_scenarios.md
  const scMd = readIfExists(path.join(outDir, 'test_scenarios.md'));
  if (scMd) {
    const tables = parseMarkdownTables(scMd);
    const bvaTable = tables.find((t) => t.headers.includes('Partition'));
    if (bvaTable) {
      index.test_scenarios.boundaries = bvaTable.rows.map((r) => ({
        field: r['Field'] || '',
        partition: r['Partition'] || '',
        test_value: r['Giá trị test'] || '',
        expected: r['Kết quả mong đợi'] || '',
        sources: splitList(r['Nguồn'])
      }));
    }
    const scTable = tables.find((t) => t.headers.includes('SC-ID'));
    if (scTable) {
      for (const r of scTable.rows) {
        const id = r['SC-ID'];
        if (!id) continue;
        const group = (r['Nhóm'] || '').toUpperCase();
        index.test_scenarios.by_id[id] = {
          id,
          step: r['Bước checkout'] || '',
          group,
          scenario: r['Scenario'] || '',
          technique: r['Kỹ thuật'] || '',
          sources: splitList(r['Nguồn']),
          priority: r['Ưu tiên'] || ''
        };
        if (index.test_scenarios.by_group[group]) {
          index.test_scenarios.by_group[group].push(id);
        }
      }
    }
  }

  const outPath = path.join(outDir, 'test_design_index.json');
  fs.writeFileSync(outPath, JSON.stringify(index, null, 2), 'utf8');
  return {
    written: true,
    path: outPath,
    viewpoints: Object.keys(index.viewpoints.by_id).length,
    boundaries: index.test_scenarios.boundaries.length,
    scenarios: Object.keys(index.test_scenarios.by_id).length
  };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const tcRes = buildTestCasesJson(args.outDir);
  const idxRes = buildTestDesignIndexJson(args.outDir);
  console.log(JSON.stringify({ test_cases: tcRes, test_design_index: idxRes }, null, 2));
}

main();
