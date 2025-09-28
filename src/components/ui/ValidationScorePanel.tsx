import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';

interface ValidationScores {
  [key: string]: number | undefined;
}

interface ValidationScorePanelProps {
  scores: ValidationScores;
  onSubmit: (scores: ValidationScores) => void;
  isSubmitting?: boolean;
  className?: string;
}

export const ValidationScorePanel: React.FC<ValidationScorePanelProps> = ({
  scores,
  onSubmit,
  isSubmitting = false,
  className = ''
}) => {
  const handleSubmit = () => {
    // Validate that all required scores are present
    const hasValidScores = Object.values(scores).every(score => 
      score !== undefined && score >= 0 && score <= 100
    );
    
    if (hasValidScores) {
      onSubmit(scores);
    }
  };

  const calculateOverallScore = () => {
    const validScores = Object.values(scores).filter(score => score !== undefined) as number[];
    if (validScores.length === 0) return 0;
    
    return validScores.reduce((sum, score) => sum + score, 0) / validScores.length;
  };

  const getScoreGrade = (score: number) => {
    if (score >= 90) return { grade: 'A+', color: 'bg-green-100 text-green-800' };
    if (score >= 80) return { grade: 'A', color: 'bg-green-100 text-green-700' };
    if (score >= 70) return { grade: 'B', color: 'bg-blue-100 text-blue-800' };
    if (score >= 60) return { grade: 'C', color: 'bg-yellow-100 text-yellow-800' };
    if (score >= 50) return { grade: 'D', color: 'bg-orange-100 text-orange-800' };
    return { grade: 'F', color: 'bg-red-100 text-red-800' };
  };

  const overallScore = calculateOverallScore();
  const scoreGrade = getScoreGrade(overallScore);
  const hasAllScores = Object.keys(scores).length > 0 && 
    Object.values(scores).every(score => score !== undefined);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Validation Scores</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Individual Scores */}
        <div className="space-y-3">
          {Object.entries(scores).map(([category, score]) => (
            <div key={category} className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700 capitalize">
                {category.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              {score !== undefined ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-semibold">{score.toFixed(1)}</span>
                  <Badge className={getScoreGrade(score).color}>
                    {getScoreGrade(score).grade}
                  </Badge>
                </div>
              ) : (
                <span className="text-sm text-gray-400">Pending</span>
              )}
            </div>
          ))}
        </div>

        {/* Overall Score */}
        {hasAllScores && (
          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-900">Overall Score</span>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold">{overallScore.toFixed(1)}</span>
                <Badge className={scoreGrade.color}>
                  {scoreGrade.grade}
                </Badge>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={!hasAllScores || isSubmitting}
          className="w-full mt-4"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Validation Scores'}
        </Button>
      </CardContent>
    </Card>
  );
};
