#!/usr/bin/env node
// Quet toan canh agent, skill, khuon mau, stage_ids, token/line budget trong qa-system/.
// Chay tu goc repo:
//   node qa-system/tools/skill-audit.js --json   tra JSON cho AI danh gia
//   node qa-system/tools/skill-audit.js --test   chay Tool Self-Test (Tang kiem tra 1)
// Chi doc, khong ghi file. Khong dung gio he thong.
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const QA_SYSTEM_DIR = path.join(ROOT, 'qa-system');
const STAGES_FILE = path.join(QA_SYSTEM_DIR, 'tools', 'stages.json');
const SYSTEM_MAP_FILE = path.join(ROOT, 'knowledge', '_system_map.json');
const TEMPLATES_DIR = path.join(QA_SYSTEM_DIR, 'templates');

const EXCLUDED_DIRS = new Set(['tools', 'templates', 'qa-lead']);
const LINE_BUDGET = 250;
const TOKEN_BUDGET = 2500;

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function relFromRoot(absPath) {
  return toPosix(path.relative(ROOT, absPath));
}

function readText(absPath) {
  if (!fs.existsSync(absPath)) return null;
  return fs.readFileSync(absPath, 'utf8').normalize('NFC');
}

function estimateTokens(text) {
  if (!text) return 0;
  // Uoc tinh bao thu cho van ban tieng Viet + markdown (~3.2 ky tu/token)
  return Math.ceil(text.length / 3.2);
}

function parseFrontmatter(content) {
  const warnings = [];
  if (!content || !content.trim()) {
    return { name: '', description: '', warnings: ['EMPTY_FILE'] };
  }
  const normalized = content.replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return { name: '', description: '', warnings: ['MISSING_FRONTMATTER'] };
  }
  const fm = match[1];
  let name = '';
  let description = '';
  const lines = fm.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    let val = kv[2].trim();
    // Ho tro multi-line folded/literal block (| hoac >)
    if (val === '|' || val === '>') {
      const block = [];
      for (let j = i + 1; j < lines.length; j++) {
        if (/^\s+/.test(lines[j])) {
          block.push(lines[j].trim());
          i = j;
        } else {
          break;
        }
      }
      val = block.join(val === '|' ? '\n' : ' ').trim();
    } else {
      // Bo dau ngoac kep/don boc ngoai neu co
      val = val.replace(/^(['"])(.*)\1$/, '$2').trim();
    }
    if (key === 'name') name = val;
    if (key === 'description') description = val;
  }
  if (!name) warnings.push('MISSING_NAME');
  if (!description) warnings.push('MISSING_DESCRIPTION');
  return { name, description, warnings };
}

function extractRoleSummary(agentsMdContent) {
  if (!agentsMdContent) return '';
  // Lay tron muc "## Vai trò" den tieu de cap 2 ke tiep (gom ca doan, danh sach va muc ### ben trong)
  const lines = agentsMdContent.split(/\r?\n/);
  const start = lines.findIndex((l) => /^##\s+Vai trò\s*$/.test(l));
  if (start < 0) return '';
  const next = lines.findIndex((l, i) => i > start && /^##\s/.test(l));
  return lines.slice(start + 1, next < 0 ? lines.length : next).join(' ').trim().replace(/\s+/g, ' ');
}

function loadStagesIndex() {
  const warnings = [];
  const byKey = new Map();
  const raw = readText(STAGES_FILE);
  if (!raw) {
    return { byKey, warnings: ['MISSING_STAGES_JSON'], all: [] };
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return { byKey, warnings: [`INVALID_STAGES_JSON: ${err.message}`], all: [] };
  }
  const all = Array.isArray(parsed.stages) ? parsed.stages : [];
  for (const s of all) {
    if (!s.skill || !s.agent) continue;
    const key = `${s.agent}/${s.skill}`;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push({
      id: s.id,
      after: Array.isArray(s.after) ? s.after : [],
      human: s.human || null,
      human_check: s.human_check || null,
      outputs: Array.isArray(s.outputs) ? s.outputs : [],
    });
  }
  return { byKey, warnings, all };
}

function loadSystemMap() {
  const raw = readText(SYSTEM_MAP_FILE);
  if (!raw) return { data: null, warnings: ['MISSING_SYSTEM_MAP_JSON'] };
  try {
    return { data: JSON.parse(raw), warnings: [] };
  } catch (err) {
    return { data: null, warnings: [`INVALID_SYSTEM_MAP_JSON: ${err.message}`] };
  }
}

function findAssets(skillDir, stageEntries) {
  const result = [];
  const assetsDir = path.join(skillDir, 'assets');
  if (fs.existsSync(assetsDir) && fs.statSync(assetsDir).isDirectory()) {
    const entries = fs.readdirSync(assetsDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const e of entries) {
      if (e.isFile()) {
        result.push(relFromRoot(path.join(assetsDir, e.name)));
      }
    }
  }
  // Kiem tra khuon .json trong qa-system/templates/ khop voi output .json (neu co)
  if (fs.existsSync(TEMPLATES_DIR) && stageEntries.length) {
    const jsonOutputs = new Set();
    for (const st of stageEntries) {
      for (const out of st.outputs) {
        if (out.endsWith('.json')) {
          jsonOutputs.add(path.basename(out));
        }
      }
    }
    if (jsonOutputs.size > 0) {
      const walkTemplates = (dir) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
          const full = path.join(dir, e.name);
          if (e.isDirectory()) walkTemplates(full);
          else if (e.isFile() && jsonOutputs.has(e.name)) {
            const rel = relFromRoot(full);
            if (!result.includes(rel)) result.push(rel);
          }
        }
      };
      walkTemplates(TEMPLATES_DIR);
    }
  }
  return result;
}

function scanSystem() {
  const warnings = [];
  const stagesInfo = loadStagesIndex();
  const sysMapInfo = loadSystemMap();
  warnings.push(...stagesInfo.warnings, ...sysMapInfo.warnings);

  const agents = [];
  const skills = [];
  const seenSkillKeys = new Set();

  if (!fs.existsSync(QA_SYSTEM_DIR)) {
    return {
      schema_version: '1.0',
      agents: [],
      skills: [],
      budgets: { max_lines: LINE_BUDGET, max_tokens: TOKEN_BUDGET },
      warnings: [...warnings, 'MISSING_QA_SYSTEM_DIR'],
    };
  }

  const dirs = fs.readdirSync(QA_SYSTEM_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !EXCLUDED_DIRS.has(d.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const dir of dirs) {
    const agentId = dir.name;
    const agentDir = path.join(QA_SYSTEM_DIR, agentId);
    const agentsMdAbs = path.join(agentDir, 'AGENTS.md');
    const agentsMdRel = relFromRoot(agentsMdAbs);
    const agentsMdContent = readText(agentsMdAbs);
    if (agentsMdContent === null) {
      warnings.push(`MISSING_AGENTS_MD: ${agentsMdRel}`);
    }
    const roleSummary = extractRoleSummary(agentsMdContent);
    if (agentsMdContent !== null && !roleSummary) {
      warnings.push(`MISSING_ROLE_SECTION: ${agentsMdRel}`);
    }

    agents.push({
      agent_id: agentId,
      agents_md_path: agentsMdRel,
      role_summary: roleSummary,
    });

    const skillsDir = path.join(agentDir, 'skills');
    if (!fs.existsSync(skillsDir) || !fs.statSync(skillsDir).isDirectory()) continue;

    const skillDirs = fs.readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const sDir of skillDirs) {
      const skillFolder = sDir.name;
      const skillAbsDir = path.join(skillsDir, skillFolder);
      const skillMdAbs = path.join(skillAbsDir, 'SKILL.md');
      const skillMdRel = relFromRoot(skillMdAbs);
      const skillContent = readText(skillMdAbs);
      const key = `${agentId}/${skillFolder}`;
      seenSkillKeys.add(key);

      if (skillContent === null) {
        warnings.push(`MISSING_SKILL_MD: ${skillMdRel}`);
        continue;
      }

      const fm = parseFrontmatter(skillContent);
      for (const w of fm.warnings) {
        warnings.push(`${w}: ${skillMdRel}`);
      }

      const lineCount = skillContent.split(/\r?\n/).length;
      const estimatedTokens = estimateTokens(skillContent);
      const stageEntries = stagesInfo.byKey.get(key) || [];
      const assetsPath = findAssets(skillAbsDir, stageEntries);

      skills.push({
        skill_name: fm.name || skillFolder,
        folder_name: skillFolder,
        description: fm.description,
        owner_agent: agentId,
        exact_skill_path: skillMdRel,
        assets_path: assetsPath,
        stage_ids: stageEntries,
        line_count: lineCount,
        estimated_tokens: estimatedTokens,
        over_budget: lineCount > LINE_BUDGET || estimatedTokens > TOKEN_BUDGET,
      });
    }
  }

  // Kiem tra stages.json co tro sai ten skill hoac agent khong
  for (const [key, entries] of stagesInfo.byKey.entries()) {
    if (!seenSkillKeys.has(key)) {
      const ids = entries.map((e) => e.id).join(', ');
      warnings.push(`STAGES_REF_MISSING_SKILL: ${key} (stages: ${ids})`);
    }
  }

  // Kiem tra _system_map.json co khai bao skill nao thieu tren o dia khong
  if (sysMapInfo.data && sysMapInfo.data.specialized_agents) {
    for (const [mapKey, info] of Object.entries(sysMapInfo.data.specialized_agents)) {
      const agentId = mapKey.replace(/_/g, '-');
      if (EXCLUDED_DIRS.has(agentId)) continue;
      const list = Array.isArray(info.skills) ? info.skills : [];
      for (const sk of list) {
        const key = `${agentId}/${sk}`;
        if (!seenSkillKeys.has(key)) {
          warnings.push(`SYSTEM_MAP_REF_MISSING_SKILL: ${key}`);
        }
      }
    }
  }

  // Chieu nguoc lai: agent, skill co tren o dia nhung chua dang ky thi QA Leader khong dinh tuyen toi duoc
  const mapAgents = (sysMapInfo.data && sysMapInfo.data.specialized_agents) || {};
  const leadMd = readText(path.join(QA_SYSTEM_DIR, 'qa-lead', 'AGENTS.md')) || '';
  for (const a of agents) {
    if (!mapAgents[a.agent_id.replace(/-/g, '_')]) warnings.push(`AGENT_NOT_IN_SYSTEM_MAP: ${a.agent_id}`);
    if (!leadMd.includes(a.agents_md_path)) warnings.push(`AGENT_NOT_IN_QA_LEAD: ${a.agent_id}`);
  }
  for (const s of skills) {
    const info = mapAgents[s.owner_agent.replace(/-/g, '_')];
    const key = `${s.owner_agent}/${s.folder_name}`;
    if (info && !(info.skills || []).includes(s.folder_name)) warnings.push(`SKILL_NOT_IN_SYSTEM_MAP: ${key}`);
    const agentMd = readText(path.join(QA_SYSTEM_DIR, s.owner_agent, 'AGENTS.md')) || '';
    if (!agentMd.includes(`skills/${s.folder_name}/SKILL.md`)) warnings.push(`SKILL_NOT_IN_AGENTS_MD: ${key}`);
  }

  return {
    schema_version: '1.0',
    agents,
    skills,
    budgets: { max_lines: LINE_BUDGET, max_tokens: TOKEN_BUDGET },
    warnings,
  };
}

function runSelfTest() {
  const errors = [];
  const data = scanSystem();

  // 1. Schema & Type Check
  if (!Array.isArray(data.agents)) errors.push('agents must be an array');
  if (!Array.isArray(data.skills)) errors.push('skills must be an array');

  const requiredSkillFields = [
    'skill_name',
    'description',
    'owner_agent',
    'exact_skill_path',
    'assets_path',
    'stage_ids',
    'line_count',
    'estimated_tokens',
  ];

  // 2. Path Existence Check & field validation
  for (const a of data.agents) {
    if (!a.agent_id || !a.agents_md_path) {
      errors.push(`Agent missing required fields: ${JSON.stringify(a)}`);
      continue;
    }
    if (!fs.existsSync(path.join(ROOT, a.agents_md_path))) {
      errors.push(`Agent AGENTS.md not found: ${a.agents_md_path}`);
    }
  }

  for (const s of data.skills) {
    for (const f of requiredSkillFields) {
      if (!(f in s)) errors.push(`Skill ${s.exact_skill_path || '?'} missing field: ${f}`);
    }
    if (typeof s.line_count !== 'number' || s.line_count <= 0) {
      errors.push(`Invalid line_count for ${s.exact_skill_path}`);
    }
    if (typeof s.estimated_tokens !== 'number' || s.estimated_tokens <= 0) {
      errors.push(`Invalid estimated_tokens for ${s.exact_skill_path}`);
    }
    if (!fs.existsSync(path.join(ROOT, s.exact_skill_path))) {
      errors.push(`SKILL.md not found: ${s.exact_skill_path}`);
    }
    if (!Array.isArray(s.assets_path)) {
      errors.push(`assets_path must be array for ${s.exact_skill_path}`);
    } else {
      for (const ap of s.assets_path) {
        if (!fs.existsSync(path.join(ROOT, ap))) {
          errors.push(`Asset path not found: ${ap}`);
        }
      }
    }
    if (!Array.isArray(s.stage_ids)) {
      errors.push(`stage_ids must be array for ${s.exact_skill_path}`);
    }
  }

  // 3. Edge-case resilience checks for parseFrontmatter
  const emptyCheck = parseFrontmatter('');
  if (!emptyCheck.warnings.includes('EMPTY_FILE')) {
    errors.push('Edge-case failed: empty content must emit EMPTY_FILE warning');
  }
  const noFmCheck = parseFrontmatter('# Heading only\nSome text');
  if (!noFmCheck.warnings.includes('MISSING_FRONTMATTER')) {
    errors.push('Edge-case failed: missing frontmatter must emit MISSING_FRONTMATTER warning');
  }
  const validCheck = parseFrontmatter('---\nname: sample\ndescription: mo ta mau\n---\n# Body');
  if (validCheck.name !== 'sample' || validCheck.description !== 'mo ta mau' || validCheck.warnings.length !== 0) {
    errors.push('Edge-case failed: valid frontmatter parsed incorrectly');
  }

  const roleCheck = extractRoleSummary('# A\n\n## Vai trò\n\nDong 1.\n\n1. Viec 1\n### Muc con\nDong cuoi.\n\n## Khac\nBo qua');
  if (roleCheck !== 'Dong 1. 1. Viec 1 ### Muc con Dong cuoi.') {
    errors.push('Edge-case failed: role_summary must cover the whole "## Vai trò" section');
  }

  // 4. Moi canh bao cua scanSystem deu la cau hinh sai (thieu file, tro sai ten, chua dang ky) nen khong duoc PASS
  errors.push(...data.warnings);

  const passed = errors.length === 0;
  console.log(`SKILL-AUDIT SELF-TEST: ${passed ? 'PASS' : 'FAIL'}`);
  console.log(`Agents found: ${data.agents.length}`);
  console.log(`Skills found: ${data.skills.length}`);
  if (!passed) {
    console.log(`Errors (${errors.length}):`);
    for (const e of errors) console.log(`  - ${e}`);
    process.exitCode = 1;
  }
}

if (process.argv.includes('--test')) {
  runSelfTest();
} else if (process.argv.includes('--json')) {
  console.log(JSON.stringify(scanSystem(), null, 2));
} else {
  const data = scanSystem();
  console.log('SKILL AUDIT SUMMARY');
  console.log(`Agents (${data.agents.length}): ${data.agents.map((a) => a.agent_id).join(', ')}`);
  console.log(`Skills (${data.skills.length}):`);
  for (const s of data.skills) {
    const stages = s.stage_ids.map((x) => x.id).join(',') || 'none';
    const budgetFlag = s.over_budget ? ' [OVER_BUDGET]' : '';
    console.log(`  - ${s.owner_agent}/${s.skill_name} (${s.line_count} lines, ~${s.estimated_tokens} tok, stages: ${stages})${budgetFlag}`);
  }
  if (data.warnings.length > 0) {
    console.log(`Warnings (${data.warnings.length}):`);
    for (const w of data.warnings) console.log(`  - ${w}`);
  }
  console.log('\nDung --json de lay du lieu JSON, --test de chay Tool Self-Test.');
}
