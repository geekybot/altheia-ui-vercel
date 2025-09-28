import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { altheiaAIAgentManagerAbi } from '../../contracts/abis'
import { contractAddresses } from '../../config/wagmi'

export function useAltheiaAIAgentManager() {
  const { writeContract, data: hash, isPending, error } = useWriteContract()
  
  // Read functions
  const useAIAdminRole = () =>
    useReadContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'AI_ADMIN_ROLE',
      query: {
        enabled: !!contractAddresses.ALTHEIA_AI_AGENT_MANAGER,
      },
    })

  const useDefaultAdminRole = () =>
    useReadContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'DEFAULT_ADMIN_ROLE',
      query: {
        enabled: !!contractAddresses.ALTHEIA_AI_AGENT_MANAGER,
      },
    })

  const useAgentInfo = (agentAddress: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'aiAgents',
      args: [agentAddress],
      query: {
        enabled: !!contractAddresses.ALTHEIA_AI_AGENT_MANAGER && !!agentAddress,
      },
    })

  const useAgentType = (agentAddress: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'getAgentType',
      args: [agentAddress],
      query: {
        enabled: !!contractAddresses.ALTHEIA_AI_AGENT_MANAGER && !!agentAddress,
      },
    })

  const useIsAuthorizedAgent = (agentAddress: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'isAuthorizedAIAgent',
      args: [agentAddress],
      query: {
        enabled: !!contractAddresses.ALTHEIA_AI_AGENT_MANAGER && !!agentAddress,
      },
    })

  const useHasRole = (role: `0x${string}`, account: `0x${string}`) =>
    useReadContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'hasRole',
      args: [role, account],
      query: {
        enabled: !!contractAddresses.ALTHEIA_AI_AGENT_MANAGER && !!role && !!account,
      },
    })

  // Write functions
  const registerAIAgent = (
    agent: `0x${string}`,
    agentType: number,
    owner: `0x${string}`
  ) => {
    if (!contractAddresses.ALTHEIA_AI_AGENT_MANAGER) {
      throw new Error('AI Agent Manager contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'registerAIAgent',
      args: [agent, agentType, owner],
    })
  }

  const deactivateAgent = (agentAddress: `0x${string}`) => {
    if (!contractAddresses.ALTHEIA_AI_AGENT_MANAGER) {
      throw new Error('AI Agent Manager contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'deactivateAgent',
      args: [agentAddress],
    })
  }

  const grantRole = (role: `0x${string}`, account: `0x${string}`) => {
    if (!contractAddresses.ALTHEIA_AI_AGENT_MANAGER) {
      throw new Error('AI Agent Manager contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'grantRole',
      args: [role, account],
    })
  }

  const revokeRole = (role: `0x${string}`, account: `0x${string}`) => {
    if (!contractAddresses.ALTHEIA_AI_AGENT_MANAGER) {
      throw new Error('AI Agent Manager contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'revokeRole',
      args: [role, account],
    })
  }

  const renounceRole = (role: `0x${string}`, callerConfirmation: `0x${string}`) => {
    if (!contractAddresses.ALTHEIA_AI_AGENT_MANAGER) {
      throw new Error('AI Agent Manager contract address not configured')
    }
    
    return writeContract({
      address: contractAddresses.ALTHEIA_AI_AGENT_MANAGER as `0x${string}`,
      abi: altheiaAIAgentManagerAbi,
      functionName: 'renounceRole',
      args: [role, callerConfirmation],
    })
  }

  // Transaction receipt hook
  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({
      hash,
    })

  return {
    // Read functions
    useAIAdminRole,
    useDefaultAdminRole,
    useAgentInfo,
    useAgentType,
    useIsAuthorizedAgent,
    useHasRole,
    
    // Write functions
    registerAIAgent,
    deactivateAgent,
    grantRole,
    revokeRole,
    renounceRole,
    
    // Transaction state
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    error,
  }
}
