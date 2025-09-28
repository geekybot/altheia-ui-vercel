/**
 * Utility functions for formatting various data types
 */

/**
 * Format a token amount from wei (18 decimals) to a human-readable format
 * @param amount - The amount in wei as a string or number
 * @param decimals - Number of decimals (default: 18)
 * @param displayDecimals - Number of decimals to display (default: 2)
 * @returns Formatted token amount as string
 */
export const formatTokenAmount = (
  amount: string | number | bigint, 
  decimals: number = 18, 
  displayDecimals: number = 2
): string => {
  try {
    if (!amount || amount === '0') return '0';
    
    const bigIntAmount = typeof amount === 'bigint' ? amount : BigInt(amount.toString());
    const divisor = BigInt(10 ** decimals);
    const wholePart = bigIntAmount / divisor;
    const fractionalPart = bigIntAmount % divisor;
    
    // Convert to number for formatting
    const wholeNum = Number(wholePart);
    const fractionalNum = Number(fractionalPart) / (10 ** decimals);
    const total = wholeNum + fractionalNum;
    
    // Format with the specified number of display decimals
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: displayDecimals,
    }).format(total);
  } catch (error) {
    console.error('Error formatting token amount:', error);
    return '0';
  }
};

/**
 * Format a token amount with token symbol
 * @param amount - The amount in wei as a string or number
 * @param symbol - Token symbol (e.g., 'ALT', 'ETH')
 * @param decimals - Number of decimals (default: 18)
 * @param displayDecimals - Number of decimals to display (default: 2)
 * @returns Formatted token amount with symbol
 */
export const formatTokenAmountWithSymbol = (
  amount: string | number | bigint,
  symbol: string = 'ALT',
  decimals: number = 18,
  displayDecimals: number = 2
): string => {
  const formatted = formatTokenAmount(amount, decimals, displayDecimals);
  return `${formatted} ${symbol}`;
};

/**
 * Format currency value
 * @param amount - Amount to format
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Format percentage value
 * @param value - Percentage value to format
 * @returns Formatted percentage string
 */
export const formatPercentage = (value: number): string => {
  return `${value.toFixed(2)}%`;
};

/**
 * Format a large number with appropriate suffixes (K, M, B)
 * @param num - Number to format
 * @returns Formatted number string
 */
export const formatLargeNumber = (num: number): string => {
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1) + 'B';
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

/**
 * Truncate an address to show first and last few characters
 * @param address - The address to truncate
 * @param startChars - Number of characters to show at start (default: 6)
 * @param endChars - Number of characters to show at end (default: 4)
 * @returns Truncated address
 */
export const truncateAddress = (
  address: string, 
  startChars: number = 6, 
  endChars: number = 4
): string => {
  if (!address || address.length <= startChars + endChars) {
    return address;
  }
  return `${address.substring(0, startChars)}...${address.substring(address.length - endChars)}`;
};

/**
 * Safely stringify an object that may contain BigInt values
 * @param obj - The object to stringify
 * @param indent - Optional indentation for formatting
 * @returns JSON string with BigInt values converted to strings
 */
export const safeStringify = (obj: any, indent?: number): string => {
  try {
    return JSON.stringify(obj, (_key, value) => {
      if (typeof value === 'bigint') {
        return value.toString();
      }
      return value;
    }, indent);
  } catch (error) {
    return `Error stringifying: ${error}`;
  }
};
