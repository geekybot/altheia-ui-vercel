import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { ProfileDropdown } from './ProfileDropdown';
import { useAppStore } from '../../store';
import { useAuth } from '../../hooks/useAuth';
import { Logo } from './Logo';

export const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAppStore();
  const { role: verifiedRole, isRegistered, logout, address } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  
  // Don't show login buttons on login page to avoid duplicates
  const isOnLoginPage = location.pathname === '/login';
  
  // User is "connected" if they have a wallet address, regardless of role
  const isWalletConnected = Boolean(address);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Assets', href: '/assets' },
    { name: 'Faucet', href: '/faucet' },
    { name: 'My Tasks', href: '/tasks' },
    { name: 'Models', href: '/models' },
  ];

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleLogout = () => {
    console.log('Header: Starting logout process...');
    
    // Clear mobile menu first
    setMobileMenuOpen(false);
    
    // Call useAuth logout which properly disconnects wallet and clears all state
    logout();
    
    // Navigate to root using React Router (more reliable than window.location)
    console.log('Header: Navigating to root page');
    navigate('/', { replace: true });
  };

  return (
    <header className="bg-white shadow-sm z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <Logo className="h-8 w-auto" />
              <span className="ml-2 text-xl font-bold text-dark-900">RWA Score</span>
            </Link>
            
            {/* Public Navigation - always visible */}
            <nav className="hidden md:ml-6 md:flex md:space-x-4">
              <Link
                to="/faucet"
                className={`${
                  location.pathname === '/faucet'
                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                    : 'border-transparent text-dark-500 hover:border-blue-300 hover:text-blue-700'
                } px-3 py-2 text-sm font-medium border-b-2 transition-colors duration-200 rounded-t-md`}
              >
                🚰 Faucet
              </Link>
            </nav>
            
            {/* Authenticated Navigation - only show when user has a role */}
            {isAuthenticated && isRegistered && verifiedRole && (
              <nav className="hidden md:ml-6 md:flex md:space-x-4">
                {navigation
                  .filter(item => item.name !== 'Faucet') // Remove faucet from authenticated nav
                  .filter(item => !(item.name === 'Assets' && verifiedRole === 'validator')) // Remove assets for validators
                  .map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`${
                      location.pathname === item.href
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-dark-500 hover:border-dark-300 hover:text-dark-700'
                    } px-3 py-2 text-sm font-medium border-b-2 transition-colors duration-200`}
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
            )}
          </div>
          
          <div className="flex items-center">
            {isWalletConnected ? (
              <>
                {/* User menu (desktop) - show when wallet connected */}
                <div className="hidden md:ml-4 md:flex md:items-center">
                  <ProfileDropdown onLogout={handleLogout} />
                </div>
                
                {/* Mobile menu button */}
                <div className="flex items-center md:hidden">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center p-2 rounded-md text-dark-400 hover:text-dark-500 hover:bg-dark-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
                    onClick={toggleMobileMenu}
                  >
                    <span className="sr-only">Open main menu</span>
                    {mobileMenuOpen ? (
                      <X className="block h-6 w-6" aria-hidden="true" />
                    ) : (
                      <Menu className="block h-6 w-6" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </>
            ) : (
              // Only show Connect Wallet button if not on login page
              !isOnLoginPage && (
                <div className="flex items-center">
                  <Button variant="primary" size="sm">
                    <Link to="/login">Connect Wallet</Link>
                  </Button>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-dark-200 animate-slide-down">
          {/* Public Navigation - always visible */}
          <div className="pt-2 pb-3 space-y-1">
            <Link
              to="/faucet"
              className={`${
                location.pathname === '/faucet'
                  ? 'bg-blue-50 border-blue-500 text-blue-600'
                  : 'border-transparent text-dark-500 hover:bg-dark-50 hover:border-dark-300 hover:text-dark-700'
              } block pl-3 pr-4 py-2 border-l-4 text-base font-medium`}
              onClick={() => setMobileMenuOpen(false)}
            >
              🚰 Faucet
            </Link>
          </div>
          
          {/* Authenticated Navigation - only show if user has a role */}
          {isWalletConnected && isRegistered && verifiedRole && (
            <div className="pt-2 pb-3 space-y-1 border-t border-dark-200">
              {navigation
                .filter(item => item.name !== 'Faucet') // Remove faucet from mobile nav
                .filter(item => !(item.name === 'Assets' && verifiedRole === 'validator')) // Remove assets for validators
                .map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`${
                    location.pathname === item.href
                      ? 'bg-primary-50 border-primary-500 text-primary-600'
                      : 'border-transparent text-dark-500 hover:bg-dark-50 hover:border-dark-300 hover:text-dark-700'
                  } block pl-3 pr-4 py-2 border-l-4 text-base font-medium`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          )}
          
          {/* Profile section */}
          {isWalletConnected && (
            <div className="pt-4 pb-3 border-t border-dark-200">
              <div className="px-4">
                <ProfileDropdown onLogout={handleLogout} />
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};