import React from 'react';
import { Grid, List } from 'lucide-react';

type ViewMode = 'grid' | 'list';

interface ViewToggleProps {
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const ViewToggle: React.FC<ViewToggleProps> = ({
  viewMode,
  onChange,
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'h-8',
    md: 'h-9',
    lg: 'h-10'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-4 h-4',
    lg: 'w-5 h-5'
  };

  return (
    <div className={`inline-flex border border-gray-300 rounded-lg ${className}`}>
      <button
        onClick={() => onChange('grid')}
        className={`px-3 flex items-center justify-center border-r border-gray-300 last:border-r-0 rounded-l-lg transition-colors ${sizeClasses[size]} ${
          viewMode === 'grid'
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-700 hover:bg-gray-50'
        }`}
        title="Grid View"
      >
        <Grid className={iconSizes[size]} />
      </button>
      
      <button
        onClick={() => onChange('list')}
        className={`px-3 flex items-center justify-center rounded-r-lg transition-colors ${sizeClasses[size]} ${
          viewMode === 'list'
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-700 hover:bg-gray-50'
        }`}
        title="List View"
      >
        <List className={iconSizes[size]} />
      </button>
    </div>
  );
};
