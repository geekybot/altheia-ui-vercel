import { useState, useCallback } from 'react';
import { useAppStore } from '../store';

export interface WalletLockPromptOptions {
  title?: string;
  message?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const useWalletLockPrompt = () => {
  const { isWalletLocked } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalOptions, setModalOptions] = useState<WalletLockPromptOptions>({});

  const requireWalletUnlock = useCallback((options: WalletLockPromptOptions = {}) => {
    return new Promise<boolean>((resolve) => {
      if (!isWalletLocked) {
        // Wallet is already unlocked, proceed
        resolve(true);
        return;
      }

      // Show modal to unlock wallet
      setModalOptions({
        ...options,
        onSuccess: () => {
          options.onSuccess?.();
          resolve(true);
        },
        onCancel: () => {
          options.onCancel?.();
          resolve(false);
        }
      });
      setIsModalOpen(true);
    });
  }, [isWalletLocked]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    modalOptions.onCancel?.();
  }, [modalOptions]);

  const handleSuccess = useCallback(() => {
    setIsModalOpen(false);
    modalOptions.onSuccess?.();
  }, [modalOptions]);

  return {
    requireWalletUnlock,
    isModalOpen,
    modalOptions,
    closeModal,
    handleSuccess,
    isWalletLocked
  };
};
