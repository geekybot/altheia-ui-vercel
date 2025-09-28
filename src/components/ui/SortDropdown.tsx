import React, { useState } from 'react';
import { ChevronDown, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface SortOption {
  value: string;
  label: string;
  direction?: 'asc' | 'desc';
}

interface SortDropdownProps {
  label?: string;
  options: SortOption[];
  selectedValue: string;
  selectedDirection: 'asc' | 'desc';
  onChange: (value: string, direction: 'asc' | 'desc') => void;
  placeholder?: string;
  className?: string;
  showDirectionToggle?: boolean;
}

export const SortDropdown: React.FC<SortDropdownProps> = ({
  label = 'Sort by',
  options,
  selectedValue,
  selectedDirection,
  onChange,
  placeholder = 'Select sort option...',
  className = '',
  showDirectionToggle = true
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOptionClick = (value: string) => {
    const option = options.find(opt => opt.value === value);
    const direction = option?.direction || selectedDirection;
    onChange(value, direction);
    setIsOpen(false);
  };

  const toggleDirection = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newDirection = selectedDirection === 'asc' ? 'desc' : 'asc';
    onChange(selectedValue, newDirection);
  };

  const selectedOption = options.find(opt => opt.value === selectedValue);
  const displayText = selectedOption ? selectedOption.label : placeholder;

  const getDirectionIcon = () => {
    if (selectedDirection === 'asc') return ArrowUp;
    if (selectedDirection === 'desc') return ArrowDown;
    return ArrowUpDown;
  };

  const DirectionIcon = getDirectionIcon();

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="relative w-full bg-white border border-gray-300 rounded-md pl-3 pr-10 py-2 text-left cursor-pointer hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <span className="block truncate flex items-center">
            {displayText}
            {selectedOption && showDirectionToggle && (
              <span className="ml-2 text-gray-400">
                <DirectionIcon className="h-3 w-3" />
              </span>
            )}
          </span>
          <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            <ChevronDown 
              className={`h-4 w-4 text-gray-400 transition-transform duration-200 ${
                isOpen ? 'rotate-180' : ''
              }`} 
            />
          </span>
        </button>

        {isOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-10" 
              onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown */}
            <div className="absolute z-20 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
              {options.map((option) => {
                const isSelected = selectedValue === option.value;
                
                return (
                  <div
                    key={option.value}
                    onClick={() => handleOptionClick(option.value)}
                    className={`relative cursor-pointer select-none py-2 pl-3 pr-9 hover:bg-gray-50 ${
                      isSelected ? 'bg-blue-50 text-blue-900' : 'text-gray-900'
                    }`}
                  >
                    <span className={`block truncate ${isSelected ? 'font-medium' : 'font-normal'}`}>
                      {option.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
      
      {/* Direction Toggle Button */}
      {selectedOption && showDirectionToggle && (
        <button
          onClick={toggleDirection}
          className="mt-2 inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <DirectionIcon className="h-4 w-4 mr-1" />
          {selectedDirection === 'asc' ? 'Ascending' : 'Descending'}
        </button>
      )}
    </div>
  );
};
