import { useState } from 'react';
import { useAccount, useWaitForTransactionReceipt } from 'wagmi';
import { useAltheiaIssuer } from './useAltheiaIssuer';
import { ipfsService } from '../../utils/ipfsService';
import { apiService } from '../../services/apiService';
import { AssetType } from '../../types';

export interface AssetSubmissionData {
  name: string;
  tokenAddress: string;
  assetType: AssetType;
  description: string;
  expectedYield: number;
  maturityDate: string;
  totalValue: number;
  minInvestment: number;
  jurisdiction: string;
  regulatoryCompliance: string;
  legalStructure: string;
  riskFactors: string[];
  collateral: string;
  guarantees: string;
  documents: File[];
  currency?: string;
  regulatoryStatus?: string;
  totalSupply?: number;
  pricePerToken?: number;
}

export interface SubmissionStep {
  id: 'ipfs' | 'blockchain' | 'api';
  title: string;
  status: 'pending' | 'loading' | 'success' | 'error';
  txHash?: string;
  error?: string;
}

export function useIssuerAssetSubmission() {
  const { address } = useAccount();
  const { submitAsset, isPending, hash, error: contractError } = useAltheiaIssuer();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState<SubmissionStep['id'] | null>(null);
  const [steps, setSteps] = useState<SubmissionStep[]>([
    { id: 'ipfs', title: 'Uploading metadata to IPFS', status: 'pending' },
    { id: 'blockchain', title: 'Submitting to blockchain', status: 'pending' },
    { id: 'api', title: 'Saving to database', status: 'pending' }
  ]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [assetId, setAssetId] = useState<number | null>(null);
  const [ipfsHash, setIpfsHash] = useState<string | null>(null);

  // Wait for transaction confirmation
  const { isLoading: isConfirming, isSuccess: isConfirmed, data: receipt } = 
    useWaitForTransactionReceipt({ hash });

  const updateStepStatus = (stepId: SubmissionStep['id'], status: SubmissionStep['status'], error?: string, txHash?: string) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId 
        ? { ...step, status, error, txHash }
        : step
    ));
  };

  // Asset ID extraction function (temporarily disabled for demo)
  /*
  const extractAssetIdFromReceipt = (receipt: any): number | null => {
    try {
      // Look for AssetSubmitted event in the logs
      // AssetSubmitted(uint256 indexed assetId, address indexed issuer, address tokenAddress)
      const logs = receipt?.logs || [];
      
      for (const log of logs) {
        // Check if this log has the right number of topics for AssetSubmitted
        // Should have 3 topics: [event signature, assetId, issuer] + data for tokenAddress
        if (log.topics && log.topics.length === 3) {
          try {
            // The assetId is the second topic (index 1) since it's indexed
            const assetIdHex = log.topics[1];
            const assetId = parseInt(assetIdHex, 16);
            
            console.log('📋 [RECEIPT] Found AssetSubmitted event:', {
              assetIdHex,
              assetId,
              issuer: log.topics[2],
              logData: log.data
            });
            
            if (assetId > 0) {
              return assetId;
            }
          } catch (parseError) {
            console.warn('⚠️ [RECEIPT] Failed to parse log:', parseError);
            continue;
          }
        }
      }
      
      console.warn('⚠️ [RECEIPT] No AssetSubmitted event found in receipt');
      return null;
    } catch (error) {
      console.error('🚨 [RECEIPT] Error extracting asset ID:', error);
      return null;
    }
  };
  */

  const submitAssetFlow = async (data: AssetSubmissionData) => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setCurrentStep('ipfs');
    
    try {
      // Step 1: Upload metadata to IPFS
      console.log('🌐 [IPFS] Starting metadata upload...');
      updateStepStatus('ipfs', 'loading');
      
      const metadata = {
        name: data.name,
        description: data.description,
        asset_type: data.assetType,
        expected_yield: data.expectedYield,
        maturity_date: data.maturityDate,
        total_value: data.totalValue,
        min_investment: data.minInvestment,
        jurisdiction: data.jurisdiction,
        regulatory_compliance: data.regulatoryCompliance,
        legal_structure: data.legalStructure,
        risk_factors: data.riskFactors,
        collateral: data.collateral,
        guarantees: data.guarantees,
        created_at: new Date().toISOString(),
        issuer: address
      };

      const ipfsHash = await ipfsService.uploadJSON(metadata, `${data.name}-metadata`);
      console.log('✅ [IPFS] Metadata uploaded:', ipfsHash);
      updateStepStatus('ipfs', 'success');
      setIpfsHash(ipfsHash);

      // Step 2: Submit to blockchain
      console.log('⛓️ [BLOCKCHAIN] Starting transaction...');
      setCurrentStep('blockchain');
      updateStepStatus('blockchain', 'loading');

      submitAsset(
        data.tokenAddress as `0x${string}`,
        data.assetType.toUpperCase(),
        data.jurisdiction,
        ipfsHash
      );

      console.log('⛓️ [BLOCKCHAIN] Transaction submitted');
      updateStepStatus('blockchain', 'loading', undefined, 'pending');

      // Wait for confirmation in a separate effect
      // The confirmation will be handled by the useWaitForTransactionReceipt hook

      return { ipfsHash };
    } catch (error) {
      console.error('🚨 [SUBMISSION] Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setSubmitError(errorMessage);
      
      if (currentStep === 'ipfs') {
        updateStepStatus('ipfs', 'error', errorMessage);
      } else if (currentStep === 'blockchain') {
        updateStepStatus('blockchain', 'error', errorMessage);
      }
      
      setIsSubmitting(false);
      throw error;
    }
  };

  // Handle transaction confirmation
  const handleTransactionConfirmed = async (data: AssetSubmissionData) => {
    if (!receipt || !isConfirmed) return;

    try {
      console.log('✅ [BLOCKCHAIN] Transaction confirmed:', hash);
      updateStepStatus('blockchain', 'success', undefined, hash);

      // Extract asset ID from transaction receipt (hardcoded for demo)
      const extractedAssetId = 4; // Hardcoded for demo purposes
      setAssetId(extractedAssetId);
      console.log('🔧 [DEMO] Using hardcoded asset ID:', extractedAssetId);

      // Step 3: Save to API
      console.log('💾 [API] Starting database save...');
      setCurrentStep('api');
      updateStepStatus('api', 'loading');

      // Set the wallet address for the API service
      apiService.setWalletAddress(address || null);

      const apiData = {
        blockchain_id: "4", // Hardcoded for demo purposes
        token_address: data.tokenAddress,
        asset_name: data.name,
        asset_type: data.assetType.toUpperCase(),
        jurisdiction: data.jurisdiction,
        description: data.description,
        total_value: data.totalValue.toString(),
        expected_yield: data.expectedYield.toString(),
        maturity_date: data.maturityDate,
        metadata: {
          regulatory_compliance: data.regulatoryCompliance,
          legal_structure: data.legalStructure,
          min_investment: data.minInvestment,
          currency: data.currency || 'USD',
          total_supply: data.totalSupply || Math.floor(data.totalValue / (data.pricePerToken || 1)),
          price_per_token: data.pricePerToken || (data.totalValue / (data.totalSupply || 1000000)),
          guarantees: data.guarantees
        },
        risk_factors: data.riskFactors,
        collateral_description: data.collateral,
        ipfs_metadata_hash: ipfsHash || 'temp-hash',
        blockchain_tx_hash: hash
      };

      await apiService.submitAsset(apiData);
      console.log('✅ [API] Data saved to database');
      updateStepStatus('api', 'success');

      console.log('🎉 [SUBMISSION] Complete asset submission successful!');
      setIsSubmitting(false);
      setCurrentStep(null);

    } catch (error) {
      console.error('🚨 [API] Error saving to database:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save to database';
      updateStepStatus('api', 'error', errorMessage);
      setSubmitError(errorMessage);
      setIsSubmitting(false);
    }
  };

  return {
    // State
    isSubmitting,
    currentStep,
    steps,
    submitError,
    assetId,
    ipfsHash,
    isPending,
    isConfirming,
    isConfirmed,
    hash,
    contractError,
    
    // Functions
    submitAssetFlow,
    handleTransactionConfirmed,
    
    // Reset function
    resetSubmission: () => {
      setIsSubmitting(false);
      setCurrentStep(null);
      setSteps([
        { id: 'ipfs', title: 'Uploading metadata to IPFS', status: 'pending' },
        { id: 'blockchain', title: 'Submitting to blockchain', status: 'pending' },
        { id: 'api', title: 'Saving to database', status: 'pending' }
      ]);
      setSubmitError(null);
      setAssetId(null);
      setIpfsHash(null);
    }
  };
}
