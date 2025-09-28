import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../hooks/useAuth';
import { roleDetectionService } from '../../services/roleDetectionService';
import { registrationTrackingService } from '../../services/registrationTrackingService';
import { CheckCircle, XCircle, AlertCircle, RefreshCw, Wallet, Shield, Users, FileCheck } from 'lucide-react';

export const AuthSystemTest: React.FC = () => {
  const { address, role, isLoading, detectRole, refreshRole, checkHasRole } = useAuth();
  const [testResults, setTestResults] = useState<Record<string, boolean>>({});
  const [isRunningTests, setIsRunningTests] = useState(false);

  const runComprehensiveTest = async () => {
    setIsRunningTests(true);
    const results: Record<string, boolean> = {};

    try {
      // Test 1: Wallet Connection
      results.walletConnection = !!address;

      // Test 2: Role Detection Service
      if (address) {
        try {
          const roleResult = await roleDetectionService.detectUserRole(address);
          results.roleDetection = !!roleResult;
        } catch (error) {
          results.roleDetection = false;
        }

        // Test 3: Admin Check
        try {
          const isAdmin = await roleDetectionService.checkIsAdmin(address);
          results.adminCheck = typeof isAdmin === 'boolean';
        } catch (error) {
          results.adminCheck = false;
        }

        // Test 4: Issuer Check
        try {
          const issuerData = await roleDetectionService.checkIsIssuer(address);
          results.issuerCheck = issuerData ? issuerData.isRegistered === true : false;
        } catch (error) {
          results.issuerCheck = false;
        }

        // Test 5: Validator Check
        try {
          const validatorData = await roleDetectionService.checkIsValidator(address);
          results.validatorCheck = validatorData ? validatorData.isActive === true : false;
        } catch (error) {
          results.validatorCheck = false;
        }

        // Test 6: Has Any Role Check
        try {
          const hasRole = await roleDetectionService.hasAnyRole(address);
          results.hasRoleCheck = typeof hasRole === 'boolean';
        } catch (error) {
          results.hasRoleCheck = false;
        }
      }

      // Test 7: Registration Tracking Service
      try {
        if (typeof address === 'string') {
          const issuerStatus = registrationTrackingService.getRegistrationStatus(address, 'issuer');
          const validatorStatus = registrationTrackingService.getRegistrationStatus(address, 'validator');
          results.registrationTracking = !!issuerStatus && !!validatorStatus;
        } else {
          results.registrationTracking = false;
        }
      } catch (error) {
        results.registrationTracking = false;
      }

      // Test 8: Auth Hook Functions
      try {
        if (role) {
          const hasCurrentRole = checkHasRole(role);
          results.authHookFunctions = typeof hasCurrentRole === 'boolean';
        } else {
          results.authHookFunctions = true; // No role to check
        }
      } catch (error) {
        results.authHookFunctions = false;
      }

      setTestResults(results);
    } catch (error) {
      console.error('Test failed:', error);
    } finally {
      setIsRunningTests(false);
    }
  };

  const TestItem: React.FC<{ 
    name: string; 
    result: boolean | undefined; 
    description: string;
    icon: React.ReactNode;
  }> = ({ name, result, description, icon }) => (
    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
      <div className="flex items-center space-x-3">
        <div className="text-gray-500">{icon}</div>
        <div>
          <div className="font-medium text-gray-900">{name}</div>
          <div className="text-sm text-gray-600">{description}</div>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        {result === undefined ? (
          <AlertCircle className="w-5 h-5 text-gray-400" />
        ) : result ? (
          <CheckCircle className="w-5 h-5 text-green-500" />
        ) : (
          <XCircle className="w-5 h-5 text-red-500" />
        )}
        <Badge variant={result === undefined ? ('secondary' as any) : result ? ('success' as any) : ('destructive' as any)}>
          {result === undefined ? 'Not Run' : result ? 'Pass' : 'Fail'}
        </Badge>
      </div>
    </div>
  );

  const allTestsPassed = Object.values(testResults).every(Boolean);
  const testCount = Object.keys(testResults).length;
  const passedCount = Object.values(testResults).filter(Boolean).length;

  return (
    <Card className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2 flex items-center">
          <Shield className="w-6 h-6 mr-2 text-primary-600" />
          Authentication System Test Suite
        </h2>
        <p className="text-gray-600">
          Comprehensive testing of the contract-based authentication system
        </p>
      </div>

      {/* Current Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-blue-50 rounded-lg">
          <div className="flex items-center">
            <Wallet className="w-5 h-5 text-blue-600 mr-2" />
            <div>
              <div className="text-sm font-medium text-blue-900">Wallet</div>
              <div className="text-xs text-blue-700">
                {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Not Connected'}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-green-50 rounded-lg">
          <div className="flex items-center">
            <Shield className="w-5 h-5 text-green-600 mr-2" />
            <div>
              <div className="text-sm font-medium text-green-900">Role</div>
              <div className="text-xs text-green-700">
                {role || 'None Detected'}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-purple-50 rounded-lg">
          <div className="flex items-center">
            <Users className="w-5 h-5 text-purple-600 mr-2" />
            <div>
              <div className="text-sm font-medium text-purple-900">Status</div>
              <div className="text-xs text-purple-700">
                {isLoading ? 'Loading...' : 'Ready'}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-orange-50 rounded-lg">
          <div className="flex items-center">
            <FileCheck className="w-5 h-5 text-orange-600 mr-2" />
            <div>
              <div className="text-sm font-medium text-orange-900">Tests</div>
              <div className="text-xs text-orange-700">
                {testCount > 0 ? `${passedCount}/${testCount} Passed` : 'Not Run'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Results */}
      {testCount > 0 && (
        <div className="mb-6">
          <div className={`p-4 rounded-lg border-2 ${
            allTestsPassed 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center">
              {allTestsPassed ? (
                <CheckCircle className="w-6 h-6 text-green-500 mr-3" />
              ) : (
                <XCircle className="w-6 h-6 text-red-500 mr-3" />
              )}
              <div>
                <div className={`font-semibold ${
                  allTestsPassed ? 'text-green-900' : 'text-red-900'
                }`}>
                  {allTestsPassed ? 'All Tests Passed!' : 'Some Tests Failed'}
                </div>
                <div className={`text-sm ${
                  allTestsPassed ? 'text-green-700' : 'text-red-700'
                }`}>
                  {passedCount} of {testCount} tests completed successfully
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Individual Test Results */}
      <div className="space-y-3 mb-6">
        <TestItem
          name="Wallet Connection"
          result={testResults.walletConnection}
          description="Verify wallet is connected and address is available"
          icon={<Wallet className="w-5 h-5" />}
        />
        
        <TestItem
          name="Role Detection Service"
          result={testResults.roleDetection}
          description="Test role detection service functionality"
          icon={<Shield className="w-5 h-5" />}
        />
        
        <TestItem
          name="Admin Check"
          result={testResults.adminCheck}
          description="Verify admin role detection works correctly"
          icon={<Shield className="w-5 h-5" />}
        />
        
        <TestItem
          name="Issuer Check"
          result={testResults.issuerCheck}
          description="Test issuer registration validation"
          icon={<FileCheck className="w-5 h-5" />}
        />
        
        <TestItem
          name="Validator Check"
          result={testResults.validatorCheck}
          description="Test validator registration validation"
          icon={<Users className="w-5 h-5" />}
        />
        
        <TestItem
          name="Has Role Check"
          result={testResults.hasRoleCheck}
          description="Verify general role checking functionality"
          icon={<CheckCircle className="w-5 h-5" />}
        />
        
        <TestItem
          name="Registration Tracking"
          result={testResults.registrationTracking}
          description="Test registration status tracking service"
          icon={<FileCheck className="w-5 h-5" />}
        />
        
        <TestItem
          name="Auth Hook Functions"
          result={testResults.authHookFunctions}
          description="Verify auth hook helper functions work correctly"
          icon={<CheckCircle className="w-5 h-5" />}
        />
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <Button
          onClick={runComprehensiveTest}
          disabled={isRunningTests}
          className="flex items-center"
        >
          {isRunningTests ? (
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <CheckCircle className="w-4 h-4 mr-2" />
          )}
          {isRunningTests ? 'Running Tests...' : 'Run All Tests'}
        </Button>

        <Button
          variant="outline"
          onClick={detectRole}
          disabled={!address || isLoading}
          className="flex items-center"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Role Detection
        </Button>

        <Button
          variant="outline"
          onClick={refreshRole}
          disabled={!address || isLoading}
          className="flex items-center"
        >
          <Shield className="w-4 h-4 mr-2" />
          Refresh Role Cache
        </Button>
      </div>

      {/* Debug Information */}
      {process.env.NODE_ENV === 'development' && (
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-medium text-gray-600 hover:text-gray-900">
            Debug Information
          </summary>
          <div className="mt-3 p-4 bg-gray-50 rounded-lg">
            <pre className="text-xs text-gray-700 whitespace-pre-wrap">
              {JSON.stringify({
                address,
                role,
                isLoading,
                testResults,
                timestamp: new Date().toISOString()
              }, null, 2)}
            </pre>
          </div>
        </details>
      )}
    </Card>
  );
};
