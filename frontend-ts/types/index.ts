// Token types
export interface TokenInfo {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: string;
  cap: string;
  paused: boolean;
}

// Tokenomics types
export interface TokenDistribution {
  name: string;
  percentage: number;
}

export interface Tokenomics {
  totalSupply: string;
  maxSupply: string;
  distribution: TokenDistribution[];
}

// Roadmap types
export interface RoadmapPhase {
  phase: string;
  milestones: string[];
}

// Feature types
export interface Feature {
  name: string;
  description: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

// Transaction status types
export interface TransactionStatus {
  type: 'success' | 'error' | '';
  message: string;
}

// Staking types
export interface StakingInfo {
  stakedAmount: string;
  pendingRewards: string;
  timeUntilUnlock: number;
  totalRewardsClaimed: string;
}

// Vesting types
export interface VestingSchedule {
  id: string;
  beneficiary: string;
  start: number;
  cliff: number;
  duration: number;
  slicePeriodSeconds: number;
  amountTotal: string;
  released: string;
  revocable: boolean;
  revoked: boolean;
}

// Governance types
export interface Proposal {
  id: number;
  title: string;
  description: string;
  proposer: string;
  status: 'active' | 'passed' | 'rejected' | 'pending';
  forVotes: string;
  againstVotes: string;
  startBlock: number;
  endBlock: number;
  executed: boolean;
}
