import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useRoleTransitions } from '../../services/roleTransitionService';
import { useAppStore } from '../../store';
import { UserRole } from '../../types';

interface PersonaAwareRouteProps {
  children: React.ReactNode;
  requiredPersona?: UserRole;
  allowedPersonas?: UserRole[];
  minimumStage?: number;
  redirectPath?: string;
}

/**
 * Persona-aware route component that redirects users based on their current
 * persona stage and role status from smart contracts
 */
export const PersonaAwareRoute: React.FC<PersonaAwareRouteProps> = ({
  children,
  requiredPersona,
  allowedPersonas,
  minimumStage = 1,
  redirectPath = '/dashboard'
}) => {
  const location = useLocation();
  const { user, isAuthenticated, walletAddress } = useAppStore();
  
  console.log('PersonaAwareRoute: Component state:', {
    isAuthenticated,
    walletAddress,
    userRole: user?.role,
    location: location.pathname
  });
  
  const { getPersonaStage } = useRoleTransitions(walletAddress || undefined);
  const [personaState, setPersonaState] = useState<{
    persona: UserRole | null;
    stage: number;
    isLoading: boolean;
    details?: any;
  }>({
    persona: null,
    stage: 0,
    isLoading: true
  });

  // Reset persona state when user is not authenticated
  useEffect(() => {
    if (!isAuthenticated || !user) {
      console.log('PersonaAwareRoute: User not authenticated, resetting persona state');
      setPersonaState({
        persona: null,
        stage: 0,
        isLoading: false
      });
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    const checkPersonaStage = async () => {
      if (!isAuthenticated || !walletAddress || !user?.role) {
        setPersonaState({
          persona: null,
          stage: 0,
          isLoading: false
        });
        return;
      }

      // Early admin check - skip all persona stage detection for admin users
      if (user.role === 'admin') {
        console.log('PersonaAwareRoute: Admin user detected in useEffect, setting admin state');
        setPersonaState({
          persona: 'admin',
          stage: 3, // Set high stage to bypass all checks
          isLoading: false
        });
        return;
      }

      // Early investor check - skip all persona stage detection for investor users
      if (user.role === 'investor') {
        console.log('PersonaAwareRoute: Investor user detected in useEffect, setting investor state');
        setPersonaState({
          persona: 'investor',
          stage: 3, // Set high stage to bypass all checks
          isLoading: false
        });
        return;
      }

      try {
        const result = await getPersonaStage();
        console.log('PersonaAwareRoute: getPersonaStage result:', result);
        console.log('PersonaAwareRoute: wallet address passed to useRoleTransitions:', walletAddress);
        
        // Map stage strings to numbers for routing logic
        const stageMapping = {
          'disconnected': 0,
          'onboarding': 0,
          'registration': 1,
          'pending_approval': 2,
          'verified': 3,
          'active': 3,
          'discovery': 3,  // Investors should get high stage for immediate access
          'dashboard': 3   // Admin users get dashboard stage
        };
        
        setPersonaState({
          persona: result.persona as UserRole,
          stage: stageMapping[result.stage as keyof typeof stageMapping] || 0,
          details: result.details,
          isLoading: false
        });
      } catch (error) {
        console.error('Failed to get persona stage:', error);
        setPersonaState({
          persona: user.role as UserRole,
          stage: 0,
          isLoading: false
        });
      }
    };

    checkPersonaStage();
  }, [isAuthenticated, walletAddress, user?.role]);

  // Show loading state while checking persona stage
  if (personaState.isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Redirect to dashboard if no wallet connected
  if (!walletAddress) {
    return <Navigate to="/dashboard" replace />;
  }

  const currentPersona = personaState.persona;
  const currentStage = personaState.stage;

  console.log('PersonaAwareRoute check:', {
    currentPersona,
    currentStage,
    'user?.role': user?.role,
    minimumStage,
    location: location.pathname
  });

  // Admin users bypass all stage checking - check this FIRST
  if (currentPersona === 'admin' || user?.role === 'admin') {
    console.log('PersonaAwareRoute: Admin user detected, bypassing all checks');
    return children as React.ReactElement;
  }

  // Check if user has required persona
  if (requiredPersona && currentPersona !== requiredPersona) {
    console.log(`Access denied: Required persona ${requiredPersona}, but user has ${currentPersona}`);
    return <Navigate to={redirectPath} replace />;
  }

  // Check if user's persona is in allowed list
  if (allowedPersonas && allowedPersonas.length > 0 && currentPersona) {
    if (!allowedPersonas.includes(currentPersona)) {
      console.log(`Access denied: User persona ${currentPersona} not in allowed list`, allowedPersonas);
      return <Navigate to={redirectPath} replace />;
    }
  }

  // Investors bypass all stage checking - give them immediate access
  if (currentPersona === 'investor' || user?.role === 'investor') {
    console.log('PersonaAwareRoute: Investor user detected, bypassing all stage checks');
    return children as React.ReactElement;
  }

  // Check minimum stage requirement (only for non-admin, non-investor users)
  if (currentStage < minimumStage) {
    console.log(`Access denied: Current stage ${currentStage} < minimum required ${minimumStage}`);
    return <Navigate to={redirectPath} replace />;
  }

  // Special routing logic for each persona based on their current stage
  if (location.pathname === '/dashboard') {
    return children as React.ReactElement;
  }

  // Persona-specific stage routing logic
  switch (currentPersona) {
    case 'issuer':
      return handleIssuerStageRouting(currentStage, location, children as React.ReactElement);
    
    case 'validator':
      return handleValidatorStageRouting(currentStage, location, children as React.ReactElement);
    
    case 'analyst':
      return handleAnalystStageRouting(currentStage, location, children as React.ReactElement);
    
    default:
      return children as React.ReactElement;
  }
};

/**
 * Handle Issuer stage-aware routing based on UX flow specifications
 */
function handleIssuerStageRouting(stage: number, location: any, children: React.ReactElement): React.ReactElement {
  const path = location.pathname;

  console.log('🏢 handleIssuerStageRouting:', {
    stage,
    path,
    stageName: stage === 1 ? 'Registration' : stage === 2 ? 'Pending Approval' : stage === 3 ? 'Verified/Active' : 'Unknown'
  });

  switch (stage) {
    case 1: // Initial Registration
      console.log('🏢 Stage 1 (Registration): Checking access for path:', path);
      // Redirect to onboarding if trying to access advanced features
      if (path.includes('/submit') || path.includes('/assets') || path.includes('/issuer/')) {
        console.log('🏢 Stage 1: Redirecting to onboarding (advanced features not allowed)');
        console.log('🏢 Stage 1: Path analysis:', {
          path,
          includesSubmit: path.includes('/submit'),
          includesAssets: path.includes('/assets'),
          includesIssuer: path.includes('/issuer/')
        });
        return <Navigate to="/onboarding" replace />;
      }
      console.log('🏢 Stage 1: Access allowed');
      break;

    case 2: // Pending Admin Approval
      console.log('🏢 Stage 2 (Pending Approval): Checking access for path:', path);
      // Only allow dashboard access and status checking
      if (path.includes('/submit') || path.includes('/issuer/submit')) {
        console.log('🏢 Stage 2: Redirecting to dashboard (submission not allowed while pending)');
        console.log('🏢 Stage 2: Path analysis:', {
          path,
          includesSubmit: path.includes('/submit'),
          includesIssuerSubmit: path.includes('/issuer/submit')
        });
        return <Navigate to="/dashboard" replace />;
      }
      console.log('🏢 Stage 2: Access allowed');
      break;

    case 3: // Approved Issuer - Full access
    case 4: // Asset Submission Process
    case 5: // Oracle Verification Tracking
    case 6: // Active Asset Management
      console.log('🏢 Stage 3+ (Verified): Full access granted for path:', path);
      // Full access to all issuer features
      break;

    default:
      console.log('🏢 Unknown stage:', stage, '- redirecting to dashboard');
      // Unknown stage - redirect to dashboard
      if (path !== '/dashboard') {
        return <Navigate to="/dashboard" replace />;
      }
      break;
  }

  return children;
}

/**
 * Handle Validator stage-aware routing
 */
function handleValidatorStageRouting(stage: number, location: any, children: React.ReactElement): React.ReactElement {
  const path = location.pathname;

  switch (stage) {
    case 1: // Initial Registration
      if (path.includes('/validator/') && !path.includes('/validator/register')) {
        return <Navigate to="/dashboard" replace />;
      }
      break;

    case 2: // Staking Phase
      if (path.includes('/submit') || path.includes('/validator/scoring')) {
        return <Navigate to="/dashboard" replace />;
      }
      break;

    case 3: // Active Validator - Full access
      break;

    default:
      if (path !== '/dashboard') {
        return <Navigate to="/dashboard" replace />;
      }
      break;
  }

  return children;
}

/**
 * Handle Analyst stage-aware routing  
 */
function handleAnalystStageRouting(stage: number, location: any, children: React.ReactElement): React.ReactElement {
  const path = location.pathname;

  switch (stage) {
    case 1: // Model submission access
    case 2: // Active scoring
      // Analysts have access to scoring features
      break;

    default:
      if (path !== '/dashboard') {
        return <Navigate to="/dashboard" replace />;
      }
      break;
  }

  return children;
}
