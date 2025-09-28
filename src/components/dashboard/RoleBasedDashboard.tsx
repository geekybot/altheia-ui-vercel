import React from 'react';
import { User } from '../../types';
import { IssuerDashboard } from './IssuerDashboard';
import { ValidatorDashboard } from './ValidatorDashboard';
import { AnalystDashboard } from './AnalystDashboard';
import { InvestorDashboard } from './InvestorDashboard';
import { AdminDashboard } from './AdminDashboard';

interface RoleBasedDashboardProps {
  user: User;
}

export const RoleBasedDashboard: React.FC<RoleBasedDashboardProps> = ({ user }) => {
  console.log('RoleBasedDashboard: Rendering for user:', user);
  
  if (!user.role) {
    return <div>No role assigned. Please select your role.</div>;
  }
  
  switch (user.role) {
    case 'issuer':
      return <IssuerDashboard />;
    case 'validator':
      return <ValidatorDashboard />;
    case 'analyst':
      return <AnalystDashboard />;
    case 'investor':
      return <InvestorDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <div>Unknown role: {user.role}</div>;
  }
};