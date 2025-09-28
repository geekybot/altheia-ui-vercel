import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Shield, TrendingUp, Check } from 'lucide-react';
import { UserRole } from '../../types';

interface RoleSelectorProps {
  onRoleSelect: (role: UserRole) => void;
  availableRoles?: UserRole[];
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({ 
  onRoleSelect, 
  availableRoles = ['issuer', 'validator', 'investor'] 
}) => {
  const roles = [
    {
      id: 'issuer' as UserRole,
      title: 'Asset Issuer',
      description: 'Tokenize and submit real-world assets for verification',
      icon: FileText,
      features: ['Submit Assets', 'Track Verification', 'Manage Portfolio', 'Compliance Management'],
      bgColor: 'bg-blue-100',
      borderColor: 'border-blue-200',
      iconColor: 'text-blue-600'
    },
    {
      id: 'validator' as UserRole,
      title: 'Risk Validator', 
      description: 'Assess and score asset risk and yield potential',
      icon: Shield,
      features: ['Score Assets', 'Earn ALT Rewards', 'Build Reputation', 'Consensus Analysis'],
      bgColor: 'bg-green-100',
      borderColor: 'border-green-200', 
      iconColor: 'text-green-600'
    },
    {
      id: 'investor' as UserRole,
      title: 'Investor',
      description: 'Discover and invest in verified tokenized assets',
      icon: TrendingUp,
      features: ['Browse Assets', 'Build Portfolio', 'Track Performance'],
      bgColor: 'bg-purple-100',
      borderColor: 'border-purple-200',
      iconColor: 'text-purple-600'
    }
  ];

  const filteredRoles = roles.filter(role => availableRoles.includes(role.id));

  return (
    <div className="flex flex-col items-center">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Choose Your Role
        </h2>
        <p className="text-gray-600">
          Select how you want to participate<br/>
          in the Altheia ecosystem
        </p>
      </div>

      <div className="flex gap-6 flex-wrap justify-center">
        {filteredRoles.map(role => (
          <motion.div
            key={role.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div 
              className={`cursor-pointer transition-all duration-200 rounded-2xl border-2 ${role.borderColor} ${role.bgColor} hover:shadow-lg w-[240px] h-[320px] flex flex-col`}
              onClick={() => onRoleSelect(role.id)}
            >
              <div className="p-6 flex flex-col h-full">
                {/* Icon */}
                <div className="text-center mb-4">
                  <div className="inline-flex p-3 rounded-xl bg-white/60">
                    <role.icon className={`w-8 h-8 ${role.iconColor}`} />
                  </div>
                </div>
                
                {/* Title and Description */}
                <div className="text-center mb-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {role.title}
                  </h3>
                  <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                    {role.description}
                  </p>
                  
                  {/* Features List */}
                  <div className="space-y-2">
                    {role.features.map(feature => (
                      <div key={feature} className="flex items-center text-xs text-gray-700">
                        <Check className="w-3 h-3 mr-2 text-green-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};