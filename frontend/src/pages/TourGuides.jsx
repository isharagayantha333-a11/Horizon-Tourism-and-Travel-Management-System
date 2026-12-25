import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Award, Calendar, Phone, Mail, Search, Filter, ArrowLeft } from 'lucide-react';
import '../styles/dashboard.css';

const TourGuides = () => {
    const [guides, setGuides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterLanguage, setFilterLanguage] = useState('All');
    const [filterExperience, setFilterExperience] = useState('All');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchGuides = async () => {
            try {
                const res = await axios.get('/api/tourguides');
                setGuides(res.data.data);
                setLoading(false);
            } catch (err) {
                console.error('Error fetching tour guides:', err);
                setLoading(false);
            }
        };
        fetchGuides();
    }, []);

    const filteredGuides = guides.filter(guide => {
        const matchesSearch = 
            (guide.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (guide.description?.toLowerCase() || '').includes(searchTerm.toLowerCase());
        
        const matchesLanguage = filterLanguage === 'All' || 
            (guide.languages && guide.languages.some(lang => lang.includes(filterLanguage)));

        const exp = Number(guide.experience) || 0;
        let matchesExperience = true;
        if (filterExperience === '1-3') matchesExperience = exp >= 1 && exp <= 3;
        else if (filterExperience === '3-5') matchesExperience = exp > 3 && exp <= 5;
        else if (filterExperience === '5+') matchesExperience = exp > 5;

        return matchesSearch && matchesLanguage && matchesExperience;
    });

    // Get unique languages for filter dropdown
    const allLanguages = Array.from(new Set(guides.flatMap(g => g.languages || []))).sort();

    if (loading) return <div className="loader">Finding best guides for you...</div>;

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
                        <h1 style={{ fontSize: '2.5rem', color: '#1a2a3a', margin: 0 }}>Our Expert Tour Guides</h1>
                        <p style={{ color: '#666', margin: '5px 0 0 0' }}>Discover the hidden gems of Sri Lanka with our professional guides.</p>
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
                            color: '#3498db', zIndex: 1
                        }}>
                            <Search size={20} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by name or specialty..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ 
                                width: '100%', padding: '16px 20px 16px 55px', borderRadius: '18px', 
                                border: '1px solid transparent', background: 'white',
                                outline: 'none', fontSize: '1rem', color: '#1a2a3a',
                                boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                                transition: 'all 0.3s ease'
                            }}
                        />
                    </div>

                    {/* Language Filter */}
                    <div style={{ 
                        display: 'flex', alignItems: 'center', gap: '0', 
                        background: 'white', borderRadius: '18px', padding: '2px 5px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
                    }}>
                        <div style={{ 
                            padding: '0 10px', color: '#94a3b8', borderRight: '1px solid #f1f5f9',
                            display: 'flex', alignItems: 'center', height: '25px'
                        }}>
                            <Filter size={16} />
                        </div>
                        <select
                            value={filterLanguage}
                            onChange={(e) => setFilterLanguage(e.target.value)}
                            style={{ 
                                padding: '10px 15px', borderRadius: '16px', border: 'none', 
                                background: 'transparent', cursor: 'pointer', outline: 'none',
                                fontWeight: '600', color: '#475569', fontSize: '0.9rem'
                            }}
                        >
                            <option value="All">All Languages</option>
                            {allLanguages.map(lang => (
                                <option key={lang} value={lang}>{lang}</option>
                            ))}
                        </select>
                    </div>

                    {/* Experience Filter */}
                    <div style={{ 
                        display: 'flex', alignItems: 'center', gap: '0', 
                        background: 'white', borderRadius: '18px', padding: '2px 5px',
                        boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
                    }}>
                        <div style={{ 
                            padding: '0 10px', color: '#94a3b8', borderRight: '1px solid #f1f5f9',
                            display: 'flex', alignItems: 'center', height: '25px'
                        }}>
                            <Award size={16} />
                        </div>
                        <select
                            value={filterExperience}
                            onChange={(e) => setFilterExperience(e.target.value)}
                            style={{ 
                                padding: '10px 15px', borderRadius: '16px', border: 'none', 
                                background: 'transparent', cursor: 'pointer', outline: 'none',
                                fontWeight: '600', color: '#475569', fontSize: '0.9rem'
                            }}
                        >
                            <option value="All">Experience: All</option>
                            <option value="1-3">1 - 3 Years</option>
                            <option value="3-5">3 - 5 Years</option>
                            <option value="5+">5+ Years</option>
                        </select>
                    </div>
                </div>

                {filteredGuides.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
                        {filteredGuides.map((guide) => (
                            <div key={guide._id} className="destination-card" style={{ background: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', transition: 'transform 0.3s ease' }}>
                                <div style={{ height: '240px', position: 'relative', overflow: 'hidden' }}>
                                    {guide.image ? (
                                        <>
                                            <img 
                                                src={guide.image} 
                                                alt={guide.name} 
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                                onError={(e) => {
                                                    // Fallback if image fails to load (e.g. 404)
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                            {/* Hidden fallback container that shows on error */}
                                            <div style={{ display: 'none', height: '100%', background: 'linear-gradient(45deg, #3498db, #2c3e50)', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                                <div style={{ textAlign: 'center' }}>
                                                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold', margin: '0 auto 15px' }}>
                                                        {guide.name ? guide.name.charAt(0).toUpperCase() : 'G'}
                                                    </div>
                                                    <h3 style={{ margin: 0, fontSize: '1.4rem' }}>{guide.name || 'Tour Guide'}</h3>
                                                </div>
                                            </div>
                                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.85) 100%)', pointerEvents: 'none' }}></div>
                                            <div style={{ position: 'absolute', bottom: '20px', left: '20px', color: 'white', zIndex: 1 }}>
                                                <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>{guide.name}</h3>
                                                <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem', opacity: 0.9 }}>Senior Tour Specialist</p>
                                            </div>
                                        </>
                                    ) : (
                                        <div style={{ height: '100%', background: 'linear-gradient(45deg, #3498db, #2c3e50)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 'bold', margin: '0 auto 15px' }}>
                                                    {guide.name ? guide.name.charAt(0).toUpperCase() : 'G'}
                                                </div>
                                                <h3 style={{ margin: 0, fontSize: '1.4rem' }}>{guide.name || 'Tour Guide'}</h3>
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div style={{ padding: '25px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#f1c40f' }}>
                                            <Star size={18} fill="#f1c40f" />
                                            <span style={{ fontWeight: 'bold', color: '#1a2a3a' }}>4.9</span>
                                            <span style={{ color: '#888', fontWeight: 'normal' }}>(24 reviews)</span>
                                        </div>
                                        <span style={{ background: guide.availability ? '#e8f8f0' : '#feebee', color: guide.availability ? '#27ae60' : '#e74c3c', padding: '5px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                            {guide.availability ? 'Available' : 'Booked'}
                                        </span>
                                    </div>

                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                                        {(guide.languages && Array.isArray(guide.languages)) ? guide.languages.map((lang, idx) => (
                                            <span key={idx} style={{ background: '#f0f4f8', color: '#3498db', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600' }}>
                                                {lang}
                                            </span>
                                        )) : <span style={{ background: '#f0f4f8', color: '#3498db', padding: '4px 10px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: '600' }}>English</span>}
                                    </div>

                                    <div style={{ space: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#555', marginBottom: '10px' }}>
                                            <Award size={18} color="#3498db" />
                                            <span>{guide.experience || 1} Years of Experience</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#555', marginBottom: '10px' }}>
                                            <Phone size={18} color="#3498db" />
                                            <span>{guide.phone || 'N/A'}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#555', marginBottom: '20px' }}>
                                            <Mail size={18} color="#3498db" />
                                            <span style={{ fontSize: '0.9rem' }}>{guide.email || 'N/A'}</span>
                                        </div>
                                    </div>

                                    <p style={{ 
                                        color: '#666', 
                                        fontSize: '0.92rem', 
                                        lineHeight: '1.6', 
                                        marginBottom: '25px', 
                                        height: '90px',
                                        overflow: 'hidden',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 4,
                                        WebkitBoxOrient: 'vertical'
                                    }}>
                                        {guide.description && guide.description.trim() !== '' ? guide.description : `${guide.name || 'This guide'} is a certified professional guide specializing in historical sites and nature tours.`}
                                    </p>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f0f0f0', paddingTop: '20px' }}>
                                        <div>
                                            <span style={{ display: 'block', fontSize: '0.8rem', color: '#888' }}>Price per day</span>
                                            <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#1a2a3a' }}>LKR {(guide.pricePerDay || 50).toLocaleString()}</span>
                                        </div>
                                        <button
                                            className="btn-primary"
                                            disabled={!guide.availability}
                                            onClick={() => navigate('/book', { state: { guide: guide } })}
                                            style={{ padding: '12px 25px', borderRadius: '50px', background: guide.availability ? '#3498db' : '#bdc3c7', cursor: guide.availability ? 'pointer' : 'not-allowed', border: 'none', color: 'white', fontWeight: '700' }}
                                        >
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '100px 40px', background: 'white', borderRadius: '32px', boxShadow: '0 10px 30px rgba(0,0,0,0.02)', border: '1px dashed #e2e8f0' }}>
                        <div style={{ display: 'inline-flex', padding: '30px', borderRadius: '50%', background: '#f8fafc', marginBottom: '30px' }}>
                            <Search size={60} color="#cbd5e1" />
                        </div>
                        <h2 style={{ color: '#1e293b', marginBottom: '10px' }}>No guides found</h2>
                        <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>We couldn't find any tour guides matching your current search or language filter.</p>
                        <button onClick={() => { setSearchTerm(''); setFilterLanguage('All'); }} style={{ marginTop: '25px', padding: '12px 30px', borderRadius: '50px', background: 'transparent', border: '2px solid #3498db', color: '#3498db', fontWeight: '700', cursor: 'pointer' }}>Reset All Filters</button>
                    </div>
                )}
            </div>
            <style dangerouslySetInnerHTML={{
                __html: `
                .destination-card:hover { transform: translateY(-10px); }
            `}} />
        </div>
    );
};

export default TourGuides;
