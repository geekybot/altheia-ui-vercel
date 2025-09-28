import { useState, useEffect, useCallback } from 'react';
import { useAccount, useDisconnect } from 'wagmi';
import { UserRole } from '../types';
import { useAppStore } from '../store';
import { roleDetectionService, RoleDetectionResult } from '../services/roleDetectionService';

export interface AuthState {
  address: string | null;
  role: UserRole | null;
  isLoading: boolean;
  isRegistered: boolean;
  isVerified: boolean;
  userData: any;
  needsOnboarding: boolean;
  verificationStatus: 'verified' | 'pending' | 'not_required' | null;
  error: string | null;
}

export interface AuthActions {
  detectRole: () => Promise<void>;
  logout: () => void;
  clearError: () => void;
  refreshRole: () => Promise<void>;
  checkHasRole: (role: UserRole) => boolean;
  refreshAuth: () => Promise<void>;
  handleWalletConnectionChange: (isConnected: boolean, address?: string) => Promise<void>;
  clearLogoutFlag: () => void;
}

export interface AuthContextValue extends AuthState, AuthActions {
  isAuthenticated: boolean;
  user: any;
}

export function useAuth(): AuthContextValue {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { 
    user, 
    setWalletAddress, 
    setRole, 
    logout: storeLogout,
    hasExplicitlyLoggedOut,
    clearLogoutFlag
  } = useAppStore();

  const [authState, setAuthState] = useState<AuthState>({
    address: address || null,
    role: hasExplicitlyLoggedOut ? null : (user?.role || null), // Don't restore role if logged out
    isLoading: false,
    isRegistered: false,
    isVerified: false,
    userData: null,
    needsOnboarding: false,
    verificationStatus: null,
    error: null
  });

  /**
   * Detect user role based on wallet address
   */
  const detectRole = useCallback(async () => {
    console.log('🚀 useAuth.detectRole: ===== STARTING ROLE DETECTION =====');
    console.log('🔍 useAuth.detectRole: Current state:', {
      address,
      isConnected,
      hasExplicitlyLoggedOut,
      currentRole: authState.role,
      timestamp: new Date().toISOString()
    });

    if (!address) {
      console.log('❌ useAuth.detectRole: No address provided, clearing auth state');
      setAuthState(prev => ({
        ...prev,
        address: null,
        role: null,
        isLoading: false,
        isRegistered: false,
        isVerified: false,
        userData: null,
        needsOnboarding: false,
        verificationStatus: null,
        error: null
      }));
      return;
    }

    console.log('⏳ useAuth.detectRole: Setting loading state and calling roleDetectionService');
    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      console.log('📞 useAuth.detectRole: Calling roleDetectionService.detectUserRole with address:', address);
      const result = await roleDetectionService.detectUserRole(address);
      
      console.log('📋 useAuth.detectRole: Role detection result received:', {
        role: result.role,
        isRegistered: result.isRegistered,
        isVerified: result.isVerified,
        needsOnboarding: result.needsOnboarding,
        verificationStatus: result.verificationStatus,
        hasUserData: !!result.userData
      });

      setAuthState(prev => ({
        ...prev,
        address,
        role: result.role,
        isLoading: false,
        isRegistered: result.isRegistered,
        isVerified: result.isVerified || false,
        userData: result.userData,
        needsOnboarding: result.needsOnboarding,
        verificationStatus: result.verificationStatus || null,
        error: null
      }));

      setWalletAddress(address);
      
      if (result.role) {
        setRole(result.role);
        console.log(`🎉 useAuth.detectRole: Role detected and set: ${result.role} for address: ${address}`);
        console.log('📊 useAuth.detectRole: Complete role detection result:', result);
        console.log('💾 useAuth.detectRole: Store state after role set:', {
          address,
          role: result.role,
          isRegistered: result.isRegistered,
          isVerified: result.isVerified
        });
        
        if (result.role === 'admin') {
          console.log('� useAuth.detectRole: Admin user detected, should redirect to admin dashboard');
        } else if (result.role === 'validator') {
          console.log('⚖️ useAuth.detectRole: Validator user detected!', {
            isVerified: result.isVerified,
            stakeAmount: result.userData?.stakeAmount?.toString(),
            reputation: result.userData?.reputation,
            totalValidations: result.userData?.totalValidations
          });
        } else if (result.role === 'issuer') {
          console.log('🏢 useAuth.detectRole: Issuer user detected');
        } else if (result.role === 'investor') {
          console.log('💰 useAuth.detectRole: Investor user detected');
        }
      } else {
        console.log('❓ useAuth.detectRole: No role detected, user needs onboarding');
      }

      console.log('🚀 useAuth.detectRole: Calling handleRoleBasedRedirection');
      await handleRoleBasedRedirection(result);

    } catch (error) {
      console.error('Role detection failed:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to detect user role. Please try again.'
      }));
    }
  }, [address]);

  /**
   * Handle role-based redirections
   */
  const handleRoleBasedRedirection = async (result: RoleDetectionResult) => {
    console.log('Role detection result:', result);
  };

  /**
   * Logout user and clear all state
   */
  const logout = useCallback(() => {
    console.log('useAuth: Starting comprehensive logout');
    
    setAuthState({
      address: null,
      role: null,
      isLoading: false,
      isRegistered: false,
      isVerified: false,
      userData: null,
      needsOnboarding: false,
      verificationStatus: null,
      error: null
    });
    
    disconnect();
    roleDetectionService.clearCache();
    storeLogout();
    
    console.log('useAuth: Logout complete');
  }, [disconnect, storeLogout]);

  /**
   * Clear any authentication errors
   */
  const clearError = useCallback(() => {
    setAuthState(prev => ({ ...prev, error: null }));
  }, []);

  /**
   * Refresh user role detection
   */
  const refreshRole = useCallback(async () => {
    if (!address) return;

    setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const result = await roleDetectionService.refreshUserRole(address);
      
      if (result.role) {
        setWalletAddress(address);
        setRole(result.role);
        
        setAuthState(prev => ({
          ...prev,
          role: result.role,
          isLoading: false,
          isRegistered: result.isRegistered,
          userData: result.userData,
          needsOnboarding: result.needsOnboarding
        }));
      } else {
        setAuthState(prev => ({
          ...prev,
          isLoading: false,
          isRegistered: false,
          needsOnboarding: true
        }));
      }
    } catch (error) {
      console.error('Role refresh failed:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to refresh user role. Please try again.'
      }));
    }
  }, [address, setWalletAddress, setRole]);

  /**
   * Check if user has a specific role
   */
  const checkHasRole = useCallback((role: UserRole): boolean => {
    return authState.role === role;
  }, [authState.role]);

  /**
   * Refresh authentication state
   */
  const refreshAuth = useCallback(async () => {
    if (address) {
      roleDetectionService.clearCache();
      await detectRole();
    }
  }, [address, detectRole]);

  /**
   * Handle wallet connection changes
   */
  const handleWalletConnectionChange = useCallback(async (isConnected: boolean, address?: string) => {
    if (isConnected && address) {
      await detectRole();
    } else {
      setAuthState(prev => ({
        ...prev,
        address: null,
        isLoading: false
      }));
      setWalletAddress(null);
    }
  }, [detectRole, setWalletAddress]);

  // Main effect to detect role when wallet connects
  useEffect(() => {
    console.log('useAuth: Main effect triggered', {
      isConnected,
      address: address?.slice(0, 10) + '...',
      hasExplicitlyLoggedOut,
      shouldDetectRole: isConnected && address && !hasExplicitlyLoggedOut
    });

    if (isConnected && address && !hasExplicitlyLoggedOut) {
      console.log('useAuth: Proceeding with role detection');
      detectRole();
    } else if (!isConnected) {
      console.log('useAuth: Wallet not connected, clearing auth state');
      setAuthState(prev => ({
        ...prev,
        address: null,
        isLoading: false
      }));
      setWalletAddress(null);
    } else if (hasExplicitlyLoggedOut) {
      console.log('useAuth: Skipping auto role detection - user has explicitly logged out');
    }
  }, [isConnected, address, detectRole, setWalletAddress, hasExplicitlyLoggedOut]);

  // Enhanced effect to detect wallet address changes
  useEffect(() => {
    const currentStoredAddress = authState.address;
    
    if (isConnected && address && currentStoredAddress && address !== currentStoredAddress) {
      console.log('useAuth: Wallet address change detected, clearing cache and re-detecting role');
      
      if (currentStoredAddress) {
        roleDetectionService.clearCacheForAddress(currentStoredAddress);
      }
      
      setAuthState(prev => ({
        ...prev,
        role: null,
        isRegistered: false,
        isVerified: false,
        userData: null,
        needsOnboarding: false,
        verificationStatus: null,
        error: null
      }));
      
      detectRole();
    }
  }, [isConnected, address, authState.address, detectRole]);

  // Effect to clear auth state when wallet disconnects
  useEffect(() => {
    if (!isConnected || !address) {
      console.log('useAuth: Wallet disconnected, clearing auth state');
      setAuthState(prev => ({
        ...prev,
        address: null,
        role: null,
        isLoading: false,
        isRegistered: false,
        isVerified: false,
        userData: null,
        needsOnboarding: false,
        verificationStatus: null,
        error: null
      }));
    }
  }, [isConnected, address]);

  // Effect to sync with app store
  useEffect(() => {
    if (user?.role && user.role !== authState.role && !hasExplicitlyLoggedOut) {
      setAuthState(prev => ({ ...prev, role: user.role || null }));
    }
  }, [user?.role, hasExplicitlyLoggedOut]); // Remove authState.role from dependencies to prevent loops

  // Effect to clear auth state when logout flag is set - but don't call storeLogout again
  useEffect(() => {
    if (hasExplicitlyLoggedOut && (authState.role || authState.address)) {
      console.log('useAuth: Logout flag detected, clearing auth state');
      setAuthState({
        address: null,
        role: null,
        isLoading: false,
        isRegistered: false,
        isVerified: false,
        userData: null,
        needsOnboarding: false,
        verificationStatus: null,
        error: null
      });
    }
  }, [hasExplicitlyLoggedOut]); // Only depend on the logout flag to prevent infinite loops

  // Computed values
  const isAuthenticated = Boolean(authState.address && authState.role);

  return {
    // State
    address: authState.address,
    role: authState.role,
    isLoading: authState.isLoading,
    isRegistered: authState.isRegistered,
    isVerified: authState.isVerified,
    userData: authState.userData,
    needsOnboarding: authState.needsOnboarding,
    verificationStatus: authState.verificationStatus,
    error: authState.error,
    
    // Store state for convenience
    isAuthenticated,
    user,

    // Actions
    detectRole,
    logout,
    clearError,
    refreshRole,
    checkHasRole,
    refreshAuth,
    handleWalletConnectionChange,
    clearLogoutFlag
  };
}
