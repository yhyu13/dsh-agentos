// Deterministic generator for experts/registry.generated.json
// Reads vendored packages under experts/builtin/<id>/.codebuddy-plugin/plugin.json
// and emits a stable, sorted registry. Re-run after any vendor change; never hand-edit output.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const builtinDir = join(root, 'experts', 'builtin');
const outPath = join(root, 'experts', 'registry.generated.json');

function sha256(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

// Four user-facing packages (Spec 004 v2). Research lives inside Working.
const PACKAGE_OF = {
  // A: OPC 全能 (创业、副业、接单)
  'opc-team': 'opc',
  'freelance-broker': 'opc',
  'content-monetization-team': 'opc',
  // B: 工作 (白领、蓝领、管理；含 Research 子能力)
  'code-review-expert': 'working',
  'senior-project-manager': 'working',
  'job-companion-team': 'working',
  'hr-operations-team': 'working',
  'product-strategy-team': 'working',
  'resume-assistant': 'working',
  'blue-collar-coach': 'working',
  'deep-research': 'working',
  'gpt-researcher-team': 'working',
  'paper-reviewer': 'working',
  // C: 娱乐 (游戏、音乐、影视)
  'game-designer': 'entertainment',
  'game-development-studio': 'entertainment',
  'music-composer': 'entertainment',
  'film-screenwriter': 'entertainment',
  'promo-creator-team': 'entertainment',
  'video-gen-team': 'entertainment',
  // D: 生活 (宠物、旅游、购物、婚恋、健康)
  'pet-care-butler': 'life',
  'shopping-advisor': 'life',
  'romance-advisor': 'life',
  'wedding-planner': 'life',
  'personal-fitness-coach': 'life',
  // Cross-package router team
  'four-domain-council': 'opc',
};

const entries = [];
for (const id of readdirSync(builtinDir).sort()) {
  const dir = join(builtinDir, id);
  const pj = join(dir, '.codebuddy-plugin', 'plugin.json');
  if (!existsSync(pj)) {
    throw new Error(`vendored package missing plugin.json: ${id}`);
  }
  const j = JSON.parse(readFileSync(pj, 'utf8'));
  const expertType = j.expertType ?? 'agent';
  const entry = {
    id,
    name: j.name ?? id,
    expertType,
    categoryId: j.categoryId ?? 'UNKNOWN',
    displayName: j.displayName ?? {},
    profession: j.profession ?? {},
    agentName: j.agentName ?? id,
    version: j.version ?? 'ABSENT',
    license: j.license ?? 'ABSENT',
    sha256PluginJson: sha256(pj),
    package: PACKAGE_OF[id] ?? 'UNKNOWN',
    tierHint: expertType === 'team' ? 'L3' : 'L2',
    source: id === 'four-domain-council' || PACKAGE_OF[id] && ['blue-collar-coach','film-screenwriter','freelance-broker','music-composer','paper-reviewer','pet-care-butler','romance-advisor','shopping-advisor','wedding-planner'].includes(id)
      ? 'self-built'
      : 'workbuddy-cos',
  };
  if (expertType === 'team') {
    entry.leadAgent = j.teamInfo?.leadAgent ?? j.agentName ?? id;
    entry.memberAgents = j.teamInfo?.memberAgents ?? [];
  }
  // Self-built avatars are verified 512x512 but ~1.5KB procedural placeholders.
  if (entry.source === 'self-built') {
    entry.avatar = 'placeholder';
  }
  entries.push(entry);
}

entries.sort((a, b) => a.id.localeCompare(b.id));

const registry = {
  generatedBy: 'scripts/gen-expert-registry.mjs',
  note: 'DO NOT EDIT BY HAND. Regenerate after vendor changes.',
  count: entries.length,
  experts: entries,
};

writeFileSync(outPath, JSON.stringify(registry, null, 2) + '\n', 'utf8');
console.log(`wrote ${outPath} count=${entries.length}`);
for (const e of entries) {
  console.log(`${e.id}\t${e.expertType}\t${e.package}\t${e.tierHint}\t${e.license}\t${e.sha256PluginJson.slice(0, 12)}`);
}
