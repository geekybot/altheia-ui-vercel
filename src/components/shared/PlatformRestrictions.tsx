import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Info, MapPin, Building2, DollarSign } from 'lucide-react';
import { 
  JURISDICTION_CONFIG,
  CORE_ASSET_TYPES,
  SPECIALTY_ASSET_TYPES 
} from '../../constants/jurisdiction';

interface PlatformRestrictionsProps {
  className?: string;
}

export const PlatformRestrictions: React.FC<PlatformRestrictionsProps> = ({ className = '' }) => {
  return (
    <Card className={`border-blue-200 bg-blue-50 ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2 text-blue-900">
          <Info className="h-5 w-5" />
          <span>Platform Requirements</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Jurisdiction Restriction */}
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <MapPin className="h-4 w-4 text-blue-600" />
            <h4 className="font-semibold text-blue-900">Jurisdiction</h4>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="secondary">
              {JURISDICTION_CONFIG.name}
            </Badge>
            <span className="text-sm text-blue-700">
              This platform operates exclusively under US jurisdiction
            </span>
          </div>
        </div>

        {/* Asset Type Requirements */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Building2 className="h-4 w-4 text-blue-600" />
            <h4 className="font-semibold text-blue-900">Supported Asset Types</h4>
          </div>
          
          {/* Core Asset Types */}
          <div className="mb-3">
            <div className="flex items-center space-x-2 mb-2">
              <Badge variant="success" className="text-xs">Required</Badge>
              <span className="text-sm font-medium text-blue-800">Core Asset Types</span>
            </div>
            <p className="text-xs text-blue-600 mb-2">
              You must specialize in at least one of these asset types to participate:
            </p>
            <div className="space-y-1">
              {CORE_ASSET_TYPES.map(type => (
                <div key={type.id} className="flex items-start space-x-2">
                  <DollarSign className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-sm font-medium text-blue-900">{type.name}</span>
                    <p className="text-xs text-blue-700">{type.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Specialty Asset Types */}
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Badge variant="secondary" className="text-xs">Optional</Badge>
              <span className="text-sm font-medium text-blue-800">Additional Specialties</span>
            </div>
            <p className="text-xs text-blue-600 mb-2">
              Optional additional expertise areas:
            </p>
            <div className="space-y-1">
              {SPECIALTY_ASSET_TYPES.map(type => (
                <div key={type.id} className="flex items-start space-x-2">
                  <DollarSign className="h-3 w-3 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-sm font-medium text-blue-900">{type.name}</span>
                    <p className="text-xs text-blue-700">{type.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Regulatory Note */}
        <div className="border-t border-blue-200 pt-3">
          <p className="text-xs text-blue-600">
            <strong>Regulatory Framework:</strong> {JURISDICTION_CONFIG.regulatoryFramework}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default PlatformRestrictions;
