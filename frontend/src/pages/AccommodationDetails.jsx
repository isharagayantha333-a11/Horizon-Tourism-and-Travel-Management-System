import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Wifi, Coffee, Wind, Tv, Shield, ArrowLeft, Calendar, Info, CheckCircle, Star, MessageSquare, Send, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AccommodationDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const [property, setProperty] = useState(location.state?.property || null);
    const [loading, setLoading] = useState(!property);
    const [feedbacks, setFeedbacks] = useState([]);
    const [newFeedback, setNewFeedback] = useState({ rating: 5, comment: '' });
    const [hoverRating, setHoverRating] = useState(0);

    useEffect(() => {
        if (!property) {
            fetchProperty();
        }
        fetchPropertyFeedback();

        // Auto-focus review form if requested via state
        if (location.state?.focusReview) {
            setTimeout(() => {
                const element = document.getElementById('property-review-form');
                if (element) element.scrollIntoView({ behavior: 'smooth' });
            }, 500);
        }
    }, [id, property, location.state]);

    const fetchProperty = async () => {
        try {
            const res = await axios.get(`/api/residences/${id}`);
            setProperty(res.data.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching property:', err);
            setLoading(false);
        }
    };

    const fetchPropertyFeedback = async () => {
        try {
            const res = await axios.get('/api/feedback');
            const ridStr = id?.toString();
            const rNameLower = property?.name?.toLowerCase().trim();

            // Use ultra-robust comparison for IDs
            const filtered = res.data.data.filter(f => {
                if (!f.residence) return false;

                // Try ID match
                const fRid = (typeof f.residence === 'object') ? f.residence._id : f.residence;
                if (fRid && fRid.toString() === ridStr) return true;

                // Fallback: Try Name match
                const fName = (typeof f.residence === 'object') ? f.residence.name : null;
                if (fName && rNameLower && fName.toLowerCase().trim() === rNameLower) return true;

                return false;
            });
            setFeedbacks(filtered);
        } catch (err) {
            console.error('Error fetching property feedback:', err);
        }
    };

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            localStorage.setItem('pendingFeedback', JSON.stringify({ ...newFeedback, residence: id }));
            alert('Please login to submit your review!');
            navigate('/login');
            return;
        }
        if (user.role !== 'Customer') {
            alert('Only customers can leave reviews.');
            return;
        }

        try {
            await axios.post('/api/feedback', { ...newFeedback, residence: id });
            alert('Thank you for your feedback!');
            setNewFeedback({ rating: 5, comment: '' });
            fetchPropertyFeedback();
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to submit feedback');
        }
    };

    if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '1.2rem', color: '#666' }}>Consulting Property Records...</div>;
    if (!property) return <div style={{ textAlign: 'center', padding: '100px' }}><h1>Property Not Found</h1><button onClick={() => navigate('/')}>Back Home</button></div>;

    const amenitiesMap = {
        'Wifi': <Wifi size={20} />,
        'Breakfast': <Coffee size={20} />,
        'AC': <Wind size={20} />,
        'TV': <Tv size={20} />,
        'Security': <Shield size={20} />
    };

    const avgRating = feedbacks.length > 0
        ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)
        : 0;

    return (
        <div style={{ background: '#fcfdfe', minHeight: '100vh', padding: '120px 20px 80px' }}>
            <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                <button
                    onClick={() => navigate(-1)}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none',
                        color: '#666', cursor: 'pointer', marginBottom: '30px', fontWeight: '600', fontSize: '1rem'
                    }}
                >
                    <ArrowLeft size={18} /> Back to explore
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '50px', alignItems: 'start' }}>
                    {/* Left Side: Images & Info */}
                    <div>
                        <div style={{
                            height: '500px', borderRadius: '30px', overflow: 'hidden', marginBottom: '40px',
                            boxShadow: '0 20px 50px rgba(0,0,0,0.1)', position: 'relative'
                        }}>
                            <img
                                src={property.image && property.image !== 'no-photo.jpg' ? property.image : (property.type === 'Hotel' ? 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200' : 'https://images.unsplash.com/photo-1544124499-58912cbddaad?auto=format&fit=crop&w=1200')}
                                alt={property.name}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <div style={{
                                position: 'absolute', top: '25px', right: '25px',
                                background: property.availability ? '#2ecc71' : '#e74c3c',
                                color: 'white', padding: '8px 20px', borderRadius: '50px', fontWeight: '800', fontSize: '0.9rem',
                                boxShadow: '0 5px 15px rgba(0,0,0,0.2)'
                            }}>
                                {property.availability ? 'AVAILABLE NOW' : 'FULLY BOOKED'}
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                            <div style={{ display: 'flex', gap: '10px', color: '#3498db' }}>
                                <span style={{ background: '#ebf5ff', padding: '5px 15px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '700' }}>{property.type.toUpperCase()}</span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.9rem', fontWeight: '600' }}><MapPin size={16} /> {property.location}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'white', padding: '10px 18px', borderRadius: '15px', boxShadow: '0 8px 20px rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', gap: '2px', marginRight: '5px' }}>
                                    {[...Array(5)].map((_, idx) => (
                                        <Star
                                            key={idx}
                                            fill={idx < Math.round(avgRating) ? "#f1c40f" : "none"}
                                            color={idx < Math.round(avgRating) ? "#f1c40f" : "#ddd"}
                                            size={16}
                                        />
                                    ))}
                                </div>
                                <span style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1a2a3a' }}>{avgRating > 0 ? avgRating : 'New'}</span>
                                <span style={{ color: '#aaa', fontSize: '0.9rem', fontWeight: '600' }}>({feedbacks.length} reviews)</span>
                            </div>
                        </div>

                        <h1 style={{ fontSize: '3rem', color: '#1a2a3a', marginBottom: '25px', lineHeight: '1.2' }}>{property.name}</h1>

                        <div style={{ borderTop: '2px solid #f0f0f0', paddingTop: '30px', marginBottom: '40px' }}>
                            <h3 style={{ fontSize: '1.4rem', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}><Info size={20} color="#3498db" /> About this Property</h3>
                            <p style={{ color: '#555', lineHeight: '1.8', fontSize: '1.1rem' }}>
                                {property.description || "Experience the pinnacle of hospitality at this magnificent property. Located in the heart of Sri Lanka, it offers a perfect blend of modern comfort and cultural charm. Our dedicated team ensures every guest feels at home, providing world-class services and an unforgettable stay."}
                            </p>
                        </div>

                        <div style={{ marginBottom: '60px' }}>
                            <h3 style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Premium Amenities</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '15px' }}>
                                {(property.amenities?.length > 0 ? property.amenities : ['Wifi', 'Breakfast', 'AC', 'Security']).map((item, idx) => (
                                    <div key={idx} style={{
                                        display: 'flex', alignItems: 'center', gap: '12px', padding: '15px',
                                        background: 'white', borderRadius: '15px', border: '1px solid #f0f0f0'
                                    }}>
                                        <div style={{ color: '#3498db' }}>{amenitiesMap[item] || <CheckCircle size={18} />}</div>
                                        <span style={{ fontWeight: '600', color: '#444' }}>{item}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Property Specific Reviews */}
                        <div style={{ borderTop: '2px solid #f0f0f0', paddingTop: '50px' }}>
                            <h2 style={{ fontSize: '2rem', color: '#1a2a3a', marginBottom: '40px' }}>Experience of Other Travelers</h2>

                            <div style={{ marginBottom: '50px' }}>
                                {feedbacks.length > 0 ? feedbacks.map((f, i) => (
                                    <div key={i} style={{ background: 'white', padding: '25px', borderRadius: '20px', border: '1px solid #f0f0f0', marginBottom: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#ebf5ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3498db', fontWeight: '800' }}>
                                                    {(f.user?.name || 'A')[0]}
                                                </div>
                                                <div>
                                                    <h4 style={{ margin: 0, fontSize: '1rem' }}>{f.user?.name || 'Verified Guest'}</h4>
                                                    <div style={{ display: 'flex', gap: '2px' }}>
                                                        {[...Array(5)].map((_, idx) => (
                                                            <Star key={idx} size={12} fill={idx < f.rating ? "#f1c40f" : "none"} color={idx < f.rating ? "#f1c40f" : "#ddd"} />
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <span style={{ fontSize: '0.8rem', color: '#aaa' }}>{new Date(f.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p style={{ color: '#555', fontStyle: 'italic', lineHeight: '1.7' }}>
                                            {f.comment ? `"${f.comment}"` : "Rated this stay"}
                                        </p>
                                    </div>
                                )) : (
                                    <div style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>
                                        <MessageSquare size={40} style={{ opacity: 0.2, marginBottom: '10px' }} />
                                        <p>No reviews yet for this property. Be the first to share your experience!</p>
                                    </div>
                                )}
                            </div>

                            {/* Internal Review Form */}
                            <div id="property-review-form" style={{ background: '#f8f9fa', padding: '40px', borderRadius: '24px' }}>
                                <h3 style={{ fontSize: '1.4rem', marginBottom: '30px', textAlign: 'center' }}>Rate Your Stay</h3>
                                <form onSubmit={handleFeedbackSubmit}>
                                    <div style={{ marginBottom: '25px', textAlign: 'center' }}>
                                        <label style={{ display: 'block', marginBottom: '15px', fontWeight: '600' }}>How was your experience?</label>
                                        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                                            {[...Array(5)].map((_, idx) => {
                                                const starValue = idx + 1;
                                                return (
                                                    <Star
                                                        key={idx}
                                                        size={32}
                                                        style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                                                        fill={(hoverRating || newFeedback.rating) >= starValue ? "#f1c40f" : "none"}
                                                        color={(hoverRating || newFeedback.rating) >= starValue ? "#f1c40f" : "#ddd"}
                                                        onMouseEnter={() => setHoverRating(starValue)}
                                                        onMouseLeave={() => setHoverRating(0)}
                                                        onClick={() => setNewFeedback({ ...newFeedback, rating: starValue })}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <div style={{ marginBottom: '25px' }}>
                                        <textarea
                                            placeholder="Write your review here... (Optional)"
                                            value={newFeedback.comment}
                                            onChange={(e) => setNewFeedback({ ...newFeedback, comment: e.target.value })}
                                            style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #ddd', minHeight: '100px', fontSize: '1rem' }}
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        style={{ width: '100%', padding: '15px', borderRadius: '50px', background: '#3498db', color: 'white', border: 'none', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}
                                    >
                                        <Send size={18} /> Submit Review
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Right Side: Booking Card */}
                    <div style={{ position: 'sticky', top: '120px' }}>
                        <div style={{
                            background: '#1a2a3a', color: 'white', padding: '40px', borderRadius: '30px',
                            boxShadow: '0 30px 60px rgba(0,0,0,0.15)'
                        }}>
                            <div style={{ marginBottom: '30px' }}>
                                <span style={{ fontSize: '1rem', opacity: 0.7 }}>Starting from</span>
                                <div style={{ fontSize: '3rem', fontWeight: '800', color: '#2ecc71' }}>LKR {Number(property.pricePerNight || property.price || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}<span style={{ fontSize: '1rem', color: 'white', opacity: 0.5 }}>/night</span></div>
                            </div>

                            <ul style={{ listStyle: 'none', padding: 0, marginBottom: '40px' }}>
                                <li style={{ display: 'flex', gap: '12px', marginBottom: '15px', alignItems: 'center' }}>
                                    <CheckCircle size={18} color="#2ecc71" /> <span>Free cancellation 24h before</span>
                                </li>
                                <li style={{ display: 'flex', gap: '12px', marginBottom: '15px', alignItems: 'center' }}>
                                    <CheckCircle size={18} color="#2ecc71" /> <span>No hidden service fees</span>
                                </li>
                                <li style={{ display: 'flex', gap: '12px', marginBottom: '15px', alignItems: 'center' }}>
                                    <CheckCircle size={18} color="#2ecc71" /> <span>Instant confirmation</span>
                                </li>
                            </ul>

                            <button
                                onClick={() => navigate('/book', { state: { property } })}
                                disabled={!property.availability}
                                style={{
                                    width: '100%', padding: '20px', borderRadius: '15px',
                                    background: property.availability ? 'linear-gradient(45deg, #2ecc71, #27ae60)' : '#bdc3c7',
                                    color: 'white', border: 'none', fontWeight: '800', fontSize: '1.2rem',
                                    cursor: property.availability ? 'pointer' : 'not-allowed',
                                    transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                                }}
                            >
                                <Calendar size={22} /> {property.availability ? 'Reserve This Stay' : 'Fully Booked'}
                            </button>

                            <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', opacity: 0.6 }}>
                                You won't be charged yet. We only need your details to secure the reservation.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AccommodationDetails;
