import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { formatEther } from 'viem';
import { Coins, Droplets, ExternalLink, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Layout } from '../components/layout/Layout';
import { useAltheiaToken } from '../hooks/contracts/useAltheiaToken';
import { useWalletLockPrompt } from '../hooks/useWalletLockPrompt';
import { useAuth } from '../hooks/useAuth';

const Faucet: React.FC = () => {
  const navigate = useNavigate();
  const { address, isConnected } = useAccount();
  const { role, isRegistered, needsOnboarding, isAuthenticated } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastClaimTime, setLastClaimTime] = useState<number | null>(null);
  const [timeUntilNextClaim, setTimeUntilNextClaim] = useState<number>(0);
  const [claimSuccess, setClaimSuccess] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);

  const { 
    useTokenBalance, 
    faucetClaim, 
    isPending, 
    error, 
    hash, 
    isConfirmed 
  } = useAltheiaToken();
  
  const { requireWalletUnlock } = useWalletLockPrompt();

  // Get user's current token balance
  const { data: tokenBalance } = useTokenBalance(address);
  const formattedBalance = tokenBalance ? formatEther(tokenBalance) : '0';

  // Faucet configuration
  const FAUCET_AMOUNT = '2000'; // 2k tokens
  const COOLDOWN_PERIOD = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  // Load last claim time from localStorage
  useEffect(() => {
    if (address) {
      const savedClaimTime = localStorage.getItem(`faucet_claim_${address}`);
      if (savedClaimTime) {
        setLastClaimTime(parseInt(savedClaimTime));
      }
    }
  }, [address]);

  // Calculate time until next claim
  useEffect(() => {
    const updateTimer = () => {
      if (lastClaimTime) {
        const timePassed = Date.now() - lastClaimTime;
        const timeRemaining = Math.max(0, COOLDOWN_PERIOD - timePassed);
        setTimeUntilNextClaim(timeRemaining);
      } else {
        setTimeUntilNextClaim(0);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [lastClaimTime]);

  // Handle successful transaction
  useEffect(() => {
    if (isConfirmed && hash) {
      setClaimSuccess(true);
      setTxHash(hash);
      setIsSubmitting(false);
      
      // Save claim time
      const claimTime = Date.now();
      setLastClaimTime(claimTime);
      if (address) {
        localStorage.setItem(`faucet_claim_${address}`, claimTime.toString());
      }

      // Handle post-claim redirection
      handlePostClaimRedirection();

      // Reset success state after 5 seconds
      setTimeout(() => {
        setClaimSuccess(false);
        setTxHash(null);
      }, 5000);
    }
  }, [isConfirmed, hash, address, isAuthenticated, isRegistered, role, needsOnboarding]);

  // Handle transaction errors
  useEffect(() => {
    if (error) {
      setIsSubmitting(false);
    }
  }, [error]);

  const handleClaim = async () => {
    if (!isConnected) {
      // Redirect to login page for wallet connection
      navigate('/login');
      return;
    }
    
    if (timeUntilNextClaim > 0) return;

    const canProceed = await requireWalletUnlock({
      title: "Claim ALTH Tokens",
      message: "Please connect your wallet to claim 2,000 ALTH tokens from the faucet."
    });

    if (!canProceed) return;

    setIsSubmitting(true);
    try {
      await faucetClaim();
    } catch (error) {
      console.error('Faucet claim failed:', error);
      setIsSubmitting(false);
    }
  };

  const formatTimeRemaining = (milliseconds: number): string => {
    if (milliseconds <= 0) return '0h 0m';
    
    const hours = Math.floor(milliseconds / (1000 * 60 * 60));
    const minutes = Math.floor((milliseconds % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  const canClaim = isConnected && timeUntilNextClaim === 0;

  // Function to handle redirection after successful token claim
  const handlePostClaimRedirection = () => {
    // Wait a moment for the blockchain state to update
    setTimeout(() => {
      if (isAuthenticated && isRegistered && role) {
        // User has a role and is registered, redirect to dashboard
        navigate('/dashboard');
      } else if (isAuthenticated && !isRegistered) {
        // User is authenticated but not registered, redirect to onboarding
        navigate('/onboarding');
      } else if (needsOnboarding) {
        // User needs onboarding
        navigate('/onboarding');
      }
      // If none of the above conditions are met, stay on faucet page
    }, 2000); // 2 second delay to allow for state updates
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-full">
              <Droplets className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">ALTH Token Faucet</h1>
          <p className="text-lg text-gray-600">
            Claim free ALTH tokens to participate in the Altheia protocol
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Faucet Claim Card */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Coins className="h-5 w-5 text-blue-600" />
                <span>Token Faucet</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Current Balance */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Your Balance</span>
                  <span className="text-lg font-bold text-gray-900">
                    {parseFloat(formattedBalance).toLocaleString()} ALTH
                  </span>
                </div>
              </div>

              {/* Faucet Amount */}
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-700">Claim Amount</span>
                  <span className="text-xl font-bold text-blue-900">
                    {parseInt(FAUCET_AMOUNT).toLocaleString()} ALTH
                  </span>
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  Free tokens for testing and participation
                </p>
              </div>

              {/* Cooldown Timer */}
              {timeUntilNextClaim > 0 && (
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span className="text-sm font-medium text-orange-700">
                      Next claim available in: {formatTimeRemaining(timeUntilNextClaim)}
                    </span>
                  </div>
                </div>
              )}

              {/* Success Message */}
              {claimSuccess && txHash && (
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center space-x-2 mb-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-700">
                      Tokens claimed successfully!
                    </span>
                  </div>
                  {(isAuthenticated && isRegistered && role) && (
                    <div className="text-xs text-green-600 mb-2">
                      Redirecting to dashboard...
                    </div>
                  )}
                  {(isAuthenticated && !isRegistered) || needsOnboarding ? (
                    <div className="text-xs text-green-600 mb-2">
                      Redirecting to onboarding...
                    </div>
                  ) : null}
                  <a
                    href={`https://etherscan.io/tx/${txHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-green-600 hover:text-green-800 flex items-center space-x-1"
                  >
                    <span>View transaction</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium text-red-700">
                      {error.message || 'Claim failed. Please try again.'}
                    </span>
                  </div>
                </div>
              )}

              {/* Claim Button */}
              <Button
                onClick={handleClaim}
                disabled={!canClaim || isSubmitting || isPending}
                className="w-full"
                size="lg"
              >
                {!isConnected ? (
                  'Connect Wallet to Claim'
                ) : timeUntilNextClaim > 0 ? (
                  `Wait ${formatTimeRemaining(timeUntilNextClaim)}`
                ) : isSubmitting || isPending ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Claiming Tokens...</span>
                  </div>
                ) : (
                  `Claim ${parseInt(FAUCET_AMOUNT).toLocaleString()} ALTH Tokens`
                )}
              </Button>

              <p className="text-xs text-gray-500 text-center">
                You can claim tokens once every 24 hours
              </p>
            </CardContent>
          </Card>

          {/* Information Card */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                <span>How It Works</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 rounded-full p-1 mt-0.5">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Connect Your Wallet</h4>
                    <p className="text-sm text-gray-600">
                      Connect your Web3 wallet to receive tokens
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 rounded-full p-1 mt-0.5">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Claim Tokens</h4>
                    <p className="text-sm text-gray-600">
                      Receive 2,000 ALTH tokens instantly to your wallet
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 rounded-full p-1 mt-0.5">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Use for Staking</h4>
                    <p className="text-sm text-gray-600">
                      Use tokens for validator staking or platform participation
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <div className="bg-blue-100 rounded-full p-1 mt-0.5">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">24 Hour Cooldown</h4>
                    <p className="text-sm text-gray-600">
                      Wait 24 hours between claims to prevent abuse
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                <h4 className="font-medium text-amber-800 mb-2">⚠️ Testnet Only</h4>
                <p className="text-sm text-amber-700">
                  These are testnet tokens for development and testing purposes. 
                  They have no real-world value.
                </p>
              </div>

              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-blue-800 mb-2">💡 What's Next?</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Register as a validator (requires 1,000+ ALTH)</li>
                  <li>• Register as an issuer to submit assets</li>
                  <li>• Participate in asset validation</li>
                  <li>• Earn rewards for quality contributions</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
        </div>
      </div>
    </Layout>
  );
};

export default Faucet;
