import React from 'react';
import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Scatter } from 'react-chartjs-2';
import { Asset } from '../../types';

ChartJS.register(LinearScale, PointElement, LineElement, Tooltip, Legend);

interface RiskYieldChartProps {
  assets: Asset[];
}

export const RiskYieldChart: React.FC<RiskYieldChartProps> = ({ assets }) => {
  // Filter assets with risk scores
  const scoredAssets = assets.filter(asset => asset.riskScore);
  
  // Map risk grades to numerical values for plotting
  const riskGradeToValue = (grade: string): number => {
    const mapping: Record<string, number> = {
      'AAA': 1,
      'AA': 2,
      'A': 3,
      'BBB': 4,
      'BB': 5,
      'B': 6,
      'CCC': 7,
      'CC': 8,
      'C': 9,
      'D': 10
    };
    return mapping[grade] || 5;
  };
  
  // Convert data for the chart
  const chartData = {
    datasets: [
      {
        label: 'Assets',
        data: scoredAssets.map(asset => ({
          x: asset.riskScore ? riskGradeToValue(asset.riskScore.grade) : 5,
          y: asset.metrics?.annualizedYield || asset.yieldRate,
          asset: asset.name,
          grade: asset.riskScore?.grade,
        })),
        backgroundColor: scoredAssets.map(asset => {
          const grade = asset.riskScore?.grade || 'BBB';
          if (['AAA', 'AA', 'A'].includes(grade)) return 'rgba(34, 197, 94, 0.7)';
          if (['BBB', 'BB', 'B'].includes(grade)) return 'rgba(14, 165, 233, 0.7)';
          return 'rgba(239, 68, 68, 0.7)';
        }),
        borderColor: 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
    ],
  };
  
  const options = {
    scales: {
      x: {
        title: {
          display: true,
          text: 'Risk (Lower is Better)',
        },
        min: 0,
        max: 11,
        ticks: {
          callback: function(value: number) {
            const labels = ['', 'AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'CC', 'C', 'D', ''];
            return labels[value];
          },
          stepSize: 1,
        },
      },
      y: {
        title: {
          display: true,
          text: 'Yield (%)',
        },
        min: 0,
      },
    },
    plugins: {
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const dataPoint = context.raw;
            return [
              `Asset: ${dataPoint.asset}`,
              `Grade: ${dataPoint.grade}`,
              `Yield: ${dataPoint.y.toFixed(2)}%`,
            ];
          },
        },
      },
      legend: {
        display: false,
      },
    },
    maintainAspectRatio: false,
  };
  
  return <Scatter data={chartData} options={options} />;
};