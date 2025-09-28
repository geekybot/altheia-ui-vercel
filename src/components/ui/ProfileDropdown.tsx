import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronDown, 
  User, 
  Shield, 
  FileText, 
  CheckCircle, 
  Clock, 
  LogOut,
  Copy,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Badge } from './Badge';
import { Button } from './Button';

interface ProfileDropdownProps {
  onLogout: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ onLogout }) => {
  const { address, role, isRegistered, isVerified } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getRoleIcon = (userRole: string) => {
    switch (userRole) {
      case 'issuer':
        return <FileText className="h-4 w-4" />;
      case 'validator':
        return <Shield className="h-4 w-4" />;
      case 'admin':
        return <Shield className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getVerificationBadge = () => {
    if (!isRegistered) {
      return (
        <Badge className="bg-gray-100 text-gray-800 border-gray-300">
          <User className="h-3 w-3 mr-1" />
          Guest
        </Badge>
      );
    }

    if (!isVerified) {
      return (
        <Badge className="bg-orange-100 text-orange-800 border-orange-300">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      );
    }

    return (
      <Badge className="bg-green-100 text-green-800 border-green-300">
        <CheckCircle className="h-3 w-3 mr-1" />
        Verified
      </Badge>
    );
  };

  const copyAddress = async () => {
    if (address) {
      await navigator.clipboard.writeText(address);
      // You could add a toast notification here
    }
  };

  const openInExplorer = () => {
    if (address) {
      window.open(`https://testnet.snowtrace.io/address/${address}`, '_blank');
    }
  };

  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 text-dark-600 hover:text-dark-900 hover:bg-gray-100"
      >
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-gray-100 rounded-full">
            {role ? getRoleIcon(role) : <User className="h-4 w-4" />}
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-dark-900">
              {isRegistered && role 
                ? role.charAt(0).toUpperCase() + role.slice(1)
                : 'Guest'
              }
            </div>
            <div className="text-xs text-dark-500 truncate max-w-[100px]">
              {shortAddress}
            </div>
          </div>
          <ChevronDown 
            className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
          />
        </div>
      </Button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50"
          >
            <div className="p-4">
              {/* Header */}
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-gray-100 rounded-full">
                  {role ? getRoleIcon(role) : <User className="h-5 w-5" />}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">
                    {isRegistered && role 
                      ? `${role.charAt(0).toUpperCase() + role.slice(1)} Account`
                      : 'Guest User'
                    }
                  </h3>
                  <div className="mt-1">
                    {getVerificationBadge()}
                  </div>
                </div>
              </div>

              {/* Account Details */}
              <div className="space-y-3 mb-4">
                {/* Wallet Address */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Wallet Address</span>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={copyAddress}
                        className="h-6 w-6 p-0"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={openInExplorer}
                        className="h-6 w-6 p-0"
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <code className="text-xs text-gray-600 break-all">{address}</code>
                </div>

                {/* Role Information */}
                {isRegistered && role && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-sm font-medium text-gray-700 mb-2">Role Information</div>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div>Role: {role.charAt(0).toUpperCase() + role.slice(1)}</div>
                      <div>Status: {isVerified ? 'Verified' : 'Pending Verification'}</div>
                      {role === 'issuer' && (
                        <div>Permissions: Asset Submission, Portfolio Management</div>
                      )}
                      {role === 'validator' && (
                        <div>Permissions: Asset Scoring, Validation</div>
                      )}
                      {role === 'admin' && (
                        <div>Permissions: Full System Access</div>
                      )}
                    </div>
                  </div>
                )}

                {/* Verification Status */}
                {isRegistered && !isVerified && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <Clock className="h-4 w-4 text-orange-600" />
                      <span className="text-sm font-medium text-orange-800">Verification Pending</span>
                    </div>
                    <p className="text-xs text-orange-700">
                      Your account is under review. You'll receive an email notification once verified.
                    </p>
                  </div>
                )}

                {/* Business Information (for issuers) */}
                {role === 'issuer' && isVerified && (
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="text-sm font-medium text-blue-900 mb-2">Business Details</div>
                    <div className="space-y-1 text-xs text-blue-800">
                      <div>Business Name: Anderson, Welch and Gutmann</div>
                      <div>Jurisdiction: Japan</div>
                      <div>Registration Date: {new Date().toLocaleDateString()}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Logout Button */}
              <div className="pt-3 border-t border-gray-200">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsOpen(false);
                    onLogout();
                  }}
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
