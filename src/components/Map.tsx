import React, { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Cafe } from '../types';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';

// Setup Leaflet assets
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Leaflet icons
const userLocationIcon = L.divIcon({
  className: 'user-marker-icon-wrapper',
  html: `<div class="relative flex items-center justify-center">
    <div class="absolute w-8 h-8 rounded-full user-marker-pulse"></div>
    <div class="relative w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-lg"></div>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const createLeafletCafeIcon = (cafe: Cafe, isSelected: boolean) => {
  const categoryColors: Record<string, string> = {
    "Cafe": "text-primary",
    "Restaurant": "text-emerald-600",
    "Fast Food": "text-amber-600",
    "Tea Stall": "text-yellow-600",
    "Bakery": "text-purple-600",
    "Hangout Spot": "text-indigo-600",
  };
  const colorClass = categoryColors[cafe.category] || "text-primary";
  
  return L.divIcon({
    className: 'custom-cafe-badge',
    html: `<div class="flex flex-col items-center select-none cursor-pointer">
      <div class="flex items-center bg-white px-2.5 py-1 rounded-full shadow-md border ${
        isSelected 
          ? 'border-primary bg-primary text-white scale-110 ring-4 ring-red-100 font-bold z-[9999]' 
          : 'border-gray-200 text-gray-800 hover:border-primary hover:scale-105 transition-all'
      } text-xs font-semibold whitespace-nowrap">
        <span class="${isSelected ? 'text-white' : colorClass} mr-0.5 font-bold">₹</span>${cafe.avg_budget}
      </div>
      <div class="w-2 h-2 -mt-1 bg-white border-r border-b ${
        isSelected ? 'bg-primary border-primary' : 'border-gray-200'
      } transform rotate-45"></div>
    </div>`,
    iconSize: [60, 30],
    iconAnchor: [30, 24],
  });
};

function LeafletMapController({ userLocation, selectedCafe, cafes }: { userLocation: { lat: number; lng: number } | null, selectedCafe: Cafe | null, cafes: Cafe[] }) {
  const map = useMap();
  const prevCafesRef = useRef<string>('');

  useEffect(() => {
    if (selectedCafe) {
      map.flyTo([selectedCafe.latitude, selectedCafe.longitude], 16, {
        animate: true,
        duration: 1.2,
      });
    }
  }, [selectedCafe, map]);

  useEffect(() => {
    const cafeIds = cafes.map(c => c.id).join(',');
    if (prevCafesRef.current === cafeIds) return;
    prevCafesRef.current = cafeIds;

    if (cafes.length > 0) {
      const points = cafes.map(c => [c.latitude, c.longitude] as [number, number]);
      if (userLocation) {
        points.push([userLocation.lat, userLocation.lng]);
      }
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    } else if (userLocation) {
      map.setView([userLocation.lat, userLocation.lng], 14);
    }
  }, [cafes, userLocation, map]);

  return null;
}

interface MapProps {
  userLocation: { lat: number; lng: number } | null;
  cafes: Cafe[];
  selectedCafe: Cafe | null;
  onSelectCafe: (cafe: Cafe) => void;
  showRoute: boolean;
}

export default function Map({ userLocation, cafes, selectedCafe, onSelectCafe, showRoute }: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [useGoogleMaps, setUseGoogleMaps] = useState<boolean>(false);
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState<boolean>(false);
  
  const googleMapInstance = useRef<google.maps.Map | null>(null);
  const googleMarkers = useRef<google.maps.Marker[]>(null);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const routePolylineRef = useRef<google.maps.Polyline | null>(null);

  // Check if we have Google Maps API Key and try loading
  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const hasKey = apiKey && !apiKey.includes('placeholder') && apiKey.trim().length > 0;

    if (hasKey) {
      const loader = new Loader({
        apiKey: apiKey,
        version: 'weekly',
      });

      loader.load().then(() => {
        setUseGoogleMaps(true);
        setGoogleMapsLoaded(true);
      }).catch((err) => {
        console.warn('Google Maps API failed to load, falling back to Leaflet:', err);
        setUseGoogleMaps(false);
      });
    } else {
      // No key, default to Leaflet directly
      setUseGoogleMaps(false);
    }
  }, []);

  // Google Maps Renderer logic
  useEffect(() => {
    if (!useGoogleMaps || !googleMapsLoaded || !mapRef.current) return;

    const center = userLocation || { lat: 12.9716, lng: 77.5946 };

    if (!googleMapInstance.current) {
      googleMapInstance.current = new google.maps.Map(mapRef.current, {
        center,
        zoom: 14,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });
    }

    const map = googleMapInstance.current;

    // Clear old markers
    if ((googleMarkers as any).current) {
      (googleMarkers as any).current.forEach((m: any) => m.setMap(null));
    }
    (googleMarkers as any).current = [];

    // Add user marker
    if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
    }
    if (userLocation) {
      userMarkerRef.current = new google.maps.Marker({
        position: userLocation,
        map,
        title: 'You are here',
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#3B82F6',
          fillOpacity: 1,
          strokeColor: '#FFFFFF',
          strokeWeight: 2,
        }
      });
    }

    // Add Cafe Markers
    cafes.forEach((cafe) => {
      const isSelected = selectedCafe && selectedCafe.id === cafe.id;
      
      const marker = new google.maps.Marker({
        position: { lat: cafe.latitude, lng: cafe.longitude },
        map,
        title: cafe.name,
        label: {
          text: `₹${cafe.avg_budget}`,
          color: isSelected ? '#FFFFFF' : '#1F2937',
          fontSize: '11px',
          fontWeight: 'bold',
        },
        icon: {
          path: 'M -25,-12 L 25,-12 L 25,12 L 5,12 L 0,18 L -5,12 L -25,12 Z',
          fillColor: isSelected ? '#EF4444' : '#FFFFFF',
          fillOpacity: 1,
          strokeColor: isSelected ? '#EF4444' : '#D1D5DB',
          strokeWeight: 1.5,
          scale: 1,
          labelOrigin: new google.maps.Point(0, 0),
        }
      });

      marker.addListener('click', () => {
        onSelectCafe(cafe);
      });

      (googleMarkers as any).current.push(marker);
    });

    // Fit bounds
    if (cafes.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      cafes.forEach(c => bounds.extend({ lat: c.latitude, lng: c.longitude }));
      if (userLocation) bounds.extend(userLocation);
      map.fitBounds(bounds);
      // Don't zoom in too much on single point
      google.maps.event.addListenerOnce(map, 'bounds_changed', () => {
        if (map.getZoom()! > 16) {
          map.setZoom(16);
        }
      });
    } else if (userLocation) {
      map.setCenter(userLocation);
      map.setZoom(14);
    }

    // Focus selected cafe
    if (selectedCafe) {
      map.panTo({ lat: selectedCafe.latitude, lng: selectedCafe.longitude });
      map.setZoom(16);
    }

    // Render Route Polyline
    if (routePolylineRef.current) {
      routePolylineRef.current.setMap(null);
    }
    if (showRoute && userLocation && selectedCafe) {
      routePolylineRef.current = new google.maps.Polyline({
        path: [
          userLocation,
          { lat: selectedCafe.latitude, lng: selectedCafe.longitude }
        ],
        geodesic: true,
        strokeColor: '#3B82F6',
        strokeOpacity: 0.8,
        strokeWeight: 4,
        icons: [{
          icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 2 },
          offset: '0',
          repeat: '20px'
        }]
      });
      routePolylineRef.current.setMap(map);
    }

  }, [useGoogleMaps, googleMapsLoaded, cafes, userLocation, selectedCafe, showRoute]);

  const defaultCenter = userLocation || { lat: 12.9716, lng: 77.5946 };
  const routePoints = showRoute && userLocation && selectedCafe 
    ? [[userLocation.lat, userLocation.lng] as [number, number], [selectedCafe.latitude, selectedCafe.longitude] as [number, number]]
    : null;

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden shadow-inner border border-gray-100">
      {useGoogleMaps ? (
        // Google Map Container
        <div ref={mapRef} className="w-full h-full"></div>
      ) : (
        // Leaflet Map Fallback
        <MapContainer
          center={[defaultCenter.lat, defaultCenter.lng]}
          zoom={14}
          zoomControl={true}
          style={{ width: '100%', height: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />

          {/* User Location Marker */}
          {userLocation && (
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
              <Popup>
                <div className="p-1 font-semibold text-blue-600 text-xs font-sans">You are here</div>
              </Popup>
            </Marker>
          )}

          {/* Cafe Markers */}
          {cafes.map((cafe) => {
            const isSelected = selectedCafe && selectedCafe.id === cafe.id;
            return (
              <Marker
                key={cafe.id}
                position={[cafe.latitude, cafe.longitude]}
                icon={createLeafletCafeIcon(cafe, isSelected)}
                eventHandlers={{
                  click: () => onSelectCafe(cafe),
                }}
              >
                <Popup closeButton={false}>
                  <div className="p-1.5 cursor-pointer max-w-[180px] font-sans" onClick={() => onSelectCafe(cafe)}>
                    <p className="font-bold text-gray-900 text-xs leading-tight mb-1">{cafe.name}</p>
                    <div className="flex items-center space-x-1.5 mb-1.5">
                      <span className="bg-green-100 text-green-800 text-[9px] font-bold px-1.5 py-0.5 rounded">
                        ★ {cafe.rating_average}
                      </span>
                      <span className="text-[10px] text-gray-500 font-semibold">{cafe.category}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] border-t pt-1.5 border-gray-100">
                      <span className="text-gray-900 font-bold">₹{cafe.avg_budget}/person</span>
                      {cafe.distanceKm !== undefined && cafe.distanceKm !== null && (
                        <span className="text-gray-500 font-semibold">
                          {cafe.distanceKm < 1 ? `${Math.round(cafe.distanceKm * 1000)}m` : `${cafe.distanceKm.toFixed(1)} km`}
                        </span>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Navigation Route Line */}
          {routePoints && (
            <Polyline
              positions={routePoints}
              pathOptions={{
                color: '#3B82F6',
                weight: 5,
                opacity: 0.8,
                dashArray: '10, 10',
              }}
            />
          )}

          <LeafletMapController 
            userLocation={userLocation} 
            selectedCafe={selectedCafe} 
            cafes={cafes} 
          />
        </MapContainer>
      )}

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur shadow-md px-3 py-2 rounded-xl text-[10px] font-medium text-gray-600 flex flex-wrap gap-x-3 gap-y-1 z-[1000] border border-gray-100 max-w-[280px]">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          <span>User Location</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-primary"></div>
          <span>Cafe (Red)</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-emerald-600"></div>
          <span>Restaurant</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-yellow-600"></div>
          <span>Tea Stall</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 rounded-full bg-purple-600"></div>
          <span>Bakery</span>
        </div>
      </div>
    </div>
  );
}
