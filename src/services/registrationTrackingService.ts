import { UserRole } from '../types';

export interface RegistrationStatus {
  role: UserRole;
  status: 'not_started' | 'in_progress' | 'pending_approval' | 'approved' | 'rejected';
  submissionDate?: Date;
  approvalDate?: Date;
  rejectionReason?: string;
  transactionHash?: string;
  documentsUploaded: boolean;
  metadataHash?: string;
}

export interface RegistrationProgress {
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  formData?: any;
}

export class RegistrationTrackingService {
  
  /**
   * Get registration status for a user
   */
  getRegistrationStatus(address: string, role: UserRole): RegistrationStatus | null {
    try {
      const key = this.getStatusKey(address, role);
      const stored = localStorage.getItem(key);
      
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...parsed,
          submissionDate: parsed.submissionDate ? new Date(parsed.submissionDate) : undefined,
          approvalDate: parsed.approvalDate ? new Date(parsed.approvalDate) : undefined,
        };
      }
      
      return null;
    } catch (error) {
      console.warn('Failed to get registration status:', error);
      return null;
    }
  }

  /**
   * Update registration status
   */
  updateRegistrationStatus(address: string, status: RegistrationStatus): void {
    try {
      const key = this.getStatusKey(address, status.role);
      localStorage.setItem(key, JSON.stringify(status));
    } catch (error) {
      console.warn('Failed to update registration status:', error);
    }
  }

  /**
   * Get registration progress for incomplete registrations
   */
  getRegistrationProgress(address: string, role: UserRole): RegistrationProgress | null {
    try {
      const key = this.getProgressKey(address, role);
      const stored = localStorage.getItem(key);
      
      if (stored) {
        return JSON.parse(stored);
      }
      
      return null;
    } catch (error) {
      console.warn('Failed to get registration progress:', error);
      return null;
    }
  }

  /**
   * Update registration progress
   */
  updateRegistrationProgress(address: string, role: UserRole, progress: RegistrationProgress): void {
    try {
      const key = this.getProgressKey(address, role);
      localStorage.setItem(key, JSON.stringify(progress));
    } catch (error) {
      console.warn('Failed to update registration progress:', error);
    }
  }

  /**
   * Clear registration progress (called when registration is complete)
   */
  clearRegistrationProgress(address: string, role: UserRole): void {
    try {
      const key = this.getProgressKey(address, role);
      localStorage.removeItem(key);
    } catch (error) {
      console.warn('Failed to clear registration progress:', error);
    }
  }

  /**
   * Mark registration as submitted
   */
  markAsSubmitted(address: string, role: UserRole, transactionHash: string, metadataHash?: string): void {
    const status: RegistrationStatus = {
      role,
      status: 'pending_approval',
      submissionDate: new Date(),
      transactionHash,
      metadataHash,
      documentsUploaded: true
    };
    
    this.updateRegistrationStatus(address, status);
    this.clearRegistrationProgress(address, role);
  }

  /**
   * Mark registration as approved
   */
  markAsApproved(address: string, role: UserRole): void {
    const existing = this.getRegistrationStatus(address, role);
    if (existing) {
      const updated: RegistrationStatus = {
        ...existing,
        status: 'approved',
        approvalDate: new Date()
      };
      this.updateRegistrationStatus(address, updated);
    }
  }

  /**
   * Mark registration as rejected
   */
  markAsRejected(address: string, role: UserRole, reason: string): void {
    const existing = this.getRegistrationStatus(address, role);
    if (existing) {
      const updated: RegistrationStatus = {
        ...existing,
        status: 'rejected',
        rejectionReason: reason
      };
      this.updateRegistrationStatus(address, updated);
    }
  }

  /**
   * Check if user has pending registration for any role
   */
  hasPendingRegistration(address: string): { role: UserRole; status: RegistrationStatus } | null {
    const roles: UserRole[] = ['issuer', 'validator'];
    
    for (const role of roles) {
      const status = this.getRegistrationStatus(address, role);
      if (status && (status.status === 'in_progress' || status.status === 'pending_approval')) {
        return { role, status };
      }
    }
    
    return null;
  }

  /**
   * Get all registration statuses for a user
   */
  getAllRegistrationStatuses(address: string): Record<UserRole, RegistrationStatus | null> {
    return {
      admin: null, // Admin is hardcoded, no registration needed
      issuer: this.getRegistrationStatus(address, 'issuer'),
      validator: this.getRegistrationStatus(address, 'validator'),
      investor: null, // Investors don't need registration
      analyst: null // Analysts don't need registration yet
    };
  }

  /**
   * Clear all registration data for a user
   */
  clearAllRegistrationData(address: string): void {
    const roles: UserRole[] = ['issuer', 'validator'];
    
    roles.forEach(role => {
      try {
        localStorage.removeItem(this.getStatusKey(address, role));
        localStorage.removeItem(this.getProgressKey(address, role));
      } catch (error) {
        console.warn(`Failed to clear registration data for ${role}:`, error);
      }
    });
  }

  /**
   * Generate storage key for registration status
   */
  private getStatusKey(address: string, role: UserRole): string {
    return `registration_status_${address.toLowerCase()}_${role}`;
  }

  /**
   * Generate storage key for registration progress
   */
  private getProgressKey(address: string, role: UserRole): string {
    return `registration_progress_${address.toLowerCase()}_${role}`;
  }

  /**
   * Start registration process
   */
  startRegistration(address: string, role: UserRole): void {
    const status: RegistrationStatus = {
      role,
      status: 'in_progress',
      documentsUploaded: false
    };
    
    this.updateRegistrationStatus(address, status);
  }

  /**
   * Check if registration is complete for a role
   */
  isRegistrationComplete(address: string, role: UserRole): boolean {
    const status = this.getRegistrationStatus(address, role);
    return status?.status === 'approved';
  }

  /**
   * Get registration submission details for transaction tracking
   */
  getSubmissionDetails(address: string, role: UserRole): { 
    transactionHash?: string; 
    metadataHash?: string; 
    submissionDate?: Date 
  } | null {
    const status = this.getRegistrationStatus(address, role);
    if (status && status.status === 'pending_approval') {
      return {
        transactionHash: status.transactionHash,
        metadataHash: status.metadataHash,
        submissionDate: status.submissionDate
      };
    }
    return null;
  }
}

// Export singleton instance
export const registrationTrackingService = new RegistrationTrackingService();
