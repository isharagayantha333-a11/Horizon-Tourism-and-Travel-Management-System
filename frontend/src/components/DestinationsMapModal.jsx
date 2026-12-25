import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { X, MapPin, Navigation, Clock, Building, Car, Star } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { useNavigate } from 'react-router-dom';

// Fix Leaflet's default icon path issues
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons
const UserIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const DestIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Map click handler component
const MapClickHandler = ({ setDestination }) => {
    useMapEvents({
        click(e) {
            setDestination([e.latlng.lat, e.latlng.lng]);
        },
    });
    return null;
};

// Map center updater component
const MapCenterUpdater = ({ center }) => {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, map.getZoom());
        }
    }, [center, map]);
    return null;
};

const DestinationsMapModal = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const [userLocation, setUserLocation] = useState([6.9271, 79.8612]); // Default to Colombo
    const [destination, setDestination] = useState(null);
    const [routeInfo, setRouteInfo] = useState({ duration: null, distance: null });
    const [destName, setDestName] = useState('Selected Destination');

    const [accommodations, setAccommodations] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [isLoadingRoute, setIsLoadingRoute] = useState(false);

    // Fetch user's live location on open
    useEffect(() => {
        if (isOpen && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    // Check if location is approximately within Sri Lanka (Latitude: 5.9-9.9, Longitude: 79.5-82.0)
                    if (lat >= 5.9 && lat <= 9.9 && lng >= 79.5 && lng <= 82.0) {
                        setUserLocation([lat, lng]);
                    } else {
                        // User is outside Sri Lanka (e.g., using a VPN or Cloud VM), default to Colombo
                        console.log("Detected location outside Sri Lanka. Defaulting to Colombo.");
                        setUserLocation([6.9271, 79.8612]);
                    }
                },
                (error) => {
                    console.error("Error getting location:", error);
                    // Default to Colombo center if denied
                    setUserLocation([6.9271, 79.8612]);
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        }
    }, [isOpen]);

    // Fetch route info from OSRM when both markers exist
    useEffect(() => {
        if (userLocation && destination) {
            const fetchRoute = async () => {
                setIsLoadingRoute(true);
                try {
                    // OSRM requires format: lon,lat;lon,lat
                    const url = `https://router.project-osrm.org/route/v1/driving/${userLocation[1]},${userLocation[0]};${destination[1]},${destination[0]}?overview=false`;
                    const response = await axios.get(url);

                    if (response.data.routes && response.data.routes.length > 0) {
                        const route = response.data.routes[0];
                        // Duration is in seconds, distance in meters
                        const durationMins = Math.round(route.duration / 60);
                        const distKm = (route.distance / 1000).toFixed(1);
                        setRouteInfo({ duration: durationMins, distance: distKm });
                        // Set state immediately after route success
                        if (durationMins !== null && distKm !== null) {
                            setRouteInfo({ duration: durationMins, distance: distKm });
                        }

                        // Reverse geocode to get destination city name
                        try {
                            const geoUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${destination[0]}&lon=${destination[1]}`;
                            const geoRes = await axios.get(geoUrl);
                            if (geoRes.data && geoRes.data.address) {
                                const city = geoRes.data.address.city || geoRes.data.address.town || geoRes.data.address.village || geoRes.data.address.state || 'Selected Destination';
                                setDestName(city);
                            } else {
                                setDestName('Selected Destination');
                            }
                        } catch (geoError) {
                            console.error('Geocoding error:', geoError);
                            setDestName('Selected Destination');
                        }

                        fetchSuggestions(); // Trigger suggestions AFTER valid route calculation

                    }
                } catch (error) {
                    console.error("Error fetching route:", error);
                    setRouteInfo({ duration: null, distance: null });
                } finally {
                    setIsLoadingRoute(false);
                }
            };

            fetchRoute();
        }
    }, [destination]);

    const fetchSuggestions = async () => {
        try {
            // Common Sri Lanka coordinates for distance checking
            const cityCoordinates = {
                'colombo': [6.9271, 79.8612],
                'kandy': [7.2906, 80.6337],
                'ella': [6.8667, 81.0466],
                'galle': [6.0535, 80.2210],
                'nuwara eliya': [6.9497, 80.7828],
                'negombo': [7.2008, 79.8737],
                'anuradhapura': [8.3114, 80.4037],
                'polonnaruwa': [7.9403, 81.0188],
                'sigiriya': [7.9570, 80.7603],
                'trincomalee': [8.5811, 81.2330],
                'jaffna': [9.6615, 80.0255],
                'matara': [5.9549, 80.5469],
                'hambantota': [6.1245, 81.1213],
                'batticaloa': [7.7102, 81.6924],
                'mahiyanganaya': [7.3182, 80.9880],
                'badulla': [6.9934, 81.0550]
            };

            const getDistance = (lat1, lon1, lat2, lon2) => {
                const R = 6371; // km
                const dLat = (lat2 - lat1) * Math.PI / 180;
                const dLon = (lon2 - lon1) * Math.PI / 180;
                const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                    Math.sin(dLon / 2) * Math.sin(dLon / 2);
                return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            };

            // Fetch accommodations
            const resRes = await axios.get('/api/residences');
            if (resRes.data.success) {
                // Must be available
                const availableFiltered = resRes.data.data.filter(r => r.availability);

                // Find accommodations within 80km radius of the destination pin
                let matching = availableFiltered.filter(r => {
                    // String match fallback
                    if (r.location.toLowerCase().includes(destName.toLowerCase()) ||
                        destName.toLowerCase().includes(r.location.toLowerCase())) {
                        return true;
                    }

                    // Distance match (<= 20km limit "Dura seemawe")
                    const locKey = r.location.toLowerCase().trim();
                    if (cityCoordinates[locKey]) {
                        const dist = getDistance(destination[0], destination[1], cityCoordinates[locKey][0], cityCoordinates[locKey][1]);
                        return dist <= 20;
                    }
                    return false;
                });

                setAccommodations(matching.slice(0, 3));
            }

            // Fetch vehicles (now using location)
            const vehRes = await axios.get('/api/transport');
            if (vehRes.data.success) {
                const availableVehicles = vehRes.data.data.filter(v => v.status === 'Available');

                let matchingVehicles = availableVehicles.filter(v => {
                    if (!v.location) return false;

                    // String match fallback
                    if (v.location.toLowerCase().includes(destName.toLowerCase()) ||
                        destName.toLowerCase().includes(v.location.toLowerCase())) {
                        return true;
                    }

                    // Distance match (<= 20km limit "Dura seemawe")
                    const locKey = v.location.toLowerCase().trim();
                    if (cityCoordinates[locKey]) {
                        const dist = getDistance(destination[0], destination[1], cityCoordinates[locKey][0], cityCoordinates[locKey][1]);
                        return dist <= 20;
                    }
                    return false;
                });

                setVehicles(matchingVehicles.slice(0, 3));
            }
        } catch (err) {
            console.error("Error fetching suggestions:", err);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="map-modal-overlay">
            <div className="map-modal-content modern-vibrant-ui">
                {/* Header */}
                <div className="map-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <MapPin color="#3b82f6" size={28} />
                        <h2 style={{ margin: 0, fontSize: '1.6rem', color: '#0f172a' }}>Interactive Destinations map</h2>
                    </div>
                    <button onClick={onClose} className="map-close-btn">
                        <X size={24} />
                    </button>
                </div>

                <div className="map-body-container">
                    {/* Left Column: Map & Instructions */}
                    <div className="map-left-col">
                        <div className="instruction-banner bg-gradient-blue text-white">
                            <Navigation size={20} />
                            <p style={{ margin: 0, fontWeight: '600' }}>Tap anywhere on the map to set your destination and calculate travel time.</p>
                        </div>

                        <div className="map-wrapper">
                            {userLocation ? (
                                <MapContainer
                                    center={userLocation}
                                    zoom={7}
                                    style={{ height: '100%', width: '100%', borderRadius: '16px', zIndex: 1 }}
                                >
                                    <MapCenterUpdater center={userLocation} />
                                    <TileLayer
                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    />
                                    <MapClickHandler setDestination={setDestination} />

                                    {/* User's current location */}
                                    <Marker position={userLocation} icon={UserIcon}>
                                        <Popup><b>Your Location</b></Popup>
                                    </Marker>

                                    {/* Selected destination */}
                                    {destination && (
                                        <Marker position={destination} icon={DestIcon}>
                                            <Popup><b>{destName}</b><br />Selected Destination</Popup>
                                        </Marker>
                                    )}
                                </MapContainer>
                            ) : (
                                <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9' }}>
                                    <p>Loading Map...</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Route Details & Suggestions */}
                    <div className="map-right-col">
                        {/* Route Result Panel */}
                        <div className="route-panel glass-container">
                            <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', color: '#0f172a', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>Trip Details</h3>

                            {!destination ? (
                                <div className="placeholder-text">
                                    <MapPin size={40} opacity={0.2} style={{ margin: '0 auto 10px' }} />
                                    <p>Select a destination on the map to see distance and travel time.</p>
                                </div>
                            ) : isLoadingRoute ? (
                                <div className="placeholder-text" style={{ padding: '20px' }}>
                                    <p>Calculating route...</p>
                                </div>
                            ) : (
                                <div className="route-metrics">
                                    <div className="metric-box bg-blue-light">
                                        <MapPin size={24} color="#3b82f6" />
                                        <div>
                                            <span className="metric-label">To</span>
                                            <span className="metric-value">{destName}</span>
                                        </div>
                                    </div>
                                    <div className="metric-box bg-green-light">
                                        <Navigation size={24} color="#10b981" />
                                        <div>
                                            <span className="metric-label">Driving Distance</span>
                                            <span className="metric-value">{routeInfo.distance ? `${routeInfo.distance} km` : 'N/A'}</span>
                                        </div>
                                    </div>
                                    <div className="metric-box bg-orange-light">
                                        <Clock size={24} color="#f59e0b" />
                                        <div>
                                            <span className="metric-label">Est. Time</span>
                                            <span className="metric-value">{routeInfo.duration ? (routeInfo.duration > 60 ? `${Math.floor(routeInfo.duration / 60)}h ${routeInfo.duration % 60}m` : `${routeInfo.duration} mins`) : 'N/A'}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Suggestions Sections */}
                        {destination && !isLoadingRoute && (
                            <div className="suggestions-container custom-scrollbar">
                                {/* Accommodations */}
                                <div className="suggestion-section">
                                    <div className="section-header">
                                        <Building size={20} color="#059669" />
                                        <h4>Suggested Stays {accommodations.length > 0 && accommodations[0].location.toLowerCase().includes(destName.toLowerCase()) ? `in ${destName}` : 'Nearby'}</h4>
                                    </div>
                                    {accommodations.length > 0 ? (
                                        <div className="suggestion-list">
                                            {accommodations.map(acc => (
                                                <div key={acc._id} className="suggestion-card hover-lift">
                                                    <div className="sugg-info">
                                                        <span className="sugg-type">{acc.type}</span>
                                                        <h5>{acc.name}</h5>
                                                        <p className="sugg-price">${acc.pricePerNight}<span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>/night</span></p>
                                                    </div>
                                                    <button className="btn-sm btn-outline-green" onClick={() => { onClose(); navigate(`/accommodation/${acc._id}`, { state: { property: acc } }); }}>View</button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="no-sugg-text">No available stays found nearby.</p>
                                    )}
                                </div>

                                {/* Transport */}
                                <div className="suggestion-section mt-15">
                                    <div className="section-header">
                                        <Car size={20} color="#3b82f6" />
                                        <h4>Available Transport</h4>
                                    </div>
                                    {vehicles.length > 0 ? (
                                        <div className="suggestion-list">
                                            {vehicles.map(veh => (
                                                <div key={veh._id} className="suggestion-card hover-lift">
                                                    <div className="sugg-info">
                                                        <span className="sugg-type type-blue">{veh.type}</span>
                                                        <h5>{veh.model}</h5>
                                                        <p className="sugg-price">${veh.pricePerDay}<span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>/day</span></p>
                                                    </div>
                                                    <button className="btn-sm btn-outline-blue" onClick={() => { onClose(); navigate('/vehicles'); }}>Book</button>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="no-sugg-text">No vehicles available at the moment.</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        .map-modal-overlay {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(15, 23, 42, 0.6);
            backdrop-filter: blur(8px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            padding: 20px;
            animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        .map-modal-content {
            background: #fff;
            width: 100%;
            max-width: 1200px;
            height: 85vh;
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideUp { from { transform: translateY(30px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

        .map-header {
            padding: 20px 30px;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #f8fafc;
        }

        .map-close-btn {
            background: #e2e8f0;
            border: none;
            width: 40px; height: 40px;
            border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            color: #475569;
            cursor: pointer;
            transition: all 0.2s;
        }
        
        .map-close-btn:hover {
            background: #cbd5e1;
            color: #0f172a;
        }

        .map-body-container {
            display: flex;
            flex: 1;
            overflow: hidden;
        }

        .map-left-col {
            flex: 2;
            padding: 20px;
            display: flex;
            flex-direction: column;
            gap: 15px;
            border-right: 1px solid #e2e8f0;
            background: #f8fafc;
        }

        .map-right-col {
            flex: 1;
            min-width: 350px;
            background: #fff;
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }

        .instruction-banner {
            padding: 12px 20px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 12px;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }

        .map-wrapper {
            flex: 1;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
            border: 2px solid #e2e8f0;
        }

        .route-panel {
            margin: 20px;
            padding: 20px;
            background: #fff;
            border: 1px solid #e2e8f0;
            box-shadow: 0 10px 25px rgba(0,0,0,0.03);
            border-radius: 16px;
        }

        .placeholder-text {
            text-align: center;
            color: #94a3b8;
            font-size: 1.05rem;
            padding: 30px 10px;
        }

        .route-metrics {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }

        .metric-box {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 15px;
            border-radius: 12px;
        }

        .bg-blue-light { background: #eff6ff; }
        .bg-green-light { background: #ecfdf5; }
        .bg-orange-light { background: #fffbeb; }

        .metric-label {
            display: block;
            font-size: 0.8rem;
            color: #64748b;
            text-transform: uppercase;
            font-weight: 700;
            letter-spacing: 0.5px;
            margin-bottom: 2px;
        }

        .metric-value {
            display: block;
            font-size: 1.15rem;
            font-weight: 800;
            color: #0f172a;
        }

        .suggestions-container {
            flex: 1;
            overflow-y: auto;
            padding: 0 20px 20px;
        }

        .suggestion-section {
            background: #f8fafc;
            border-radius: 16px;
            padding: 20px;
            border: 1px solid #e2e8f0;
        }

        .mt-15 { margin-top: 15px; }

        .section-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 15px;
        }

        .section-header h4 {
            margin: 0;
            font-size: 1.1rem;
            color: #0f172a;
        }

        .suggestion-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .suggestion-card {
            background: #fff;
            border: 1px solid #e2e8f0;
            padding: 12px 15px;
            border-radius: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            transition: all 0.2s;
        }

        .hover-lift:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
            border-color: #cbd5e1;
        }

        .sugg-type {
            display: inline-block;
            font-size: 0.7rem;
            background: #dcfce7;
            color: #166534;
            padding: 2px 8px;
            border-radius: 10px;
            font-weight: 700;
            margin-bottom: 5px;
            text-transform: uppercase;
        }
        
        .type-blue {
            background: #dbeafe;
            color: #1e40af;
        }

        .sugg-info h5 {
            margin: 0 0 3px 0;
            font-size: 1rem;
            color: #0f172a;
        }

        .sugg-price {
            margin: 0;
            font-size: 0.95rem;
            font-weight: 800;
            color: #059669;
        }

        .btn-sm {
            padding: 6px 14px;
            border-radius: 8px;
            font-size: 0.85rem;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-outline-green {
            background: transparent;
            border: 1px solid #10b981;
            color: #10b981;
        }
        .btn-outline-green:hover { background: #10b981; color: white; }

        .btn-outline-blue {
            background: transparent;
            border: 1px solid #3b82f6;
            color: #3b82f6;
        }
        .btn-outline-blue:hover { background: #3b82f6; color: white; }

        .no-sugg-text {
            margin: 0;
            color: #64748b;
            font-size: 0.9rem;
            font-style: italic;
        }

        /* Custom scrollbar for suggestions */
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}} />
        </div >
    );
};

export default DestinationsMapModal;
