import React from 'react';
import { Wallet, AlertTriangle, CheckCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useWeb3Provider } from '../../hooks/useWeb3Provider';
import { useAltheiaToken } from '../../hooks/contracts';
import { useBalance } from 'wagmi';
import { formatEther } from 'viem';

export const Web3StatusCard: React.FC = () => {
  const web3 = useWeb3Provider();
  const { useTokenBalance } = useAltheiaToken();
  
  // Get AVAX balance
  const { data: avaxBalance } = useBalance({
    address: web3.address,
  });
  
  // Get token balance if connected
  const { data: tokenBalance } = useTokenBalance(web3.address);
  
  // Computed values
  const shortAddress = web3.address ? 
    `${web3.address.slice(0, 6)}...${web3.address.slice(-4)}` : '';
  const networkName = web3.targetChain.name;

  if (!web3.isConnected) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Wallet className="h-6 w-6 text-gray-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Wallet Status</h3>
              <p className="text-sm text-gray-500">Not connected</p>
            </div>
          </div>
          <Badge variant="error">Disconnected</Badge>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Wallet className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Wallet Connected</h3>
              <p className="text-sm text-gray-500">{shortAddress}</p>
            </div>
          </div>
          <Badge variant={web3.isCorrectNetwork ? "success" : "error"}>
            {web3.isCorrectNetwork ? (
              <div className="flex items-center space-x-1">
                <CheckCircle className="h-3 w-3" />
                <span>Connected</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1">
                <AlertTriangle className="h-3 w-3" />
                <span>Wrong Network</span>
              </div>
            )}
          </Badge>
        </div>

        {/* Network Info */}
        <div className="flex items-center justify-between py-2 border-t border-gray-100">
          <span className="text-sm text-gray-600">Network</span>
          <span className="text-sm font-medium text-gray-900">{networkName}</span>
        </div>

        {/* Balances */}
        <div className="space-y-2">
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-gray-600">AVAX Balance</span>
            <span className="text-sm font-medium text-gray-900">
              {avaxBalance ? `${Number(avaxBalance.formatted).toFixed(4)} AVAX` : '0 AVAX'}
            </span>
          </div>
          
          {tokenBalance !== undefined && (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600">ALTHEIA Tokens</span>
              <span className="text-sm font-medium text-gray-900">
                {formatEther(tokenBalance as bigint)} ALT
              </span>
            </div>
          )}
        </div>

        {/* Network Warning */}
        {!web3.isCorrectNetwork && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Wrong Network</p>
                <p className="text-xs text-yellow-700">
                  Please switch to Avalanche Fuji testnet to interact with contracts.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
