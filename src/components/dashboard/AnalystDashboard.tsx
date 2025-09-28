import React from 'react';
import { LineChart, ArrowRight, FileCode, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { useAppStore } from '../../store';
import { ModelCard } from './ModelCard';
import { UnifiedAssetList } from '../shared/UnifiedAssetList';

export const AnalystDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { assets, models } = useAppStore();
  
  // Assets waiting for scoring (verified but not scored)
  const pendingScoring = assets.filter(asset => asset.status === 'verified');
  
  const handleSubmitModel = () => {
    navigate('/submit');
  };
  
  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">Analyst Dashboard</h1>
          <p className="mt-1 text-dark-500">
            Create and manage scoring models for risk assessment
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Button 
            variant="primary" 
            onClick={handleSubmitModel}
            leftIcon={<FileCode className="h-5 w-5" />}
          >
            Submit New Model
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <Card className="bg-primary-50 border-l-4 border-primary-500">
          <CardContent className="py-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-dark-500 text-sm">Active Models</p>
                <p className="text-3xl font-bold text-dark-900">
                  {models.filter(model => model.active).length}
                </p>
              </div>
              <FileCode className="h-10 w-10 text-primary-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-warning-50 border-l-4 border-warning-500">
          <CardContent className="py-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-dark-500 text-sm">Pending Scoring</p>
                <p className="text-3xl font-bold text-dark-900">{pendingScoring.length}</p>
              </div>
              <AlertTriangle className="h-10 w-10 text-warning-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-success-50 border-l-4 border-success-500">
          <CardContent className="py-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-dark-500 text-sm">Scored Assets</p>
                <p className="text-3xl font-bold text-dark-900">
                  {assets.filter(asset => asset.status === 'scored').length}
                </p>
              </div>
              <LineChart className="h-10 w-10 text-success-500" />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-dark-900">Scoring Models</h2>
          <Button
            variant="link"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => navigate('/models')}
          >
            View All
          </Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.slice(0, 3).map(model => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
      </div>
      
      <div className="mt-8">
        {/* Assets for Analysis */}
        <UnifiedAssetList 
          persona="analyst" 
          maxItems={5} 
          className="w-full"
        />
      </div>
    </div>
  );
};