import React from 'react';
import { Button } from 'antd';
import { PlayCircleOutlined, PauseCircleOutlined, SoundOutlined } from '@ant-design/icons';
import { useRadarStore } from '../store/useRadarStore';
import gpsService from '../services/gpsService';
import audioService from '../services/audioService';

const ControlPanel = () => {
  const {
    isGPSEnabled,
    nearbyRadars,
    pois,
    currentLocation
  } = useRadarStore();

  const handleGPSToggle = async () => {
    if (isGPSEnabled) {
      gpsService.stopTracking();
    } else {
      // Initialize audio service on first user interaction
      await audioService.initialize();
      gpsService.startTracking();
    }
  };

  const handleTestWarning = () => {
    audioService.playRadarWarning(60, 80);
  };

  return (
    <div className="absolute bottom-4 left-4 right-4 z-[1000]">
      <div className="bg-black bg-opacity-80 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          {/* GPS Control */}
          <Button
            type={isGPSEnabled ? "default" : "primary"}
            icon={isGPSEnabled ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
            onClick={handleGPSToggle}
            size="large"
            className="flex items-center"
          />

          {/* Stats */}
          <div className="flex items-center space-x-4 text-white text-sm">
            <div className="text-center">
              <div className="text-radar-red font-bold">{nearbyRadars.length}</div>
              <div className="opacity-80">Радарлар</div>
            </div>
            <div className="text-center">
              <div className="text-radar-green font-bold">{pois.length}</div>
              <div className="opacity-80">Жойлар</div>
            </div>
          </div>

          {/* Test Warning Button */}
          <Button
            icon={<SoundOutlined />}
            onClick={handleTestWarning}
            size="large"
            type='primary'
            danger
            disabled={!audioService.isReady()}
          />
        </div>

        {/* Location Info */}
        {currentLocation && (
          <div className="mt-3 text-center text-white text-xs opacity-60">
            {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
          </div>
        )}
      </div>
    </div>
  );
};

export default ControlPanel;
