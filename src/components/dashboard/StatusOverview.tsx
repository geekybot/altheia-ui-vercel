import React from 'react';
import { Clock, FileCheck, FileX, Activity } from 'lucide-react';

interface StatusOverviewProps {
  pending: number;
  verified: number;
  scored: number;
  rejected: number;
}

export const StatusOverview: React.FC<StatusOverviewProps> = ({ 
  pending, 
  verified, 
  scored, 
  rejected 
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-white rounded-xl shadow-card p-5 border-l-4 border-dark-300">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-dark-500 text-sm">Pending</p>
            <p className="text-3xl font-bold text-dark-900">{pending}</p>
          </div>
          <div className="p-3 bg-dark-100 rounded-full">
            <Clock className="h-6 w-6 text-dark-500" />
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-card p-5 border-l-4 border-primary-500">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-dark-500 text-sm">Verified</p>
            <p className="text-3xl font-bold text-dark-900">{verified}</p>
          </div>
          <div className="p-3 bg-primary-100 rounded-full">
            <FileCheck className="h-6 w-6 text-primary-600" />
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-card p-5 border-l-4 border-success-500">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-dark-500 text-sm">Scored</p>
            <p className="text-3xl font-bold text-dark-900">{scored}</p>
          </div>
          <div className="p-3 bg-success-100 rounded-full">
            <Activity className="h-6 w-6 text-success-600" />
          </div>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-card p-5 border-l-4 border-error-500">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-dark-500 text-sm">Rejected</p>
            <p className="text-3xl font-bold text-dark-900">{rejected}</p>
          </div>
          <div className="p-3 bg-error-100 rounded-full">
            <FileX className="h-6 w-6 text-error-600" />
          </div>
        </div>
      </div>
    </div>
  );
};