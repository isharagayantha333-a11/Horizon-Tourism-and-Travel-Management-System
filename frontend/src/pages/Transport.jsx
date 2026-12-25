import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Car, Search, Filter, ArrowLeft, ShieldCheck, Clock, User, Phone } from 'lucide-react';

const Transport = () => {
    const navigate = useNavigate();
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchVehicles();
    }, [filterType]);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const url = filterType === 'All' ? '/api/transport' : `/api/transport?type=${filterType}`;
            const res = await axios.get(url);
            setVehicles(res.data.data);
        } catch (err) {
            console.error('Error fetching vehicles:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredVehicles = vehicles.filter(v =>
        v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.driverName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getVehicleIcon = (type) => {
        switch (type) {
            case 'Car': return '🚗';
            case 'Van': return '🚐';
            case 'Bike': return '🏍️';
            default: return '🚗';
        }
    };

    return (
        <div style={{ background: '#fcfdfe', minHeight: '100vh', padding: '120px 20px 80px' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '40px' }}>
                    <button
                        onClick={() => navigate('/')}
                        style={{
                            background: 'white', border: 'none', padding: '12px', borderRadius: '50%',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.05)', cursor: 'pointer', display: 'flex'
                        }}
                    >
                        <ArrowLeft size={20} color="#1a2a3a" />
                    </button>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', color: '#1a2a3a', margin: 0 }}>Discover Transport</h1>
                        <p style={{ color: '#666', margin: '5px 0 0 0' }}>Reliable rides for your Sri Lankan adventure.</p>
                    </div>
                </div>

                {/* Filter & Search Bar */}
                <div style={{
                    display: 'flex', gap: '20px', marginBottom: '50px', flexWrap: 'wrap',
                    background: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(20px)',
                    padding: '12px', borderRadius: '24px', 
                    border: '1px solid rgba(255, 255, 255, 0.8)',
                    boxShadow: '0 20px 40px -15px rgba(0,0,0,0.08)',
                    transition: 'all 0.3s ease'
                }}>
                    <div style={{ flex: 1, position: 'relative', minWidth: '300px' }}>
                        <div style={{
                            position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', 
                            color: '#3498db', transition: 'all 0.3s ease', zIndex: 1
                        }}>
                            <Search size={20} />
                        </div>
                        <input
                            type="text"
                            placeholder="Find your perfect ride..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ 
                                width: '100%', padding: '16px 20px 16px 55px', borderRadius: '18px', 
                                border: '1px solid transparent', background: 'white',
                                outline: 'none', fontSize: '1rem', color: '#1a2a3a',
                                boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                            className="search-input-modern"
                        />
                    </div>
                    <div style={{ 
                        display: 'flex', alignItems: 'center', gap: '0', 
                        background: 'white', borderRadius: '18px', padding: '5px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
                    }}>
                        <div style={{ 
                            padding: '0 15px', color: '#94a3b8', borderRight: '1px solid #f1f5f9',
                            display: 'flex', alignItems: 'center', height: '30px'
                        }}>
                            <Filter size={18} />
                        </div>
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            style={{ 
                                padding: '12px 20px', borderRadius: '16px', border: 'none', 
                                background: 'transparent', cursor: 'pointer', outline: 'none',
                                fontWeight: '600', color: '#475569', fontSize: '0.95rem'
                            }}
                        >
                            <option value="All">All Categories</option>
                            <option value="Car">Sedans & SUVs</option>
                            <option value="Van">Micro & Vans</option>
                            <option value="Bike">Scooters & Bikes</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                        <div className="vibrant-spinner"></div>
                        <div style={{ color: '#94a3b8', fontWeight: '600', letterSpacing: '0.5px' }}>PREPARING YOUR FLEET...</div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
                        {filteredVehicles.map((v) => (
                            <div key={v._id} style={{
                                background: 'white', borderRadius: '28px', overflow: 'hidden',
                                boxShadow: '0 15px 35px -10px rgba(0,0,0,0.05)', transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                                border: '1px solid rgba(241, 245, 249, 0.8)', position: 'relative',
                                cursor: 'pointer'
                            }} className="vehicle-card" onClick={() => v.status === 'Available' && navigate('/book', { state: { transport: v } })}>
                                <div style={{
                                    height: '220px', 
                                    background: v.image ? `url(${v.image})` : 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', 
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    display: 'flex',
                                    alignItems: 'center', 
                                    justifyContent: 'center', 
                                    fontSize: '5.5rem',
                                    position: 'relative'
                                }}>
                                    {!v.image && <div className="icon-vibrate">{getVehicleIcon(v.type)}</div>}
                                    <div style={{
                                        position: 'absolute', top: '20px', right: '20px',
                                        background: v.status === 'Available' ? 'rgba(34, 197, 94, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                                        backdropFilter: 'blur(10px)',
                                        color: 'white', padding: '6px 16px', borderRadius: '50px',
                                        fontSize: '0.7rem', fontWeight: '800', letterSpacing: '1px',
                                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                    }}>
                                        {v.status.toUpperCase()}
                                    </div>
                                </div>
                                <div style={{ padding: '25px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                        <div>
                                            <div style={{ 
                                                display: 'inline-block', padding: '4px 10px', borderRadius: '8px',
                                                background: '#f0f9ff', color: '#0ea5e9', fontSize: '0.7rem', 
                                                fontWeight: '800', textTransform: 'uppercase', marginBottom: '8px' 
                                            }}>{v.type}</div>
                                            <h3 style={{ margin: 0, fontSize: '1.4rem', color: '#0f172a', fontWeight: '800' }}>{v.model}</h3>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '1.5rem', fontWeight: '900', color: '#10b981', display: 'flex', alignItems: 'baseline', gap: '2px' }}>
                                                <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>LKR</span>
                                                {v.pricePerDay.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                                            </div>
                                            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: '600' }}>per day</span>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '25px', padding: '15px', background: '#f8fafc', borderRadius: '18px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                                            <User size={15} color="#3b82f6" /> {v.driverName}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                                            <ShieldCheck size={15} color="#10b981" /> Verified
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                                            <Clock size={15} color="#f59e0b" /> 24/7 Service
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', fontSize: '0.85rem', fontWeight: '500' }}>
                                            <Phone size={15} color="#3b82f6" /> Support
                                        </div>
                                    </div>

                                    <button
                                        onClick={(e) => { e.stopPropagation(); navigate('/book', { state: { transport: v } }); }}
                                        disabled={v.status !== 'Available'}
                                        style={{
                                            width: '100%', padding: '15px', borderRadius: '16px',
                                            background: v.status === 'Available' ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' : '#e2e8f0',
                                            color: 'white', border: 'none', fontWeight: '800',
                                            cursor: v.status === 'Available' ? 'pointer' : 'not-allowed',
                                            transition: 'all 0.3s ease',
                                            boxShadow: v.status === 'Available' ? '0 10px 20px -5px rgba(59, 130, 246, 0.4)' : 'none',
                                            fontSize: '0.95rem'
                                        }}
                                        className="booking-btn-modern"
                                    >
                                        {v.status === 'Available' ? 'Book This Adventure' : 'Currently Unavailable'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {!loading && filteredVehicles.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '100px 40px', background: 'white', borderRadius: '32px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', border: '1px dashed #e2e8f0' }}>
                        <div style={{ display: 'inline-flex', padding: '30px', borderRadius: '50%', background: '#f8fafc', marginBottom: '30px' }}>
                            <Car size={60} color="#cbd5e1" />
                        </div>
                        <h2 style={{ color: '#1e293b', marginBottom: '10px' }}>No matches found</h2>
                        <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>We couldn't find any vehicles matching your current filters.</p>
                        <button onClick={() => { setSearchTerm(''); setFilterType('All'); }} style={{ marginTop: '25px', padding: '12px 30px', borderRadius: '50px', background: 'transparent', border: '2px solid #3b82f6', color: '#3b82f6', fontWeight: '700', cursor: 'pointer' }}>Reset All Filters</button>
                    </div>
                )}
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
                .vehicle-card:hover { transform: translateY(-10px); boxShadow: 0 25px 50px -12px rgba(0,0,0,0.1); }
                .search-input-modern:focus { 
                    border-color: #3b82f6 !important; 
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1) !important;
                }
                .search-input-modern:focus + div { color: #3b82f6 !important; }
                
                .vibrant-spinner {
                    width: 50px;
                    height: 50px;
                    border: 4px solid #f1f5f9;
                    border-top: 4px solid #3b82f6;
                    border-radius: 50%;
                    animation: spin 1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                }
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                
                .icon-vibrate { transition: all 0.3s ease; }
                .vehicle-card:hover .icon-vibrate { transform: scale(1.1) rotate(5deg); }
                
                .booking-btn-modern:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 15px 25px -5px rgba(59, 130, 246, 0.5) !important;
                }
                .booking-btn-modern:active:not(:disabled) {
                    transform: translateY(0);
                }
            `}} />
        </div>
    );
};

export default Transport;
