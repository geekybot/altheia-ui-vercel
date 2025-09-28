import { ContractAssetSubmission, ValidationSubmission, OracleScoringSubmission } from '../types';

/**
 * Contract service for handling smart contract interactions
 * This service provides utility functions that can be used with hooks in React components
 * Note: These functions return data that should be passed to the appropriate contract hooks
 */
export class ContractService {
  
  /**
   * Prepare asset submission data for AltheiaIssuer contract
   * Returns data that should be used with useAltheiaIssuer().submitAsset()
   */
  prepareAssetSubmission(submission: ContractAssetSubmission) {
    // Validate inputs match contract requirements
    if (!submission.tokenAddress || !submission.assetType || !submission.jurisdiction || !submission.ipfsMetadataHash) {
      throw new Error('Missing required parameters for submitAsset');
    }

    // Validate address format
    if (!this.isValidContractAddress(submission.tokenAddress)) {
      throw new Error('Invalid token address format');
    }

    // Format data for contract
    return {
      tokenAddress: submission.tokenAddress as `0x${string}`,
      assetType: this.formatAssetTypeForContract(submission.assetType),
      jurisdiction: submission.jurisdiction,
      ipfsMetadataHash: submission.ipfsMetadataHash
    };
  }

  /**
   * Prepare validation submission data for AltheiaValidator contract
   * Returns data that should be used with validator contract hooks
   */
  prepareValidationSubmission(validation: ValidationSubmission) {
    // Validate inputs
    if (!validation.assetId || validation.score < 0 || validation.score > 100) {
      throw new Error('Invalid validation parameters');
    }

    if (!validation.reportHash) {
      throw new Error('IPFS report hash is required');
    }

    // For now, return a placeholder structure
    // The actual validator contract function needs to be mapped from the ABI
    return {
      assetId: BigInt(validation.assetId),
      score: BigInt(validation.score),
      reportHash: validation.reportHash,
      validationData: JSON.stringify(validation.validationData)
    };
  }

  /**
   * Prepare oracle scoring data for AltheiaOracle contract
   * Returns data that should be used with oracle contract hooks
   */
  prepareOracleScoring(scoring: OracleScoringSubmission) {
    // Validate inputs
    if (!scoring.assetId || scoring.riskScore < 0 || scoring.riskScore > 100) {
      throw new Error('Invalid scoring parameters');
    }

    // Prepare market conditions data (encoded as bytes for contract)
    const marketConditions = JSON.stringify({
      riskScore: scoring.riskScore,
      riskFactors: scoring.riskFactors,
      confidence: scoring.confidence,
      modelId: scoring.modelId,
      scoringData: scoring.scoringData
    });

    // Convert to bytes format for contract
    const marketConditionsBytes = new TextEncoder().encode(marketConditions);
    const marketConditionsHex = '0x' + Array.from(marketConditionsBytes)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');

    return {
      assetId: BigInt(scoring.assetId),
      marketConditions: marketConditionsHex as `0x${string}`
    };
  }

  /**
   * Prepare oracle external data request
   * Returns data for oracle.requestExternalData()
   */
  prepareOracleDataRequest(apiEndpoint: string, requestData: any) {
    const requestDataBytes = new TextEncoder().encode(JSON.stringify(requestData));
    const requestDataHex = '0x' + Array.from(requestDataBytes)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');

    return {
      apiEndpoint,
      requestData: requestDataHex as `0x${string}`
    };
  }

  /**
   * Prepare registry asset registration
   * Returns data for registry.registerAsset()
   */
  prepareAssetRegistration(assetId: number, tokenAddress: string, metadata: any) {
    if (!this.isValidContractAddress(tokenAddress)) {
      throw new Error('Invalid token address format');
    }

    const metadataBytes = new TextEncoder().encode(JSON.stringify(metadata));
    const metadataHex = '0x' + Array.from(metadataBytes)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');

    return {
      assetId: BigInt(assetId),
      tokenAddress: tokenAddress as `0x${string}`,
      metadata: metadataHex as `0x${string}`
    };
  }

  /**
   * Validate contract address format
   */
  isValidContractAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }

  /**
   * Convert asset type to contract-compatible format
   */
  formatAssetTypeForContract(assetType: string): string {
    // Convert frontend asset types to contract-expected format
    const typeMapping: Record<string, string> = {
      'treasury': 'Treasury',
      'real-estate': 'RealEstate',
      'sme-loan': 'SMELoan',
      'corporate-bond': 'CorporateBond',
      'structured-product': 'StructuredProduct',
      'other': 'Other'
    };

    return typeMapping[assetType] || assetType;
  }

  /**
   * Convert jurisdiction to contract-compatible format
   */
  formatJurisdictionForContract(jurisdiction: string): string {
    // Ensure jurisdiction is in the format expected by contracts
    return jurisdiction.replace(/\s+/g, ''); // Remove spaces for now
  }

  /**
   * Helper to encode string data as bytes for contracts
   */
  encodeStringAsBytes(data: string): `0x${string}` {
    const bytes = new TextEncoder().encode(data);
    return ('0x' + Array.from(bytes)
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('')) as `0x${string}`;
  }

  /**
   * Helper to decode bytes data from contracts
   */
  decodeBytesAsString(hexData: string): string {
    const hex = hexData.startsWith('0x') ? hexData.slice(2) : hexData;
    const bytes = new Uint8Array(hex.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []);
    return new TextDecoder().decode(bytes);
  }
}

// Export singleton instance
export const contractService = new ContractService();

// Default export as well for compatibility
export default contractService;
