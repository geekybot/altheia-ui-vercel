import { useState, useEffect, useCallback, useMemo } from 'react';
import { APIService } from '../../services/apiService';
import { useWeb3 } from '../useWeb3';

export interface UserProfile {
  wallet_address: string;
  role: 'issuer' | 'validator' | 'investor' | 'analyst' | 'admin';
  is_registered: boolean;
  is_verified: boolean;
  verification_status: 'verified' | 'pending' | 'not_required';
  registration_data?: {
    business_name?: string;
    business_type?: string;
    jurisdiction?: string;
    registration_number?: string;
    website?: string;
    description?: string;
    created_at?: string;
    approved_at?: string | null;
  };
  personal_info?: {
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
  };
  permissions?: string[];
  kyc_status?: 'none' | 'pending' | 'approved' | 'rejected';
  registration_date?: string;
  verification_date?: string;
}

export function useProfile() {
  const { address } = useWeb3();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastFetchedAddress, setLastFetchedAddress] = useState<string | null>(null);

  // Create APIService instance only once
  const apiService = useMemo(() => new APIService(), []);

  const fetchProfile = useCallback(async () => {
    if (!address || address === lastFetchedAddress) {
      return; // Don't fetch if address hasn't changed
    }

    setIsLoading(true);
    setError(null);

    try {
      // Set wallet address in APIService for authentication
      apiService.setWalletAddress(address);
      
      const response = await apiService.getUserProfile();
      
      console.log('🔍 useProfile - API Response:', response);
      
      if (response.success && response.data) {
        console.log('✅ useProfile - Setting profile data:', response.data);
        setProfile(response.data);
        setLastFetchedAddress(address);
      } else {
        // Profile not found or error - this is normal for new users
        setProfile(null);
        setLastFetchedAddress(address);
      }
    } catch (err) {
      console.warn('Profile fetch failed (this is normal for new users):', err);
      // Don't set error for normal "profile not found" cases
      setProfile(null);
      setLastFetchedAddress(address);
    } finally {
      setIsLoading(false);
    }
  }, [address, lastFetchedAddress, apiService]);

  // Fetch profile when address changes
  useEffect(() => {
    if (!address) {
      setProfile(null);
      setLastFetchedAddress(null);
      return;
    }

    // Only fetch if we haven't fetched for this address yet
    if (address !== lastFetchedAddress) {
      fetchProfile();
    }
  }, [address, lastFetchedAddress, fetchProfile]);

  const refreshProfile = useCallback(() => {
    return fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    isLoading,
    error,
    refreshProfile,
    hasProfile: profile !== null
  };
}
