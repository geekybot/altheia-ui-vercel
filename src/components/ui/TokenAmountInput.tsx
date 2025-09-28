import React, { useState } from 'react';
import { formatEther } from 'viem';

interface TokenAmountInputProps {
  value: string;
  onChange: (value: string) => void;
  token?: {
    symbol: string;
    decimals?: number;
    price?: number;
  };
  balance?: bigint;
  max?: string;
  min?: string;
  placeholder?: string;
  label?: string;
  showBalance?: boolean;
  showMaxButton?: boolean;
  showUsdValue?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
}

export const TokenAmountInput: React.FC<TokenAmountInputProps> = ({
  value,
  onChange,
  token = { symbol: 'TOKEN', decimals: 18 },
  balance,
  max,
  min = '0',
  placeholder = '0.00',
  label,
  showBalance = true,
  showMaxButton = true,
  showUsdValue = false,
  disabled = false,
  error,
  className = ''
}) => {
  const [focused, setFocused] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Allow empty string or valid number format
    if (inputValue === '' || /^\d*\.?\d*$/.test(inputValue)) {
      onChange(inputValue);
    }
  };

  const handleMaxClick = () => {
    if (balance) {
      const maxValue = formatEther(balance);
      onChange(maxValue);
    } else if (max) {
      onChange(max);
    }
  };

  const formatBalance = (balance: bigint) => {
    const formatted = formatEther(balance);
    const num = parseFloat(formatted);
    
    if (num < 0.0001) return '< 0.0001';
    if (num < 1) return num.toFixed(6);
    if (num < 1000) return num.toFixed(4);
    if (num < 1000000) return `${(num / 1000).toFixed(2)}K`;
    return `${(num / 1000000).toFixed(2)}M`;
  };

  const calculateUsdValue = () => {
    if (!token.price || !value || value === '') return null;
    return parseFloat(value) * token.price;
  };

  const usdValue = calculateUsdValue();

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <div className="flex justify-between items-center">
          <label className="block text-sm font-medium text-gray-700">
            {label}
          </label>
          {showBalance && balance !== undefined && balance > 0n ? (
            <span className="text-sm text-gray-500">
              Balance: {formatBalance(balance)} {token.symbol}
            </span>
          ) : null}
        </div>
      )}
      
      <div className={`relative rounded-lg border ${
        error 
          ? 'border-red-300 focus-within:border-red-500 focus-within:ring-red-500' 
          : focused 
            ? 'border-blue-500 ring-2 ring-blue-500 ring-opacity-20' 
            : 'border-gray-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-opacity-20'
      } transition-all duration-200`}>
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          min={min}
          max={max}
          className={`w-full px-3 py-3 pr-20 bg-transparent text-lg font-medium focus:outline-none ${
            disabled ? 'text-gray-400 cursor-not-allowed' : 'text-gray-900'
          }`}
        />
        
        <div className="absolute inset-y-0 right-0 flex items-center">
          {showMaxButton && ((balance && balance > 0n) || max) && !disabled && (
            <button
              type="button"
              onClick={handleMaxClick}
              className="px-2 py-1 mr-2 text-xs font-medium text-blue-600 hover:text-blue-700 border border-blue-200 rounded hover:bg-blue-50 transition-colors"
            >
              MAX
            </button>
          )}
          <span className="px-3 py-3 text-sm font-medium text-gray-500 border-l border-gray-300">
            {token.symbol}
          </span>
        </div>
      </div>
      
      {(showUsdValue && usdValue && usdValue > 0)
        ? (
          <p className="text-sm text-gray-500">
            ≈ ${usdValue.toLocaleString(undefined, { 
              minimumFractionDigits: 2, 
              maximumFractionDigits: 2 
            })} USD
          </p>
        )
        : null}
      
      {error && (
        <p className="text-sm text-red-600 mt-1">
          {error}
        </p>
      )}
    </div>
  );
};
