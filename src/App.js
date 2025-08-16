import React, { useEffect } from 'react';
import { ConfigProvider } from 'antd';
import MapComponent from './components/MapComponent';
import SpeedDisplay from './components/SpeedDisplay';
import WarningOverlay from './components/WarningOverlay';
import ControlPanel from './components/ControlPanel';
import RadarWarningSystem from './components/RadarWarningSystem';
import audioService from './services/audioService';
import gpsService from './services/gpsService';
import './App.css';
import { useRadarStore } from './store/useRadarStore';

function App() {
  const { isSpeedWarning } = useRadarStore();

  useEffect(() => {
    // Prevent screen from sleeping on mobile devices
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').catch(err => {
        console.log('Wake lock failed:', err);
      });
    }

    // Initialize GPS service
    const initializeGPS = async () => {
      try {
        const hasPermission = await gpsService.requestPermission();
        if (hasPermission) {
          gpsService.startTracking();
        }
      } catch (error) {
        console.error('GPS initialization failed:', error);
      }
    };

    // Initialize audio service on first user interaction
    const handleFirstInteraction = async () => {
      await audioService.initialize();
      await initializeGPS();
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('touchstart', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
      gpsService.stopTracking();
    };
  }, []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#3b82f6',
        },
      }}
    >
      <div className={`App h-screen w-screen overflow-hidden relative ${isSpeedWarning ? 'warning-active' : ''}`}>
        {/* Map Container */}
        <div className="absolute inset-0">
          <MapComponent />
        </div>

        {/* Warning Overlay */}
        <WarningOverlay />

        {/* Speed Display */}
        <SpeedDisplay />

        {/* Control Panel */}
        <ControlPanel />

        {/* Radar Warning System (invisible component) */}
        <RadarWarningSystem />
      </div>
    </ConfigProvider>
  );
}

export default App;
