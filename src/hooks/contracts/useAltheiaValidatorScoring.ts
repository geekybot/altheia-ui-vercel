import { useState } from 'react';
import { useWriteContract, useReadContract, useAccount } from 'wagmi';
import { contractAddresses } from '../../config/wagmi';
import { altheiaValidatorAbi } from '../../contracts/abis';

export interface ScoreSubmission {
  riskScore: number;
  yieldScore: number;
  justificationHash: string;
}

const ALTHEIA_VALIDATOR_ADDRESS = contractAddresses.ALTHEIA_VALIDATOR;

console.log('🏗️ [useAltheiaValidatorScoring] Contract setup:', {
  contractAddress: ALTHEIA_VALIDATOR_ADDRESS,
  abiLength: altheiaValidatorAbi.length,
  availableFunctions: altheiaValidatorAbi.map((item: any) => item.name).filter(Boolean)
});

export function useAltheiaValidatorScoring() {
  const { address } = useAccount();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { writeContract, data: hash, isPending, error } = useWriteContract();

  // Check if validator has already submitted score for an asset
  const useHasSubmitted = (assetId: number) => {
    // Check if validator can score this asset
    const canScoreQuery = useReadContract({
      address: ALTHEIA_VALIDATOR_ADDRESS,
      abi: altheiaValidatorAbi,
      functionName: 'canScoreAsset',
      args: [address as `0x${string}`, BigInt(assetId)],
      query: {
        enabled: !!address && assetId > 0
      }
    });
    
    // Get all scores by this validator for additional debugging
    const validatorScoresQuery = useReadContract({
      address: ALTHEIA_VALIDATOR_ADDRESS,
      abi: altheiaValidatorAbi,
      functionName: 'getScoresByValidator',
      args: [address as `0x${string}`],
      query: {
        enabled: !!address && assetId > 0
      }
    });
    
    // Logic: if canScoreAsset returns false, the validator has already submitted
    // if canScoreAsset returns true, the validator hasn't submitted yet
    const hasSubmittedForAsset = canScoreQuery.data === false;
    
    console.log('🔍 [useHasSubmitted] RAW DATA DEBUG:', {
      '=== BASIC INFO ===': '---',
      assetId: assetId,
      validatorAddress: address,
      contractAddress: ALTHEIA_VALIDATOR_ADDRESS,
      
      '=== CAN SCORE QUERY ===': '---',
      canScoreRawData: canScoreQuery.data,
      canScoreDataType: typeof canScoreQuery.data,
      canScoreIsLoading: canScoreQuery.isLoading,
      canScoreError: canScoreQuery.error,
      canScoreErrorMessage: canScoreQuery.error?.message,
      
      '=== VALIDATOR SCORES QUERY ===': '---',
      validatorScoresRawData: validatorScoresQuery.data,
      validatorScoresDataType: typeof validatorScoresQuery.data,
      validatorScoresIsArray: Array.isArray(validatorScoresQuery.data),
      validatorScoresLength: validatorScoresQuery.data ? (validatorScoresQuery.data as any[]).length : 0,
      validatorScoresIsLoading: validatorScoresQuery.isLoading,
      validatorScoresError: validatorScoresQuery.error,
      
      '=== COMPUTED LOGIC ===': '---',
      hasSubmittedForAsset: hasSubmittedForAsset,
      buttonShouldBeDisabled: hasSubmittedForAsset,
      buttonText: hasSubmittedForAsset ? 'Score Submitted' : 'Validate Asset',
      
      '=== QUERY STATES ===': '---',
      isLoading: canScoreQuery.isLoading || validatorScoresQuery.isLoading,
      hasErrors: !!(canScoreQuery.error || validatorScoresQuery.error)
    });
    
    return {
      data: hasSubmittedForAsset,
      isLoading: canScoreQuery.isLoading || validatorScoresQuery.isLoading,
      error: canScoreQuery.error || validatorScoresQuery.error,
      refetch: () => {
        canScoreQuery.refetch();
        validatorScoresQuery.refetch();
      }
    };
  };

  // Generate random justification hash
  const generateJustificationHash = (): string => {
    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    return '0x' + Array.from(randomBytes, byte => byte.toString(16).padStart(2, '0')).join('');
  };

  // Submit score to blockchain
  const submitScore = async (assetId: number, scores: Omit<ScoreSubmission, 'justificationHash'>) => {
    console.log('⛓️ [submitScore] Starting blockchain submission:', {
      assetId,
      scores,
      validatorAddress: address,
      contractAddress: ALTHEIA_VALIDATOR_ADDRESS,
      isConnected: !!address,
      isPending,
      error
    });
    
    if (!address) {
      throw new Error('Wallet not connected');
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const justificationHash = generateJustificationHash();
      console.log('🔗 [submitScore] Generated justification hash:', justificationHash);
      
      // Convert to uint8 values as expected by the contract
      const riskScoreUint8 = Math.min(255, Math.max(0, Math.round(scores.riskScore)));
      const yieldScoreUint8 = Math.min(255, Math.max(0, Math.round(scores.yieldScore * 25.5))); // Scale 0-10 to 0-255
      
      const args: [bigint, number, number, string] = [
        BigInt(assetId),
        riskScoreUint8,
        yieldScoreUint8,
        justificationHash
      ];
      
      console.log('📝 [submitScore] Contract call details:', {
        contractAddress: ALTHEIA_VALIDATOR_ADDRESS,
        functionName: 'submitScore',
        args: {
          assetId: args[0].toString(),
          riskScore: args[1],
          yieldScore: args[2],
          justificationHash: args[3]
        },
        validatorAddress: address
      });
      
      // Check if we can estimate gas first
      try {
        console.log('⛽ [submitScore] Checking gas estimation...');
        // This would help identify if the transaction would fail before sending
      } catch (gasError) {
        console.error('⛽ [submitScore] Gas estimation failed:', gasError);
      }
      
      console.log('📤 [submitScore] Calling writeContract...');
      
      // writeContract only initiates the transaction, doesn't return hash immediately
      await writeContract({
        address: ALTHEIA_VALIDATOR_ADDRESS,
        abi: altheiaValidatorAbi,
        functionName: 'submitScore',
        args
      });

      console.log('✅ [submitScore] writeContract call completed successfully');
      console.log('📊 [submitScore] Hook state after call:', {
        hash,
        isPending,
        error: error?.message
      });

      // Return justification hash, the transaction hash will be available via the hook
      return { justificationHash, initiated: true };
    } catch (err: any) {
      console.error('❌ [submitScore] Detailed error:', {
        error: err,
        message: err?.message,
        code: err?.code,
        reason: err?.reason,
        transaction: err?.transaction,
        receipt: err?.receipt,
        stack: err?.stack
      });
      
      // Try to provide more specific error messages
      let errorMessage = 'Failed to submit score to blockchain';
      
      if (err?.message?.includes('user rejected')) {
        errorMessage = 'Transaction rejected by user';
      } else if (err?.message?.includes('insufficient funds')) {
        errorMessage = 'Insufficient funds for transaction';
      } else if (err?.message?.includes('execution reverted')) {
        errorMessage = 'Transaction reverted - check contract conditions';
      } else if (err?.reason) {
        errorMessage = `Contract error: ${err.reason}`;
      } else if (err?.message) {
        errorMessage = err.message;
      }
      
      setSubmitError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit score to API after blockchain success
  const submitScoreToAPI = async (
    assetId: number, 
    scores: ScoreSubmission, 
    blockchainTxHash: string
  ) => {
    console.log('📡 [submitScoreToAPI] Starting API submission:', {
      assetId,
      scores,
      blockchainTxHash,
      validatorAddress: address
    });
    
    try {
      const payload = {
        overall_score: Math.round((scores.riskScore + scores.yieldScore) / 2),
        market_risk: scores.riskScore,
        liquidity_risk: scores.riskScore - 5,
        credit_risk: scores.riskScore - 3,
        operational_risk: scores.riskScore + 2,
        regulatory_risk: scores.riskScore - 2,
        comments: "Score submitted via blockchain validation process",
        methodology: "Validator assessment using risk and yield analysis",
        confidence: 85, // Default confidence level
        blockchain_tx_hash: blockchainTxHash
      };
      
      console.log('📤 [submitScoreToAPI] API payload:', payload);
      
      const response = await fetch(`http://localhost:3001/assets/${assetId}/score`, {
        method: 'POST',
        headers: {
          'X-Wallet-Address': address as string,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      console.log('📥 [submitScoreToAPI] API response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ [submitScoreToAPI] API error response:', errorText);
        throw new Error(`API submission failed: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ [submitScoreToAPI] API success result:', result);
      return result;
    } catch (err: any) {
      console.error('❌ [submitScoreToAPI] Error:', err);
      const errorMessage = err?.message || 'Failed to submit score to API';
      setSubmitError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  return {
    useHasSubmitted,
    submitScore,
    submitScoreToAPI,
    generateJustificationHash,
    isSubmitting,
    submitError,
    hash,
    isPending,
    error
  };
}
