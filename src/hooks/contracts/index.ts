export { useAltheiaToken } from './useAltheiaToken'
export { useAltheiaIssuer } from './useAltheiaIssuer'
export { useAltheiaValidator } from './useAltheiaValidator'
export { useAltheiaOracle } from './useAltheiaOracle'
export { useAltheiaScoreRegistry } from './useAltheiaRegistry'
export { useAltheiaAIAgentManager } from './useAltheiaAIAgentManager'
export { useAdminOperations } from './useAdminOperations'
export { useIssuerOperations } from './useIssuerOperations'
export { useValidatorOperations } from './useValidatorOperations'
export { useInvestorOperations } from './useInvestorOperations'
export { useAssetOperations } from './useAssetOperations'
export { useRoleTransitions } from './useRoleTransitions'

// Re-export common wagmi hooks for convenience
export {
  useAccount,
  useConnect,
  useDisconnect,
  useBalance,
  useBlockNumber,
  useChainId,
  useSwitchChain,
  useWaitForTransactionReceipt,
} from 'wagmi'
