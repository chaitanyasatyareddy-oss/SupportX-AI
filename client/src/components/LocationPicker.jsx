import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, MapPin } from 'lucide-react';
import axios from 'axios';

// Fix Leaflet default icon issues in Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function LocationMarker({ position, setPosition, onAddressFound }) {
  const map = useMap();

  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
      map.flyTo(e.latlng, map.getZoom());
      fetchAddress(e.latlng.lat, e.latlng.lng);
    },
  });

  const fetchAddress = async (lat, lng) => {
    try {
      const res = await axios.get('https://nominatim.openstreetmap.org/reverse', {
        params: { format: 'json', lat, lon: lng, zoom: 18 },
        timeout: 4000
      });
      if (res.data && res.data.display_name) {
        onAddressFound(res.data.display_name, res.data.address?.suburb || 'Ward 12');
      }
    } catch (e) {
      onAddressFound(`Coordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}, Hyderabad`, 'Ward 12');
    }
  };

  return position === null ? null : (
    <Marker position={position}>
      <Popup>Selected Complaint Location</Popup>
    </Marker>
  );
}

function RecenterMap({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 16);
    }
  }, [position, map]);
  return null;
}

export const LocationPicker = ({ onLocationSelect, initialLat = 17.4123, initialLng = 78.4321 }) => {
  const [position, setPosition] = useState([initialLat, initialLng]);
  const [address, setAddress] = useState('Banjara Hills, Hyderabad, Telangana');
  const [locating, setLocating] = useState(false);

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setPosition(coords);
        setLocating(false);
        // Call reverse geocode
        axios.get('https://nominatim.openstreetmap.org/reverse', {
          params: { format: 'json', lat: coords[0], lon: coords[1], zoom: 18 },
          timeout: 4000
        }).then((res) => {
          const addr = res.data?.display_name || `GPS: ${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}`;
          setAddress(addr);
          onLocationSelect({ latitude: coords[0], longitude: coords[1], address: addr, ward: res.data?.address?.suburb || 'Ward 14' });
        }).catch(() => {
          const addr = `GPS: ${coords[0].toFixed(5)}, ${coords[1].toFixed(5)}`;
          setAddress(addr);
          onLocationSelect({ latitude: coords[0], longitude: coords[1], address: addr, ward: 'Ward 14' });
        });
      },
      (err) => {
        setLocating(false);
        alert(`Location permission denied or unavailable: ${err.message}. Please click on map to set location manually.`);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleAddressFound = (newAddr, ward) => {
    setAddress(newAddr);
    onLocationSelect({
      latitude: position[0],
      longitude: position[1],
      address: newAddr,
      ward: ward || 'Ward 12'
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-600 flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
          <span className="font-medium text-slate-800">Pin Location:</span>
          <span className="truncate max-w-xs">{address}</span>
        </div>
        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={locating}
          className="inline-flex items-center gap-1.5 text-xs bg-teal-50 text-teal-700 hover:bg-teal-100 font-semibold px-3 py-1.5 rounded-lg border border-teal-200 transition"
        >
          <Navigation className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
          {locating ? 'Detecting GPS...' : 'Use My Current GPS'}
        </button>
      </div>

      <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-300 shadow-inner relative">
        <MapContainer center={position} zoom={14} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} setPosition={setPosition} onAddressFound={handleAddressFound} />
          <RecenterMap position={position} />
        </MapContainer>
      </div>
      <p className="text-[11px] text-slate-500 italic">
        💡 Tip: Click anywhere on the map or drag the pin to pinpoint the exact defect location.
      </p>
    </div>
  );
};

export default LocationPicker;
