import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Wallet, AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store';
import { useAuth } from '../../hooks/useAuth';
import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain } from '../../hooks/contracts';
import { fujiChain } from '../../config/wagmi';

export const ConnectWallet: React.FC = () => {
  const navigate = useNavigate();
  const { setWalletAddress, user, isAuthenticated, clearLogoutFlag } = useAppStore();
  const hasNavigated = useRef(false); // Prevent multiple navigation calls
  
  const { address, isConnected, isConnecting } = useAccount();
  const { connect, connectors, error: connectError } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const { role, detectRole, isLoading, isVerified, verificationStatus } = useAuth();
  
  // Check for existing authentication on mount
  useEffect(() => {
    if (isAuthenticated && user?.role && isConnected && address) {
      // User is already authenticated with role and wallet is connected, redirect to dashboard
      if (!hasNavigated.current) {
        hasNavigated.current = true;
        navigate('/dashboard');
      }
      return;
    }
    
    if (isConnected && address && !isLoading && !hasNavigated.current) {
      // Trigger role detection when wallet connects
      detectRole();
    }
  }, [isConnected, address, isAuthenticated, user?.role, isLoading]);

  // Clear logout flag when wallet successfully connects
  useEffect(() => {
    if (isConnected && address) {
      console.log('ConnectWallet: Wallet successfully connected, clearing logout flag');
      clearLogoutFlag();
    }
  }, [isConnected, address, clearLogoutFlag]);
  
  // Handle role-based logic after role detection completes
  useEffect(() => {
    console.log('ConnectWallet: Role detection state', { 
      isConnected, 
      address: address?.slice(0, 10) + '...', 
      fullAddress: address, // Log full address for debugging
      role, 
      isLoading, 
      isVerified,
      verificationStatus,
      user: user?.role 
    });
    
    // Log admin check specifically
    if (address) {
      const adminAddress = import.meta.env.VITE_ADMIN_WALLET_ADDRESS;
      console.log('Admin check:', {
        currentAddress: address,
        adminAddress: adminAddress,
        addressMatch: address.toLowerCase() === adminAddress?.toLowerCase(),
        envVarExists: !!adminAddress
      });
    }
    
    if (isConnected && address && !isLoading) {
      if (role === 'admin') {
        // Admin users skip role selector and go directly to admin dashboard
        console.log('ConnectWallet: Admin detected, going to admin dashboard');
        if (!hasNavigated.current) {
          hasNavigated.current = true;
          navigate('/admin/dashboard', { replace: true });
        }
        return;
      }
      
      if (role === 'issuer') {
        console.log('ConnectWallet: Issuer detected, checking verification status');
        if (verificationStatus === 'pending') {
          if (!hasNavigated.current) {
            hasNavigated.current = true;
            navigate('/verification-pending/issuer');
          }
          return;
        } else if (verificationStatus === 'verified') {
          if (!hasNavigated.current) {
            hasNavigated.current = true;
            navigate('/dashboard');
          }
          return;
        }
      }
      
      if (role === 'validator') {
        console.log('ConnectWallet: Validator detected, checking verification status');
        if (verificationStatus === 'pending') {
          if (!hasNavigated.current) {
            hasNavigated.current = true;
            navigate('/verification-pending/validator');
          }
          return;
        } else if (verificationStatus === 'verified') {
          if (!hasNavigated.current) {
            hasNavigated.current = true;
            navigate('/dashboard');
          }
          return;
        }
      }
      
      if (role && (role === 'analyst' || role === 'investor')) {
        // Analyst and investor roles don't require additional verification
        console.log('ConnectWallet: Non-verification role detected, going to dashboard');
        if (!hasNavigated.current) {
          hasNavigated.current = true;
          navigate('/dashboard');
        }
        return;
      }
      
      if (!role && !user?.role) {
        // No role detected, navigate to onboarding for role selection
        console.log('ConnectWallet: No role detected, going to onboarding');
        setWalletAddress(address);
        if (!hasNavigated.current) {
          hasNavigated.current = true;
          navigate('/onboarding', { replace: true });
        }
      }
    } else if (!isConnected) {
      hasNavigated.current = false; // Reset navigation flag when disconnected
    }
  }, [isConnected, address, role, user?.role, isLoading, isVerified, verificationStatus]);

  // Reset component state when user is not authenticated
  useEffect(() => {
    if (!isAuthenticated || !user) {
      console.log('ConnectWallet: User not authenticated, resetting component state');
      hasNavigated.current = false;
    }
  }, [isAuthenticated, user]);
  
  const handleConnect = (connector: any) => {
    // Don't clear logout flag here - wait for successful connection
    connect({ connector });
  };
  
  const handleDisconnect = () => {
    disconnect();
    setWalletAddress(null);
  };
   const handleSwitchToFuji = () => {
    switchChain({ chainId: fujiChain.id });
  };
  
  const isWrongNetwork = isConnected && chainId !== fujiChain.id;
  
  return (
    <div className="flex flex-col items-center justify-center space-y-6 p-8 max-w-md mx-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex items-center justify-center w-24 h-24 bg-primary-100 rounded-full"
      >
        <Wallet className="h-12 w-12 text-primary-600" />
      </motion.div>
      
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="text-center space-y-2"
      >
        <h2 className="text-2xl font-bold text-gray-900">
          {isConnected ? 'Connected' : 'Connect Your Wallet'}
        </h2>
        <p className="text-gray-600">
          {isConnected 
            ? `Connected to ${address?.slice(0, 6)}...${address?.slice(-4)}`
            : 'Connect your wallet to access the Altheia Protocol'
          }
        </p>
      </motion.div>

      {/* Wrong Network Warning */}
      {isWrongNetwork && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
        >
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-yellow-600" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">Wrong Network</h3>
              <p className="text-sm text-yellow-700">
                Please switch to Avalanche Fuji testnet to continue.
              </p>
            </div>
          </div>
          <Button 
            onClick={handleSwitchToFuji}
            disabled={isSwitching}
            className="mt-3 w-full"
            variant="outline"
          >
            {isSwitching ? 'Switching...' : 'Switch to Fuji Testnet'}
          </Button>
        </motion.div>
      )}

      {/* Connection Error */}
      {connectError && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full p-4 bg-red-50 border border-red-200 rounded-lg"
        >
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <div>
              <h3 className="text-sm font-medium text-red-800">Connection Error</h3>
              <p className="text-sm text-red-700">{connectError.message}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Connection Success */}
      {isConnected && !isWrongNetwork && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full p-4 bg-green-50 border border-green-200 rounded-lg"
        >
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <h3 className="text-sm font-medium text-green-800">Successfully Connected</h3>
              <p className="text-sm text-green-700">
                Connected to Avalanche Fuji testnet
              </p>
            </div>
          </div>
        </motion.div>
      )}
      
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full space-y-3"
      >
        {!isConnected ? (
          <>
            {connectors.map((connector) => (
              <Button
                key={connector.uid}
                onClick={() => handleConnect(connector)}
                disabled={isConnecting}
                className="w-full justify-center"
                size="lg"
              >
                {isConnecting ? (
                  'Connecting...'
                ) : (
                  <div className="flex items-center space-x-2">
                    <span>Connect with {connector.name}</span>
                    <ExternalLink className="h-4 w-4" />
                  </div>
                )}
              </Button>
            ))}
            
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500">
                New to Web3?{' '}
                <a 
                  href="https://metamask.io/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:text-primary-700 underline"
                >
                  Get MetaMask
                </a>
              </p>
            </div>
          </>
        ) : (
          <Button
            onClick={handleDisconnect}
            variant="outline"
            className="w-full justify-center"
            size="lg"
          >
            Disconnect Wallet
          </Button>
        )}
      </motion.div>

      {/* Network Info */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="text-center text-sm text-gray-500"
      >
        <p>Network: Avalanche Fuji Testnet</p>
        <p className="mt-1">
          Need test AVAX?{' '}
          <a 
            href="https://faucet.avax.network/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary-600 hover:text-primary-700 underline"
          >
            Get from faucet
          </a>
        </p>
      </motion.div>
    </div>
  );
};