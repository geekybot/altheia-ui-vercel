export { altheiaTokenAbi } from './AltheiaToken'
export { altheiaIssuerAbi } from './AltheiaIssuer'
export { altheiaValidatorAbi } from './AltheiaValidator'
export { altheiaScoreRegistryAbi } from './AltheiaScoreRegistry'
export { altheiaOracleBridgeMinimalAbi } from './AltheiaOracleBridgeMinimal'
export { altheiaAIAgentManagerAbi } from './AltheiaAIAgentManager'
export { altheiaAIValidationManagerAbi } from './AltheiaAIValidationManager'
export { altheiaOracleBridgeModularAbi } from './AltheiaOracleBridgeModular'
export { altheiaAutomationRegistryAbi } from './AltheiaAutomationRegistry'

// Chainlink ABIs for external integrations
export const chainlinkAggregatorAbi = [
  {
    inputs: [],
    name: 'latestRoundData',
    outputs: [
      { name: 'roundId', type: 'uint80' },
      { name: 'answer', type: 'int256' },
      { name: 'startedAt', type: 'uint256' },
      { name: 'updatedAt', type: 'uint256' },
      { name: 'answeredInRound', type: 'uint80' }
    ],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'description',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const

export const chainlinkFunctionsRouterAbi = [
  {
    inputs: [
      { name: 'subscriptionId', type: 'uint64' },
      { name: 'data', type: 'bytes' },
      { name: 'dataVersion', type: 'uint16' },
      { name: 'callbackGasLimit', type: 'uint32' },
      { name: 'donId', type: 'bytes32' }
    ],
    name: 'sendRequest',
    outputs: [{ name: '', type: 'bytes32' }],
    stateMutability: 'nonpayable',
    type: 'function'
  }
] as const
