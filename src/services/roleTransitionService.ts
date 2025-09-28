import { useCallback } from 'react';
import { UserRole } from '../types';
import { roleDetectionService } from './roleDetectionService';
import { registrationTrackingService } from './registrationTrackingService';

export interface RoleTransition {
  from: UserRole | null;
  to: UserRole;
  timestamp: Date;
  transactionHash?: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface RoleTransitionService {
  /**
   * Record a role transition
   */
  recordTransition(address: string, transition: Omit<RoleTransition, 'timestamp'>): void;

  /**
   * Get transition history for an address
   */
  getTransitionHistory(address: string): RoleTransition[];

  /**
   * Check if a role transition is in progress
   */
  isTransitionPending(address: string): boolean;

  /**
   * Update transition status
   */
  updateTransitionStatus(address: string, transactionHash: string, status: RoleTransition['status']): void;

  /**
   * Clear transition history
   */
  clearHistory(address: string): void;

  /**
   * Get expected role after pending transition
   */
  getExpectedRole(address: string): UserRole | null;
}

class RoleTransitionServiceImpl implements RoleTransitionService {
  private transitions: Map<string, RoleTransition[]> = new Map();

  recordTransition(address: string, transition: Omit<RoleTransition, 'timestamp'>): void {
    if (!address) return;
    const addr = address.toLowerCase();
    const fullTransition: RoleTransition = {
      ...transition,
      timestamp: new Date()
    };
    const existing = this.transitions.get(addr) || [];
    existing.push(fullTransition);
    this.transitions.set(addr, existing);
    this.saveToStorage();
  }

  getTransitionHistory(address: string): RoleTransition[] {
    return this.transitions.get(address.toLowerCase()) || [];
  }

  isTransitionPending(address: string): boolean {
    const history = this.getTransitionHistory(address);
    return history.some(t => t.status === 'pending');
  }

  updateTransitionStatus(
    address: string, 
    transactionHash: string, 
    status: RoleTransition['status']
  ): void {
    const history = this.getTransitionHistory(address);
    const transition = history.find(t => t.transactionHash === transactionHash);
    
    if (transition) {
      transition.status = status;
      this.transitions.set(address.toLowerCase(), history);
      this.saveToStorage();
    }
  }

  clearHistory(address: string): void {
    this.transitions.delete(address.toLowerCase());
    this.saveToStorage();
  }

  getExpectedRole(address: string): UserRole | null {
    const history = this.getTransitionHistory(address);
    const pendingTransition = history.find(t => t.status === 'pending');
    return pendingTransition?.to || null;
  }

  /**
   * Handle successful registration completion
   */
  async handleRegistrationSuccess(
    address: string,
    role: UserRole,
    transactionHash: string
  ): Promise<void> {
    // Update transition status
    this.updateTransitionStatus(address, transactionHash, 'completed');

    // Update registration tracking
    const existing = registrationTrackingService.getRegistrationStatus(address, role);
    if (existing) {
      registrationTrackingService.updateRegistrationStatus(address, {
        ...existing,
        status: 'approved',
        approvalDate: new Date(),
        transactionHash
      });
    }

    // Refresh role detection
    await roleDetectionService.refreshUserRole(address);
  }

  /**
   * Handle failed registration
   */
  handleRegistrationFailure(
    address: string,
    transactionHash: string,
    error: string
  ): void {
    this.updateTransitionStatus(address, transactionHash, 'failed');
    
    // You could also log this error or send to analytics
    console.error('Registration failed:', { address, transactionHash, error });
  }

  /**
   * Start role transition tracking
   */
  startRoleTransition(
    address: string,
    fromRole: UserRole | null,
    toRole: UserRole,
    transactionHash?: string
  ): void {
    this.recordTransition(address, {
      from: fromRole,
      to: toRole,
      transactionHash,
      status: 'pending'
    });
  }

  /**
   * Get role transition analytics
   */
  getTransitionAnalytics(address: string): {
    totalTransitions: number;
    successfulTransitions: number;
    failedTransitions: number;
    pendingTransitions: number;
    lastTransition?: RoleTransition;
  } {
    const history = this.getTransitionHistory(address);
    
    return {
      totalTransitions: history.length,
      successfulTransitions: history.filter(t => t.status === 'completed').length,
      failedTransitions: history.filter(t => t.status === 'failed').length,
      pendingTransitions: history.filter(t => t.status === 'pending').length,
      lastTransition: history[history.length - 1]
    };
  }

  private saveToStorage(): void {
    try {
      const data = Object.fromEntries(this.transitions);
      localStorage.setItem('role_transitions', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save role transitions to storage:', error);
    }
  }

  private loadFromStorage(): void {
    try {
      const data = localStorage.getItem('role_transitions');
      if (data) {
        const parsed = JSON.parse(data);
        this.transitions = new Map(Object.entries(parsed));
      }
    } catch (error) {
      console.error('Failed to load role transitions from storage:', error);
    }
  }

  constructor() {
    this.loadFromStorage();
  }
}

export const roleTransitionService = new RoleTransitionServiceImpl();

/**
 * React hook for role transitions
 */
export const useRoleTransitions = (address?: string) => {
  const currentAddress = address || null;
  
  console.log('🎭 useRoleTransitions: Initialized with address:', {
    inputAddress: address,
    currentAddress,
    isNull: currentAddress === null,
    isUndefined: currentAddress === undefined
  });

  const recordTransition = (transition: Omit<RoleTransition, 'timestamp'>) => {
    if (!currentAddress) return;
    roleTransitionService.recordTransition(currentAddress, transition);
  };

  const getHistory = () => {
    if (!currentAddress) return [];
    return roleTransitionService.getTransitionHistory(currentAddress);
  };

  const isPending = () => {
    if (!currentAddress) return false;
    return roleTransitionService.isTransitionPending(currentAddress);
  };

  const getExpected = () => {
    if (!currentAddress) return null;
    return roleTransitionService.getExpectedRole(currentAddress);
  };

  const getAnalytics = () => {
    if (!currentAddress) {
      return {
        totalTransitions: 0,
        successfulTransitions: 0,
        failedTransitions: 0,
        pendingTransitions: 0
      };
    }
    return roleTransitionService.getTransitionAnalytics(currentAddress);
  };

  const startTransition = (fromRole: UserRole | null, toRole: UserRole, transactionHash?: string) => {
    if (!currentAddress) return;
    roleTransitionService.startRoleTransition(currentAddress, fromRole, toRole, transactionHash);
  };

  /**
   * Contract-driven persona journey helpers
   */
  const isIssuerPendingApproval = async () => {
    if (!currentAddress) return false;
    console.log('🏢 Checking if issuer is pending approval...');
    const issuer = await roleDetectionService.checkIsIssuer(currentAddress);
    const result = issuer && issuer.isRegistered && !issuer.isVerified;
    console.log('🏢 isIssuerPendingApproval result:', {
      issuer,
      isRegistered: issuer?.isRegistered,
      isVerified: issuer?.isVerified,
      finalResult: result
    });
    return result;
  };

  const isIssuerVerified = async () => {
    if (!currentAddress) return false;
    console.log('🏢 Checking if issuer is verified...');
    const issuer = await roleDetectionService.checkIsIssuer(currentAddress);
    const result = issuer && issuer.isRegistered && issuer.isVerified;
    console.log('🏢 isIssuerVerified result:', {
      issuer,
      isRegistered: issuer?.isRegistered,
      isVerified: issuer?.isVerified,
      finalResult: result
    });
    return result;
  };

  const isValidatorPendingApproval = async () => {
    if (!currentAddress) return false;
    const validator = await roleDetectionService.checkIsValidator(currentAddress);
    return validator && !validator.isActive;
  };

  const isValidatorActive = async () => {
    if (!currentAddress) return false;
    const validator = await roleDetectionService.checkIsValidator(currentAddress);
    return validator && validator.isActive;
  };

  /**
   * Persona-aware journey stage
   */
  const getPersonaStage = useCallback(async () => {
    console.log('🎭 getPersonaStage: Called with currentAddress:', {
      currentAddress,
      isNull: currentAddress === null,
      isUndefined: currentAddress === undefined,
      type: typeof currentAddress
    });
    
    if (!currentAddress) {
      console.log('🎭 getPersonaStage: No address provided, returning disconnected state');
      return { persona: null, stage: 'disconnected', details: null };
    }
    
    console.log('🎭 RoleTransitionService: Getting persona stage for:', currentAddress);
    
    const roleResult = await roleDetectionService.detectUserRole(currentAddress);
    console.log('🎭 Role detection result:', roleResult);
    
    const role = roleResult.role;
    
    if (role === 'issuer') {
      console.log('🏢 Processing issuer persona stage...');
      
      const issuerPendingApproval = await isIssuerPendingApproval();
      const issuerVerified = await isIssuerVerified();
      
      console.log('🏢 Issuer status checks:', {
        pendingApproval: issuerPendingApproval,
        verified: issuerVerified,
        roleResult
      });
      
      if (issuerPendingApproval) {
        console.log('🏢 Issuer stage: PENDING_APPROVAL');
        return { persona: 'issuer', stage: 'pending_approval', details: roleResult };
      }
      if (issuerVerified) {
        console.log('🏢 Issuer stage: VERIFIED (full access)');
        return { persona: 'issuer', stage: 'verified', details: roleResult };
      }
      console.log('🏢 Issuer stage: REGISTRATION');
      return { persona: 'issuer', stage: 'registration', details: roleResult };
    }
    
    if (role === 'validator') {
      console.log('✅ Processing validator persona stage...');
      if (await isValidatorPendingApproval()) {
        return { persona: 'validator', stage: 'pending_approval', details: roleResult };
      }
      if (await isValidatorActive()) {
        return { persona: 'validator', stage: 'active', details: roleResult };
      }
      return { persona: 'validator', stage: 'registration', details: roleResult };
    }
    
    if (role === 'admin') {
      console.log('👑 Admin user - dashboard stage');
      return { persona: 'admin', stage: 'dashboard', details: roleResult };
    }
    
    if (role === 'investor') {
      console.log('💼 Investor user - discovery stage (immediate access)');
      return { persona: 'investor', stage: 'verified', details: roleResult };
    }
    
    if (role === 'analyst') {
      console.log('📊 Analyst user - dashboard stage');
      return { persona: 'analyst', stage: 'dashboard', details: roleResult };
    }
    
    console.log('❓ No specific role detected - onboarding stage');
    return { persona: null, stage: 'onboarding', details: roleResult };
  }, [currentAddress]);

  return {
    recordTransition,
    getHistory,
    isPending,
    getExpected,
    getAnalytics,
    handleSuccess: roleTransitionService.handleRegistrationSuccess.bind(roleTransitionService),
    handleFailure: roleTransitionService.handleRegistrationFailure.bind(roleTransitionService),
    startTransition,
    // Persona helpers
    isIssuerPendingApproval,
    isIssuerVerified,
    isValidatorPendingApproval,
    isValidatorActive,
    getPersonaStage
  };
};
