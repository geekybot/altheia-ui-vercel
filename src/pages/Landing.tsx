import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bot, ShieldCheck, Zap, Brain, Network, Cpu } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Button } from '../components/ui/Button';
import { useAppStore } from '../store';

export const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppStore();
  
  const features = [
    {
      name: 'AI Agent Infrastructure',
      description: '5 specialized Eliza OS validators with distinct personalities and expertise',
      icon: <Bot className="h-8 w-8 text-accent-500" />,
    },
    {
      name: 'Character-Driven Consensus',
      description: 'Personality-enhanced validation with transparent reasoning patterns',
      icon: <Brain className="h-8 w-8 text-primary-500" />,
    },
    {
      name: 'Chainlink-Powered Data',
      description: 'Real-time SEC, FRED, and market data via decentralized oracles',
      icon: <Network className="h-8 w-8 text-secondary-500" />,
    },
    {
      name: 'Automated Intelligence',
      description: '24/7 trustless validation without human bottlenecks',
      icon: <Zap className="h-8 w-8 text-success-500" />,
    },
  ];
  
  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };
  
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-dark-900 text-white">
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute top-0 -left-1/4 w-1/2 h-full bg-primary-500 blur-3xl rounded-full transform -translate-x-1/2 -translate-y-1/4"></div>
          <div className="absolute bottom-0 right-0 w-1/2 h-full bg-secondary-500 blur-3xl rounded-full transform translate-x-1/3 translate-y-1/4"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                AI-Powered Onchain Asset Intelligence
              </h1>
              <p className="text-xl md:text-2xl text-dark-200 mb-4">
                The world's first fully automated, AI-powered, decentralized asset validation protocol
              </p>
              <p className="text-lg text-dark-300 mb-8">
                Eliza OS agents with distinct personalities + Chainlink oracles = Institutional-grade intelligence for onchain finance
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  variant="primary" 
                  size="lg" 
                  onClick={handleGetStarted}
                >
                  Get Started
                </Button>
                <Button 
                  variant="secondary" 
                  size="lg"
                  className="text-white border-white/30 hover:bg-white/10"
                  onClick={() => window.open('https://github.com/your-repo/altheia', '_blank')}
                >
                  View GitHub
                </Button>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden md:block"
            >
              <div className="relative bg-dark-800/50 backdrop-blur rounded-xl p-6 shadow-xl border border-dark-700/50">
                <div className="absolute -right-3 -top-3 bg-primary-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  AI-Validated
                </div>
                <div className="mb-4">
                  <h3 className="font-medium text-lg mb-1">Digital Real Estate Fund</h3>
                  <div className="flex justify-between items-center">
                    <div className="text-dark-300 text-sm">Commercial Properties • REIT</div>
                    <div className="bg-success-100 text-success-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                      AI Score: 89/100
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3 mb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-dark-400 text-xs">Risk Score</div>
                      <div className="font-medium text-blue-400">75/100</div>
                    </div>
                    <div>
                      <div className="text-dark-400 text-xs">Yield Score</div>
                      <div className="font-medium text-green-400">7.5/10</div>
                    </div>
                  </div>
                  
                  <div className="bg-dark-700 rounded-lg p-3">
                    <div className="text-dark-300 text-xs mb-1">AI Agent Consensus</div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>SEC Compliance Agent</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Market Analysis Agent</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span>Property Validation Agent</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        <span>Fraud Detection Agent</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <div className="text-dark-300 text-xs">
                    Validated by <span className="text-primary-400">Eliza OS Agents</span>
                  </div>
                  <div className="text-white bg-primary-600 rounded-lg px-3 py-1 text-sm">
                    View Details
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* Features Section */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark-900 mb-4">
              How RWA Score Works
            </h2>
            <p className="text-xl text-dark-500 max-w-3xl mx-auto">
              Our platform ensures transparency and trust in risk-weighted assets through a robust verification and scoring process.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-card p-6"
              >
                <div className="rounded-full w-14 h-14 flex items-center justify-center bg-dark-50 mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-dark-900 mb-2">{feature.name}</h3>
                <p className="text-dark-500">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-card overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="p-8 md:p-12 flex flex-col justify-center">
                <h2 className="text-3xl font-bold text-dark-900 mb-4">
                  Ready to get started?
                </h2>
                <p className="text-dark-500 mb-6">
                  Join our platform today and take the first step toward transparent, trusted RWA investments.
                </p>
                <div>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleGetStarted}
                  >
                    Connect Wallet
                  </Button>
                </div>
              </div>
              <div className="bg-primary-600 p-8 md:p-12 flex flex-col justify-center">
                <h3 className="text-2xl font-bold text-white mb-4">
                  Benefits for each role
                </h3>
                <ul className="space-y-3 text-white">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-white text-primary-600 mt-0.5">
                      <span className="text-sm font-medium">I</span>
                    </div>
                    <p className="ml-3">
                      <span className="font-medium">Issuers:</span> Showcase your assets to a wider audience
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-white text-primary-600 mt-0.5">
                      <span className="text-sm font-medium">V</span>
                    </div>
                    <p className="ml-3">
                      <span className="font-medium">Validators:</span> Contribute expertise and build reputation
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-white text-primary-600 mt-0.5">
                      <span className="text-sm font-medium">A</span>
                    </div>
                    <p className="ml-3">
                      <span className="font-medium">Analysts:</span> Create and apply risk models
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-6 w-6 flex items-center justify-center rounded-full bg-white text-primary-600 mt-0.5">
                      <span className="text-sm font-medium">I</span>
                    </div>
                    <p className="ml-3">
                      <span className="font-medium">Investors:</span> Make informed decisions based on verified data
                    </p>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};