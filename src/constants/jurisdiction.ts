// Jurisdiction and asset type constants for the Altheia platform
// Platform is restricted to US jurisdiction only

export const SUPPORTED_JURISDICTION = 'US' as const;

export const JURISDICTION_CONFIG = {
  code: 'US',
  name: 'United States',
  description: 'This platform operates exclusively under US jurisdiction',
  regulatoryFramework: 'SEC, FINRA, and state regulations'
} as const;

// Core asset types that all validators/issuers must support at least one of
export const CORE_ASSET_TYPES = [
  {
    id: 'REIT',
    name: 'Real Estate Investment Trust (REIT)',
    description: 'Publicly or privately traded REITs focusing on real estate investments',
    category: 'core',
    required: true
  },
  {
    id: 'BOND',
    name: 'Bond Securities',
    description: 'Corporate, municipal, or government bond instruments',
    category: 'core',
    required: true
  }
] as const;

// Additional specialty asset types (optional)
export const SPECIALTY_ASSET_TYPES = [
  {
    id: 'COMMODITIES',
    name: 'Commodities',
    description: 'Physical commodities, commodity funds, and related derivatives',
    category: 'specialty',
    required: false
  },
  {
    id: 'PRIVATE_EQUITY',
    name: 'Private Equity',
    description: 'Private equity funds and direct private investments',
    category: 'specialty',
    required: false
  },
  {
    id: 'STRUCTURED_PRODUCTS',
    name: 'Structured Products',
    description: 'Complex financial instruments and structured investment products',
    category: 'specialty',
    required: false
  }
] as const;

// All supported asset types combined
export const ALL_ASSET_TYPES = [...CORE_ASSET_TYPES, ...SPECIALTY_ASSET_TYPES] as const;

// Validation function for US jurisdiction
export const isValidUSJurisdiction = (jurisdiction: string): boolean => {
  return jurisdiction === SUPPORTED_JURISDICTION;
};

// Validation function to ensure at least one core asset type is selected
export const validateAssetTypeSelection = (selectedTypes: string[]): { isValid: boolean; message?: string } => {
  const hasCoreType = selectedTypes.some(type => 
    CORE_ASSET_TYPES.some(coreType => coreType.id === type)
  );

  if (!hasCoreType) {
    return {
      isValid: false,
      message: 'You must select at least one core asset type (REIT or BOND) to participate in the platform.'
    };
  }

  return { isValid: true };
};

// Helper functions
export const getAssetTypeById = (id: string) => ALL_ASSET_TYPES.find(type => type.id === id);
export const getCoreAssetTypes = () => CORE_ASSET_TYPES;
export const getSpecialtyAssetTypes = () => SPECIALTY_ASSET_TYPES;
