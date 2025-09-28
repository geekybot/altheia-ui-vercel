import React from 'react';
import { ArrowUpRight, FileCode, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ScoringModel } from '../../types';
import { useNavigate } from 'react-router-dom';

interface ModelCardProps {
  model: ScoringModel;
}

export const ModelCard: React.FC<ModelCardProps> = ({ model }) => {
  const navigate = useNavigate();

  const handleViewDetails = () => {
    navigate(`/models/${model.id}`);
  };

  return (
    <Card 
      variant="default" 
      className="h-full flex flex-col"
      hoverEffect
    >
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="flex items-center">
            <FileCode className="h-5 w-5 text-primary-500 mr-2" />
            <CardTitle className="line-clamp-1">{model.name}</CardTitle>
          </div>
          {model.active && (
            <Badge variant="success" className="flex items-center gap-1">
              <CheckCircle className="h-3 w-3" />
              <span>Active</span>
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <p className="text-dark-500 mb-4 line-clamp-3">
          {model.description}
        </p>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-dark-500">Version</p>
            <p className="font-medium">{model.version}</p>
          </div>
          <div>
            <p className="text-sm text-dark-500">Created</p>
            <p className="font-medium">{new Date(model.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      </CardContent>
      
      <CardFooter>
        <Button 
          variant="secondary" 
          fullWidth
          rightIcon={<ArrowUpRight className="h-4 w-4" />}
          onClick={handleViewDetails}
        >
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
};