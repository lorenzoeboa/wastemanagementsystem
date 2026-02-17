import React, { useState, useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import { MapPin, Navigation, Loader, Phone, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import ApiCredentialsCard from './ApiCredentialsCard';
import 'mapbox-gl/dist/mapbox-gl.css';

// Set Mapbox token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || 'pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJja2xzdnA5aTAxMjM0Mm5vdWJ5YWVkZzI3In0.demo';

const WasteTrackingMap = () => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [credentials, setCredentials] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const markersRef = useRef({});

  // Mock waste collection points
  const wastePoints = [
    {
      id: 1,
      lat: 40.7138,
      lng: -74.0060,
      title: 'Main Waste Hub',
      address: '123 Recycling St, NY 10001',
      capacity: 85,
      status: 'Available',
      category: 'General Waste',
      phone: '(212) 555-0100',
      hours: '7AM - 6PM'
    },
    {
      id: 2,
      lat: 40.7180,
      lng: -74.0030,
      title: 'East Side Collection',
      address: '456 Green Ave, NY 10002',
      capacity: 60,
      status: 'Available',
      category: 'Organic Waste',
      phone: '(212) 555-0101',
      hours: '6AM - 7PM'
    },
    {
      id: 3,
      lat: 40.7100,
      lng: -74.0100,
      title: 'West District Station',
      address: '789 Eco Blvd, NY 10003',
      capacity: 45,
      status: 'Collecting',
      category: 'Plastics & Recyclables',
      phone: '(212) 555-0102',
      hours: '7AM - 5PM'
    },
    {
      id: 4,
      lat: 40.7160,
      lng: -74.0070,
      title: 'Downtown Terminal',
      address: '321 Clean Lane, NY 10004',
      capacity: 92,
      status: 'Available',
      category: 'Mixed Waste',
      phone: '(212) 555-0103',
      hours: '6AM - 8PM'
    },
    {
      id: 5,
      lat: 40.7110,
      lng: -74.0040,
      title: 'Academic Waste Point',
      address: '654 University Rd, NY 10005',
      capacity: 70,
      status: 'Available',
      category: 'Research Waste',
      phone: '(212) 555-0104',
      hours: '8AM - 6PM'
    }
  ];

  // Initialize map and get user location
  useEffect(() => {
    // Get user location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          initializeMap({ lat: latitude, lng: longitude });
        },
        (error) => {
          console.log('Using default location:', error);
          const defaultLocation = { lat: 40.7128, lng: -74.0060 };
          setUserLocation(defaultLocation);
          initializeMap(defaultLocation);
        }
      );
    }
  }, []);

  // Initialize Mapbox
  const initializeMap = (center) => {
    if (map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [center.lng, center.lat],
      zoom: 14,
    });

    map.current.on('load', () => {
      // Add user location marker
      const userEl = document.createElement('div');
      userEl.className = 'w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg';
      
      new mapboxgl.Marker(userEl)
        .setLngLat([center.lng, center.lat])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setText('📍 Your Location'))
        .addTo(map.current);

      // Add waste collection point markers
      wastePoints.forEach((point) => {
        const el = document.createElement('div');
        el.className = `w-8 h-8 cursor-pointer transform hover:scale-110 transition-transform`;
        el.style.backgroundImage = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${
          point.status === 'Collecting' ? '%23F97316' : '%2310B981'
        }"><path d="M12 0C7.03 0 3 4.03 3 9c0 5.25 9 19 9 19s9-13.75 9-19c0-4.97-4.03-9-9-9zm0 12c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3z"/></svg>')`;
        el.style.backgroundSize = 'contain';
        el.style.backgroundRepeat = 'no-repeat';

        const marker = new mapboxgl.Marker(el)
          .setLngLat([point.lng, point.lat])
          .addTo(map.current);

        el.addEventListener('click', () => handleMarkerClick(point, marker));
        markersRef.current[point.id] = marker;
      });

      setLoading(false);
    });
  };

  // Calculate distance using Haversine formula
  const calculateDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLng = (lng2 - lng1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(2);
  };

  // Calculate route using Google Maps Directions API
  const calculateRouteWithGoogleMaps = async (fromLat, fromLng, toLat, toLng) => {
    if (!credentials?.googleMapsApiKey) return null;

    try {
      setRouteLoading(true);
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${fromLat},${fromLng}&destination=${toLat},${toLng}&mode=driving&key=${credentials.googleMapsApiKey}`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'OK') {
        const route = data.routes[0];
        const leg = route.legs[0];
        
        return {
          distance: leg.distance.text,
          duration: leg.duration.text,
          polyline: route.overview_polyline.points,
        };
      } else if (data.status === 'REQUEST_DENIED') {
        toast.error('Google Maps API key is invalid or not enabled');
        return null;
      } else {
        console.log('Directions API error:', data.status);
        return null;
      }
    } catch (error) {
      console.error('Error calling Google Maps API:', error);
      return null;
    } finally {
      setRouteLoading(false);
    }
  };

  // Decode polyline (from Google Maps)
  const decodePolyline = (encoded) => {
    const points = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
      let result = 0;
      let shift = 0;
      let byte;

      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      const dlat = result & 1 ? ~(result >> 1) : result >> 1;
      lat += dlat;

      result = 0;
      shift = 0;

      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      const dlng = result & 1 ? ~(result >> 1) : result >> 1;
      lng += dlng;

      points.push([lng / 1e5, lat / 1e5]);
    }

    return points;
  };

  // Handle marker click
  const handleMarkerClick = async (point, marker) => {
    setSelectedPoint(point);

    if (userLocation) {
      // Try to use Google Maps API if credentials available
      if (credentials?.googleMapsApiKey) {
        const result = await calculateRouteWithGoogleMaps(
          userLocation.lat,
          userLocation.lng,
          point.lat,
          point.lng
        );

        if (result) {
          setDistance(result.distance);
          setDuration(result.duration);

          // Draw route with polyline
          if (map.current) {
            if (map.current.getSource('route')) {
              map.current.removeLayer('route');
              map.current.removeSource('route');
            }

            const coordinates = decodePolyline(result.polyline);

            map.current.addSource('route', {
              type: 'geojson',
              data: {
                type: 'Feature',
                geometry: {
                  type: 'LineString',
                  coordinates: coordinates,
                },
              },
            });

            map.current.addLayer({
              id: 'route',
              type: 'line',
              source: 'route',
              layout: {
                'line-join': 'round',
                'line-cap': 'round',
              },
              paint: {
                'line-color': '#3B82F6',
                'line-width': 3,
                'line-opacity': 0.8,
              },
            });

            toast.success('Route loaded from Google Maps!');
          }

          return;
        }
      }

      // Fallback: Use Haversine formula
      const dist = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        point.lat,
        point.lng
      );
      const avgSpeed = 20; // km/h average speed in city
      const mins = Math.ceil((dist / avgSpeed) * 60);

      setDistance(dist + ' km');
      setDuration(`~${mins} mins`);
    }

    // Draw route line
    if (map.current && userLocation) {
      // Remove existing route if any
      if (map.current.getSource('route')) {
        map.current.removeLayer('route');
        map.current.removeSource('route');
      }

      // Add simple route
      map.current.addSource('route', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: [
              [userLocation.lng, userLocation.lat],
              [point.lng, point.lat],
            ],
          },
        },
      });

      map.current.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
        },
        paint: {
          'line-color': '#3B82F6',
          'line-width': 3,
          'line-opacity': 0.8,
        },
      });
    }

    // Fly to point
    if (map.current) {
      map.current.flyTo({
        center: [point.lng, point.lat],
        zoom: 15,
        bearing: 0,
        pitch: 0,
        duration: 1500,
      });
    }
  };

  // Handle credentials submission
  const handleCredentialsSubmit = (newCredentials) => {
    setCredentials(newCredentials);
    toast.success('Using real Google Maps routing!');
  };

  const handleCloseInfo = () => {
    setSelectedPoint(null);
    setDistance(null);
    setDuration(null);
    
    // Remove route
    if (map.current && map.current.getSource('route')) {
      map.current.removeLayer('route');
      map.current.removeSource('route');
    }
  };

  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <Loader className="w-12 h-12 text-green-600 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600 font-medium">Loading waste tracking map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen relative bg-gray-100">
      {/* Map Container */}
      <div ref={mapContainer} className="w-full h-full" />

      {/* Legend */}
      <div className="absolute bottom-6 left-6 bg-white rounded-lg shadow-lg p-4 max-w-xs z-10">
        <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          Legend
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-gray-700">Your Location</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded-full"></div>
            <span className="text-gray-700">Available Collection</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
            <span className="text-gray-700">Currently Collecting</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1 w-4 bg-blue-500"></div>
            <span className="text-gray-700">Route</span>
          </div>
        </div>
      </div>

      {/* Info Card */}
      <div className="absolute top-6 right-6 bg-white rounded-lg shadow-lg p-4 max-w-sm z-10">
        <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
          <Navigation className="w-4 h-4" />
          Waste Tracking
        </h4>
        <p className="text-sm text-gray-600">
          Click on any collection point to see the route from your location and view details.
        </p>
        <p className="text-xs text-gray-500 mt-2">
          📍 Total Points: {wastePoints.length}
        </p>
      </div>

      {/* Selected Point Info Panel */}
      {selectedPoint && (
        <div className="absolute bottom-6 right-6 bg-white rounded-lg shadow-2xl p-6 max-w-md z-20 border-l-4 border-green-500">
          <button
            onClick={handleCloseInfo}
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>

          <h3 className="font-bold text-lg text-gray-800 mb-2 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-red-500" />
            {selectedPoint.title}
          </h3>

          <p className="text-sm text-gray-600 mb-3">{selectedPoint.address}</p>

          <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
            <div className="flex justify-between text-sm">

      {/* API Credentials Card */}
      <ApiCredentialsCard 
        onCredentialsSubmit={handleCredentialsSubmit}
        isLoading={routeLoading}
      />
              <span className="text-gray-600">Category:</span>
              <span className="font-medium text-gray-800">{selectedPoint.category}</span>
            </div>

            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Capacity:</span>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{ width: `${selectedPoint.capacity}%` }}
                ></div>
              </div>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Status:</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  selectedPoint.status === 'Collecting'
                    ? 'bg-orange-100 text-orange-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {selectedPoint.status}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Phone className="w-4 h-4" />
              {selectedPoint.phone}
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              {selectedPoint.hours}
            </div>
          </div>

          {distance && duration && (
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Distance:</span>
                <span className="font-semibold text-blue-600">{distance}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Est. Time:</span>
                <span className="font-semibold text-blue-600">{duration}</span>
              </div>
            </div>
          )}

          <button
            onClick={() => {
              toast.success(`Navigation to ${selectedPoint.title} started!`);
            }}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium transition"
          >
            Get Directions
          </button>
        </div>
      )}
    </div>
  );
};

export default WasteTrackingMap;
