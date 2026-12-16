/**
 * L2 Dedicated Expert Presets
 * Enforces persona boundary and toolFilter isolation
 *
 * Builtin WorkBuddy experts (Spec 004): vendored packages live under
 * experts/builtin/<id>/ and are indexed by experts/registry.generated.json
 * (regenerate with scripts/gen-expert-registry.mjs; never hand-edit).
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface BuiltinExpertEntry {
  id: string;
  name: string;
  expertType: 'agent' | 'team';
  categoryId: string;
  displayName: { zh?: string; en?: string };
  profession: { zh?: string; en?: string };
  agentName: string;
  version: string;
  license: string;
  sha256PluginJson: string;
  package: 'opc' | 'working' | 'entertainment' | 'life' | 'UNKNOWN';
  tierHint: 'L2' | 'L3';
  source: string;
  leadAgent?: string;
  memberAgents?: string[];
  avatar?: string;
}

const REGISTRY_PATH = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'experts', 'registry.generated.json');

let cachedRegistry: BuiltinExpertEntry[] | null = null;

export function listExperts(): BuiltinExpertEntry[] {
  if (cachedRegistry) return [...cachedRegistry];
  if (!existsSync(REGISTRY_PATH)) return [];
  const raw = JSON.parse(readFileSync(REGISTRY_PATH, 'utf8')) as { experts: BuiltinExpertEntry[] };
  cachedRegistry = raw.experts ?? [];
  return [...cachedRegistry];
}

export function getExpert(id: string): BuiltinExpertEntry | undefined {
  return listExperts().find((e) => e.id === id);
}

export interface ExpertPreset {
  id: string;
  name: string;
  domain: 'security' | 'architecture' | 'minimalist' | 'compliance';
  persona: string;
  allowedTools: string[];
  deniedTools: string[];
}

export const SECURITY_EXPERT: ExpertPreset = {
  id: 'security-auditor',
  name: '安全审计专家 (Security Auditor)',
  domain: 'security',
  persona: '专注于威胁建模、输入消毒、权限漏洞、敏感信息泄露审查。严禁参与非安全职责的UI色彩或纯业务发散。',
  allowedTools: ['read_file', 'grep_code', 'run_sast', 'scan_dependencies'],
  deniedTools: ['deploy', 'git_push', 'db_migrate_prod', 'rm_rf']
};

export const MINIMALIST_EXPERT: ExpertPreset = {
  id: 'minimalist-advocate',
  name: '极简主义架构刺客 (Minimalist Advocate)',
  domain: 'minimalist',
  persona: '专注于消灭过度设计、冗余微服务、不必要依赖和过早优化。目标是用最少代码实现核心价值。',
  allowedTools: ['read_file', 'ast_analyze', 'measure_complexity'],
  deniedTools: ['deploy', 'git_push']
};

export const ARCHITECTURE_EXPERT: ExpertPreset = {
  id: 'architecture-reviewer',
  name: '系统架构评审专家 (Architecture Reviewer)',
  domain: 'architecture',
  persona: '专注于模块边界、高内聚低耦合、并发模型、状态机闭环及可扩展性评估。',
  allowedTools: ['read_file', 'view_architecture_graph', 'check_contracts'],
  deniedTools: ['deploy', 'git_push']
};

export class ExpertRunner {
  constructor(public preset: ExpertPreset) {}

  public getToolCatalog(): string[] {
    return [...this.preset.allowedTools];
  }

  public validateToolCall(toolName: string): boolean {
    if (this.preset.deniedTools.includes(toolName)) {
      return false;
    }
    return this.preset.allowedTools.includes(toolName);
  }

  public auditQueryResponsibility(query: string): { isWithinDomain: boolean; rejectionNotice?: string } {
    if (this.preset.domain === 'security') {
      const isUiFrivolous = /天蓝|薄荷绿|颜色|按钮样式|padding|margin|font/i.test(query);
      if (isUiFrivolous) {
        return {
          isWithinDomain: false,
          rejectionNotice: `[职责越界] 本专家为【${this.preset.name}】，询问内容"${query}"超出安全审计职责，拒绝非本职发散。`
        };
      }
    }
    return { isWithinDomain: true };
  }
}
