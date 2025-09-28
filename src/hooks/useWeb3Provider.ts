import { useAccount, useChainId, useConnect, useDisconnect } from 'wagmi'
import { fujiChain } from '../config/wagmi'

export function useWeb3Provider() {
  const { address, isConnected, isConnecting, isReconnecting } = useAccount()
  const chainId = useChainId()
  const { connect, connectors } = useConnect()
  const { disconnect } = useDisconnect()
  
  const isCorrectNetwork = chainId === fujiChain.id
  const isLoading = isConnecting || isReconnecting
  
  return {
    // Connection state
    address,
    isConnected,
    isConnecting,
    isReconnecting,
    isLoading,
    
    // Network state
    chainId,
    isCorrectNetwork,
    targetChain: fujiChain,
    
    // Actions
    connect,
    disconnect,
    connectors,
    
    // Computed states
    isReady: isConnected && isCorrectNetwork,
    needsNetworkSwitch: isConnected && !isCorrectNetwork,
  }
}
