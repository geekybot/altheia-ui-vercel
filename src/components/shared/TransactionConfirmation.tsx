import React from 'react';
import { ExternalLink, CheckCircle, Clock, AlertTriangle, Copy, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { motion, AnimatePresence } from 'framer-motion';

export interface TransactionConfirmationProps {
  txHash?: string;
  status: 'pending' | 'success' | 'error';
  title?: string;
  description?: string;
  errorMessage?: string;
  onClose?: () => void;
  onRetry?: () => void;
  showExplorer?: boolean;
  explorerUrl?: string;
  autoClose?: boolean;
  autoCloseDelay?: number;
}

const AVALANCHE_FUJI_EXPLORER = 'https://testnet.snowscan.xyz';

export function TransactionConfirmation({
  txHash,
  status,
  title,
  description,
  errorMessage,
  onClose,
  onRetry,
  showExplorer = true,
  explorerUrl = AVALANCHE_FUJI_EXPLORER,
  autoClose = false,
  autoCloseDelay = 5000
}: TransactionConfirmationProps) {
  
  // Auto close for success notifications
  React.useEffect(() => {
    if (autoClose && status === 'success' && onClose) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [autoClose, status, onClose, autoCloseDelay]);

  const getStatusIcon = () => {
    switch (status) {
      case 'pending':
        return <Clock className="h-6 w-6 text-yellow-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'error':
        return <AlertTriangle className="h-6 w-6 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'pending':
        return 'border-yellow-200 bg-yellow-50 shadow-yellow-100';
      case 'success':
        return 'border-green-200 bg-green-50 shadow-green-100';
      case 'error':
        return 'border-red-200 bg-red-50 shadow-red-100';
      default:
        return 'border-gray-200 bg-gray-50 shadow-gray-100';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'pending':
        return 'Transaction Pending';
      case 'success':
        return 'Transaction Successful';
      case 'error':
        return 'Transaction Failed';
      default:
        return 'Transaction Status';
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const formatTxHash = (hash: string) => {
    if (!hash) return '';
    return `${hash.slice(0, 6)}...${hash.slice(-6)}`;
  };

  const explorerTxUrl = txHash ? `${explorerUrl}/tx/${txHash}` : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -100, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -100, scale: 0.95 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="fixed top-4 right-4 z-50 w-96 max-w-[90vw]"
    >
      <Card className={`${getStatusColor()} shadow-lg border-2`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              {getStatusIcon()}
              <div>
                <CardTitle className="text-lg">
                  {title || getStatusText()}
                </CardTitle>
                {description && (
                  <p className="text-sm text-gray-600 mt-1">
                    {description}
                  </p>
                )}
              </div>
            </div>
            {onClose && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pt-0">
          {/* Transaction Hash - Compact Version */}
          {txHash && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-gray-700">Transaction Hash:</span>
                <div className="flex items-center space-x-2">
                  <code className="text-xs font-mono text-gray-600 bg-white px-2 py-1 rounded border">
                    {formatTxHash(txHash)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(txHash)}
                    className="h-6 w-6 p-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {status === 'error' && errorMessage && (
            <div className="p-2 bg-red-100 border border-red-200 rounded text-xs">
              <p className="text-red-700">
                <strong>Error:</strong> {errorMessage}
              </p>
            </div>
          )}

          {/* Action Buttons - Compact Layout */}
          <div className="flex gap-2 pt-1">
            {/* Explorer Link */}
            {showExplorer && explorerTxUrl && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs"
                onClick={() => window.open(explorerTxUrl, '_blank')}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Explorer
              </Button>
            )}

            {/* Retry Button */}
            {status === 'error' && onRetry && (
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs"
                onClick={onRetry}
              >
                Retry
              </Button>
            )}

            {/* Success Action */}
            {status === 'success' && onClose && (
              <Button
                variant="primary"
                size="sm"
                className="flex-1 text-xs"
                onClick={onClose}
              >
                Continue
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Reusable hook for transaction states
export function useTransactionState() {
  const [txState, setTxState] = React.useState<{
    status: 'idle' | 'pending' | 'success' | 'error';
    txHash?: string;
    error?: string;
  }>({
    status: 'idle'
  });

  const setPending = (txHash?: string) => {
    setTxState({ status: 'pending', txHash });
  };

  const setSuccess = (txHash: string) => {
    setTxState({ status: 'success', txHash });
  };

  const setError = (error: string, txHash?: string) => {
    setTxState({ status: 'error', error, txHash });
  };

  const reset = () => {
    setTxState({ status: 'idle' });
  };

  return {
    ...txState,
    setPending,
    setSuccess,
    setError,
    reset,
    isIdle: txState.status === 'idle',
    isPending: txState.status === 'pending',
    isSuccess: txState.status === 'success',
    isError: txState.status === 'error',
  };
}

// Toast Container Component to manage multiple toasts
export function TransactionToastContainer({ children }: { children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      {children}
    </AnimatePresence>
  );
}
