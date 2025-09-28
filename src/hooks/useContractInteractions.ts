import { useCallback } from 'react';
import { useAltheiaIssuer } from './contracts/useAltheiaIssuer';
import { useAltheiaValidator } from './contracts/useAltheiaValidator';
import { useAltheiaOracle } from './contracts/useAltheiaOracle';
import { useAltheiaScoreRegistry } from './contracts/useAltheiaRegistry';
import { contractService } from '../utils/contractService';

/**
 * Hook for managing smart contract interactions with the contract service
 * Note: Many functions have been deprecated due to ABI schema changes
 */
export function useContractInteractions() {
  const issuer = useAltheiaIssuer();
  const validator = useAltheiaValidator();
  const oracle = useAltheiaOracle();
  const registry = useAltheiaScoreRegistry();

  /**
   * Submit asset to AltheiaIssuer contract
   */
  const submitAsset = useCallback((asset: any) => {
    // Prepare asset data for contract submission
    const contractData = contractService.prepareAssetSubmission(asset);
    
    // Submit using issuer contract with correct function signature
    return issuer.submitAsset(
      contractData.tokenAddress,
      contractData.assetType,
      contractData.jurisdiction,
      contractData.ipfsMetadataHash
    );
  }, [issuer]);

  /**
   * Submit validation to AltheiaValidator contract
   */
  const submitValidation = useCallback((validation: any) => {
    // Prepare validation data
    const contractData = contractService.prepareValidationSubmission(validation);
    
    // Submit using validator contract with correct function signature
    return validator.submitScore(
      Number(contractData.assetId), // Convert bigint to number
      Number(contractData.score), // Using single score instead of separate risk/yield scores
      Number(contractData.score), // Using same score for yield (could be different in real implementation)
      contractData.validationData || contractData.reportHash || 'default-hash'
    );
  }, [validator]);

  /**
   * Oracle scoring - no longer supported
   */
  const submitOracleScoring = useCallback((_scoring: any) => {
    throw new Error('Oracle external data requests are no longer supported in the new ABI schema.');
  }, []);

  /**
   * Register asset - no longer supported
   */
  const registerAsset = useCallback((_assetId: number, _tokenAddress: string, _metadata: any) => {
    throw new Error('Asset registration is no longer supported in AltheiaScoreRegistry.');
  }, []);

  /**
   * Create buy order - no longer supported
   */
  const createBuyOrder = useCallback((_assetId: number, _amount: number, _maxPrice: string) => {
    throw new Error('Buy orders are no longer supported in AltheiaScoreRegistry.');
  }, []);

  /**
   * Create sell order - no longer supported
   */
  const createSellOrder = useCallback((_assetId: number, _amount: number, _price: string) => {
    throw new Error('Sell orders are no longer supported in AltheiaScoreRegistry.');
  }, []);

  /**
   * Execute order - no longer supported
   */
  const executeOrder = useCallback((_orderId: number) => {
    throw new Error('Order execution is no longer supported in AltheiaScoreRegistry.');
  }, []);

  /**
   * Get asset registry data - no longer supported
   */
  const getAssetData = useCallback((_assetId: number) => {
    throw new Error('Asset registry queries are no longer supported in AltheiaScoreRegistry.');
  }, []);

  return {
    // Working functions
    submitAsset,
    submitValidation,
    
    // Legacy functions (throw errors)
    submitOracleScoring,
    registerAsset,
    createBuyOrder,
    createSellOrder,
    executeOrder,
    getAssetData,
    
    // Contract hooks for direct access
    issuer,
    validator,
    oracle,
    registry,
  };
}
