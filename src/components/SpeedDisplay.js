import React from 'react';
import { useRadarStore } from '../store/useRadarStore';

const SpeedDisplay = () => {
  const {
    currentSpeed,
    isSpeedWarning,
    warningRadar,
    isGPSEnabled,
    locationError
  } = useRadarStore();

  return (
    <div className="absolute top-4 left-4 z-[1000]">
      <div className={`
        bg-black bg-opacity-80 rounded-2xl p-6 min-w-[200px]
        ${isSpeedWarning ? 'ring-4 ring-red-500 animate-pulse-warning' : ''}
      `}>
        {/* GPS Status */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-white text-sm">GPS</span>
          <div className={`
            w-3 h-3 rounded-full
            ${isGPSEnabled ? 'bg-green-500' : 'bg-red-500'}
          `}></div>
        </div>

        {/* Speed Display */}
        <div className="text-center">
          <div className={`
            text-6xl font-bold mb-2
            ${isSpeedWarning ? 'text-red-400' : 'text-white'}
          `}>
            {currentSpeed}
          </div>
          <div className="text-white text-lg opacity-80">
            км/ч
          </div>
        </div>

        {/* Warning Information */}
        {isSpeedWarning && warningRadar && (
          <div className="mt-4 p-3 bg-red-600 bg-opacity-90 rounded-lg">
            <div className="text-white text-sm text-center">
              <div className="font-bold">⚠️ ДИҚҚАТ!</div>
              <div className="mt-1">
                Чеклов: {warningRadar.speedLimit} км/ч
              </div>
              <div className="text-xs mt-1 opacity-90">
                {warningRadar.name}
              </div>
            </div>
          </div>
        )}

        {/* Error Display */}
        {locationError && (
          <div className="mt-4 p-3 bg-yellow-600 bg-opacity-90 rounded-lg">
            <div className="text-white text-xs text-center">
              {locationError}
            </div>
          </div>
        )}

        {/* GPS Accuracy */}
        {isGPSEnabled && !locationError && (
          <div className="mt-3 text-center">
            <div className="text-white text-xs opacity-60">
              GPS фаол
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpeedDisplay;
