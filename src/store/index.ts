import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Asset, RiskScore, ScoringModel, User, UserRole, AssetStatus } from '../types';
import { generateMockAssets, generateMockModels } from '../utils/mockData';

// Phase 2: Enhanced Analytics Types
interface TimeSeriesDataPoint {
  timestamp: number;
  value: number;
  volume?: number;
  volatility?: number;
}

interface CorrelationData {
  assetPair: [string, string];
  correlation: number;
  timeframe: string;
}

interface PerformanceMetrics {
  assetId: string;
  returns: {
    daily: number;
    weekly: number;
    monthly: number;
    yearly: number;
  };
  volatility: number;
  sharpeRatio: number;
  maxDrawdown: number;
  lastUpdated: number;
}

interface ComplianceStatus {
  assetId: string;
  kycComplete: boolean;
  amlVerified: boolean;
  regulatoryApproval: string;
  lastAudit: number;
  issues: string[];
}

// Phase 2 Week 3: Compliance & Security Types
interface OnboardingProgress {
  userId: string;
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  personalInfoComplete: boolean;
  roleSelectionComplete: boolean;
  educationComplete: boolean;
  securitySetupComplete: boolean;
  kycComplete: boolean;
  onboardingComplete: boolean;
  lastUpdated: number;
}

interface SecurityAlert {
  id: string;
  type: 'suspicious_activity' | 'failed_login' | 'unusual_transaction' | 'data_breach' | 'anomaly_detected';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  timestamp: string;
  userId?: string;
  source: string;
  status: 'active' | 'investigating' | 'resolved' | 'false_positive';
  actions?: string[];
}

interface SecurityMetrics {
  activeThreats: number;
  failedLogins: number;
  anomaliesDetected: number;
  overallRiskScore: number;
  activeSessions: number;
  highRiskSessions: number;
  lastUpdated: number;
}

interface DisputeRecord {
  id: string;
  title: string;
  description: string;
  category: 'asset_valuation' | 'validator_conduct' | 'system_error' | 'fraud_allegation' | 'technical_issue';
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'submitted' | 'under_review' | 'investigation' | 'arbitration' | 'resolved' | 'rejected';
  submittedBy: string;
  relatedAssetId?: string;
  relatedValidatorId?: string;
  createdAt: string;
  updatedAt: string;
  evidenceCount: number;
  commentCount: number;
  stakeholderCount: number;
}

interface AppState {
  isAuthenticated: boolean;
  user: User | null;
  walletAddress: string | null;
  hasExplicitlyLoggedOut: boolean; // Track if user has explicitly logged out
  assets: Asset[];
  models: ScoringModel[];
  
  // Web3 state
  isConnecting: boolean;
  connectionError: string | null;
  isWalletLocked: boolean;
  
  // Phase 2: Analytics State
  timeSeriesData: Record<string, TimeSeriesDataPoint[]>;
  correlationMatrix: CorrelationData[];
  performanceMetrics: Record<string, PerformanceMetrics>;
  complianceStatuses: Record<string, ComplianceStatus>;
  analyticsLoading: boolean;
  
  // Phase 2 Week 3: Compliance & Security State
  onboardingProgress: Record<string, OnboardingProgress>;
  securityAlerts: SecurityAlert[];
  securityMetrics: SecurityMetrics;
  disputes: DisputeRecord[];
  securityLoading: boolean;
  
  // Actions
  setWalletAddress: (address: string | null) => void;
  setRole: (role: UserRole) => void;
  clearLogoutFlag: () => void; // Clear the logout flag when user explicitly connects
  logout: () => void;
  setWalletLocked: (locked: boolean) => void;
  addAsset: (asset: Asset) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  addRiskScore: (assetId: string, riskScore: RiskScore) => void;
  addScoringModel: (model: ScoringModel) => void;
  verifyAsset: (assetId: string, validatorId: string, metrics: Asset['metrics']) => void;
  setConnecting: (connecting: boolean) => void;
  setConnectionError: (error: string | null) => void;
  
  // Phase 2: Analytics Actions
  updateTimeSeriesData: (assetId: string, data: TimeSeriesDataPoint[]) => void;
  updateCorrelationMatrix: (correlations: CorrelationData[]) => void;
  updatePerformanceMetrics: (assetId: string, metrics: PerformanceMetrics) => void;
  updateComplianceStatus: (assetId: string, status: ComplianceStatus) => void;
  setAnalyticsLoading: (loading: boolean) => void;
  
  // Phase 2 Week 3: Compliance & Security Actions
  updateOnboardingProgress: (userId: string, progress: Partial<OnboardingProgress>) => void;
  addSecurityAlert: (alert: SecurityAlert) => void;
  updateSecurityAlert: (alertId: string, updates: Partial<SecurityAlert>) => void;
  updateSecurityMetrics: (metrics: Partial<SecurityMetrics>) => void;
  addDispute: (dispute: DisputeRecord) => void;
  updateDispute: (disputeId: string, updates: Partial<DisputeRecord>) => void;
  setSecurityLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      walletAddress: null,
      hasExplicitlyLoggedOut: false,
      assets: [], // No dummy assets - only real blockchain assets 1 and 2 will be shown
      models: generateMockModels(),
      isConnecting: false,
      connectionError: null,
      isWalletLocked: false,
      
      // Phase 2: Analytics State Initialization
      timeSeriesData: {},
      correlationMatrix: [],
      performanceMetrics: {},
      complianceStatuses: {},
      analyticsLoading: false,
      
      // Phase 2 Week 3: Compliance & Security State Initialization
      onboardingProgress: {},
      securityAlerts: [],
      securityMetrics: {
        activeThreats: 0,
        failedLogins: 0,
        anomaliesDetected: 0,
        overallRiskScore: 50,
        activeSessions: 0,
        highRiskSessions: 0,
        lastUpdated: Date.now(),
      },
      disputes: [],
      securityLoading: false,
      
      setWalletAddress: (address: string | null) => set(state => {
        // If address is null (disconnected), mark wallet as locked but keep user session
        if (!address) {
          return {
            walletAddress: null,
            isWalletLocked: true,
            // Keep user authenticated and their session
            isAuthenticated: state.isAuthenticated,
            user: state.user,
          };
        }
        
        // If address exists, unlock wallet and maintain or create user
        const newUser = state.user?.address === address 
          ? state.user // Keep existing user if same address
          : {
              id: `user-${Date.now()}`,
              address,
              role: undefined, // No role initially, will be set by role selection
            } as User;
            
        return {
          walletAddress: address,
          isWalletLocked: false,
          isAuthenticated: !!newUser?.role, // Only authenticate if role is set
          user: newUser,
        };
      }),
      
      setRole: (role: UserRole) => set(state => {
        console.log('Store: setRole called with role:', role);
        console.log('Store: Current user before role set:', state.user);
        console.log('Store: Current address:', state.walletAddress);
        console.log('Store: Current authentication state:', state.isAuthenticated);
        
        // If no user exists but we have an address, create a user
        let updatedUser = state.user;
        if (!updatedUser && state.walletAddress) {
          console.log('Store: Creating new user for role assignment');
          updatedUser = {
            id: `user-${Date.now()}`,
            address: state.walletAddress,
            role: role,
          } as User;
        } else if (updatedUser) {
          console.log('Store: Updating existing user role');
          updatedUser = { ...updatedUser, role };
        }
        
        const newState = {
          user: updatedUser,
          isAuthenticated: !!(updatedUser && role), // Set authenticated when role is assigned
        };
        
        console.log('Store: Role set complete. New state:', newState);
        console.log('Store: User after role set:', updatedUser);
        console.log('Store: Authentication after role set:', newState.isAuthenticated);
        
        if (role === 'admin') {
          console.log('🔥 Admin role set in store! User should be authenticated now.');
          console.log('🔥 Admin user object:', updatedUser);
        }
        
        return newState;
      }),
      
      logout: () => {
        console.log('Store: Starting logout process...');
        
        // Clear role detection cache on logout
        try {
          const keys = Object.keys(localStorage);
          keys.forEach(key => {
            if (key.startsWith('role_detection_')) {
              localStorage.removeItem(key);
            }
          });
          console.log('Store: Cleared role detection cache');
        } catch (error) {
          console.warn('Failed to clear role detection cache on logout:', error);
        }
        
        // First, reset the state to logged out values
        set({
          isAuthenticated: false,
          user: null,
          walletAddress: null,
          hasExplicitlyLoggedOut: true, // Mark that user has explicitly logged out
          connectionError: null,
          isWalletLocked: false,
          // Reset all other state to initial values
          assets: [],
          models: [],
          isConnecting: false,
          // Reset analytics data
          timeSeriesData: {},
          correlationMatrix: [],
          performanceMetrics: {},
          complianceStatuses: {},
          analyticsLoading: false,
          // Reset compliance & security data
          onboardingProgress: {},
          securityAlerts: [],
          securityMetrics: {
            activeThreats: 0,
            failedLogins: 0,
            anomaliesDetected: 0,
            overallRiskScore: 50,
            activeSessions: 0,
            highRiskSessions: 0,
            lastUpdated: Date.now(),
          },
          disputes: [],
          securityLoading: false,
        });
        
        // Then, clear the persisted store data after a small delay
        // This ensures the state is set first, then we clear persistence
        setTimeout(() => {
          try {
            localStorage.removeItem('rwa-scoring-app');
            console.log('Store: Cleared persisted store data');
          } catch (error) {
            console.warn('Failed to clear persisted store data:', error);
          }
        }, 10);
        
        console.log('Store: Logout complete');
      },
      
      clearLogoutFlag: () => set({
        hasExplicitlyLoggedOut: false,
      }),
      
      setWalletLocked: (locked: boolean) => set({
        isWalletLocked: locked,
      }),
      
      setConnecting: (connecting: boolean) => set({
        isConnecting: connecting,
        connectionError: connecting ? null : undefined,
      }),
      
      setConnectionError: (error: string | null) => set({
        connectionError: error,
        isConnecting: false,
      }),
      
      addAsset: (asset: Asset) => set(state => ({
        assets: [...state.assets, asset],
      })),
      
      updateAsset: (id: string, updates: Partial<Asset>) => set(state => ({
        assets: state.assets.map(asset =>
          asset.id === id ? { ...asset, ...updates } : asset
        ),
      })),
      
      addRiskScore: (assetId: string, riskScore: RiskScore) => set(state => {
        const updatedAssets = state.assets.map(asset => {
          if (asset.id === assetId) {
            return {
              ...asset,
              status: 'scored' as AssetStatus,
              riskScore,
              analystId: riskScore.analystId,
            };
          }
          return asset;
        });
        
        return { assets: updatedAssets };
      }),
      
      verifyAsset: (assetId: string, validatorId: string, metrics) => set(state => {
        const updatedAssets = state.assets.map(asset => {
          if (asset.id === assetId) {
            return {
              ...asset,
              status: 'verified' as AssetStatus,
              validatorId,
              metrics,
              updatedAt: new Date(),
            };
          }
          return asset;
        });
        
        return { assets: updatedAssets };
      }),
      
      addScoringModel: (model: ScoringModel) => set(state => ({
        models: [...state.models, model],
      })),
      
      // Phase 2: Analytics Actions
      updateTimeSeriesData: (assetId: string, data: TimeSeriesDataPoint[]) => set(state => ({
        timeSeriesData: {
          ...state.timeSeriesData,
          [assetId]: data,
        },
      })),
      updateCorrelationMatrix: (correlations: CorrelationData[]) => set({
        correlationMatrix: correlations,
      }),
      updatePerformanceMetrics: (assetId: string, metrics: PerformanceMetrics) => set(state => ({
        performanceMetrics: {
          ...state.performanceMetrics,
          [assetId]: metrics,
        },
      })),
      updateComplianceStatus: (assetId: string, status: ComplianceStatus) => set(state => ({
        complianceStatuses: {
          ...state.complianceStatuses,
          [assetId]: status,
        },
      })),
      setAnalyticsLoading: (loading: boolean) => set({
        analyticsLoading: loading,
      }),
      
      // Phase 2 Week 3: Compliance & Security Actions
      updateOnboardingProgress: (userId: string, progress: Partial<OnboardingProgress>) => set(state => ({
        onboardingProgress: {
          ...state.onboardingProgress,
          [userId]: {
            ...state.onboardingProgress[userId],
            ...progress,
            lastUpdated: Date.now(),
          },
        },
      })),
      
      addSecurityAlert: (alert: SecurityAlert) => set(state => ({
        securityAlerts: [alert, ...state.securityAlerts],
      })),
      
      updateSecurityAlert: (alertId: string, updates: Partial<SecurityAlert>) => set(state => ({
        securityAlerts: state.securityAlerts.map(alert =>
          alert.id === alertId ? { ...alert, ...updates } : alert
        ),
      })),
      
      updateSecurityMetrics: (metrics: Partial<SecurityMetrics>) => set(state => ({
        securityMetrics: {
          ...state.securityMetrics,
          ...metrics,
          lastUpdated: Date.now(),
        },
      })),
      
      addDispute: (dispute: DisputeRecord) => set(state => ({
        disputes: [dispute, ...state.disputes],
      })),
      
      updateDispute: (disputeId: string, updates: Partial<DisputeRecord>) => set(state => ({
        disputes: state.disputes.map(dispute =>
          dispute.id === disputeId ? { ...dispute, ...updates } : dispute
        ),
      })),
      
      setSecurityLoading: (loading: boolean) => set({
        securityLoading: loading,
      }),
    }),
    {
      name: 'rwa-scoring-app',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        walletAddress: state.walletAddress, // Persist wallet address
        hasExplicitlyLoggedOut: state.hasExplicitlyLoggedOut, // Persist logout flag
      }),
      // Add migration version for future updates
      version: 1,
    }
  )
);