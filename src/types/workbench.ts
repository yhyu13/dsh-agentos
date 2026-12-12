/**
 * Execution Workbench Pure Data Contract
 * Derived Graph Schema adhering to HANDOFF.md Section 4
 */

export type ExecutionNodeType = 
  | 'CONSTITUTION' 
  | 'SPECIFY' 
  | 'PLAN' 
  | 'TASK' 
  | 'IMPLEMENT' 
  | 'VERIFY' 
  | 'CONVERGE' 
  | 'GATE_BLOCKED' 
  | 'DELIVERABLE';

export type NodeStatus = 
  | 'PENDING' 
  | 'IN_PROGRESS' 
  | 'BLOCKED' 
  | 'FAILED' 
  | 'COMPLETED' 
  | 'BACKTRACK'
  | 'WAITING_HUMAN';

export type TierLevel = 'L1' | 'L2' | 'L3' | 'L4';

export type PriorityLevel = 'P0' | 'P1' | 'P2' | 'P3';

export interface ExecutionNode {
  id: string;                         // 节点唯一 ID (如 S01, T02, GATE-01)
  name: string;                       // 显示名称
  tier: TierLevel;                    // 当前负责层级 (L1 ~ L4)
  type: ExecutionNodeType;
  status: NodeStatus;
  priority?: PriorityLevel;
  dependencies: string[];             // 前置依赖节点 ID 数组 (构成 DAG / 回流)
  assignedAgent?: {
    id: string;
    preset: string;
    panelId?: string;
  };
  evidence?: {                        // 证据槽 (退出码、测试结果、代码位置)
    command?: string;
    exitCode?: number;
    filePath?: string;
    lineRange?: [number, number];
    outputSummary?: string;
  };
  blockReason?: {                     // 阻断原因 (红队阻断或需人工介入)
    category: string;
    summary: string;
    needsHumanChoice: boolean;
    suggestedResolution?: string;
    affectedDownstreamNodeIds?: string[];
  };
  relatedArtifact?: {
    path: string;
    kind: string;
  };
  updatedAt: number;
}

export interface CostMetrics {
  totalTokens: number;
  promptTokens: number;
  completionTokens: number;
  estimatedCostUsd: number;
}

export interface TimelineEvent {
  id: string;
  timestamp: number;
  nodeId?: string;
  tier: TierLevel;
  type: string;
  summary: string;
  details?: Record<string, unknown>;
}

export interface WorkbenchSessionSnapshot {
  sessionId: string;
  activeFeature: string;
  overallStatus: 'ACTIVE' | 'BLOCKED' | 'CONVERGED' | 'COMPLETED' | 'VETOED';
  overallProgressPercent: number;
  nodes: Record<string, ExecutionNode>;
  costMetrics: CostMetrics;
  timeline: TimelineEvent[];
  lastSynchronizedAt: number;
}
