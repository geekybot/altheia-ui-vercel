/**
 * Altheia Platform API Service
 * 
 * Base URL: Configured via VITE_API_BASE_URL environment variable
 * Authentication: X-Wallet-Address header only (demo mode)
 * No signature verification required
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

// Admin wallet address from API documentation
const ADMIN_WALLET_ADDRESS = '0x0F6913362855d81b5236A398c9dc05566228f11a';

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, string>;
  };
  timestamp?: string;
}

export class APIService {
  private baseURL: string;
  public walletAddress: string | null = null; // Allow external injection
  private useAdminMode: boolean = false; // Flag to use admin wallet for admin endpoints

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  /**
   * Set wallet address for authentication
   */
  setWalletAddress(address: string | null) {
    this.walletAddress = address;
  }

  /**
   * Enable admin demo mode - uses admin wallet address for admin endpoints
   */
  enableAdminDemoMode() {
    this.useAdminMode = true;
    console.log('🔧 [API] Admin demo mode enabled - using admin wallet for admin endpoints');
  }

  /**
   * Disable admin demo mode - uses connected wallet address
   */
  disableAdminDemoMode() {
    this.useAdminMode = false;
    console.log('🔧 [API] Admin demo mode disabled - using connected wallet');
  }

  /**
   * Check if current user should have admin access
   */
  shouldUseAdminWallet(endpoint: string): boolean {
    return this.useAdminMode && endpoint.startsWith('/admin');
  }

  /**
   * Make authenticated API request
   */
  private async makeRequest<T = any>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const shouldUseAdmin = this.shouldUseAdminWallet(endpoint);
    const walletAddress = shouldUseAdmin ? ADMIN_WALLET_ADDRESS : this.getWalletAddress();

    if (shouldUseAdmin) {
      console.log(`🔑 [API] Using admin wallet for ${endpoint}: ${ADMIN_WALLET_ADDRESS}`);
    }

    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add wallet address header if available
    if (walletAddress) {
      defaultHeaders['X-Wallet-Address'] = walletAddress;
    }

    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || `API request failed: ${response.status}`);
    }

    return data;
  }

  /**
   * Get current wallet address from global state
   * This will be implemented to work with your existing wallet connection
   */
  private getWalletAddress(): string | null {
    // Return injected wallet address if available
    if (this.walletAddress) {
      return this.walletAddress;
    }
    
    // TODO: Integrate with existing wallet state management
    // For now, return null - will be implemented in next step
    return null;
  }

  // ==========================================
  // HEALTH CHECK
  // ==========================================

  /**
   * Check API server status
   */
  async checkHealth(): Promise<{ success: boolean; message: string; timestamp: string }> {
    return this.makeRequest('/health');
  }

  // ==========================================
  // USER MANAGEMENT
  // ==========================================

  /**
   * Get user profile and role information
   */
  async getUserProfile() {
    return this.makeRequest('/user/profile');
  }

  /**
   * Get user onboarding stage information
   */
  async getUserStage() {
    return this.makeRequest('/user/stage');
  }

  // ==========================================
  // ISSUER MANAGEMENT
  // ==========================================

  /**
   * Submit issuer registration application
   */
  async registerIssuer(data: {
    business_name: string;
    jurisdiction: string;
    business_type: string;
    regulatory_license?: string;
    website?: string;
    description: string;
    documents?: Array<{
      file_name: string;
      file_type: string;
      ipfs_hash: string;
      file_size: number;
      mime_type: string;
    }>;
  }) {
    return this.makeRequest('/issuers/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ==========================================
  // VALIDATOR MANAGEMENT
  // ==========================================

  /**
   * Submit validator registration application
   */
  async registerValidator(data: {
    professional_title: string;
    organization: string;
    years_experience: number;
    specializations: string[];
    certifications: string[];
    stake_amount: string;
    description: string;
    documents?: Array<{
      file_name: string;
      file_type: string;
      ipfs_hash: string;
      file_size: number;
      mime_type: string;
    }>;
  }) {
    return this.makeRequest('/validators/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ==========================================
  // ASSET MANAGEMENT
  // ==========================================

  /**
   * Submit asset for validation
   */
  async submitAsset(data: {
    blockchain_id: string;
    token_address: string;
    asset_type: string;
    jurisdiction: string;
    asset_name: string;
    description: string;
    total_value: string;
    expected_yield: string;
    maturity_date: string;
    metadata?: Record<string, any>;
    documents?: Array<{
      file_name: string;
      file_type: string;
      ipfs_hash: string;
      file_size: number;
      mime_type: string;
    }>;
    risk_factors?: string[];
    collateral_description?: string;
    ipfs_metadata_hash?: string;
    blockchain_tx_hash?: string;
  }) {
    return this.makeRequest('/assets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Get list of assets with filtering
   */
  async getAssets(filters: {
    status?: string;
    asset_type?: string;
    issuer_id?: string;
    validator_id?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    const endpoint = queryParams.toString() 
      ? `/assets?${queryParams}` 
      : '/assets';

    return this.makeRequest(endpoint);
  }

  /**
   * Get detailed asset information
   */
  async getAssetDetails(assetId: string) {
    return this.makeRequest(`/assets/${assetId}`);
  }

  /**
   * Submit asset risk score (Validator only)
   */
  async submitAssetScore(assetId: string, data: {
    risk_score: number;
    yield_score: number;
    comments: string;
    detailed_analysis?: {
      market_analysis?: string;
      financial_health?: string;
      risk_factors?: string;
    };
    blockchain_tx_hash?: string;
  }) {
    return this.makeRequest(`/assets/${assetId}/score`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ==========================================
  // DASHBOARD
  // ==========================================

  /**
   * Get dashboard data based on user role
   */
  async getDashboardData() {
    return this.makeRequest('/dashboard');
  }

  // ==========================================
  // ADMIN OPERATIONS
  // ==========================================

  /**
   * Get all issuer registrations (Admin only)
   */
  async getAdminIssuers(filters: {
    status?: 'pending' | 'approved' | 'rejected';
    limit?: number;
    offset?: number;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    const endpoint = queryParams.toString() 
      ? `/admin/issuers?${queryParams}` 
      : '/admin/issuers';

    return this.makeRequest(endpoint);
  }

  /**
   * Get all validator registrations (Admin only)
   */
  async getAdminValidators(filters: {
    status?: 'pending' | 'approved' | 'rejected';
    limit?: number;
    offset?: number;
  } = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    const endpoint = queryParams.toString() 
      ? `/admin/validators?${queryParams}` 
      : '/admin/validators';

    return this.makeRequest(endpoint);
  }

  /**
   * Approve or reject issuer registration (Admin only)
   */
  async approveIssuer(issuerId: string, data: {
    action: 'approve' | 'reject';
    blockchain_tx_hash?: string;
    admin_notes?: string;
  }) {
    return this.makeRequest(`/admin/issuers/${issuerId}/approve`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Approve or reject validator registration (Admin only)
   */
  async approveValidator(validatorId: string, data: {
    action: 'approve' | 'reject';
    blockchain_tx_hash?: string;
    admin_notes?: string;
  }) {
    return this.makeRequest(`/admin/validators/${validatorId}/approve`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Get platform analytics (Admin only)
   */
  async getAdminAnalytics() {
    return this.makeRequest('/admin/analytics');
  }

  // ==========================================
  // IPFS FILE UPLOAD (Pinata Signed URLs)
  // ==========================================

  /**
   * Get a signed upload URL for secure file upload to IPFS
   * Returns a temporary URL (30 seconds) for direct upload to Pinata
   */
  async getSignedUploadUrl(): Promise<{ url: string }> {
    return this.makeRequest('/ipfs/upload-url', {
      method: 'GET',
    });
  }

  /**
   * Upload file metadata after successful IPFS upload
   * This stores the file reference in our database
   */
  async saveFileMetadata(data: {
    file_name: string;
    file_type: string;
    ipfs_hash: string;
    file_size: number;
    mime_type: string;
    category?: 'kyc' | 'legal' | 'audit' | 'other';
  }) {
    return this.makeRequest('/ipfs/metadata', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Get file metadata from IPFS hash
   */
  async getFileMetadata(ipfsHash: string) {
    return this.makeRequest(`/ipfs/metadata/${ipfsHash}`);
  }

  // ==========================================
  // ADMIN MANAGEMENT
  // ==========================================
}

// Export singleton instance
export const apiService = new APIService();
