/**
 * L4 Enterprise Council Bus: Cross-organization dispatch, veto & cost circuit breaker
 */

export interface CouncilProposal {
  id: string;
  sourceDept: string;
  title: string;
  content: string;
}

export interface CouncilVote {
  dept: string;
  role: 'BUSINESS' | 'TECH' | 'COMPLIANCE';
  hasVetoPower: boolean;
  decision: 'APPROVE' | 'REJECT' | 'VETO';
  reason: string;
}

export interface CouncilExecutionResult {
  proposalId: string;
  status: 'APPROVED' | 'VETOED' | 'BUDGET_EXCEEDED';
  vetoedBy?: string;
  vetoReason?: string;
  tokensConsumed: number;
  auditTrail: string[];
}

export class CouncilBus {
  private tokenBudgetLimit: number = 50000;
  private currentTokens: number = 0;

  constructor(options?: { tokenBudgetLimit?: number }) {
    if (options?.tokenBudgetLimit) {
      this.tokenBudgetLimit = options.tokenBudgetLimit;
    }
  }

  public recordTokenUsage(tokens: number): boolean {
    this.currentTokens += tokens;
    return this.currentTokens <= this.tokenBudgetLimit;
  }

  public getTokensConsumed(): number {
    return this.currentTokens;
  }

  public evaluateProposal(
    proposal: CouncilProposal,
    votes: CouncilVote[],
    simulatedTokens: number = 12000
  ): CouncilExecutionResult {
    const auditTrail: string[] = [
      `[PROPOSAL_SUBMITTED] 提案 ${proposal.id}: "${proposal.title}" 来自 ${proposal.sourceDept}`
    ];

    // 1. Check budget circuit breaker
    const withinBudget = this.recordTokenUsage(simulatedTokens);
    if (!withinBudget) {
      auditTrail.push(`[BUDGET_CIRCUIT_BREAKER] 达到代币消耗上限 ${this.tokenBudgetLimit} tokens (当前: ${this.currentTokens})`);
      return {
        proposalId: proposal.id,
        status: 'BUDGET_EXCEEDED',
        tokensConsumed: this.currentTokens,
        auditTrail
      };
    }

    // 2. Check one-vote veto from compliance/risk
    for (const vote of votes) {
      auditTrail.push(`[VOTE_CAST] 部门 ${vote.dept} (${vote.role}) 投票: ${vote.decision} - ${vote.reason}`);
      if (vote.hasVetoPower && vote.decision === 'VETO') {
        auditTrail.push(`[VETO_TRIGGERED] 部门 ${vote.dept} 触发一票否决权！后续评估立即阻断。`);
        return {
          proposalId: proposal.id,
          status: 'VETOED',
          vetoedBy: vote.dept,
          vetoReason: vote.reason,
          tokensConsumed: this.currentTokens,
          auditTrail
        };
      }
    }

    auditTrail.push(`[COUNCIL_APPROVED] 提案获得议事会批准`);
    return {
      proposalId: proposal.id,
      status: 'APPROVED',
      tokensConsumed: this.currentTokens,
      auditTrail
    };
  }
}
