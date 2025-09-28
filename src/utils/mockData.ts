import { faker } from '@faker-js/faker';
import { 
  Asset, 
  AssetStatus, 
  AssetType, 
  Document, 
  RiskGrade, 
  RiskScore, 
  ScoringModel 
} from '../types';

export const assetTypes: AssetType[] = [
  'treasury',
  'real-estate',
  'sme-loan',
  'corporate-bond',
  'structured-product',
  'other'
];

export const jurisdictions = [
  'US',
  'EU',
  'UK',
  'SG',
  'CH',
  'JP',
  'CA',
  'AU',
  'HK',
  'UAE'
];

export const backings = [
  'Government',
  'Real Estate',
  'Commodities',
  'Corporate Revenue',
  'Sovereign Debt',
  'Physical Assets',
  'Cryptocurrencies',
  'Stocks',
  'Bonds',
  'Mixed'
];

export const riskGrades: RiskGrade[] = ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'CC', 'C', 'D'];

export const generateMockDocument = (): Document => {
  const types = ['kyc', 'legal', 'audit', 'other'] as const;
  return {
    id: faker.string.uuid(),
    name: faker.system.fileName(),
    url: faker.internet.url(),
    type: types[Math.floor(Math.random() * types.length)],
    uploadedAt: faker.date.recent(),
  };
};

export const generateMockAssets = (count: number): Asset[] => {
  return Array.from({ length: count }, () => {
    const status = faker.helpers.arrayElement(['pending', 'verified', 'scored', 'rejected'] as AssetStatus[]);
    const assetType = faker.helpers.arrayElement(assetTypes);
    const baseAsset: Asset = {
      id: faker.string.uuid(),
      name: `${faker.company.name()} ${assetType.charAt(0).toUpperCase() + assetType.slice(1)}`,
      tokenAddress: `0x${faker.string.hexadecimal({ length: 40, casing: 'lower' })}`,
      assetType,
      jurisdiction: faker.helpers.arrayElement(jurisdictions),
      maturity: faker.date.future().toLocaleDateString(),
      yieldRate: parseFloat(faker.finance.amount(1, 15, 2)),
      backing: faker.helpers.arrayElement(backings),
      documents: Array.from({ length: faker.number.int({ min: 1, max: 4 }) }, generateMockDocument),
      status,
      issuerId: faker.string.uuid(),
      createdAt: faker.date.recent(),
      updatedAt: faker.date.recent(),
    };

    if (status === 'verified' || status === 'scored') {
      baseAsset.validatorId = faker.string.uuid();
      baseAsset.metrics = {
        id: faker.string.uuid(),
        assetId: baseAsset.id,
        annualizedYield: parseFloat(faker.finance.amount(1, 15, 2)),
        drawdownPercentage: parseFloat(faker.finance.amount(0, 10, 2)),
        volatility: parseFloat(faker.finance.amount(1, 30, 2)),
        updatedAt: faker.date.recent(),
        validatorId: baseAsset.validatorId,
      };
    }

    if (status === 'scored') {
      baseAsset.analystId = faker.string.uuid();
      baseAsset.riskScore = generateMockRiskScore(baseAsset.id, baseAsset.analystId);
    }

    return baseAsset;
  });
};

export const generateMockRiskScore = (assetId: string, analystId: string): RiskScore => {
  const score = faker.number.int({ min: 1, max: 100 });
  const gradeIndex = Math.floor(score / 10);
  const grade = riskGrades[9 - (gradeIndex > 9 ? 9 : gradeIndex)];
  
  return {
    id: faker.string.uuid(),
    assetId,
    modelId: faker.string.uuid(),
    grade,
    score,
    breakdown: {
      yieldScore: faker.number.int({ min: 1, max: 25 }),
      volatilityScore: faker.number.int({ min: 1, max: 25 }),
      jurisdictionScore: faker.number.int({ min: 1, max: 25 }),
      backingScore: faker.number.int({ min: 1, max: 25 }),
    },
    createdAt: faker.date.recent(),
    analystId,
  };
};

export const generateMockRiskScores = (count: number): RiskScore[] => {
  return Array.from({ length: count }, () => {
    return generateMockRiskScore(faker.string.uuid(), faker.string.uuid());
  });
};

export const generateMockModels = (): ScoringModel[] => {
  return Array.from({ length: 5 }, (_, index) => {
    const version = `v${index + 1}.0`;
    return {
      id: faker.string.uuid(),
      name: `RWA Risk Model ${version}`,
      description: faker.lorem.paragraph(),
      version,
      createdBy: faker.string.uuid(),
      createdAt: faker.date.past(),
      active: index === 4, // latest model is active
    };
  });
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatPercentage = (value: number): string => {
  return `${value.toFixed(2)}%`;
};

export const getRiskGradeColor = (grade: RiskGrade): string => {
  const gradeMap: Record<RiskGrade, string> = {
    'AAA': 'bg-success-100 text-success-800',
    'AA': 'bg-success-100 text-success-800',
    'A': 'bg-success-100 text-success-800',
    'BBB': 'bg-primary-100 text-primary-800',
    'BB': 'bg-primary-100 text-primary-800',
    'B': 'bg-primary-100 text-primary-800',
    'CCC': 'bg-warning-100 text-warning-800',
    'CC': 'bg-warning-100 text-warning-800',
    'C': 'bg-error-100 text-error-800',
    'D': 'bg-error-100 text-error-800',
  };
  
  return gradeMap[grade] || 'bg-dark-100 text-dark-800';
};

export const getStatusColor = (status: AssetStatus): string => {
  const statusMap: Record<AssetStatus, string> = {
    'pending': 'bg-dark-100 text-dark-800',
    'verified': 'bg-primary-100 text-primary-800',
    'scored': 'bg-success-100 text-success-800',
    'rejected': 'bg-error-100 text-error-800',
  };
  
  return statusMap[status] || 'bg-dark-100 text-dark-800';
};

// Quick Fill data generators for asset submission forms
export const generateQuickFillAssetData = () => {
  const assetType = faker.helpers.arrayElement(assetTypes);
  const jurisdiction = faker.helpers.arrayElement(['US', 'SG', 'EU', 'UAE', 'UK', 'AU']);
  
  return {
    // Basic Information
    assetName: `${faker.company.name()} ${assetType.charAt(0).toUpperCase() + assetType.slice(1)} Project`,
    assetType: assetType as 'real_estate' | 'commodity' | 'equipment' | 'infrastructure' | 'other',
    description: `A premium ${assetType} investment opportunity featuring ${faker.company.buzzPhrase().toLowerCase()}. This asset offers stable returns with ${faker.company.buzzAdjective()} market positioning and strong fundamentals.`,
    
    // Financial Information
    estimatedValue: faker.finance.amount(500000, 50000000, 0),
    currency: 'USD',
    acquisitionCost: faker.finance.amount(400000, 45000000, 0),
    
    // Location & Legal
    location: `${faker.location.city()}, ${faker.location.state()}`,
    jurisdiction,
    legalStructure: faker.helpers.arrayElement(['LLC', 'Corporation', 'Partnership', 'Trust', 'Fund']),
    
    // Tokenization Parameters
    tokenSymbol: faker.string.alpha({ length: 3, casing: 'upper' }) + faker.string.alpha({ length: 1, casing: 'upper' }),
    totalTokens: faker.finance.amount(1000000, 100000000, 0),
    tokenPrice: faker.finance.amount(1, 100, 2),
    minimumInvestment: faker.finance.amount(1000, 50000, 0),
    
    // Additional API fields for backend submission
    expectedYield: faker.finance.amount(3, 15, 2),
    maturityDate: faker.date.future({ years: 5 }).toISOString().split('T')[0], // YYYY-MM-DD format
    riskFactors: [
      `Market volatility in ${assetType} sector`,
      'Regulatory changes in target jurisdiction',
      'Liquidity risks during economic downturns',
      faker.helpers.arrayElement([
        'Interest rate fluctuations',
        'Currency exchange risks',
        'Property market conditions',
        'Commodity price volatility'
      ])
    ],
    collateralDescription: `Secured by ${faker.company.buzzNoun()} with ${faker.company.buzzAdjective()} backing and comprehensive insurance coverage.`,
    metadata: {
      quickFillGenerated: true,
      generatedAt: new Date().toISOString(),
      assetType,
      jurisdiction
    }
  };
};

// Generate mock IPFS hash for testing
export const generateMockIPFSHash = (): string => {
  return `Qm${faker.string.alphanumeric({ length: 44, casing: 'mixed' })}`;
};

// Generate mock documents array for asset submission
export const generateMockAssetDocuments = () => {
  return [
    {
      file_name: 'property_valuation_report.pdf',
      file_type: 'valuation',
      ipfs_hash: generateMockIPFSHash(),
      file_size: faker.number.int({ min: 1024 * 100, max: 1024 * 1024 * 10 }), // 100KB to 10MB
      mime_type: 'application/pdf'
    },
    {
      file_name: 'legal_documentation.pdf', 
      file_type: 'legal',
      ipfs_hash: generateMockIPFSHash(),
      file_size: faker.number.int({ min: 1024 * 50, max: 1024 * 1024 * 5 }), // 50KB to 5MB
      mime_type: 'application/pdf'
    },
    {
      file_name: 'property_photos.zip',
      file_type: 'photos',
      ipfs_hash: generateMockIPFSHash(),
      file_size: faker.number.int({ min: 1024 * 1024 * 2, max: 1024 * 1024 * 50 }), // 2MB to 50MB
      mime_type: 'application/zip'
    }
  ];
};