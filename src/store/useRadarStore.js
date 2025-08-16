import { create } from 'zustand';

export const useRadarStore = create((set, get) => ({
  // GPS and location state
  currentLocation: null,
  currentSpeed: 0,
  heading: 0,
  isGPSEnabled: false,
  locationError: null,
  
  // Radar and POI data
  radars: [],
  pois: [],
  nearbyRadars: [],
  
  // Warning system state
  isSpeedWarning: false,
  warningRadar: null,
  lastWarningTime: null,
  
  // UI state
  isMapLoaded: false,
  selectedPOI: null,
  
  // Actions
  setCurrentLocation: (location) => set({ currentLocation: location }),
  
  setCurrentSpeed: (speed) => {
    set({ currentSpeed: speed });
    // Check for speed warnings when speed changes
    get().checkSpeedWarning();
  },
  
  setHeading: (heading) => set({ heading }),
  
  setGPSEnabled: (enabled) => set({ isGPSEnabled: enabled }),
  
  setLocationError: (error) => set({ locationError: error }),
  
  setRadars: (radars) => set({ radars }),
  
  setPOIs: (pois) => set({ pois }),
  
  setNearbyRadars: (nearbyRadars) => set({ nearbyRadars }),
  
  setMapLoaded: (loaded) => set({ isMapLoaded: loaded }),
  
  setSelectedPOI: (poi) => set({ selectedPOI: poi }),
  
  // Calculate distance between two coordinates (Haversine formula)
  calculateDistance: (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // Distance in km
  },
  
  // Check for speed warnings
  checkSpeedWarning: () => {
    const { currentLocation, currentSpeed, nearbyRadars, calculateDistance } = get();
    
    if (!currentLocation || nearbyRadars.length === 0) {
      set({ isSpeedWarning: false, warningRadar: null });
      return;
    }
    
    // Find the closest radar within 1km
    const closeRadars = nearbyRadars.filter(radar => {
      const distance = calculateDistance(
        currentLocation.lat,
        currentLocation.lng,
        radar.lat,
        radar.lng
      );
      return distance <= 1; // Within 1km
    });
    
    if (closeRadars.length === 0) {
      set({ isSpeedWarning: false, warningRadar: null });
      return;
    }
    
    // Find radar with speed violation
    const violatingRadar = closeRadars.find(radar => 
      currentSpeed > radar.speedLimit
    );
    
    if (violatingRadar) {
      const now = Date.now();
      const { lastWarningTime } = get();
      
      // Avoid too frequent warnings (minimum 5 seconds between warnings)
      if (!lastWarningTime || now - lastWarningTime > 5000) {
        set({ 
          isSpeedWarning: true, 
          warningRadar: violatingRadar,
          lastWarningTime: now
        });
      }
    } else {
      set({ isSpeedWarning: false, warningRadar: null });
    }
  },
  
  // Clear warning
  clearWarning: () => set({ 
    isSpeedWarning: false, 
    warningRadar: null 
  }),
  
  // Calculate speed from GPS coordinates and timestamps
  calculateSpeedFromGPS: (prevLocation, currentLocation, timeDiff) => {
    if (!prevLocation || !currentLocation || timeDiff <= 0) return 0;
    
    const distance = get().calculateDistance(
      prevLocation.lat,
      prevLocation.lng,
      currentLocation.lat,
      currentLocation.lng
    );
    
    // Convert distance from km to meters and time from ms to seconds
    const distanceMeters = distance * 1000;
    const timeSeconds = timeDiff / 1000;
    
    // Calculate speed in m/s then convert to km/h
    const speedMS = distanceMeters / timeSeconds;
    const speedKMH = speedMS * 3.6;
    
    return Math.round(speedKMH);
  }
}));