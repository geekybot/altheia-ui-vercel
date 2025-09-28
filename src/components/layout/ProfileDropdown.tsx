import React, { useState } from 'react';
import { ChevronDown, User, Building, Shield, LogOut, Settings } from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/api/useProfile';

interface ProfileDropdownProps {
  onLogout: () => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({ onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { role, isRegistered, isVerified, address } = useAuth();
  const { profile } = useProfile();

  const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';

  const getRoleIcon = () => {
    switch (role) {
      case 'issuer':
        return <Building className="h-4 w-4 text-blue-600" />;
      case 'validator':
        return <Shield className="h-4 w-4 text-green-600" />;
      case 'admin':
        return <Settings className="h-4 w-4 text-purple-600" />;
      default:
        return <User className="h-4 w-4 text-gray-600" />;
    }
  };

  const getVerificationStatus = () => {
    if (!isRegistered) return { text: 'Not Registered', color: 'bg-gray-100 text-gray-800' };
    if (isVerified) return { text: 'Verified', color: 'bg-green-100 text-green-800' };
    return { text: 'Pending Verification', color: 'bg-orange-100 text-orange-800' };
  };

  const verificationStatus = getVerificationStatus();

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
      >
        <div className="text-right">
          <div className="text-sm font-medium text-gray-900">
            {profile?.registration_data?.business_name || 
             (isRegistered && role 
               ? role.charAt(0).toUpperCase() + role.slice(1)
               : 'Guest'
             )}
          </div>
          <div className="text-xs text-gray-500 truncate max-w-[100px]">
            {shortAddress}
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-gray-100 rounded-full">
            {getRoleIcon()}
          </div>
          <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown Content */}
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
            <div className="p-4 border-b border-gray-100">
              {/* Header */}
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-gray-100 rounded-full">
                  {getRoleIcon()}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">
                    {profile?.registration_data?.business_name || 'Profile'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {role ? role.charAt(0).toUpperCase() + role.slice(1) : 'No Role'}
                  </p>
                </div>
                <Badge className={verificationStatus.color}>
                  {verificationStatus.text}
                </Badge>
              </div>

              {/* Profile Information */}
              <div className="space-y-3">
                {/* Wallet Address */}
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Wallet Address:</span>
                  <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                    {shortAddress}
                  </code>
                </div>

                {/* Business Information (for issuers) */}
                {role === 'issuer' && profile?.registration_data && (
                  <>
                    {profile.registration_data.business_type && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Business Type:</span>
                        <span className="text-sm font-medium text-gray-900">
                          {profile.registration_data.business_type}
                        </span>
                      </div>
                    )}
                    
                    {profile.registration_data.jurisdiction && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Jurisdiction:</span>
                        <span className="text-sm font-medium text-gray-900">
                          {profile.registration_data.jurisdiction}
                        </span>
                      </div>
                    )}

                    {profile.registration_data.website && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Website:</span>
                        <span className="text-sm font-medium text-gray-900 truncate max-w-[150px]">
                          {profile.registration_data.website}
                        </span>
                      </div>
                    )}
                  </>
                )}

                {/* Personal Information (for other roles) */}
                {role !== 'issuer' && profile?.personal_info && (
                  <>
                    {(profile.personal_info.first_name || profile.personal_info.last_name) && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Name:</span>
                        <span className="text-sm font-medium text-gray-900">
                          {`${profile.personal_info.first_name || ''} ${profile.personal_info.last_name || ''}`.trim()}
                        </span>
                      </div>
                    )}
                    
                    {profile.personal_info.email && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">Email:</span>
                        <span className="text-sm font-medium text-gray-900 truncate max-w-[150px]">
                          {profile.personal_info.email}
                        </span>
                      </div>
                    )}
                  </>
                )}

                {/* Registration Date */}
                {profile?.registration_date && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Registered:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {new Date(profile.registration_date).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="p-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsOpen(false);
                  onLogout();
                }}
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
                leftIcon={<LogOut className="h-4 w-4" />}
              >
                Logout
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
