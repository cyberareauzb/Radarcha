import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useRadarStore } from '../store/useRadarStore';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

// Custom icons for different marker types
const createCustomIcon = (color, symbol) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        color: white;
        font-weight: bold;
      ">
        ${symbol}
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });
};

// Icons for different types
const icons = {
  radar: createCustomIcon('#ef4444', '📷'),
  hotel: createCustomIcon('#3b82f6', '🏨'),
  restaurant: createCustomIcon('#f97316', '🍽️'),
  gas_station: createCustomIcon('#22c55e', '⛽'),
  user: createCustomIcon('#8b5cf6', '📍'),
};

// Component to update map view when location changes
const MapUpdater = () => {
  const map = useMap();
  const currentLocation = useRadarStore(state => state.currentLocation);
  const prevLocationRef = useRef();

  useEffect(() => {
    if (currentLocation && currentLocation !== prevLocationRef.current) {
      map.setView([currentLocation.lat, currentLocation.lng], map.getZoom());
      prevLocationRef.current = currentLocation;
    }
  }, [currentLocation, map]);

  return null;
};

const MapComponent = () => {
  const {
    currentLocation,
    nearbyRadars,
    pois,
    isMapLoaded,
    setMapLoaded,
    setSelectedPOI
  } = useRadarStore();

  const mapRef = useRef();

  const handleMapReady = () => {
    setMapLoaded(true);
  };

  // Default center (Tashkent)
  const defaultCenter = [41.2995, 69.2401];
  const mapCenter = currentLocation ? [currentLocation.lat, currentLocation.lng] : defaultCenter;

  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={mapCenter}
        zoom={15}
        className="h-full w-full"
        ref={mapRef}
        whenReady={handleMapReady}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        <MapUpdater />

        {/* Current location marker */}
        {currentLocation && (
          <Marker
            position={[currentLocation.lat, currentLocation.lng]}
            icon={icons.user}
          >
            <Popup>
              <div className="text-center">
                <strong>Сизнинг жойлашувингиз</strong>
                <br />
                <small>
                  Аниқлик: {Math.round(currentLocation.accuracy)}м
                </small>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Radar markers */}
        {nearbyRadars.map(radar => (
          <Marker
            key={`radar-${radar.id}`}
            position={[radar.lat, radar.lng]}
            icon={icons.radar}
          >
            <Popup>
              <div className="text-center">
                <strong>{radar.name}</strong>
                <br />
                <span className="text-red-600 font-bold">
                  Тезлик чеклови: {radar.speedLimit} км/ч
                </span>
                <br />
                <small>
                  Масофа: {radar.distance ? `${radar.distance.toFixed(2)} км` : 'Ҳисобланмоқда...'}
                </small>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* POI markers */}
        {pois.map(poi => (
          <Marker
            key={`poi-${poi.id}`}
            position={[poi.lat, poi.lng]}
            icon={icons[poi.type] || icons.hotel}
            eventHandlers={{
              click: () => setSelectedPOI(poi)
            }}
          >
            <Popup>
              <div className="text-center">
                <strong>{poi.name}</strong>
                <br />
                <span className="capitalize text-gray-600">
                  {poi.category}
                </span>
                <br />
                <small>
                  Масофа: {poi.distance ? `${poi.distance.toFixed(2)} км` : 'Ҳисобланмоқда...'}
                </small>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map loading indicator */}
      {!isMapLoaded && (
        <div className="absolute inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-[1000]">
          <div className="bg-white rounded-lg p-4 flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="text-gray-700">Харита юкланмоқда...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapComponent;
