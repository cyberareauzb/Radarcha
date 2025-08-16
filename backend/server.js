const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Sample radar data (in real application, this would come from a database)
const radars = [
  {
    id: 1,
    lat: 41.2995,
    lng: 69.2401,
    speedLimit: 60,
    type: 'speed_camera',
    name: 'Tashkent Center Radar'
  },
  {
    id: 2,
    lat: 41.3111,
    lng: 69.2797,
    speedLimit: 80,
    type: 'speed_camera',
    name: 'Yunusabad Radar'
  },
  {
    id: 3,
    lat: 41.2856,
    lng: 69.2034,
    speedLimit: 100,
    type: 'highway_camera',
    name: 'Ring Road Radar'
  }
];

// Sample POI data (Points of Interest)
const pois = [
  {
    id: 1,
    lat: 41.2995,
    lng: 69.2401,
    type: 'hotel',
    name: 'Intercontinental Tashkent',
    category: 'accommodation'
  },
  {
    id: 2,
    lat: 41.3111,
    lng: 69.2797,
    type: 'restaurant',
    name: 'Caravan Restaurant',
    category: 'food'
  },
  {
    id: 3,
    lat: 41.2856,
    lng: 69.2034,
    type: 'gas_station',
    name: 'UzPetrol Station',
    category: 'fuel'
  }
];

// Utility function to calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in km
}

// API Routes

// Get all radars
app.get('/api/radars', (req, res) => {
  res.json({
    success: true,
    data: radars
  });
});

// Get radars near a specific location
app.get('/api/radars/nearby', (req, res) => {
  const { lat, lng, radius = 5 } = req.query; // radius in km, default 5km
  
  if (!lat || !lng) {
    return res.status(400).json({
      success: false,
      message: 'Latitude and longitude are required'
    });
  }

  const nearbyRadars = radars.filter(radar => {
    const distance = calculateDistance(
      parseFloat(lat), 
      parseFloat(lng), 
      radar.lat, 
      radar.lng
    );
    return distance <= parseFloat(radius);
  }).map(radar => ({
    ...radar,
    distance: calculateDistance(
      parseFloat(lat), 
      parseFloat(lng), 
      radar.lat, 
      radar.lng
    )
  }));

  res.json({
    success: true,
    data: nearbyRadars
  });
});

// Get all POIs
app.get('/api/pois', (req, res) => {
  res.json({
    success: true,
    data: pois
  });
});

// Get POIs near a specific location
app.get('/api/pois/nearby', (req, res) => {
  const { lat, lng, radius = 10, category } = req.query;
  
  if (!lat || !lng) {
    return res.status(400).json({
      success: false,
      message: 'Latitude and longitude are required'
    });
  }

  let filteredPois = pois;
  
  // Filter by category if provided
  if (category) {
    filteredPois = pois.filter(poi => poi.category === category);
  }

  const nearbyPois = filteredPois.filter(poi => {
    const distance = calculateDistance(
      parseFloat(lat), 
      parseFloat(lng), 
      poi.lat, 
      poi.lng
    );
    return distance <= parseFloat(radius);
  }).map(poi => ({
    ...poi,
    distance: calculateDistance(
      parseFloat(lat), 
      parseFloat(lng), 
      poi.lat, 
      poi.lng
    )
  }));

  res.json({
    success: true,
    data: nearbyPois
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Radar API is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.listen(PORT, () => {
  console.log(`🚗 Radar API server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
});
