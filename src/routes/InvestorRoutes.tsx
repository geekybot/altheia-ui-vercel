import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { Dashboard } from '../pages/Dashboard';
import { AssetDetails } from '../pages/AssetDetails';
import { InvestorDiscoveryStage } from '../components/investor/stages/InvestorDiscoveryStage';
import { InvestorPortfolioBuildingStage } from '../components/investor/stages/InvestorPortfolioBuildingStage';
import { InvestorActiveTradingStage } from '../components/investor/stages/InvestorActiveTradingStage';
import { AssetExplorer } from '../components/investor/AssetExplorer';
import { TransactionCenter } from '../components/investor/TransactionCenter';

// Legacy trade page component for backward compatibility
const TradePage = () => (
  <TransactionCenter
    assetId="1"
    onTransactionComplete={(transaction) => {
      console.log('Transaction completed:', transaction);
    }}
  />
);

export const InvestorRoutes: React.FC = () => {
  return (
    <Layout>
      <Routes>
        {/* Default redirect to discovery stage for new investors */}
        <Route path="/" element={<Navigate to="/investor/discovery" replace />} />
        
        {/* Main investor journey stages */}
        <Route path="/discovery" element={<InvestorDiscoveryStage />} />
        <Route path="/portfolio-building" element={<InvestorPortfolioBuildingStage />} />
        <Route path="/active-trading" element={<InvestorActiveTradingStage />} />
        
        {/* Dashboard and legacy routes */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/explore" element={<AssetExplorer />} />
        <Route path="/trade" element={<TradePage />} />
        <Route path="/portfolio" element={<InvestorPortfolioBuildingStage />} />
        <Route path="/asset-details" element={<AssetDetails />} />
        
        {/* Fallback redirect */}
        <Route path="*" element={<Navigate to="/investor/discovery" replace />} />
      </Routes>
    </Layout>
  );
};
