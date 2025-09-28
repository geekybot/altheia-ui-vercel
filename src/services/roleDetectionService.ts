import { UserRole } from '../types';
import { contractAddresses } from '../config/wagmi';
import { altheiaIssuerAbi, altheiaValidatorAbi } from '../contracts/abis';
import { readContract } from '@wagmi/core';
import { config } from '../config/wagmi';
import { APIService } from './apiService';

// Admin wallet address - configured via environment variable
export const ADMIN_WALLET_ADDRESS = (import.meta.env.VITE_ADMIN_WALLET_ADDRESS || '0x742d35Cc6634C0532925a3b8D401b2CE3b5c6c5b').toLowerCase();

// Test validator addresses for development/testing
export const TEST_VALIDATOR_ADDRESSES = [
  '0xb26bCF9A07A6E040758d2b3e143323F19FF78195', // Test validator 1
  '0x8ba1f109551bD432803012645Hac136c82C39c22', // Test validator 2  
  '0x1234567890123456789012345678901234567890', // Test validator 3
].map(addr => addr.toLowerCase());

console.log('RoleDetectionService: Environment variables check', {
  envVar: import.meta.env.VITE_ADMIN_WALLET_ADDRESS,
  fallback: '0x742d35Cc6634C0532925a3b8D401b2CE3b5c6c5b',
  final: ADMIN_WALLET_ADDRESS,
  allEnvVars: import.meta.env
});

export interface RoleDetectionResult {
  role: UserRole | null;
  isRegistered: boolean;
  isVerified?: boolean;
  userData?: any;
  needsOnboarding: boolean;
  verificationStatus?: 'verified' | 'pending' | 'not_required';
}

export interface IssuerData {
  isRegistered: boolean;
  isVerified: boolean;
  jurisdiction: string;
  businessName?: string;
  registrationDate?: number;
}

export interface ValidatorData {
  isActive: boolean;
  isVerified: boolean;
  reputation: number;
  stakeAmount: bigint;
  totalValidations: number;
}

export class RoleDetectionService {
  
  /**
   * Main function to detect user role based on wallet address
   */
  async detectUserRole(walletAddress: string, bypassCache: boolean = false): Promise<RoleDetectionResult> {
    console.log('� RoleDetectionService: ===== STARTING ROLE DETECTION =====');
    console.log('🔍 RoleDetectionService: Input parameters:', {
      walletAddress,
      bypassCache,
      timestamp: new Date().toISOString()
    });
    
    if (!walletAddress) {
      console.log('❌ RoleDetectionService: No wallet address provided - returning guest');
      return {
        role: null,
        isRegistered: false,
        needsOnboarding: true
      };
    }

    const address = walletAddress.toLowerCase();
    console.log('🔍 RoleDetectionService: Normalized address:', address);
    console.log('🔧 RoleDetectionService: Contract addresses available:', {
      ALTHEIA_ISSUER: contractAddresses.ALTHEIA_ISSUER,
      ALTHEIA_VALIDATOR: contractAddresses.ALTHEIA_VALIDATOR,
      hasIssuer: !!contractAddresses.ALTHEIA_ISSUER,
      hasValidator: !!contractAddresses.ALTHEIA_VALIDATOR
    });

    // Check cache first (unless bypassing)
    if (!bypassCache) {
      const cachedResult = this.getCachedResult(address);
      if (cachedResult) {
        console.log('📋 Found cached role result:', cachedResult);
        
        // If this is a manual selection, always return it without re-checking contracts
        try {
          const cacheKey = this.getCacheKey(address);
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            const cacheData = JSON.parse(cached);
            if (cacheData.isManualSelection) {
              console.log('🎯 Returning manual selection cache, skipping contract check');
              return cachedResult;
            }
          }
        } catch (error) {
          console.warn('Error checking cache type:', error);
        }
        
        // For auto-detected cache, only return if it's not a "no role found" result
        // This allows re-detection when someone manually selects a role after "no role found"
        if (cachedResult.role !== null) {
          return cachedResult;
        } else {
          console.log('📋 Cached "no role found" result, clearing cache and re-detecting');
          this.clearCacheForAddress(address);
        }
      }
    }

    console.log('📋 No valid cached result found, checking contracts...');

    try {
      // 1. Check if admin
      console.log('👑 Checking admin status...');
      if (await this.checkIsAdmin(address)) {
        console.log('✅ User is ADMIN');
        const result = {
          role: 'admin' as const,
          isRegistered: true,
          isVerified: true,
          needsOnboarding: false,
          verificationStatus: 'not_required' as const,
          userData: { isAdmin: true }
        };
        this.cacheResult(address, result, false); // Auto-detected admin
        return result;
      }

      // 1.5. Check API profile for existing registration
      console.log('📋 Checking API profile for existing registration...');
      console.log('🚨 DEBUG: About to call checkAPIProfile for address:', address);
      const apiProfile = await this.checkAPIProfile(address);
      console.log('🚨 DEBUG: checkAPIProfile returned:', apiProfile);
      if (apiProfile) {
        console.log('✅ Found API profile:', {
          role: apiProfile.role,
          isRegistered: apiProfile.is_registered,
          isVerified: apiProfile.is_verified,
          verificationStatus: apiProfile.verification_status
        });

        // If API shows user as registered validator, route to validator dashboard
        if (apiProfile.role === 'validator' && apiProfile.is_registered) {
          console.log('🎉 User confirmed as REGISTERED VALIDATOR via API');
          const result = {
            role: 'validator' as const,
            isRegistered: true,
            isVerified: apiProfile.is_verified,
            needsOnboarding: false,
            verificationStatus: apiProfile.verification_status === 'verified' ? 'verified' as const : 'pending' as const,
            userData: apiProfile
          };
          this.cacheResult(address, result, false);
          return result;
        }

        // If API shows user as registered issuer, route to issuer dashboard
        if (apiProfile.role === 'issuer' && apiProfile.is_registered) {
          console.log('🎉 User confirmed as REGISTERED ISSUER via API');
          const result = {
            role: 'issuer' as const,
            isRegistered: true,
            isVerified: apiProfile.is_verified,
            needsOnboarding: false,
            verificationStatus: apiProfile.verification_status === 'verified' ? 'verified' as const : 'pending' as const,
            userData: apiProfile
          };
          this.cacheResult(address, result, false);
          return result;
        }
      }

      // 2. Check if registered issuer (blockchain verification)
      console.log('🏢 Checking issuer status...');
      const issuerData = await this.checkIsIssuer(address);
      if (issuerData && issuerData.isRegistered) {
        console.log('✅ User is ISSUER:', {
          isVerified: issuerData.isVerified,
          jurisdiction: issuerData.jurisdiction
        });
        const result = {
          role: 'issuer' as const,
          isRegistered: true,
          isVerified: issuerData.isVerified,
          needsOnboarding: false,
          verificationStatus: issuerData.isVerified ? 'verified' as const : 'pending' as const,
          userData: issuerData
        };
        this.cacheResult(address, result, false); // Auto-detected issuer
        return result;
      }

      // 3. Check if registered validator
      console.log('🔍 RoleDetection: Step 3 - Checking validator status for address:', address);
      console.log('🔍 RoleDetection: About to call checkIsValidator with detailed logging...');
      const validatorData = await this.checkIsValidator(address);
      
      console.log('📋 RoleDetection: Validator check result:', {
        hasValidatorData: !!validatorData,
        isActive: validatorData?.isActive,
        stakeAmount: validatorData?.stakeAmount?.toString(),
        isVerified: validatorData?.isVerified
      });
      
      if (validatorData && validatorData.stakeAmount && validatorData.stakeAmount > 0n) {
        console.log('🎉 RoleDetection: User confirmed as REGISTERED VALIDATOR (with stake):', {
          address,
          isActive: validatorData.isActive,
          isVerified: validatorData.isVerified,
          reputation: validatorData.reputation,
          stakeAmount: validatorData.stakeAmount.toString(),
          totalValidations: validatorData.totalValidations,
          note: 'Routing to validator dashboard regardless of active status (pending verification allowed)'
        });
        
        const result = {
          role: 'validator' as const,
          isRegistered: true,
          isVerified: validatorData.isVerified || false,
          needsOnboarding: false,
          verificationStatus: validatorData.isVerified ? 'verified' as const : 'pending' as const,
          userData: validatorData
        };
        
        console.log('💾 RoleDetection: Caching validator result and returning');
        this.cacheResult(address, result, false); // Auto-detected validator
        return result;
      } else if (validatorData) {
        console.log('⚠️ RoleDetection: Validator found but no valid stake - treating as unregistered');
      }

      // 4. No specific role found - trigger role selection
      console.log('💼 No specific registered role found - requiring role selection');
      const result = {
        role: null,
        isRegistered: false,
        needsOnboarding: true
      };
      // Cache the "no role found" result for a shorter time to avoid repeated contract calls
      this.cacheResult(address, result, false);
      return result;

    } catch (error) {
      console.error('❌ Error detecting user role:', error);
      console.error('Error details:', {
        message: (error as Error).message || 'Unknown error',
        name: (error as Error).name || 'Unknown',
        stack: (error as Error).stack || 'No stack trace'
      });
      return {
        role: null,
        isRegistered: false,
        needsOnboarding: true
      };
    }
  }

  /**
   * Check API profile for existing user registration
   */
  async checkAPIProfile(address: string): Promise<any | null> {
    try {
      console.log('🌐 [API] Starting API profile check for address:', address);
      console.log('🌐 [API] Creating API service instance...');
      
      const apiService = new APIService();
      apiService.setWalletAddress(address);
      
      console.log('🌐 [API] Making getUserProfile() call...');
      console.log('🌐 [API] API Base URL:', import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001');
      
      const profile = await apiService.getUserProfile();
      
      console.log('🌐 [API] Raw API response:', JSON.stringify(profile, null, 2));
      
      if (profile && profile.data) {
        console.log('✅ [API] Profile data found!');
        console.log('✅ [API] User role:', profile.data.role);
        console.log('✅ [API] Is registered:', profile.data.is_registered);
        console.log('✅ [API] Is verified:', profile.data.is_verified);
        console.log('✅ [API] Verification status:', profile.data.verification_status);
        console.log('✅ [API] Full profile data:', profile.data);
        return profile.data;
      }
      
      console.log('📭 [API] No profile data in response');
      console.log('📭 [API] Response structure:', { hasData: !!profile?.data, profile });
      return null;
      
    } catch (error) {
      console.error('❌ [API] Profile check failed with error:', error);
      console.error('❌ [API] Error details:', {
        name: error instanceof Error ? error.name : 'Unknown',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      // Don't throw error - API might be down, we should fallback to blockchain checks
      return null;
    }
  }

  /**
   * Check if wallet address is admin
   */
  async checkIsAdmin(address: string): Promise<boolean> {
    const adminAddress = ADMIN_WALLET_ADDRESS;
    const isAdmin = address.toLowerCase() === adminAddress;
    
    console.log('RoleDetectionService: Admin check', {
      inputAddress: address,
      adminAddress: adminAddress,
      inputLower: address.toLowerCase(),
      adminLower: adminAddress,
      isAdmin: isAdmin
    });
    
    return isAdmin;
  }

  /**
   * Check if user is registered issuer
   */
  async checkIsIssuer(address: string): Promise<IssuerData | null> {
    try {
      console.log('🔍 RoleDetectionService: Calling getIssuer contract for address:', address);
      console.log('📋 Contract address:', contractAddresses.ALTHEIA_ISSUER);
      
      const result = await readContract(config, {
        address: contractAddresses.ALTHEIA_ISSUER as `0x${string}`,
        abi: altheiaIssuerAbi,
        functionName: 'getIssuer',
        args: [address as `0x${string}`],
      });

      console.log('📄 Raw contract result from getIssuer:', result);
      console.log('📄 Contract result type:', typeof result);
      console.log('📄 Contract result details:', {
        result,
        isArray: Array.isArray(result),
        keys: result ? Object.keys(result) : 'N/A',
        walletAddress: result ? (result as any).walletAddress : 'N/A',
        isVerified: result ? (result as any).isVerified : 'N/A',
        jurisdiction: result ? (result as any).jurisdiction : 'N/A'
      });

      // The contract returns issuer data if registered
      if (result && (result as any).walletAddress && (result as any).walletAddress !== '0x0000000000000000000000000000000000000000') {
        const issuerData = {
          isRegistered: true,
          isVerified: (result as any).isVerified || false,
          jurisdiction: (result as any).jurisdiction || '',
          businessName: (result as any).businessName || '',
          registrationDate: (result as any).registrationDate || Date.now()
        };
        
        console.log('✅ Issuer found! Parsed data:', issuerData);
        console.log('🔐 Issuer verification status:', issuerData.isVerified ? 'VERIFIED' : 'PENDING');
        
        return issuerData;
      }
      
      console.log('❌ No issuer data found or zero address returned');
      return null;
    } catch (error) {
      // If contract throws or returns zero address, user is not registered as issuer
      console.error('❌ Error calling getIssuer contract:', error);
      console.error('Error details:', {
        message: (error as Error).message || 'Unknown error',
        name: (error as Error).name || 'Unknown',
        stack: (error as Error).stack || 'No stack trace'
      });
      return null;
    }
  }

  /**
   * Check if user is registered validator
   */
  async checkIsValidator(address: string): Promise<ValidatorData | null> {
    console.log('🔍 ValidatorDetection: Starting validator check for address:', address);
    
    try {
      if (!contractAddresses.ALTHEIA_VALIDATOR) {
        console.warn('⚠️ ValidatorDetection: ALTHEIA_VALIDATOR contract address not configured');
        return null;
      }

      console.log('📞 ValidatorDetection: Calling getValidator contract function', {
        contractAddress: contractAddresses.ALTHEIA_VALIDATOR,
        functionName: 'getValidator',
        args: [address],
        abiFunction: 'getValidator(address)',
        timestamp: new Date().toISOString()
      });

      console.log('🔧 ValidatorDetection: Contract call configuration:', {
        config: !!config,
        hasWagmiConfig: !!config,
        networkId: config?.state?.chainId,
        contractAddressType: typeof contractAddresses.ALTHEIA_VALIDATOR,
        addressLength: contractAddresses.ALTHEIA_VALIDATOR?.length
      });

      const result = await readContract(config, {
        address: contractAddresses.ALTHEIA_VALIDATOR as `0x${string}`,
        abi: altheiaValidatorAbi,
        functionName: 'getValidator',
        args: [address as `0x${string}`],
      });

      console.log('📋 ValidatorDetection: ===== RAW CONTRACT RESPONSE =====');
      console.log('📋 ValidatorDetection: Result type:', typeof result);
      console.log('📋 ValidatorDetection: Result value:', result);
      console.log('📋 ValidatorDetection: Result stringified:', JSON.stringify(result, (_key, value) => 
        typeof value === 'bigint' ? value.toString() : value, 2));
      console.log('📋 ValidatorDetection: ===== END RAW RESPONSE =====');

      // Check if the result indicates an active validator
      // The getValidator function should return validator info if registered
      if (result) {
        const validatorInfo = result as any;
        
        console.log('🔍 ValidatorDetection: Parsing validator info:', {
          rawResult: validatorInfo,
          hasStake: validatorInfo.stakeAmount ? validatorInfo.stakeAmount.toString() : 'no stakeAmount field',
          hasJurisdiction: !!validatorInfo.jurisdiction,
          hasIsActive: 'isActive' in validatorInfo,
          hasRegisteredAt: 'registeredAt' in validatorInfo
        });

        // A validator is considered active if they have a stake amount > 0
        const stakeAmount = validatorInfo.stakeAmount || BigInt(0);
        const isActive = stakeAmount > BigInt(0);
        const jurisdiction = validatorInfo.jurisdiction || '';
        const registeredAt = validatorInfo.registeredAt || 0;

        console.log('✅ ValidatorDetection: Processed validator data:', {
          isActive,
          stakeAmount: stakeAmount.toString(),
          jurisdiction,
          registeredAt: registeredAt.toString(),
          hasValidStake: stakeAmount > BigInt(0)
        });

        // If user has staked tokens, they're registered as a validator (even if not yet active)
        if (stakeAmount > BigInt(0)) {
          const validatorData = {
            isActive: validatorInfo.isActive || false,
            isVerified: validatorInfo.isActive || false, // Active means verified
            reputation: 100, // Default reputation
            stakeAmount: stakeAmount,
            totalValidations: 0 // We don't have this info from getValidator
          };

          console.log('🎉 ValidatorDetection: Validator found with stake!', {
            ...validatorData,
            stakeAmount: validatorData.stakeAmount.toString()
          });
          return validatorData;
        } else {
          console.log('❌ ValidatorDetection: Validator registered but no stake amount');
          return null;
        }
      } else {
        console.log('❌ ValidatorDetection: No validator data returned - user not registered');
        return null;
      }
      
    } catch (error) {
      console.error('❌ ValidatorDetection: Error checking validator status:', {
        error: error instanceof Error ? error.message : error,
        address,
        contractAddress: contractAddresses.ALTHEIA_VALIDATOR
      });
      
      // For testing purposes, check if this is a known test validator address
      if (TEST_VALIDATOR_ADDRESSES.includes(address.toLowerCase())) {
        console.log('🧪 ValidatorDetection: Using test validator data for address:', address);
        return {
          isActive: true,
          isVerified: true,
          reputation: 85,
          stakeAmount: BigInt('1000000000000000000'), // 1 ETH
          totalValidations: 42
        };
      }
      
      // If contract throws or validator is not registered, user is not a valid validator
      return null;
    }
  }

  /**
   * Cache key for role detection results
   */
  private getCacheKey(address: string): string {
    return `role_detection_${address.toLowerCase()}`;
  }

  /**
   * Cache role detection result for performance
   */
  cacheResult(address: string, result: RoleDetectionResult, isManualSelection: boolean = false): void {
    try {
      const cacheKey = this.getCacheKey(address);
      const cacheTime = isManualSelection ? (60 * 60 * 1000) : (5 * 60 * 1000); // 1 hour for manual, 5 minutes for auto
      const cacheData = {
        result,
        timestamp: Date.now(),
        expiresAt: Date.now() + cacheTime,
        isManualSelection
      };
      localStorage.setItem(cacheKey, JSON.stringify(cacheData));
      console.log('🔄 RoleDetectionService: Cached role result for', address, ':', result, isManualSelection ? '(MANUAL)' : '(AUTO)');
    } catch (error) {
      console.warn('Failed to cache role detection result:', error);
    }
  }

  /**
   * Get cached role detection result
   */
  getCachedResult(address: string): RoleDetectionResult | null {
    try {
      const cacheKey = this.getCacheKey(address);
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        const cacheData = JSON.parse(cached);
        if (Date.now() < cacheData.expiresAt) {
          const cacheType = cacheData.isManualSelection ? 'MANUAL' : 'AUTO';
          console.log(`📋 RoleDetectionService: Using cached result (${cacheType}) for`, address, ':', cacheData.result);
          return cacheData.result;
        } else {
          // Clear expired cache
          console.log('🕐 RoleDetectionService: Cache expired for', address, ', clearing');
          localStorage.removeItem(cacheKey);
        }
      } else {
        console.log('📋 RoleDetectionService: No cache found for', address);
      }
    } catch (error) {
      console.warn('Failed to get cached role detection result:', error);
    }
    
    return null;
  }

  /**
   * Clear all cached results
   */
  clearCache(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('role_detection_')) {
          localStorage.removeItem(key);
        }
      });
      console.log('🧹 RoleDetectionService: Cleared all cached results');
    } catch (error) {
      console.warn('Failed to clear role detection cache:', error);
    }
  }

  /**
   * Clear cached result for a specific address
   */
  clearCacheForAddress(address: string): void {
    try {
      const cacheKey = this.getCacheKey(address);
      localStorage.removeItem(cacheKey);
      console.log('🧹 RoleDetectionService: Cleared cache for address:', address);
    } catch (error) {
      console.warn('Failed to clear role detection cache for address:', error);
    }
  }

  /**
   * Set a manual role selection for an address (bypasses all contract checking)
   */
  setManualRole(address: string, role: UserRole): RoleDetectionResult {
    console.log('🎯 RoleDetectionService: Setting manual role for', address, ':', role);
    
    // Define role-specific properties
    let isRegistered = false;
    let isVerified = false;
    let needsOnboarding = true;
    let verificationStatus: 'verified' | 'pending' | 'not_required' | undefined = undefined;
    
    switch (role) {
      case 'admin':
        isRegistered = true;
        isVerified = true;
        needsOnboarding = false;
        verificationStatus = 'not_required';
        break;
      case 'investor':
        isRegistered = true;
        isVerified = true;
        needsOnboarding = false;
        verificationStatus = 'not_required';
        break;
      default:
        // Other roles need onboarding
        isRegistered = false;
        isVerified = false;
        needsOnboarding = true;
        break;
    }
    
    const manualRoleResult = {
      role: role,
      isRegistered,
      isVerified,
      needsOnboarding,
      verificationStatus,
      userData: { manualSelection: true }
    };
    
    // Clear any existing cache first
    this.clearCacheForAddress(address);
    
    // Cache this manual role selection with a longer expiry time
    this.cacheResult(address, manualRoleResult, true);
    
    console.log('🎯 RoleDetectionService: Manual role cached for', address, ':', manualRoleResult);
    return manualRoleResult;
  }

  /**
   * Refresh role detection for a specific address (clears cache and re-detects)
   */
  async refreshUserRole(walletAddress: string): Promise<RoleDetectionResult> {
    // Clear cached result for this address
    const cacheKey = this.getCacheKey(walletAddress);
    localStorage.removeItem(cacheKey);
    
    // Detect role fresh from contracts
    return await this.detectUserRole(walletAddress);
  }

  /**
   * Check if user has any registered role (useful for onboarding)
   */
  async hasAnyRole(walletAddress: string): Promise<boolean> {
    const result = await this.detectUserRole(walletAddress);
    return result.isRegistered;
  }
}

// Export singleton instance
export const roleDetectionService = new RoleDetectionService();

// Add global utility for debugging (only in development)
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  // Clear role cache function
  (window as any).clearRoleCache = (address?: string) => {
    if (address) {
      roleDetectionService.clearCacheForAddress(address);
      console.log('✅ Cleared role cache for:', address);
    } else {
      roleDetectionService.clearCache();
      console.log('✅ Cleared all role cache');
    }
  };
  
  // Check current cache for an address
  (window as any).checkRoleCache = (address: string) => {
    const cacheKey = `role_detection_${address.toLowerCase()}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const cacheData = JSON.parse(cached);
        console.log('📋 Cache for', address, ':', {
          result: cacheData.result,
          isManual: cacheData.isManualSelection,
          expiresAt: new Date(cacheData.expiresAt).toLocaleString(),
          isExpired: Date.now() > cacheData.expiresAt
        });
      } catch (e) {
        console.log('❌ Invalid cache data for', address);
      }
    } else {
      console.log('📋 No cache found for', address);
    }
  };
  
  // Show all cached addresses
  (window as any).listAllRoleCache = () => {
    const keys = Object.keys(localStorage);
    const roleCacheKeys = keys.filter(key => key.startsWith('role_detection_'));
    
    if (roleCacheKeys.length === 0) {
      console.log('📋 No role cache entries found');
      return;
    }
    
    console.log('📋 All role cache entries:');
    roleCacheKeys.forEach(key => {
      try {
        const cached = localStorage.getItem(key);
        if (cached) {
          const cacheData = JSON.parse(cached);
          const address = key.replace('role_detection_', '');
          console.log(`  ${address}:`, {
            role: cacheData.result.role,
            isManual: cacheData.isManualSelection,
            expires: new Date(cacheData.expiresAt).toLocaleString(),
            isExpired: Date.now() > cacheData.expiresAt
          });
        }
      } catch (e) {
        console.log(`  ${key}: ❌ Invalid data`);
      }
    });
  };
  
  // Force re-detect role for current address
  (window as any).forceRoleDetection = async (address: string) => {
    console.log('🔍 Forcing role detection for:', address);
    roleDetectionService.clearCacheForAddress(address);
    const result = await roleDetectionService.detectUserRole(address, true);
    console.log('✅ Fresh role detection result:', result);
    return result;
  };
  
  // Debug helper - shows available commands
  (window as any).roleDebugHelp = () => {
    console.log(`
🛠️  ROLE DEBUG COMMANDS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📋 checkRoleCache(address)        - Check cached role for specific address
🧹 clearRoleCache()               - Clear all role cache
🧹 clearRoleCache(address)        - Clear cache for specific address  
📋 listAllRoleCache()             - Show all cached addresses and their roles
🔍 forceRoleDetection(address)    - Force fresh role detection (bypass cache)
🔄 completeReset()                - Clear ALL storage and refresh page
❓ roleDebugHelp()                - Show this help message

Examples:
  checkRoleCache('0xb26bCF9A07A6E040758d2b3e143323F19FF78195')
  clearRoleCache('0xb26bCF9A07A6E040758d2b3e143323F19FF78195')
  forceRoleDetection('0xb26bCF9A07A6E040758d2b3e143323F19FF78195')
  completeReset()  // ⚠️ Clears everything and refreshes

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
  };
  
  // Auto-show help on page load
  console.log('🛠️ Role debug tools loaded! Type roleDebugHelp() for available commands.');
  
  // Add complete reset function for debugging
  (window as any).completeReset = () => {
    console.log('🔄 Performing complete application reset...');
    
    // Clear all localStorage
    try {
      localStorage.clear();
      console.log('✅ Cleared all localStorage');
    } catch (e) {
      console.warn('Failed to clear localStorage:', e);
    }
    
    // Clear all sessionStorage
    try {
      sessionStorage.clear();
      console.log('✅ Cleared all sessionStorage');
    } catch (e) {
      console.warn('Failed to clear sessionStorage:', e);
    }
    
    console.log('🔄 Complete reset done. Refreshing page...');
    window.location.reload();
  };
  
  // Add temporary admin testing function
  (window as any).setCurrentUserAsAdmin = () => {
    console.log('🔑 Setting current connected wallet as admin for testing...');
    
    // Try to get the current connected address from the store
    try {
      const storeState = JSON.parse(localStorage.getItem('altheia-app-state') || '{}');
      const walletAddress = storeState?.state?.walletAddress;
      
      if (walletAddress) {
        console.log('🔑 Found connected address from store:', walletAddress);
        const result = roleDetectionService.setManualRole(walletAddress, 'admin');
        console.log('✅ Current wallet is now marked as admin. Result:', result);
        console.log('🔄 Refreshing page to apply changes...');
        setTimeout(() => window.location.reload(), 1000);
        return walletAddress;
      } else {
        console.log('❌ No connected wallet found in store. Please connect a wallet first.');
        console.log('💡 Available store state:', storeState);
        return null;
      }
    } catch (error) {
      console.error('❌ Error accessing wallet state:', error);
      return null;
    }
  };
  
  // Debug function to test admin login flow
  (window as any).testAdminFlow = async () => {
    console.log('🧪 Testing admin flow...');
    const adminAddress = ADMIN_WALLET_ADDRESS;
    console.log('🧪 Admin address:', adminAddress);
    
    // Clear any existing cache
    roleDetectionService.clearCacheForAddress(adminAddress);
    
    // Test role detection
    const result = await roleDetectionService.detectUserRole(adminAddress, true);
    console.log('🧪 Admin detection result:', result);
    
    return result;
  };
  
  // Debug function to force set current user as admin (for testing)
  (window as any).forceSetCurrentUserAsAdmin = () => {
    console.log('🧪 Force setting current user as admin...');
    
    // Get current address from localStorage or other source if available
    const storedState = localStorage.getItem('altheia-app-storage');
    if (storedState) {
      try {
        const parsed = JSON.parse(storedState);
        const currentAddress = parsed.state?.walletAddress;
        
        if (currentAddress) {
          console.log('🧪 Setting manual admin role for address:', currentAddress);
          roleDetectionService.setManualRole(currentAddress, 'admin');
          
          // Force re-detection
          return roleDetectionService.detectUserRole(currentAddress, true);
        }
      } catch (error) {
        console.error('🧪 Error reading stored state:', error);
      }
    }
    
    console.log('🧪 No current address found, using default admin address');
    roleDetectionService.setManualRole(ADMIN_WALLET_ADDRESS, 'admin');
    return roleDetectionService.detectUserRole(ADMIN_WALLET_ADDRESS, true);
  };
  
  // Debug function to test validator detection with detailed logging
  (window as any).testValidatorDetection = async (testAddress?: string) => {
    console.log('🧪 ===== MANUAL VALIDATOR DETECTION TEST =====');
    
    // Use test address or prompt for one
    const address = testAddress || prompt('Enter wallet address to test validator detection:');
    
    if (!address) {
      console.log('❌ No address provided');
      return;
    }
    
    console.log('🧪 Testing validator detection for address:', address);
    
    try {
      // Test the checkIsValidator function directly
      const service = new RoleDetectionService();
      console.log('🧪 Calling checkIsValidator directly...');
      const validatorData = await service.checkIsValidator(address);
      
      console.log('🧪 Direct validator check result:', validatorData);
      
      // Also test full role detection
      console.log('🧪 Calling full role detection...');
      const fullResult = await service.detectUserRole(address, true);
      
      console.log('🧪 Full role detection result:', fullResult);
      
    } catch (error) {
      console.error('🧪 Test failed with error:', error);
    }
    
    console.log('🧪 ===== TEST COMPLETE =====');
  };

  // Quick test with predefined test validator address
  (window as any).testValidatorDetectionQuick = () => {
    (window as any).testValidatorDetection('0xb26bCF9A07A6E040758d2b3e143323F19FF78195');
  };

  console.log('🧪 Validator detection test functions loaded:');
  console.log('🧪 - testValidatorDetection(address?) - Test any address');
  console.log('🧪 - testValidatorDetectionQuick() - Test with predefined address');
}
