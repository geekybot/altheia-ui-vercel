import React from 'react';

interface RiskFactorSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  showValue?: boolean;
  description?: string;
}

export const RiskFactorSlider: React.FC<RiskFactorSliderProps> = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  className = '',
  showValue = true,
  description
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseFloat(e.target.value));
  };

  const getSliderColor = (value: number) => {
    if (value <= 30) return 'text-green-600';
    if (value <= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRiskLevel = (value: number) => {
    if (value <= 30) return 'Low Risk';
    if (value <= 70) return 'Medium Risk';
    return 'High Risk';
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between items-center">
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        {showValue && (
          <div className="flex items-center space-x-2">
            <span className={`text-sm font-semibold ${getSliderColor(value)}`}>
              {value.toFixed(0)}
            </span>
            <span className="text-xs text-gray-500">
              ({getRiskLevel(value)})
            </span>
          </div>
        )}
      </div>
      
      <div className="flex items-center space-x-4">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          className={`flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider ${getSliderColor(value)}`}
        />
        {showValue && (
          <span className="w-12 text-sm font-medium text-center">
            {value.toFixed(0)}
          </span>
        )}
      </div>
      
      {description && (
        <p className="text-xs text-gray-500 mt-1">
          {description}
        </p>
      )}
      
      <style dangerouslySetInnerHTML={{
        __html: `
          .slider::-webkit-slider-thumb {
            appearance: none;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: currentColor;
            cursor: pointer;
          }
          
          .slider::-moz-range-thumb {
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: currentColor;
            cursor: pointer;
            border: none;
          }
        `
      }} />
    </div>
  );
};
