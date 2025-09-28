import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { AnalyticsWorkspace } from '../components/analyst/AnalyticsWorkspace';
import { Dashboard } from '../pages/Dashboard';
import { AnalystModelDevelopmentStage } from '../components/analyst/stages/AnalystModelDevelopmentStage';
import { AnalystAssetScoringStage } from '../components/analyst/stages/AnalystAssetScoringStage';
import { AnalystPerformanceAnalyticsStage } from '../components/analyst/stages/AnalystPerformanceAnalyticsStage';

export const AnalystRoutes: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/analyst/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* Stage-based Analyst Journey */}
        <Route path="/model-development" element={<AnalystModelDevelopmentStage />} />
        <Route path="/asset-scoring" element={<AnalystAssetScoringStage />} />
        <Route path="/performance-analytics" element={<AnalystPerformanceAnalyticsStage />} />
        
        {/* Legacy routes - maintain backward compatibility */}
        <Route path="/analytics" element={<AnalyticsWorkspace />} />
        <Route path="/reports" element={<AnalyticsWorkspace />} />
        <Route path="/market-data" element={<AnalyticsWorkspace />} />
        
        <Route path="*" element={<Navigate to="/analyst/dashboard" replace />} />
      </Routes>
    </Layout>
  );
};
