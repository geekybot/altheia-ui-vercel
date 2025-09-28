import React, { useState } from 'react';
import { Wallet, AlertTriangle, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { useConnectors, useConnect } from 'wagmi';

interface WalletLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title?: string;
  message?: string;
}

export const WalletLockModal: React.FC<WalletLockModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = "Wallet Required",
  message = "Please connect your wallet to continue with this action."
}) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const connectors = useConnectors();
  const { connect } = useConnect();

  const handleConnect = async (connector: any) => {
    try {
      setIsConnecting(true);
      await connect({ connector });
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Backdrop */}
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        />
        
        {/* Modal */}
        <Card className="relative w-full max-w-md mx-auto bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-warning-500" />
              <h3 className="text-lg font-semibold text-dark-900">{title}</h3>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <p className="text-dark-600 text-sm">
              {message}
            </p>
            
            <div className="space-y-3">
              {connectors.map((connector) => (
                <Button
                  key={connector.uid}
                  variant="outline"
                  onClick={() => handleConnect(connector)}
                  disabled={isConnecting}
                  className="w-full justify-start"
                  leftIcon={<Wallet className="h-4 w-4" />}
                >
                  {isConnecting ? 'Connecting...' : `Connect ${connector.name}`}
                </Button>
              ))}
            </div>
            
            <div className="pt-4 border-t border-dark-200">
              <Button
                variant="ghost"
                onClick={onClose}
                className="w-full"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
