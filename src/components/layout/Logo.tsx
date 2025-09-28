import React, { useState, useEffect } from 'react';

// Import only the Shield of Integrity SVG
import ShieldIntegritySvg from '../../assets/altheia-logo-shield-integrity.svg';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  withText?: boolean;
  className?: string;
  darkMode?: boolean;
  animate?: boolean;
  role?: string;
  ariaLabel?: string;
}

export const Logo: React.FC<LogoProps> = ({ 
  size = 'md',
  withText = true,
  className = '',
  darkMode = false,
  animate = false,
  role = 'img',
  ariaLabel = 'Altheia Logo'
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  
  // Trigger animation on mount and check for reduced motion preference
  useEffect(() => {
    setIsLoaded(true);
    
    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    
    // Add listener for changes in preference
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };
    
    mediaQuery.addEventListener('change', handleMotionChange);
    return () => {
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);
  
  const sizeClass = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-16 w-16'
  };
  
  // Use different animation styles based on motion preferences
  const animationClass = animate 
    ? prefersReducedMotion
      ? `transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`
      : `transition-all duration-300 transform ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`
    : '';
  
  return (
    <div 
      className={`flex items-center gap-2 ${className} ${darkMode ? 'logo-dark' : ''} ${animationClass}`}
      role={role}
      aria-label={ariaLabel || `Altheia Shield of Integrity logo`}
    >
      <img 
        src={ShieldIntegritySvg}
        alt="Altheia Shield of Integrity logo"
        className={`${sizeClass[size]} ${darkMode ? 'filter brightness-110' : ''}`}
        onLoad={() => setIsLoaded(true)}
      />
      {withText && (
        <span 
          className={`font-bold text-xl transition-colors duration-300 ${darkMode 
            ? 'text-white' 
            : 'bg-gradient-to-r from-emerald-500 to-blue-500 bg-clip-text text-transparent'}`}>
          Altheia
        </span>
      )}
    </div>
  );
};