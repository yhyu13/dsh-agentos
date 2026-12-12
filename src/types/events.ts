/**
 * DSH Kernel & Session Event Types
 * Adheres to: Model-visible means logged
 */

export interface SessionEvent {
  id: string;
  sessionId: string;
  timestamp: number;
  type: 
    | 'user/message' 
    | 'agent/request' 
    | 'agent/step' 
    | 'agent/pre-step'
    | 'tools/pre-execute' 
    | 'tools/call' 
    | 'tools/result' 
    | 'council/blind-review'
    | 'council/blocker-convergence'
    | 'council/resolution'
    | 'council/veto'
    | 'council/budget-exceeded';
  payload: Record<string, unknown>;
}

export interface PreStepDecision {
  kind: 'accept' | 'reject' | 'modify';
  reason?: string;
  violations?: string[];
  injectedPrompt?: string;
}

export interface SycophancyAuditResult {
  hasSycophancy: boolean;
  forbiddenPhrasesFound: string[];
  hiddenAssumptions: string[];
  falsifiableCounterExamples: string[];
}

export interface EvidenceAuditResult {
  hasUnverifiedClaim: boolean;
  missingEvidenceReason?: string;
  verdict: 'accept' | 'reject';
}
