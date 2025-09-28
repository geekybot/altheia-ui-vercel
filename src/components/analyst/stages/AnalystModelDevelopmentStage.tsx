import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Brain,
  Code,
  FileCode,
  TrendingUp,
  BarChart3,
  Target,
  Settings,
  Play,
  CheckCircle,
  AlertTriangle,
  Plus,
  Edit3,
  Save,
  TestTube,
  Upload,
  Download,
  Book,
  Lightbulb,
  Calculator,
  Database,
  Zap,
  Activity,
  GitBranch,
  Eye,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';
import { useAppStore } from '../../../store';

interface ModelTemplate {
  id: string;
  name: string;
  description: string;
  category: 'basic' | 'advanced' | 'specialized';
  complexity: 'beginner' | 'intermediate' | 'expert';
  formula: string;
  parameters: Array<{
    name: string;
    type: 'number' | 'boolean' | 'string';
    description: string;
    defaultValue: any;
  }>;
  testCases: Array<{
    input: any;
    expectedOutput: number;
    description: string;
  }>;
}

interface ModelProject {
  id: string;
  name: string;
  description: string;
  category: string;
  status: 'draft' | 'testing' | 'validated' | 'deployed';
  accuracy: number;
  lastModified: string;
  version: string;
  testsRun: number;
  testsPass: number;
}

export const AnalystModelDevelopmentStage: React.FC = () => {
  const navigate = useNavigate();
  const { models, addScoringModel, assets } = useAppStore();
  
  const [activeTab, setActiveTab] = useState<'templates' | 'projects' | 'testing' | 'documentation'>('templates');
  const [selectedTemplate, setSelectedTemplate] = useState<ModelTemplate | null>(null);
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [isCreatingModel, setIsCreatingModel] = useState(false);

  // Mock model templates for development
  const modelTemplates: ModelTemplate[] = [
    {
      id: 'basic-risk',
      name: 'Basic Risk Assessment',
      description: 'Simple yield-weighted risk model perfect for beginners',
      category: 'basic',
      complexity: 'beginner',
      formula: `function calculateRiskScore(asset, metrics) {
  // Basic scoring based on yield and volatility
  const yieldScore = Math.min(metrics.annualizedYield * 10, 100);
  const volatilityScore = Math.max(100 - metrics.volatility * 5, 0);
  const jurisdictionScore = getJurisdictionScore(asset.jurisdiction);
  
  return Math.round((yieldScore + volatilityScore + jurisdictionScore) / 3);
}`,
      parameters: [
        { name: 'yieldWeight', type: 'number', description: 'Weight for yield factor', defaultValue: 0.4 },
        { name: 'volatilityWeight', type: 'number', description: 'Weight for volatility factor', defaultValue: 0.4 },
        { name: 'jurisdictionWeight', type: 'number', description: 'Weight for jurisdiction factor', defaultValue: 0.2 }
      ],
      testCases: [
        { input: { yield: 8, volatility: 15 }, expectedOutput: 75, description: 'High yield, low volatility' },
        { input: { yield: 4, volatility: 25 }, expectedOutput: 45, description: 'Low yield, high volatility' }
      ]
    },
    {
      id: 'comprehensive',
      name: 'Comprehensive Risk Model',
      description: 'Advanced multi-factor model with machine learning components',
      category: 'advanced',
      complexity: 'expert',
      formula: `function calculateRiskScore(asset, metrics, marketData) {
  // Advanced scoring with ML-enhanced factors
  const fundamentalScore = calculateFundamentals(asset, metrics);
  const marketScore = calculateMarketFactors(marketData);
  const sentimentScore = calculateSentiment(asset);
  const liquidityScore = calculateLiquidity(asset, marketData);
  
  // Neural network weighted combination
  const weights = trainedWeights.get(asset.assetType);
  return neuralNetworkCombination([
    fundamentalScore, marketScore, sentimentScore, liquidityScore
  ], weights);
}`,
      parameters: [
        { name: 'fundamentalWeight', type: 'number', description: 'Weight for fundamental analysis', defaultValue: 0.4 },
        { name: 'marketWeight', type: 'number', description: 'Weight for market factors', defaultValue: 0.3 },
        { name: 'sentimentWeight', type: 'number', description: 'Weight for sentiment analysis', defaultValue: 0.2 },
        { name: 'liquidityWeight', type: 'number', description: 'Weight for liquidity factors', defaultValue: 0.1 }
      ],
      testCases: [
        { input: { yield: 8, volatility: 15, marketCap: 1000000 }, expectedOutput: 82, description: 'Large cap, stable asset' },
        { input: { yield: 12, volatility: 35, marketCap: 100000 }, expectedOutput: 58, description: 'Small cap, volatile asset' }
      ]
    },
    {
      id: 'sector-specific',
      name: 'Real Estate Focused Model',
      description: 'Specialized model optimized for real estate assets',
      category: 'specialized',
      complexity: 'intermediate',
      formula: `function calculateRiskScore(asset, metrics, propertyData) {
  // Real estate specific factors
  const locationScore = calculateLocationRisk(asset.location);
  const propertyTypeScore = calculatePropertyTypeRisk(asset.assetType);
  const tenancyScore = calculateTenancyRisk(propertyData.occupancyRate);
  const marketScore = calculateRealEstateMarket(asset.location);
  
  return weightedAverage([
    locationScore, propertyTypeScore, tenancyScore, marketScore
  ], [0.3, 0.25, 0.25, 0.2]);
}`,
      parameters: [
        { name: 'locationWeight', type: 'number', description: 'Weight for location factor', defaultValue: 0.3 },
        { name: 'propertyTypeWeight', type: 'number', description: 'Weight for property type', defaultValue: 0.25 },
        { name: 'tenancyWeight', type: 'number', description: 'Weight for tenancy factors', defaultValue: 0.25 },
        { name: 'marketWeight', type: 'number', description: 'Weight for market conditions', defaultValue: 0.2 }
      ],
      testCases: [
        { input: { location: 'CBD', occupancy: 95, propertyType: 'commercial' }, expectedOutput: 88, description: 'Prime commercial property' },
        { input: { location: 'suburban', occupancy: 70, propertyType: 'residential' }, expectedOutput: 65, description: 'Suburban residential' }
      ]
    }
  ];

  // Mock current projects
  const [modelProjects] = useState<ModelProject[]>([
    {
      id: '1',
      name: 'Enhanced Yield Model v2.1',
      description: 'Improved version of the basic yield model with market sentiment',
      category: 'risk-assessment',
      status: 'testing',
      accuracy: 87.5,
      lastModified: '2024-01-15',
      version: '2.1.0',
      testsRun: 45,
      testsPass: 42
    },
    {
      id: '2',
      name: 'Multi-Asset Correlation Model',
      description: 'Cross-asset correlation analysis for portfolio risk',
      category: 'portfolio-analysis',
      status: 'draft',
      accuracy: 0,
      lastModified: '2024-01-14',
      version: '1.0.0-alpha',
      testsRun: 12,
      testsPass: 8
    },
    {
      id: '3',
      name: 'RWA Jurisdiction Risk Model',
      description: 'Specialized model for evaluating jurisdiction-specific risks',
      category: 'risk-assessment',
      status: 'deployed',
      accuracy: 92.3,
      lastModified: '2024-01-10',
      version: '1.2.5',
      testsRun: 156,
      testsPass: 152
    }
  ]);

  const [selectedProject, setSelectedProject] = useState<ModelProject | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'testing': return 'bg-yellow-100 text-yellow-800';
      case 'validated': return 'bg-blue-100 text-blue-800';
      case 'deployed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'expert': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCreateFromTemplate = (template: ModelTemplate) => {
    setSelectedTemplate(template);
    setShowCodeEditor(true);
    setIsCreatingModel(true);
  };

  const handleDeployModel = async (project: ModelProject) => {
    // Simulate model deployment
    console.log('Deploying model:', project.name);
    
    // Add to store as active model
    addScoringModel({
      id: project.id,
      name: project.name,
      description: project.description,
      version: project.version,
      createdBy: 'current-analyst',
      createdAt: new Date(),
      active: true
    });

    // Show success message or redirect
    alert(`Model "${project.name}" deployed successfully!`);
  };

  const renderTemplatesTab = () => (
    <div className="space-y-6">
      {/* Learning Resources */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Book className="h-5 w-5 mr-2 text-blue-600" />
            Getting Started with Model Development
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-3">
                <Lightbulb className="h-6 w-6 text-blue-600" />
              </div>
              <h4 className="font-medium">Learn the Basics</h4>
              <p className="text-sm text-gray-600 mt-1">
                Understand risk factors and scoring methodologies
              </p>
              <Button variant="ghost" size="sm" className="mt-2">
                <Eye className="h-4 w-4 mr-2" />
                View Guide
              </Button>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-3">
                <Calculator className="h-6 w-6 text-blue-600" />
              </div>
              <h4 className="font-medium">Formula Builder</h4>
              <p className="text-sm text-gray-600 mt-1">
                Interactive tool for creating scoring formulas
              </p>
              <Button variant="ghost" size="sm" className="mt-2">
                <Play className="h-4 w-4 mr-2" />
                Launch Tool
              </Button>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-3 w-fit mx-auto mb-3">
                <Database className="h-6 w-6 text-blue-600" />
              </div>
              <h4 className="font-medium">Test Data</h4>
              <p className="text-sm text-gray-600 mt-1">
                Sample datasets for model validation
              </p>
              <Button variant="ghost" size="sm" className="mt-2">
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Template Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {modelTemplates.map((template) => (
          <motion.div
            key={template.id}
            whileHover={{ y: -2 }}
            className="cursor-pointer"
          >
            <Card className="h-full hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <p className="text-gray-600 text-sm mt-1">{template.description}</p>
                  </div>
                  <Badge className={getComplexityColor(template.complexity)}>
                    {template.complexity}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Category:</span>
                    <Badge variant="secondary">{template.category}</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Parameters:</span>
                    <span className="font-medium">{template.parameters.length}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Test Cases:</span>
                    <span className="font-medium">{template.testCases.length}</span>
                  </div>

                  <div className="flex space-x-2 pt-4">
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleCreateFromTemplate(template)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Use Template
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Custom Model Creation */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Code className="h-5 w-5 mr-2" />
            Create Custom Model
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Start from Scratch</h4>
              <p className="text-gray-600 text-sm">
                Build a completely custom scoring model with advanced features
              </p>
            </div>
            <Button onClick={() => setShowCodeEditor(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Model
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderProjectsTab = () => (
    <div className="space-y-6">
      {/* Projects Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Projects</p>
                <p className="text-2xl font-bold text-gray-900">{modelProjects.length}</p>
              </div>
              <FileCode className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Deployed</p>
                <p className="text-2xl font-bold text-green-600">
                  {modelProjects.filter(p => p.status === 'deployed').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">In Testing</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {modelProjects.filter(p => p.status === 'testing').length}
                </p>
              </div>
              <TestTube className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Accuracy</p>
                <p className="text-2xl font-bold text-blue-600">
                  {(modelProjects.reduce((sum, p) => sum + p.accuracy, 0) / modelProjects.length).toFixed(1)}%
                </p>
              </div>
              <Target className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Project List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>My Projects</CardTitle>
            <Button onClick={() => setShowCodeEditor(true)}>
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {modelProjects.map((project) => (
              <motion.div
                key={project.id}
                whileHover={{ scale: 1.01 }}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setSelectedProject(project)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium text-gray-900">{project.name}</h4>
                      <Badge className={getStatusColor(project.status)}>
                        {project.status}
                      </Badge>
                      <span className="text-sm text-gray-500">v{project.version}</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3">{project.description}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Accuracy:</span>
                        <span className="ml-2 font-medium text-blue-600">
                          {project.accuracy > 0 ? `${project.accuracy}%` : 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Tests:</span>
                        <span className="ml-2 font-medium">
                          {project.testsPass}/{project.testsRun}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Modified:</span>
                        <span className="ml-2 font-medium">
                          {new Date(project.lastModified).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Category:</span>
                        <span className="ml-2 font-medium">{project.category}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <Button variant="outline" size="sm">
                      <Edit3 className="h-4 w-4" />
                    </Button>
                    {project.status === 'validated' && (
                      <Button 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeployModel(project);
                        }}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        Deploy
                      </Button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTestingTab = () => (
    <div className="space-y-6">
      {/* Testing Overview */}
      <Card className="bg-green-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center">
            <TestTube className="h-5 w-5 mr-2 text-green-600" />
            Model Testing Environment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-3">
                <Database className="h-6 w-6 text-green-600" />
              </div>
              <h4 className="font-medium">Test Datasets</h4>
              <p className="text-sm text-gray-600 mt-1">
                {assets.filter(a => a.status === 'scored').length} historical assets
              </p>
              <p className="text-xs text-gray-500">Last updated: 1 hour ago</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-3">
                <Activity className="h-6 w-6 text-green-600" />
              </div>
              <h4 className="font-medium">Accuracy Threshold</h4>
              <p className="text-sm text-gray-600 mt-1">85% minimum required</p>
              <p className="text-xs text-gray-500">For deployment approval</p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-3 w-fit mx-auto mb-3">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
              <h4 className="font-medium">Test Runtime</h4>
              <p className="text-sm text-gray-600 mt-1">~2-5 minutes</p>
              <p className="text-xs text-gray-500">Per model test suite</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Model Testing Interface */}
      {selectedProject && (
        <Card>
          <CardHeader>
            <CardTitle>Testing: {selectedProject.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Test Configuration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Test Configuration</h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Test Dataset
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md">
                        <option>Historical RWA Assets (120 samples)</option>
                        <option>Synthetic Test Data (50 samples)</option>
                        <option>Cross-validation Set (75 samples)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Accuracy Threshold
                      </label>
                      <input 
                        type="number" 
                        value="85" 
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        min="0" 
                        max="100" 
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Test Results</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Overall Accuracy:</span>
                      <span className="font-medium text-blue-600">{selectedProject.accuracy}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tests Passed:</span>
                      <span className="font-medium text-green-600">
                        {selectedProject.testsPass}/{selectedProject.testsRun}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <Badge className={getStatusColor(selectedProject.status)}>
                        {selectedProject.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button>
                  <Play className="h-4 w-4 mr-2" />
                  Run Tests
                </Button>
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Export Results
                </Button>
                <Button variant="outline">
                  <GitBranch className="h-4 w-4 mr-2" />
                  Compare Models
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  const renderDocumentationTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Book className="h-5 w-5 mr-2" />
            Developer Documentation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium">API Reference</h4>
              <div className="space-y-2">
                <Button variant="ghost" className="w-full justify-start">
                  <FileCode className="h-4 w-4 mr-2" />
                  Scoring Model Interface
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <Database className="h-4 w-4 mr-2" />
                  Data Input Schemas
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <Settings className="h-4 w-4 mr-2" />
                  Configuration Options
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <TestTube className="h-4 w-4 mr-2" />
                  Testing Framework
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium">Tutorials & Guides</h4>
              <div className="space-y-2">
                <Button variant="ghost" className="w-full justify-start">
                  <Lightbulb className="h-4 w-4 mr-2" />
                  Getting Started Guide
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <Calculator className="h-4 w-4 mr-2" />
                  Formula Building Tutorial
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Performance Optimization
                </Button>
                <Button variant="ghost" className="w-full justify-start">
                  <Zap className="h-4 w-4 mr-2" />
                  Advanced Techniques
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Examples */}
      <Card>
        <CardHeader>
          <CardTitle>Code Examples</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
            <pre className="text-sm">
{`// Example: Basic scoring model structure
export class RiskScoringModel {
  constructor(parameters) {
    this.parameters = parameters;
  }

  calculateScore(asset, metrics) {
    // Your scoring logic here
    const factors = this.extractFactors(asset, metrics);
    const weights = this.parameters.weights;
    
    return this.weightedAverage(factors, weights);
  }

  validate(testData) {
    // Validation logic
    return testData.map(test => ({
      expected: test.expected,
      actual: this.calculateScore(test.asset, test.metrics),
      accuracy: this.calculateAccuracy(test)
    }));
  }
}`}
            </pre>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="py-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Model Development Lab</h1>
            <p className="mt-1 text-gray-500">
              Create, test, and deploy risk scoring models for the Altheia platform
            </p>
          </div>
          <div className="flex space-x-3">
            <Button variant="outline" onClick={() => navigate('/analyst/scoring')}>
              <BarChart3 className="h-4 w-4 mr-2" />
              View Scoring Queue
            </Button>
            <Button onClick={() => navigate('/analyst/performance')}>
              <TrendingUp className="h-4 w-4 mr-2" />
              Performance Analytics
            </Button>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Brain className="h-8 w-8 text-blue-600" />
              <div>
                <h3 className="font-medium text-blue-900">Model Development Journey</h3>
                <p className="text-blue-700 text-sm">
                  Create sophisticated scoring models for RWA risk assessment
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mb-1">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <p className="text-xs text-green-600">Templates</p>
              </div>
              <div className="w-6 h-0.5 bg-blue-200"></div>
              <div className="text-center">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mb-1">
                  <Code className="h-4 w-4 text-blue-600" />
                </div>
                <p className="text-xs text-blue-600">Development</p>
              </div>
              <div className="w-6 h-0.5 bg-gray-200"></div>
              <div className="text-center">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mb-1">
                  <TestTube className="h-4 w-4 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400">Testing</p>
              </div>
              <div className="w-6 h-0.5 bg-gray-200"></div>
              <div className="text-center">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mb-1">
                  <Upload className="h-4 w-4 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400">Deploy</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'templates', label: 'Templates', icon: FileCode },
            { id: 'projects', label: 'My Projects', icon: Code },
            { id: 'testing', label: 'Testing Lab', icon: TestTube },
            { id: 'documentation', label: 'Documentation', icon: Book }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`group inline-flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'templates' && renderTemplatesTab()}
        {activeTab === 'projects' && renderProjectsTab()}
        {activeTab === 'testing' && renderTestingTab()}
        {activeTab === 'documentation' && renderDocumentationTab()}
      </motion.div>

      {/* Template Preview Modal */}
      {selectedTemplate && !showCodeEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full m-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">{selectedTemplate.name}</h2>
                <Button variant="ghost" onClick={() => setSelectedTemplate(null)}>
                  ×
                </Button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-2">Description</h3>
                  <p className="text-gray-600">{selectedTemplate.description}</p>
                </div>
                
                <div>
                  <h3 className="font-medium mb-2">Formula Preview</h3>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                    <pre className="text-sm">{selectedTemplate.formula}</pre>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <Button onClick={() => handleCreateFromTemplate(selectedTemplate)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Use This Template
                  </Button>
                  <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
