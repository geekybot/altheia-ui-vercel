import { useAccount, useBalance, useChainId } from 'wagmi'
import { useAltheiaToken, useAltheiaIssuer, useAltheiaValidator } from './contracts'
import { fujiChain } from '../config/wagmi'

export function useWeb3() {
  const { address, isConnected, isConnecting, isDisconnected } = useAccount()
  const chainId = useChainId()
  const { data: balance } = useBalance({
    address,
    query: {
      enabled: !!address,
    },
  })

  // Contract hooks
  const tokenHooks = useAltheiaToken()
  const issuerHooks = useAltheiaIssuer()
  const validatorHooks = useAltheiaValidator()

  // Network status
  const isCorrectNetwork = chainId === fujiChain.id
  const networkName = isCorrectNetwork ? 'Avalanche Fuji' : 'Unknown Network'

  // Token balance (if connected)
  const { data: tokenBalance } = tokenHooks.useTokenBalance(address)

  return {
    // Connection state
    address,
    isConnected,
    isConnecting,
    isDisconnected,
    
    // Network info
    chainId,
    isCorrectNetwork,
    networkName,
    
    // Balances
    avaxBalance: balance,
    tokenBalance,
    
    // Contract hooks
    token: tokenHooks,
    issuer: issuerHooks,
    validator: validatorHooks,
    
    // Utilities
    shortAddress: address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '',
  }
}
