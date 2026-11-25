import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Filter, Layers, MapPin, Eye, ExternalLink } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import api from '../services/api';

// Custom Map Marker Icons based on Category
const createMarkerIcon = (color) => {
  return L.divIcon({
    className: 'custom-pin',
    html: `<div style="background-color: ${color}; width: 14px; height: 14px; border-radius: 50%; border: 2.5px solid white; box-shadow: 0 0 8px rgba(0,0,0,0.4);"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
};

const CATEGORY_COLORS = {
  'Potholes & Roads': '#ef4444',
  'Water Leakage / Drainage': '#0284c7',
  'Garbage & Waste': '#d97706',
  'Street Lights & Electricity': '#8b5cf6',
  'Public Health Hazard': '#dc2626',
  'Other': '#64748b'
};

export const InteractiveMapPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    fetchMapComplaints();
  }, [categoryFilter, statusFilter]);

  const fetchMapComplaints = async () => {
    try {
      const params = {};
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (statusFilter !== 'All') params.status = statusFilter;

      const res = await api.get('/complaints/public', { params });
      if (res.data?.success) {
        setComplaints(res.data.complaints || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-[calc(100vh-4rem)] flex flex-col md:flex-row">
      {/* Sidebar Controls */}
      <div className="w-full md:w-80 bg-white border-r border-slate-200 p-5 flex flex-col justify-between overflow-y-auto z-20 shadow-md">
        <div className="space-y-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-600 uppercase tracking-widest mb-1">
              <MapPin className="w-3.5 h-3.5" />
              GIS Civic Surveillance
            </div>
            <h1 className="text-xl font-black text-navy-900">Interactive Grievance Map</h1>
            <p className="text-xs text-slate-500 mt-1">
              Public geospatial visualization of municipal defects across Hyderabad Greater Municipal Zone.
            </p>
          </div>

          {/* Filter Controls */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category Filter</label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="All">All Categories</option>
                <option value="Potholes & Roads">Potholes & Roads</option>
                <option value="Water Leakage / Drainage">Water Leakage / Drainage</option>
                <option value="Garbage & Waste">Garbage & Waste</option>
                <option value="Street Lights & Electricity">Street Lights & Electricity</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Status Filter</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="All">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Assigned">Assigned</option>
                <option value="Work In Progress">Work In Progress</option>
                <option value="Awaiting Citizen Verification">Awaiting Verification</option>
                <option value="Resolved">Resolved</option>
                <option value="Escalated">Escalated</option>
              </select>
            </div>
          </div>

          {/* Map Legend */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Map Legend:</span>
            {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
              <div key={cat} className="flex items-center gap-2 text-xs text-slate-600">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="truncate">{cat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
          Showing <span className="font-bold text-navy-900">{complaints.length}</span> active grievances on map
        </div>
      </div>

      {/* Map Canvas */}
      <div className="flex-1 h-full w-full relative">
        <MapContainer
          center={[17.4200, 78.4350]}
          zoom={13}
          className="h-full w-full"
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {complaints.map((c) => {
            if (!c.location?.latitude || !c.location?.longitude) return null;
            const color = CATEGORY_COLORS[c.category] || '#64748b';
            const icon = createMarkerIcon(color);

            return (
              <Marker
                key={c._id}
                position={[c.location.latitude, c.location.longitude]}
                icon={icon}
              >
                <Popup className="custom-popup">
                  <div className="p-2 space-y-2 max-w-xs text-xs font-sans">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-navy-900">{c.complaintNumber}</span>
                      <StatusBadge status={c.status} size="sm" />
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm leading-tight">{c.title}</h4>

                    <p className="text-slate-500 text-[11px] truncate">
                      {c.location?.address || `${c.location?.ward}, Hyderabad`}
                    </p>

                    {c.media?.length > 0 && (
                      <div className="aspect-video bg-slate-100 rounded overflow-hidden">
                        <img src={c.media[0].url} alt="Defect" className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="pt-1">
                      <Link
                        to={`/complaint/${c.complaintNumber}`}
                        className="inline-flex items-center gap-1 text-teal-700 hover:text-teal-900 font-bold text-xs"
                      >
                        Inspect Full Grievance Trace →
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};

export default InteractiveMapPage;
