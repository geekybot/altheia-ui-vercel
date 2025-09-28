import React from 'react';
import { Card, CardContent } from './Card';

interface TransactionSummaryProps {
  type: 'buy' | 'sell';
  asset: {
    symbol: string;
    name?: string;
  };
  quantity: string | number;
  price: number;
  priceType?: 'market' | 'limit';
  limitPrice?: number;
  subtotal: number;
  fees: number;
  total: number;
  slippage?: number;
  className?: string;
}

export const TransactionSummary: React.FC<TransactionSummaryProps> = ({
  type,
  asset,
  quantity,
  price,
  priceType = 'market',
  limitPrice,
  subtotal,
  fees,
  total,
  slippage,
  className = ''
}) => {
  const displayPrice = priceType === 'limit' && limitPrice ? limitPrice : price;
  const isValidQuantity = quantity && parseFloat(quantity.toString()) > 0;

  if (!isValidQuantity) {
    return null;
  }

  return (
    <Card className={`bg-gray-50 ${className}`}>
      <CardContent className="p-4 space-y-3">
        <h4 className="font-medium text-gray-900 flex items-center justify-between">
          <span>Transaction Summary</span>
          <span className={`text-sm px-2 py-1 rounded-full ${
            type === 'buy' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {type.toUpperCase()}
          </span>
        </h4>
        
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Asset:</span>
            <span className="font-medium">{asset.name || asset.symbol}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-600">Quantity:</span>
            <span className="font-medium">{quantity} {asset.symbol}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-600">
              Price per {asset.symbol}:
            </span>
            <span className="font-medium">
              ${displayPrice.toFixed(2)}
              {priceType === 'limit' && (
                <span className="text-xs text-gray-500 ml-1">(Limit)</span>
              )}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">${subtotal.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between">
            <span className="text-gray-600">
              Fees:
              <span className="text-xs text-gray-500 ml-1">
                ({((fees / subtotal) * 100).toFixed(3)}%)
              </span>
            </span>
            <span className="font-medium">${fees.toFixed(2)}</span>
          </div>
          
          {slippage && priceType === 'market' && (
            <div className="flex justify-between">
              <span className="text-gray-600">
                Max Slippage:
              </span>
              <span className="font-medium text-orange-600">{slippage}%</span>
            </div>
          )}
          
          <div className="flex justify-between pt-2 border-t border-gray-200">
            <span className="font-medium text-gray-900">
              {type === 'buy' ? 'Total Cost:' : 'Total Received:'}
            </span>
            <span className="font-bold text-lg">
              ${total.toFixed(2)}
            </span>
          </div>
        </div>
        
        {priceType === 'market' && (
          <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded border border-blue-200">
            <strong>Market Order:</strong> This order will execute immediately at the current market price. 
            Actual execution price may vary due to market movements.
          </div>
        )}
        
        {priceType === 'limit' && (
          <div className="text-xs text-gray-500 bg-orange-50 p-2 rounded border border-orange-200">
            <strong>Limit Order:</strong> This order will only execute if the market price reaches your specified limit price of ${limitPrice?.toFixed(2)}.
          </div>
        )}
      </CardContent>
    </Card>
  );
};
