import { useRadarStore } from '../store/useRadarStore';

class GPSService {
  constructor() {
    this.watchId = null;
    this.previousLocation = null;
    this.previousTimestamp = null;
    this.isTracking = false;
  }

  // Start GPS tracking
  startTracking() {
    if (!navigator.geolocation) {
      useRadarStore.getState().setLocationError('GPS не поддерживается в этом браузере');
      return false;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 1000
    };

    this.watchId = navigator.geolocation.watchPosition(
      this.onLocationSuccess.bind(this),
      this.onLocationError.bind(this),
      options
    );

    this.isTracking = true;
    useRadarStore.getState().setGPSEnabled(true);
    return true;
  }

  // Stop GPS tracking
  stopTracking() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    this.isTracking = false;
    this.previousLocation = null;
    this.previousTimestamp = null;
    useRadarStore.getState().setGPSEnabled(false);
  }

  // Handle successful location update
  onLocationSuccess(position) {
    const { latitude, longitude, heading, speed } = position.coords;
    const timestamp = position.timestamp;

    const currentLocation = {
      lat: latitude,
      lng: longitude,
      accuracy: position.coords.accuracy,
      timestamp: timestamp
    };

    const store = useRadarStore.getState();
    
    // Update current location
    store.setCurrentLocation(currentLocation);
    
    // Update heading if available
    if (heading !== null) {
      store.setHeading(heading);
    }

    // Calculate speed
    let calculatedSpeed = 0;
    
    // Use GPS speed if available and accurate
    if (speed !== null && speed >= 0) {
      calculatedSpeed = Math.round(speed * 3.6); // Convert m/s to km/h
    } 
    // Otherwise calculate from position changes
    else if (this.previousLocation && this.previousTimestamp) {
      const timeDiff = timestamp - this.previousTimestamp;
      calculatedSpeed = store.calculateSpeedFromGPS(
        this.previousLocation,
        currentLocation,
        timeDiff
      );
    }

    // Update speed
    store.setCurrentSpeed(calculatedSpeed);

    // Clear any previous location errors
    store.setLocationError(null);

    // Store current location for next calculation
    this.previousLocation = currentLocation;
    this.previousTimestamp = timestamp;

    // Fetch nearby radars and POIs
    this.fetchNearbyData(latitude, longitude);
  }

  // Handle location errors
  onLocationError(error) {
    let errorMessage = 'GPS хатоси';
    
    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = 'GPS рухсати берилмаган. Браузер созламаларида GPS рухсатини беринг.';
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage = 'GPS маълумоти мавжуд эмас. GPS сигналини текшириб кўринг.';
        break;
      case error.TIMEOUT:
        errorMessage = 'GPS сигнали кутиш вақти тугади.';
        break;
      default:
        errorMessage = `GPS хатоси: ${error.message}`;
        break;
    }

    useRadarStore.getState().setLocationError(errorMessage);
  }

  // Fetch nearby radars and POIs from API
  async fetchNearbyData(lat, lng) {
    try {
      const [radarsResponse, poisResponse] = await Promise.all([
        fetch(`http://localhost:5001/api/radars/nearby?lat=${lat}&lng=${lng}&radius=5`),
        fetch(`http://localhost:5001/api/pois/nearby?lat=${lat}&lng=${lng}&radius=10`)
      ]);

      if (radarsResponse.ok) {
        const radarsData = await radarsResponse.json();
        if (radarsData.success) {
          useRadarStore.getState().setNearbyRadars(radarsData.data);
        }
      }

      if (poisResponse.ok) {
        const poisData = await poisResponse.json();
        if (poisData.success) {
          useRadarStore.getState().setPOIs(poisData.data);
        }
      }
    } catch (error) {
      console.error('API маълумотларини олишда хато:', error);
    }
  }

  // Get current tracking status
  isGPSTracking() {
    return this.isTracking;
  }

  // Request location permission
  async requestPermission() {
    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      return result.state === 'granted';
    } catch (error) {
      // Fallback for browsers that don't support permissions API
      return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          () => resolve(true),
          () => resolve(false),
          { timeout: 5000 }
        );
      });
    }
  }
}

// Create singleton instance
const gpsService = new GPSService();
export default gpsService;
