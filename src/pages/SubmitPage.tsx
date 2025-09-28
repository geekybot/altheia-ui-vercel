import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileTextIcon, UserCheckIcon, LineChartIcon, ChevronLeft } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { useAppStore } from '../store';
import { AssetSubmissionWizard } from '../components/issuer/AssetSubmissionWizard';
import { MetricsSubmissionForm } from '../components/forms/MetricsSubmissionForm';
import { ModelSubmissionForm } from '../components/forms/ModelSubmissionForm';

type TabType = 'asset' | 'metrics' | 'model';

export const SubmitPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAppStore();
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    // Default to the appropriate tab based on user role
    if (user?.role === 'issuer') return 'asset';
    if (user?.role === 'validator') return 'metrics';
    if (user?.role === 'analyst') return 'model';
    return 'asset';
  });
  
  const tabs = [
    { 
      id: 'asset' as TabType, 
      label: 'Submit Asset', 
      icon: <FileTextIcon className="h-5 w-5" />,
      roleAccess: ['issuer'],
    },
    { 
      id: 'metrics' as TabType, 
      label: 'Submit Metrics', 
      icon: <UserCheckIcon className="h-5 w-5" />,
      roleAccess: ['validator'],
    },
    { 
      id: 'model' as TabType, 
      label: 'Submit Scoring Logic', 
      icon: <LineChartIcon className="h-5 w-5" />,
      roleAccess: ['analyst'],
    },
  ];
  
  // Filter tabs based on user role
  const allowedTabs = tabs.filter(tab => 
    tab.roleAccess.includes(user?.role || '')
  );
  
  // If user role doesn't have access to any tabs, show a message
  if (allowedTabs.length === 0) {
    return (
      <Layout>
        <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-bold text-dark-900 mb-4">
            Access Denied
          </h1>
          <p className="text-dark-500 mb-6">
            Your role does not have permission to submit content.
          </p>
          <Button onClick={() => navigate('/dashboard')}>Return to Dashboard</Button>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            leftIcon={<ChevronLeft className="h-4 w-4" />}
            onClick={() => navigate(-1)}
          >
            Back
          </Button>
        </div>
        
        <h1 className="text-2xl font-bold text-dark-900 mb-6">Submit Content</h1>
        
        <div className="mb-6">
          <div className="border-b border-dark-200">
            <div className="flex overflow-x-auto">
              {allowedTabs.map((tab) => (
                <button
                  key={tab.id}
                  className={`flex items-center px-4 py-2 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-dark-500 hover:text-dark-700 hover:border-dark-300'
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.icon}
                  <span className="ml-2">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          {activeTab === 'asset' && (
            <AssetSubmissionWizard
              onSubmit={async (assetData) => {
                console.log('Asset submitted with IPFS integration:', assetData);
                console.log('IPFS metadata hash:', assetData.ipfsMetadataHash);
                console.log('Blockchain transaction hash:', assetData.transactionHash);
                navigate('/dashboard');
              }}
              onCancel={() => {
                navigate('/dashboard');
              }}
            />
          )}
          
          {activeTab === 'metrics' && (
            <Card>
              <CardHeader>
                <CardTitle>Metrics Submission Form</CardTitle>
              </CardHeader>
              <CardContent>
                <MetricsSubmissionForm />
              </CardContent>
            </Card>
          )}
          
          {activeTab === 'model' && (
            <Card>
              <CardHeader>
                <CardTitle>Scoring Model Submission Form</CardTitle>
              </CardHeader>
              <CardContent>
                <ModelSubmissionForm />
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};
