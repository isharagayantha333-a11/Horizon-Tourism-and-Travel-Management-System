import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search, MapPin, Filter, ArrowLeft, Star } from 'lucide-react';

const Accommodations = () => {
    const navigate = useNavigate();
    const [residences, setResidences] = useState([]);
    const [allFeedbacks, setAllFeedbacks] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [sortBy, setSortBy] = useState('Default');

    useEffect(() => {
        fetchResidences();
        fetchFeedbacks();
    }, []);

    const fetchResidences = async () => {
        try {
            const res = await axios.get('/api/residences');
            setResidences(res.data.data);
        } catch (err) {
            console.error('Error fetching residences:', err);
        }
    };

    const fetchFeedbacks = async () => {
        try {
            const res = await axios.get('/api/feedback');
            setAllFeedbacks(res.data.data);
        } catch (err) {
            console.error('Error fetching feedback:', err);
        }
    };

    const getAverageRating = (residenceId, residenceName) => {
        if (!allFeedbacks || !Array.isArray(allFeedbacks) || allFeedbacks.length === 0) return 0;

        const ridStr = residenceId?.toString();
        const rNameLower = residenceName?.toLowerCase().trim();

        const propertyFeedbacks = allFeedbacks.filter(f => {
            if (!f.residence) return false;

            // Try ID match
            const fRid = (typeof f.residence === 'object') ? f.residence._id : f.residence;
            if (fRid && fRid.toString() === ridStr) return true;

            // Fallback: Try Name match
            const fName = (typeof f.residence === 'object') ? f.residence.name : null;
            if (fName && rNameLower && fName.toLowerCase().trim() === rNameLower) return true;

            return false;
        });

        if (propertyFeedbacks.length === 0) return 0;
        const sum = propertyFeedbacks.reduce((acc, f) => acc + f.rating, 0);
        return parseFloat((sum / propertyFeedbacks.length).toFixed(1));
    };

    const filteredAndSortedResidences = residences
        .filter(res => {
            const matchesSearch = res.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                res.location.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesType = filterType === 'All' || res.type === filterType;
            return matchesSearch && matchesType;
        })
        .sort((a, b) => {
            if (sortBy === 'PriceLow') return (a.pricePerNight || a.price) - (b.pricePerNight || b.price);
            if (sortBy === 'PriceHigh') return (b.pricePerNight || b.price) - (a.pricePerNight || a.price);
            if (sortBy === 'Rating') return getAverageRating(b._id, b.name) - getAverageRating(a._id, a.name);
            return 0;
        });

    return (
        <div style={{ background: '#f8f9fa', minHeight: '100vh', padding: '120px 20px 60px' }}>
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
                        <h1 style={{ fontSize: '3rem', fontWeight: '900', color: '#1a2a3a', margin: 0, letterSpacing: '-1px' }}>Discover All Stays</h1>
                        <p style={{ color: '#64748b', margin: '8px 0 0 0', fontSize: '1.2rem', fontWeight: '500' }}>Find the perfect accommodation for your journey across Sri Lanka.</p>
                    </div>
                </div>

                {/* Premium Search and Filter Bar */}
                <div className="search-filter-card" style={{
                    display: 'flex', gap: '20px', marginBottom: '50px', flexWrap: 'wrap',
                    background: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)', border: '1px solid rgba(255, 255, 255, 0.8)',
                    padding: '30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.06)',
                    alignItems: 'center', transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                }}>
                    {/* 1. SEARCH BOX — Real-time filtering by property name or location */}
                    <div style={{ flex: 1, position: 'relative', minWidth: '300px' }}>
                        <Search className="search-icon" style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', transition: 'color 0.3s' }} size={20} />
                        <input
                            type="text"
                            placeholder="Find your paradise (e.g. Colombo, Ella)..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="premium-input"
                            style={{ 
                                width: '100%', padding: '18px 20px 18px 55px', borderRadius: '16px', border: '1px solid #f1f5f9', 
                                fontSize: '1.05rem', background: 'white', outline: 'none', transition: 'all 0.3s ease',
                                boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
                            }}
                        />
                    </div>
                    {/* 2. CATEGORY FILTER — Dropdown to select property type (Hotel, Resort, etc.) */}
                    <div className="filter-group" style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'white', padding: '10px 15px', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            <Filter size={18} color="#2563eb" />
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                style={{ border: 'none', background: 'white', fontSize: '1rem', cursor: 'pointer', outline: 'none', fontWeight: '600', color: '#1e293b', minWidth: '130px' }}
                            >
                                <option value="All">All Stays</option>
                                <option value="Hotel">Luxury Hotels</option>
                                <option value="Resort">Beach Resorts</option>
                                <option value="Homestay">Local Homestays</option>
                                <option value="Villa">Private Villas</option>
                            </select>
                        </div>
                        {/* 3. SORTING DROPDOWN — Options for Price (Low/High) and Ratings */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'white', padding: '10px 15px', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                            <Star size={18} color="#f59e0b" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                style={{ border: 'none', background: 'white', fontSize: '1rem', cursor: 'pointer', outline: 'none', fontWeight: '600', color: '#1e293b', minWidth: '130px' }}
                            >
                                <option value="Default">Sorted: Default</option>
                                <option value="Rating">Best Reviews</option>
                                <option value="PriceLow">Pricing: Low to High</option>
                                <option value="PriceHigh">Pricing: High to Low</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Results Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '30px' }}>
                    {filteredAndSortedResidences.map((res) => (
                        <div key={res._id} className="destination-card" style={{ position: 'relative', background: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 15px 35px rgba(0,0,0,0.05)', transition: 'transform 0.3s ease' }}>
                            <div className="dest-img" style={{
                                backgroundImage: `url(${res.image && res.image !== 'no-photo.jpg' ? res.image : (res.type === 'Hotel' ? 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80' : 'https://images.unsplash.com/photo-1544124499-58912cbddaad?auto=format&fit=crop&w=600&q=80')})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                height: '250px',
                                position: 'relative'
                            }}>
                                <div style={{
                                    position: 'absolute', top: '15px', right: '15px',
                                    background: res.availability ? '#2ecc71' : '#e74c3c',
                                    color: 'white', padding: '6px 15px', borderRadius: '30px', fontWeight: 'bold', fontSize: '0.8rem'
                                }}>
                                    {res.availability ? 'Available Now' : 'Fully Booked'}
                                </div>
                                <div style={{ position: 'absolute', bottom: '15px', left: '15px', background: 'rgba(255,255,255,0.95)', padding: '5px 12px', borderRadius: '8px', fontWeight: '700', color: '#1a2a3a' }}>
                                    LKR {Number(res.pricePerNight || res.price || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/Night
                                </div>
                            </div>
                            <div style={{ padding: '25px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#3498db', fontSize: '0.8rem', fontWeight: '700', marginBottom: '8px' }}>
                                    <MapPin size={12} /> {res.location.toUpperCase()}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 15px 0' }}>
                                    <h3 style={{ margin: 0, fontSize: '1.4rem', color: '#1a2a3a' }}>{res.name}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '2px', background: '#fff9e6', padding: '4px 10px', borderRadius: '8px' }}>
                                        {(() => {
                                            const rating = getAverageRating(res._id, res.name);
                                            return (
                                                <>
                                                    {[...Array(5)].map((_, idx) => (
                                                        <Star
                                                            key={idx}
                                                            size={12}
                                                            fill={idx < Math.round(rating) ? "#f1c40f" : "none"}
                                                            color={idx < Math.round(rating) ? "#f1c40f" : "#ddd"}
                                                        />
                                                    ))}
                                                    <span style={{ fontWeight: '800', fontSize: '0.85rem', color: '#856404', marginLeft: '5px' }}>
                                                        {rating > 0 ? rating : 'New'}
                                                        <span style={{ fontSize: '0.7rem', color: '#999', marginLeft: '3px', fontWeight: '500' }}>
                                                            ({allFeedbacks.filter(f => {
                                                                const fRid = f.residence?._id || f.residence;
                                                                const fName = f.residence?.name;
                                                                const rName = res.name?.toLowerCase().trim();
                                                                return (fRid?.toString() === res._id?.toString()) || (fName?.toLowerCase().trim() === rName);
                                                            }).length})
                                                        </span>
                                                    </span>
                                                </>
                                            );
                                        })()}
                                    </div>
                                </div>
                                <p style={{ color: '#666', marginBottom: '25px', lineHeight: '1.6', fontSize: '0.95rem', height: '4.8em', overflow: 'hidden' }}>
                                    {res.description || 'Premium accommodation featuring modern amenities and breathtaking views of the island.'}
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '15px' }}>
                                    <button
                                        className="btn-primary"
                                        style={{
                                            width: '100%',
                                            background: res.availability ? 'linear-gradient(45deg, #3498db, #2980b9)' : '#bdc3c7',
                                            cursor: res.availability ? 'pointer' : 'not-allowed',
                                            border: 'none', padding: '12px', borderRadius: '10px', fontWeight: '600', color: 'white', fontSize: '0.9rem'
                                        }}
                                        disabled={!res.availability}
                                        onClick={() => navigate('/book', { state: { property: res } })}
                                    >
                                        {res.availability ? 'Booking Now' : 'Full'}
                                    </button>
                                    <button
                                        style={{
                                            width: '100%', padding: '12px', borderRadius: '10px',
                                            background: 'white', border: '1px solid #ddd',
                                            cursor: 'pointer', color: '#666', fontWeight: '600', fontSize: '0.9rem'
                                        }}
                                        onClick={() => navigate(`/accommodation/${res._id}`, { state: { property: res } })}
                                    >
                                        Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredAndSortedResidences.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '100px 0' }}>
                        <Search size={48} color="#ccc" style={{ marginBottom: '20px' }} />
                        <h3 style={{ color: '#666' }}>No accommodations match your search.</h3>
                        <p style={{ color: '#888' }}>Try adjusting your filters or search terms.</p>
                    </div>
                )}
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
                .destination-card:hover { transform: translateY(-10px); }
                .search-filter-card:focus-within {
                    transform: translateY(-4px);
                    box-shadow: 0 30px 60px rgba(0,0,0,0.1) !important;
                    background: rgba(255, 255, 255, 0.9) !important;
                }
                .premium-input:focus {
                    border-color: #2563eb !important;
                    box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1) !important;
                }
                .premium-input:focus + .search-icon {
                    color: #2563eb !important;
                }
                .filter-group select {
                    transition: all 0.2s ease;
                }
                .filter-group select:hover {
                    color: #2563eb !important;
                }
            `}} />
        </div>
    );
};

export default Accommodations;
