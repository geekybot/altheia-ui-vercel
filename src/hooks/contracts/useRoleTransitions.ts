import { useRoleTransitions as useRoleTransitionsService } from '../../services/roleTransitionService';
import { useAccount } from 'wagmi';

/**
 * Hook for role transitions with automatic address detection from wallet
 * This is a convenience wrapper around the main service hook
 */
export const useRoleTransitions = () => {
  const { address } = useAccount();
  
  // Pass the current wallet address to the role transitions service
  return useRoleTransitionsService(address);
};
