import { useEffect, useRef } from 'react';
import { useRadarStore } from '../store/useRadarStore';
import audioService from '../services/audioService';

const RadarWarningSystem = () => {
  const {
    isSpeedWarning,
    warningRadar,
    currentSpeed,
    clearWarning
  } = useRadarStore();

  const lastWarningRef = useRef(null);
  const warningTimeoutRef = useRef(null);

  useEffect(() => {
    if (isSpeedWarning && warningRadar) {
      // Avoid duplicate warnings for the same radar
      if (lastWarningRef.current !== warningRadar.id) {
        // Play audio warning
        audioService.playRadarWarning(warningRadar.speedLimit, currentSpeed);
        lastWarningRef.current = warningRadar.id;

        // Auto-clear warning after 10 seconds
        if (warningTimeoutRef.current) {
          clearTimeout(warningTimeoutRef.current);
        }
        
        warningTimeoutRef.current = setTimeout(() => {
          clearWarning();
          lastWarningRef.current = null;
        }, 10000);
      }
    } else {
      // Clear timeout if warning is manually cleared
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
        warningTimeoutRef.current = null;
      }
      lastWarningRef.current = null;
    }

    // Cleanup on unmount
    return () => {
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current);
      }
    };
  }, [isSpeedWarning, warningRadar, currentSpeed, clearWarning]);

  // This component doesn't render anything visible
  return null;
};

export default RadarWarningSystem;
