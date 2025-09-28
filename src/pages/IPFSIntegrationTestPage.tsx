/**
 * Demo Test Page for IPFS Integration
 * 
 * This page demonstrates the complete IPFS integration flow:
 * 1. File upload with progress tracking
 * 2. IPFS hash generation
 * 3. API integration
 * 4. Error handling with fallback to team@altheia.xyz
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ModernFileUpload } from '../components/ui/ModernFileUpload';

interface UploadedFile {
  id: string;
  fileName: string;
  ipfsHash: string;
  fileSize: number;
  category: 'kyc' | 'legal' | 'audit' | 'other';
}

export const IPFSIntegrationTestPage: React.FC = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [testResults, setTestResults] = useState<{
    status: 'idle' | 'testing' | 'success' | 'error';
    message: string;
    details?: any;
  }>({ status: 'idle', message: '' });

  const handleFilesChange = (files: any[]) => {
    const mappedFiles = files.map(file => ({
      id: file.id,
      fileName: file.fileName,
      ipfsHash: file.ipfsHash,
      fileSize: file.fileSize,
      category: file.category
    }));
    setUploadedFiles(mappedFiles);
  };

  const testHealthCheck = async () => {
    setTestResults({ status: 'testing', message: 'Testing backend health check...' });
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/health`);
      const result = await response.json();
      
      setTestResults({
        status: 'success',
        message: 'Backend health check successful!',
        details: result
      });
    } catch (error) {
      setTestResults({
        status: 'error',
        message: `Backend health check failed. Please ensure your backend is running on ${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}`,
        details: error
      });
    }
  };

  const testIssuerRegistration = async () => {
    if (uploadedFiles.length === 0) {
      setTestResults({
        status: 'error',
        message: 'Please upload at least one document first'
      });
      return;
    }

    setIsSubmitting(true);
    setTestResults({ status: 'testing', message: 'Testing issuer registration with uploaded documents...' });

    try {
      // Test issuer registration with uploaded documents
      const registrationData = {
        business_name: 'Test Real Estate Company',
        jurisdiction: 'US',
        business_type: 'Real Estate Investment Trust (REIT)',
        regulatory_license: 'TEST-LICENSE-123',
        website: 'https://test-company.com',
        description: 'Test company for IPFS integration demo',
        documents: uploadedFiles.map(file => ({
          file_name: file.fileName,
          file_type: file.fileName.split('.').pop() || '',
          ipfs_hash: file.ipfsHash,
          file_size: file.fileSize,
          mime_type: `application/${file.fileName.split('.').pop() || 'octet-stream'}`,
          category: file.category
        }))
      };

      // For testing, just make a direct API call
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'}/issuers/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Wallet-Address': '0x742d35Cc6634C0532925a3b8D772C5F47TestWallet'
        },
        body: JSON.stringify(registrationData)
      });

      if (!response.ok) {
        throw new Error(`Registration failed: ${response.statusText}`);
      }

      const result = await response.json();
      
      setTestResults({
        status: 'success',
        message: 'Issuer registration test successful! All files were uploaded to IPFS and metadata sent to API.',
        details: result
      });
    } catch (error) {
      console.error('Registration test failed:', error);
      setTestResults({
        status: 'error',
        message: 'Registration test failed. This is expected if your backend /issuers/register endpoint is not implemented yet.',
        details: { error: error instanceof Error ? error.message : error, uploadedFiles }
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearTest = () => {
    setUploadedFiles([]);
    setTestResults({ status: 'idle', message: '' });
  };

  const getStatusIcon = () => {
    switch (testResults.status) {
      case 'testing':
        return <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600" />;
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Info className="h-5 w-5 text-blue-600" />;
    }
  };

  return (
    <Layout>
      <div className="py-6 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <Upload className="h-16 w-16 text-blue-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              IPFS Integration Test Page
            </h1>
            <p className="text-lg text-gray-600">
              Test the complete file upload → IPFS → API integration flow
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* File Upload Section */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Step 1: Upload Test Files</CardTitle>
                </CardHeader>
                <CardContent>
                  <ModernFileUpload
                    maxFiles={3}
                    onFilesChange={handleFilesChange}
                    allowedTypes={['.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg']}
                    maxFileSize={5}
                    categories={[
                      { value: 'kyc', label: 'KYC Documents' },
                      { value: 'legal', label: 'Legal Documents' },
                      { value: 'audit', label: 'Financial Documents' },
                      { value: 'other', label: 'Other' }
                    ]}
                  />
                </CardContent>
              </Card>

              {/* Upload Summary */}
              {uploadedFiles.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Upload Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <p className="text-sm text-gray-600">
                        Successfully uploaded {uploadedFiles.length} file(s) to IPFS:
                      </p>
                      {uploadedFiles.map((file) => (
                        <div key={file.id} className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-green-900">{file.fileName}</p>
                              <p className="text-xs text-green-700">
                                IPFS: {file.ipfsHash.substring(0, 20)}... • {file.category}
                              </p>
                            </div>
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Testing Section */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Step 2: Test API Integration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 gap-3">
                    <Button
                      onClick={testHealthCheck}
                      variant="outline"
                      disabled={testResults.status === 'testing'}
                      className="justify-start"
                    >
                      Test API Health Check
                    </Button>
                    
                    <Button
                      onClick={testIssuerRegistration}
                      disabled={uploadedFiles.length === 0 || isSubmitting}
                      className="justify-start"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                          Testing Registration...
                        </>
                      ) : (
                        'Test Issuer Registration'
                      )}
                    </Button>
                    
                    <Button
                      onClick={clearTest}
                      variant="outline"
                      className="justify-start text-gray-600"
                    >
                      Clear Test Data
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Test Results */}
              {testResults.status !== 'idle' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      {getStatusIcon()}
                      <span>Test Results</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className={`p-4 rounded-lg ${
                      testResults.status === 'success' ? 'bg-green-50 border border-green-200' :
                      testResults.status === 'error' ? 'bg-red-50 border border-red-200' :
                      'bg-blue-50 border border-blue-200'
                    }`}>
                      <p className={`font-medium ${
                        testResults.status === 'success' ? 'text-green-900' :
                        testResults.status === 'error' ? 'text-red-900' :
                        'text-blue-900'
                      }`}>
                        {testResults.message}
                      </p>
                      
                      {testResults.details && (
                        <details className="mt-3">
                          <summary className="cursor-pointer text-sm font-medium">
                            View Technical Details
                          </summary>
                          <pre className="mt-2 text-xs bg-white bg-opacity-50 p-2 rounded border overflow-auto max-h-40">
                            {JSON.stringify(testResults.details, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Integration Info */}
              <Card>
                <CardHeader>
                  <CardTitle>Integration Flow</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-xs">1</span>
                      </div>
                      <div>
                        <p className="font-medium">File Upload</p>
                        <p className="text-gray-600">Files uploaded directly to IPFS via backend Pinata integration</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-xs">2</span>
                      </div>
                      <div>
                        <p className="font-medium">Blockchain Registration</p>
                        <p className="text-gray-600">Smart contract call for issuer registration</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-xs">3</span>
                      </div>
                      <div>
                        <p className="font-medium">API Integration</p>
                        <p className="text-gray-600">Metadata sent to backend with IPFS hashes</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start space-x-3">
                      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-semibold text-xs">4</span>
                      </div>
                      <div>
                        <p className="font-medium">Error Handling</p>
                        <p className="text-gray-600">Fallback to team@altheia.xyz if API fails</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Technical Notes */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Technical Implementation Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none">
                <ul className="text-gray-700 space-y-2">
                  <li><strong>Direct Backend Upload:</strong> Files uploaded directly to backend which handles Pinata integration with JWT authentication.</li>
                  <li><strong>File Validation:</strong> Client-side validation for file types, sizes, and content before upload.</li>
                  <li><strong>Progress Tracking:</strong> Real-time upload progress with error handling for individual and batch uploads.</li>
                  <li><strong>IPFS Integration:</strong> Backend endpoints: POST /pinata/upload (single), POST /pinata/upload-multiple (batch), POST /pinata/verify/[hash].</li>
                  <li><strong>Error Recovery:</strong> Graceful error handling with clear user feedback and fallback support.</li>
                  <li><strong>Registration Flow:</strong> IPFS hashes included in issuer/validator registration for document verification.</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </Layout>
  );
};

export default IPFSIntegrationTestPage;
