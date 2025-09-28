export type UserRole = 'issuer' | 'validator' | 'analyst' | 'investor' | 'admin';

export interface User {
  id: string;
  address: string;
  role: UserRole | undefined;
  name?: string;
}

export type AssetType = 'BOND' | 'REIT';

export type AssetStatus = 'pending' | 'verified' | 'scored' | 'rejected';

export type RiskGrade = 'AAA' | 'AA' | 'A' | 'BBB' | 'BB' | 'B' | 'CCC' | 'CC' | 'C' | 'D';

export interface Asset {
  id: string;
  name: string;
  tokenAddress: string;
  assetType: AssetType;
  jurisdiction: string;
  maturity: string;
  yieldRate: number;
  backing: string;
  documents: Document[];
  status: AssetStatus;
  issuerId: string;
  validatorId?: string;
  analystId?: string;
  createdAt: Date;
  updatedAt: Date;
  metrics?: AssetMetrics;
  riskScore?: RiskScore;
}

export interface Document {
  id: string;
  name: string;
  url: string;
  type: 'kyc' | 'legal' | 'audit' | 'other';
  uploadedAt: Date;
}

export interface AssetMetrics {
  id: string;
  assetId: string;
  annualizedYield: number;
  drawdownPercentage: number;
  volatility: number;
  updatedAt: Date;
  validatorId: string;
}

export interface RiskScore {
  id: string;
  assetId: string;
  modelId: string;
  grade: RiskGrade;
  score: number;
  breakdown: {
    yieldScore: number;
    volatilityScore: number;
    jurisdictionScore: number;
    backingScore: number;
  };
  createdAt: Date;
  analystId: string;
}

export interface ScoringModel {
  id: string;
  name: string;
  description: string;
  version: string;
  createdBy: string;
  createdAt: Date;
  active: boolean;
}