import React from 'react';
import { useRadarStore } from '../store/useRadarStore';

const WarningOverlay = () => {
  const { isSpeedWarning, warningRadar } = useRadarStore();

  if (!isSpeedWarning || !warningRadar) {
    return null;
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-[999]">
      {/* Top gradient warning overlay */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-red-500 to-transparent opacity-60 animate-gradient-warning"></div>
      
      {/* Side warning indicators */}
      <div className="absolute top-0 left-0 w-2 h-full bg-red-500 opacity-70 animate-pulse-warning"></div>
      <div className="absolute top-0 right-0 w-2 h-full bg-red-500 opacity-70 animate-pulse-warning"></div>
      
      {/* Bottom warning bar */}
      <div className="absolute bottom-0 left-0 right-0 h-2 bg-red-500 opacity-80 animate-pulse-warning"></div>
    </div>
  );
};

export default WarningOverlay;
