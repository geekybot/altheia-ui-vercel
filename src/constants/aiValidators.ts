/**
 * AI Agent Validator Addresses and Names
 * These addresses correspond to AI validators that participate in asset validation
 */

export const AI_VALIDATORS = {
  '0x81d7c552E003a0746c503cFB1EAfF6A7c9a49CA5': 'SEC_VALIDATOR_AI',
  '0x8f99d34Bd8e681fbdB2232Ec42429d1124273663': 'MARKET_ANALYZER_AI', 
  '0xD6D2a4a2C3532fb6C870890b93d6B1eD3164D3C2': 'PROPERTY_VALIDATOR_AI',
  '0xcbd808362493BCa8e46df8B3cec9c2100C0B08CC': 'FRAUD_DETECTOR_AI',
  '0x9f7e27d76691E6cfC9e55DC2550e49004BB33358': 'CONSENSUS_COORDINATOR_AI'
} as const;

/**
 * Check if a validator address is an AI agent
 * @param address - The validator address to check
 * @returns true if the address is an AI validator
 */
export const isAIValidator = (address: string): boolean => {
  return address.toLowerCase() in Object.keys(AI_VALIDATORS).reduce((acc, key) => {
    acc[key.toLowerCase()] = true;
    return acc;
  }, {} as Record<string, boolean>);
};

/**
 * Get the AI validator name for a given address
 * @param address - The validator address
 * @returns The AI validator name or null if not an AI validator
 */
export const getAIValidatorName = (address: string): string | null => {
  const lowerAddress = address.toLowerCase();
  const matchingKey = Object.keys(AI_VALIDATORS).find(key => key.toLowerCase() === lowerAddress);
  return matchingKey ? AI_VALIDATORS[matchingKey as keyof typeof AI_VALIDATORS] : null;
};

/**
 * Get the validator type and display name
 * @param address - The validator address
 * @returns Object with type and displayName
 */
export const getValidatorInfo = (address: string) => {
  const aiName = getAIValidatorName(address);
  
  if (aiName) {
    return {
      type: 'AI',
      displayName: aiName
    };
  }
  
  return {
    type: 'Standard',
    displayName: address
  };
};
