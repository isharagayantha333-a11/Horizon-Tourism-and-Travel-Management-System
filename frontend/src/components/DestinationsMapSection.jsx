import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import axios from 'axios';
import { MapPin, Navigation, Clock, Building, Car } from 'lucide-react';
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

const DestinationsMapSection = () => {
    const navigate = useNavigate();
    const [userLocation, setUserLocation] = useState([6.9271, 79.8612]); // Default Colombo
    const [destination, setDestination] = useState(null);
    const [routeInfo, setRouteInfo] = useState({ duration: null, distance: null });
    const [destName, setDestName] = useState('Selected Destination');

    const [accommodations, setAccommodations] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [isLoadingRoute, setIsLoadingRoute] = useState(false);

    // Fetch user's live location on mount
    useEffect(() => {
        if (navigator.geolocation) {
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
    }, []);

    // Fetch route info from OSRM when both markers exist
    useEffect(() => {
        if (userLocation && destination) {
            const fetchRoute = async () => {
                setIsLoadingRoute(true);
                let routeSuccess = false;

                try {
                    // OSRM requires format: lon,lat;lon,lat
                    const url = `https://router.project-osrm.org/route/v1/driving/${userLocation[1]},${userLocation[0]};${destination[1]},${destination[0]}?overview=false`;
                    const response = await axios.get(url, { timeout: 8000 });

                    if (response.data.routes && response.data.routes.length > 0) {
                        const route = response.data.routes[0];
                        // Duration is in seconds, distance in meters
                        const durationMins = Math.round(route.duration / 60);
                        const distKm = (route.distance / 1000).toFixed(1);

                        if (durationMins !== null && distKm !== null) {
                            setRouteInfo({ duration: durationMins, distance: distKm });
                            routeSuccess = true;
                        }
                    }
                } catch (error) {
                    console.error("Error fetching route from OSRM, using fallback calculation:", error);
                }

                if (!routeSuccess) {
                    // Fallback to straight-line distance if OSRM is blocked/times out
                    const getDistance = (lat1, lon1, lat2, lon2) => {
                        const R = 6371; // km
                        const dLat = (lat2 - lat1) * Math.PI / 180;
                        const dLon = (lon2 - lon1) * Math.PI / 180;
                        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                            Math.sin(dLon / 2) * Math.sin(dLon / 2);
                        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                    };
                    const straightDist = getDistance(userLocation[0], userLocation[1], destination[0], destination[1]);
                    const estimatedDist = (straightDist * 1.3).toFixed(1); // 1.3 road factor
                    const estimatedDurationMins = Math.round((parseFloat(estimatedDist) / 40) * 60); // Assuming 40km/h average speed
                    setRouteInfo({ duration: estimatedDurationMins, distance: estimatedDist });
                }

                // Reverse geocode to get destination city name
                try {
                    const geoUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${destination[0]}&lon=${destination[1]}`;
                    const geoRes = await axios.get(geoUrl, { timeout: 5000 });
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

                fetchSuggestions(); // Trigger suggestions REGARDLESS of route success
                setIsLoadingRoute(false);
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
                const availableFiltered = resRes.data.data.filter(r => r.availability);

                // Find accommodations within 35km radius of the destination pin
                let matching = availableFiltered.filter(r => {
                    const rLoc = r.location.toLowerCase().trim();
                    // String match fallback
                    if (destName !== 'Selected Destination' &&
                        (rLoc.includes(destName.toLowerCase()) || destName.toLowerCase().includes(rLoc))) {
                        return true;
                    }

                    // Distance match (<= 35km limit)
                    let rCoords = cityCoordinates[rLoc];
                    if (!rCoords) {
                        const foundKey = Object.keys(cityCoordinates).find(k => rLoc.includes(k));
                        if (foundKey) rCoords = cityCoordinates[foundKey];
                    }

                    if (rCoords) {
                        const dist = getDistance(destination[0], destination[1], rCoords[0], rCoords[1]);
                        return dist <= 35;
                    }
                    return false; // Show only if within limit
                });

                setAccommodations(matching.slice(0, 3));
            }

            // Fetch vehicles
            const vehRes = await axios.get('/api/transport');
            if (vehRes.data.success) {
                const availableVehicles = vehRes.data.data.filter(v => v.status === 'Available');

                let matchingVehicles = availableVehicles.filter(v => {
                    if (!v.location) return false;
                    const vLoc = v.location.toLowerCase().trim();

                    // String match fallback
                    if (destName !== 'Selected Destination' &&
                        (vLoc.includes(destName.toLowerCase()) || destName.toLowerCase().includes(vLoc))) {
                        return true;
                    }

                    // Distance match (<= 35km)
                    let vCoords = cityCoordinates[vLoc];
                    if (!vCoords) {
                        const foundKey = Object.keys(cityCoordinates).find(k => vLoc.includes(k));
                        if (foundKey) vCoords = cityCoordinates[foundKey];
                    }

                    if (vCoords) {
                        const dist = getDistance(destination[0], destination[1], vCoords[0], vCoords[1]);
                        return dist <= 35;
                    }
                    return false;
                });

                setVehicles(matchingVehicles.slice(0, 3));
            }
        } catch (err) {
            console.error("Error fetching suggestions:", err);
        }
    };

    return (
        <div id="interactive-map" className="map-section-content modern-vibrant-ui" style={{ height: '750px', background: '#fff', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', border: '1px solid rgba(0,0,0,0.03)', overflow: 'hidden' }}>
            <div style={{ padding: '15px 25px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MapPin color="#3b82f6" size={24} />
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#0f172a', fontWeight: '700' }}>Explore Destinations</h3>
            </div>

            <div className="sec-map-body-container" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Top Half: Map */}
                <div className="sec-map-left-col" style={{ flex: '0 0 auto', padding: '15px', display: 'flex', flexDirection: 'column', borderBottom: '1px solid #e2e8f0', background: '#f1f5f9', height: '280px' }}>
                    <div className="sec-instruction-banner bg-gradient-blue text-white" style={{ padding: '8px 12px', borderRadius: '8px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                        <Navigation size={16} />
                        <span style={{ fontWeight: '600' }}>Tap map to set destination</span>
                    </div>

                    <div className="sec-map-wrapper" style={{ flex: 1, borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 10px rgba(0,0,0,0.05)', border: '2px solid #e2e8f0', minHeight: '180px' }}>
                        {userLocation ? (
                            <MapContainer
                                center={userLocation}
                                zoom={7}
                                style={{ height: '100%', width: '100%', zIndex: 1 }}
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
                                <p style={{ fontSize: '0.9rem', color: '#64748b' }}>Loading Map...</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Half: Route Details & Suggestions Sidebar */}
                <div className="sec-map-right-col" style={{ flex: '1 1 auto', display: 'flex', flexDirection: 'column', overflowY: 'auto', background: '#fff' }}>
                    {/* Route Result Panel */}
                    <div className="sec-route-panel glass-container">
                        <h3 style={{ margin: '0 0 15px 0', fontSize: '1.2rem', color: '#0f172a', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>Trip Details</h3>

                        {!destination ? (
                            <div className="sec-placeholder-text">
                                <MapPin size={40} opacity={0.2} style={{ margin: '0 auto 10px' }} />
                                <p>Select a destination on the map to see distance and travel time.</p>
                            </div>
                        ) : isLoadingRoute ? (
                            <div className="sec-placeholder-text" style={{ padding: '20px' }}>
                                <p>Calculating route...</p>
                            </div>
                        ) : (
                            <div className="sec-route-metrics">
                                <div className="sec-metric-box bg-blue-light">
                                    <MapPin size={24} color="#3b82f6" style={{ flexShrink: 0 }} />
                                    <div>
                                        <span className="metric-label">To</span>
                                        <span className="metric-value" style={{ fontSize: '1rem' }}>{destName}</span>
                                    </div>
                                </div>
                                <div className="sec-metric-box bg-green-light">
                                    <Navigation size={24} color="#10b981" style={{ flexShrink: 0 }} />
                                    <div>
                                        <span className="metric-label">Driving Distance</span>
                                        <span className="metric-value">{routeInfo.distance ? `${routeInfo.distance} km` : 'N/A'}</span>
                                    </div>
                                </div>
                                <div className="sec-metric-box bg-orange-light">
                                    <Clock size={24} color="#f59e0b" style={{ flexShrink: 0 }} />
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
                        <div className="sec-suggestions-container custom-scrollbar">
                            {/* Accommodations */}
                            <div className="sec-suggestion-section">
                                <div className="section-header">
                                    <Building size={20} color="#059669" />
                                    <h4>Suggested Stays {accommodations.length > 0 && accommodations[0].location.toLowerCase().includes(destName.toLowerCase()) ? `in ${destName}` : 'Nearby'}</h4>
                                </div>
                                {accommodations.length > 0 ? (
                                    <div className="sec-suggestion-list">
                                        {accommodations.map(acc => (
                                            <div key={acc._id} className="sec-suggestion-card hover-lift">
                                                <div className="sec-sugg-info">
                                                    <span className="sec-sugg-type">{acc.type}</span>
                                                    <h5>{acc.name}</h5>
                                                    <p className="sec-sugg-price">${acc.pricePerNight}<span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>/night</span></p>
                                                </div>
                                                <button className="btn-sm btn-outline-green" onClick={() => { navigate(`/accommodation/${acc._id}`, { state: { property: acc } }); }}>View</button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="sec-no-sugg-text">No available stays found nearby.</p>
                                )}
                            </div>

                            {/* Transport */}
                            <div className="sec-suggestion-section mt-15">
                                <div className="section-header">
                                    <Car size={20} color="#3b82f6" />
                                    <h4>Available Transport</h4>
                                </div>
                                {vehicles.length > 0 ? (
                                    <div className="sec-suggestion-list">
                                        {vehicles.map(veh => (
                                            <div key={veh._id} className="sec-suggestion-card hover-lift">
                                                <div className="sec-sugg-info">
                                                    <span className="sec-sugg-type type-blue">{veh.type}</span>
                                                    <h5>{veh.model}</h5>
                                                    <p className="sec-sugg-price">${veh.pricePerDay}<span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>/day</span></p>
                                                </div>
                                                <button className="btn-sm btn-outline-blue" onClick={() => { navigate('/vehicles'); }}>Book</button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="sec-no-sugg-text">No vehicles available at the moment.</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
        .map-section-content {
            background: #fff;
            width: 100%;
            border-radius: 24px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.06);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            border: 1px solid rgba(0,0,0,0.03);
        }

        .sec-map-body-container {
            display: flex;
            flex-direction: row;
        }

        @media (max-width: 768px) {
            .sec-map-body-container {
                flex-direction: column;
            }
            .sec-map-right-col {
                height: auto !important;
                max-height: 600px;
            }
        }

        .sec-map-left-col {
            flex: 2;
            padding: 30px;
            display: flex;
            flex-direction: column;
            border-right: 1px solid #e2e8f0;
            background: #ffffff;
        }

        .sec-map-right-col {
            flex: 1;
            min-width: 350px;
            background: #f8fafc;
            display: flex;
            flex-direction: column;
        }

        .sec-instruction-banner {
            padding: 12px 20px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            gap: 12px;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }

        .sec-map-wrapper {
            flex: 1;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(0,0,0,0.05);
            border: 2px solid #e2e8f0;
        }

        .sec-route-panel {
            margin: 20px;
            padding: 20px;
            background: #fff;
            border: 1px solid #e2e8f0;
            box-shadow: 0 10px 25px rgba(0,0,0,0.03);
            border-radius: 16px;
            flex-shrink: 0;
        }

        .sec-placeholder-text {
            text-align: center;
            color: #94a3b8;
            font-size: 1.05rem;
            padding: 30px 10px;
        }

        .sec-route-metrics {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
            gap: 12px;
        }

        .sec-metric-box {
            display: flex;
            align-items: flex-start;
            flex-direction: column;
            gap: 8px;
            padding: 12px;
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

        .sec-suggestions-container {
            padding: 0 20px 20px;
        }

        .sec-suggestion-section {
            background: #ffffff;
            border-radius: 16px;
            padding: 20px;
            border: 1px solid #e2e8f0;
            flex-shrink: 0;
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

        .sec-suggestion-list {
            display: flex;
            flex-direction: column;
            gap: 10px;
        }

        .sec-suggestion-card {
            background: #f8fafc;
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
            background: #fff;
        }

        .sec-sugg-type {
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

        .sec-sugg-info h5 {
            margin: 0 0 3px 0;
            font-size: 1rem;
            color: #0f172a;
        }

        .sec-sugg-price {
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

        .sec-no-sugg-text {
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

export default DestinationsMapSection;
