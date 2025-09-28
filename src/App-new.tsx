import { BrowserRouter } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppStore } from './store';
import { useAccount } from './hooks/contracts';
import { AppRoutes } from './components/AppRoutes';

function App() {
  const { setWalletAddress, setWalletLocked, walletAddress, isWalletLocked } = useAppStore();
  const { address, isConnected } = useAccount();

  // Legacy wallet state management for existing components
  useEffect(() => {
    if (isConnected && address) {
      // Wallet is connected and unlocked
      if (address !== walletAddress) {
        setWalletAddress(address);
      }
      if (isWalletLocked) {
        setWalletLocked(false);
      }
    } else if (!isConnected && walletAddress) {
      // Wallet is disconnected - mark as locked but keep user session
      setWalletAddress(null);
      setWalletLocked(true);
    }
  }, [isConnected, address, walletAddress, isWalletLocked, setWalletAddress, setWalletLocked]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
