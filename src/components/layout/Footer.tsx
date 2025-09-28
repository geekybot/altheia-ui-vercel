import React from 'react';
import { Link } from 'react-router-dom';
import { Github } from 'lucide-react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-white border-t border-dark-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center">
              <Logo size="md" className="h-8 w-auto" />
            </div>
            <p className="mt-2 text-dark-500 max-w-md">
              Trust begins with transparency: rate, compare, and invest in risk-weighted assets with confidence.
            </p>
            <div className="mt-4 flex space-x-6">
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-dark-400 hover:text-dark-500"
              >
                <span className="sr-only">GitHub</span>
                <Github className="h-6 w-6" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-dark-900 tracking-wider uppercase">
              Resources
            </h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link to="/documentation" className="text-dark-500 hover:text-dark-900">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/api" className="text-dark-500 hover:text-dark-900">
                  API
                </Link>
              </li>
              <li>
                <Link to="/models" className="text-dark-500 hover:text-dark-900">
                  Risk Models
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-dark-900 tracking-wider uppercase">
              Company
            </h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link to="/about" className="text-dark-500 hover:text-dark-900">
                  About
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-dark-500 hover:text-dark-900">
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-dark-500 hover:text-dark-900">
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-dark-200">
          <p className="text-dark-400 text-sm text-center">
            &copy; {new Date().getFullYear()} RWA Score. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};