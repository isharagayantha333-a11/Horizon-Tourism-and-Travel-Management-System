import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Calendar, Clock, XCircle, Star, MessageSquare, MapPin, Users, DollarSign, Activity } from 'lucide-react';
import '../styles/dashboard.css';
import { useAuth } from '../context/AuthContext';

const CustomerDashboard = ({ activeTab }) => {
    const { user } = useAuth();
    const [myBookings, setMyBookings] = useState([]);
    const [myReviews, setMyReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyBookings();
        fetchMyReviews();
    }, []);

    const fetchMyBookings = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/reservations');
            setMyBookings(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchMyReviews = async () => {
        try {
            const res = await axios.get('/api/feedback');
            const filtered = res.data.data.filter(f => {
                const fUserId = f.user?._id || f.user?.id || f.user;
                const currentUserId = user?._id || user?.id;
                return fUserId?.toString() === currentUserId?.toString();
            });
            setMyReviews(filtered);
        } catch (err) {
            console.error('Error fetching reviews:', err);
        }
    };

    const cancelBooking = async (id) => {
        if (window.confirm('Are you sure you want to cancel this booking?')) {
            try {
                await axios.put(`/api/reservations/${id}/cancel`);
                fetchMyBookings();
            } catch (err) {
                alert('Cancellation failed: ' + (err.response?.data?.error || 'Server error'));
            }
        }
    };

    const deleteReview = async (id) => {
        if (window.confirm('Remove this review permanently?')) {
            try {
                await axios.delete(`/api/feedback/${id}`);
                fetchMyReviews();
            } catch (err) {
                const message = err.response?.data?.error || err.message || 'Delete failed';
                alert(`Failed to delete review: ${message}`);
            }
        }
    };

    const renderContent = () => {
        if (loading) return (
            <div style={{ textAlign: 'center', padding: '100px', fontSize: '1.2rem', color: '#64748b' }}>
                <Activity className="spin-animation" size={48} style={{ marginBottom: '20px', color: '#2563eb' }} />
                <p>Loading your dashboard...</p>
            </div>
        );

        if (activeTab === 'Schedules') {
            return (
                <div className="customer-dashboard modern-vibrant-ui">
                    <div className="vibrant-header bg-gradient-purple">
                        <div className="header-glass-overlay"></div>
                        <div className="header-content">
                            <h2>My Shared Experiences</h2>
                            <p>Manage the feedback and ratings you've shared with our community.</p>
                        </div>
                    </div>

                    <div className="vibrant-stats-grid">
                        <div className="vibrant-stat-card review-stat-1 glow-purple">
                            <div className="stat-icon-wrap"><MessageSquare size={28} /></div>
                            <div className="stat-info">
                                <h3>{myReviews.length}</h3>
                                <p>Total Reviews</p>
                            </div>
                        </div>
                        <div className="vibrant-stat-card review-stat-2 glow-gold">
                            <div className="stat-icon-wrap"><Star size={28} /></div>
                            <div className="stat-info">
                                <h3>{(myReviews.reduce((acc, r) => acc + r.rating, 0) / (myReviews.length || 1)).toFixed(1)}</h3>
                                <p>Average Rating Given</p>
                            </div>
                        </div>
                    </div>

                    <div className="reviews-grid">
                        {myReviews.map(r => (
                            <div key={r._id} className="colorful-review-card glass-glow">
                                <button
                                    onClick={() => deleteReview(r._id)}
                                    className="delete-btn-glass"
                                    title="Delete Review"
                                >
                                    <XCircle size={18} />
                                </button>

                                <div className="review-residence gradient-text-purple">
                                    <MapPin size={16} /> {r.residence?.name || 'Platform Feedback'}
                                    <span style={{ fontSize: '0.7rem', opacity: 0.6, marginLeft: 'auto' }}>
                                        {r.residence?.location}
                                    </span>
                                </div>
                                <div className="review-rating-wrap">
                                    {[...Array(5)].map((_, idx) => (
                                        <Star key={idx} size={18} className={idx < r.rating ? "star-vibrant" : "star-dim"} />
                                    ))}
                                </div>
                                <div className="review-comment-box">
                                    <p>"{r.comment}"</p>
                                </div>
                                <div className="review-footer-info">
                                    <div className="bubble-tag-v2">
                                        <Clock size={12} /> {new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {myReviews.length === 0 && !loading && (
                        <div className="vibrant-empty-state">
                            <div className="empty-icon-wrap float-animation"><MessageSquare size={70} /></div>
                            <h3>No Reviews Yet</h3>
                            <p>Your ratings and feedback for accommodations will appear here.</p>
                        </div>
                    )}
                </div>
            );
        }

        return (
            <div className="customer-dashboard modern-vibrant-ui">
                <div className="vibrant-header bg-gradient-blue">
                    <div className="header-glass-overlay"></div>
                    <div className="header-content">
                        <h2>My Bookings</h2>
                        <p>Track and manage your upcoming reservations and past stays.</p>
                    </div>
                </div>

                <div className="vibrant-stats-grid">
                    <div className="vibrant-stat-card stat-active glow-blue">
                        <div className="stat-icon-wrap"><Activity size={28} /></div>
                        <div className="stat-info">
                            <h3>{myBookings.filter(b => b.status === 'Confirmed' || b.status === 'Pending').length}</h3>
                            <p>Active Stays</p>
                        </div>
                    </div>
                    <div className="vibrant-stat-card stat-cancelled glow-red">
                        <div className="stat-icon-wrap"><XCircle size={28} /></div>
                        <div className="stat-info">
                            <h3>{myBookings.filter(b => b.status === 'Cancelled').length}</h3>
                            <p>Cancelled Bookings</p>
                        </div>
                    </div>
                </div>

                <div className="bookings-grid">
                    {myBookings.map(b => (
                        <div key={b._id} className="colorful-booking-card">
                            <div className="card-top-accent"></div>
                            <div className="booking-header">
                                <div className="booking-title">
                                    <h3>{b.residence?.name || 'Accommodation'}</h3>
                                    <span className="location-pill"><MapPin size={12} /> {b.residence?.location || 'Location Info'}</span>
                                </div>
                                <div className={`vibrant-pill status-${b.status.toLowerCase()}`}>
                                    {b.status}
                                </div>
                            </div>

                            <div className="booking-details-colorful">
                                <div className="detail-row">
                                    <div className="icon-bubble date-bubble"><Calendar size={16} /></div>
                                    <div className="detail-content">
                                        <span className="label">Dates</span>
                                        <span className="value">{new Date(b.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – {new Date(b.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                    </div>
                                </div>
                                <div className="detail-row">
                                    <div className="icon-bubble guests-bubble"><Users size={16} /></div>
                                    <div className="detail-content">
                                        <span className="label">Guests</span>
                                        <span className="value">{b.guests} People</span>
                                    </div>
                                </div>
                                <div className="detail-row">
                                    <div className="icon-bubble amount-bubble"><DollarSign size={16} /></div>
                                    <div className="detail-content">
                                        <span className="label">Total Amount</span>
                                        <span className="value text-gradient-green">LKR {Number(b.totalPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="booking-footer">
                                {(b.status === 'Pending' || b.status === 'Confirmed') ? (
                                    <button className="vibrant-cancel-btn" onClick={() => cancelBooking(b._id)}>
                                        <XCircle size={18} /> Cancel Booking
                                    </button>
                                ) : (
                                    <div className="no-action-glass">No further actions available</div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {myBookings.length === 0 && !loading && (
                    <div className="vibrant-empty-state">
                        <div className="empty-icon-wrap float-animation"><Calendar size={70} /></div>
                        <h3>No Bookings Found</h3>
                        <p>You don't have any bookings yet. Start exploring our destinations and plan your next trip!</p>
                    </div>
                )}
            </div>
        );
    };

    return (
        <>
            {renderContent()}
            <style dangerouslySetInnerHTML={{
                __html: `
                .modern-vibrant-ui {
                    animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1);
                    color: #1e293b;
                }
                
                @keyframes slideUpFade {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @keyframes float {
                    0% { transform: translateY(0px) rotate(0deg); }
                    50% { transform: translateY(-10px) rotate(2deg); }
                    100% { transform: translateY(0px) rotate(0deg); }
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                .spin-animation { animation: spin 1s linear infinite; }
                .float-animation { animation: float 4s ease-in-out infinite; }

                /* Vivid Headers */
                .vibrant-header {
                    border-radius: 24px;
                    padding: 40px;
                    margin-bottom: 35px;
                    position: relative;
                    overflow: hidden;
                    color: white;
                    box-shadow: 0 15px 35px -10px rgba(0,0,0,0.2);
                }

                .bg-gradient-blue {
                    background: linear-gradient(135deg, #2563eb 0%, #4338ca 100%);
                }
                
                .bg-gradient-purple {
                    background: linear-gradient(135deg, #7c3aed 0%, #c026d3 100%);
                }

                .header-glass-overlay {
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: url('data:image/svg+xml;utf8,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noiseFilter)" opacity="0.05"/></svg>'),
                                 linear-gradient(120deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%);
                    pointer-events: none;
                }

                .header-content {
                    position: relative;
                    z-index: 2;
                }

                .vibrant-header h2 {
                    margin: 0;
                    font-size: 2.2rem;
                    font-weight: 800;
                    text-shadow: 0 2px 10px rgba(0,0,0,0.1);
                    letter-spacing: -0.5px;
                }

                .vibrant-header p {
                    margin: 0;
                    font-size: 1.1rem;
                    opacity: 0.9;
                    font-weight: 400;
                }

                /* Shiny Stats Cards */
                .vibrant-stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
                    gap: 24px;
                    margin-bottom: 35px;
                }

                .vibrant-stat-card {
                    display: flex;
                    align-items: center;
                    padding: 25px 30px;
                    border-radius: 20px;
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255,255,255,0.4);
                    transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }

                .glow-blue { box-shadow: 0 10px 30px -5px rgba(59, 130, 246, 0.15); }
                .glow-red { box-shadow: 0 10px 30px -5px rgba(239, 68, 68, 0.15); }
                .glow-purple { box-shadow: 0 10px 30px -5px rgba(168, 85, 247, 0.15); }
                .glow-gold { box-shadow: 0 10px 30px -5px rgba(245, 158, 11, 0.15); }

                .vibrant-stat-card:hover {
                    transform: translateY(-8px) scale(1.02);
                }
                .glow-blue:hover { box-shadow: 0 20px 40px -10px rgba(59, 130, 246, 0.3); }
                .glow-red:hover { box-shadow: 0 20px 40px -10px rgba(239, 68, 68, 0.3); }
                .glow-purple:hover { box-shadow: 0 20px 40px -10px rgba(168, 85, 247, 0.3); }
                .glow-gold:hover { box-shadow: 0 20px 40px -10px rgba(245, 158, 11, 0.3); }

                .stat-icon-wrap {
                    width: 64px;
                    height: 64px;
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-right: 24px;
                    color: white;
                    box-shadow: inset 0 2px 4px rgba(255,255,255,0.3);
                }

                .stat-active .stat-icon-wrap { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
                .stat-cancelled .stat-icon-wrap { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
                .review-stat-1 .stat-icon-wrap { background: linear-gradient(135deg, #a855f7 0%, #7e22ce 100%); }
                .review-stat-2 .stat-icon-wrap { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }

                .stat-info h3 {
                    margin: 0;
                    font-size: 2.2rem;
                    font-weight: 900;
                    color: #0f172a;
                    line-height: 1;
                }
                
                .stat-info p {
                    margin: 8px 0 0;
                    color: #64748b;
                    font-weight: 700;
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    letter-spacing: 1px;
                }

                /* Colorful Grids */
                .bookings-grid, .reviews-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
                    gap: 30px;
                }

                .colorful-booking-card {
                    background: rgba(255, 255, 255, 0.8);
                    backdrop-filter: blur(12px);
                    border-radius: 24px;
                    padding: 30px;
                    box-shadow: 0 10px 40px -10px rgba(0,0,0,0.08);
                    border: 1px solid rgba(255,255,255,0.8);
                    transition: all 0.4s ease;
                    display: flex;
                    flex-direction: column;
                    position: relative;
                    overflow: hidden;
                }

                .colorful-booking-card:hover { transform: translateY(-5px); box-shadow: 0 20px 50px -15px rgba(59, 130, 246, 0.2); background: white; }
                .card-top-accent { position: absolute; top: 0; left: 0; right: 0; height: 6px; background: linear-gradient(90deg, #3b82f6, #8b5cf6); opacity: 0.8; }
                .booking-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 25px; }
                .booking-title h3 { margin: 0 0 8px 0; font-size: 1.35rem; font-weight: 800; color: #1e293b; }
                .location-pill { display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; font-weight: 600; color: #6366f1; background: #e0e7ff; padding: 4px 10px; border-radius: 12px; }
                .vibrant-pill { padding: 6px 16px; border-radius: 12px; font-size: 0.8rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; box-shadow: 0 4px 10px rgba(0,0,0,0.05); }
                .status-confirmed, .status-active { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; }
                .status-pending { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; }
                .status-cancelled { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; }

                /* Vivid Details rows */
                .booking-details-colorful { background: #f8fafc; border-radius: 16px; padding: 20px; display: grid; gap: 16px; flex-grow: 1; margin-bottom: 24px; border: 1px dashed #e2e8f0; }
                .detail-row { display: flex; align-items: center; gap: 16px; }
                .icon-bubble { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; box-shadow: 0 4px 10px rgba(0,0,0,0.1); }
                .date-bubble { background: linear-gradient(135deg, #0ea5e9, #0284c7); }
                .guests-bubble { background: linear-gradient(135deg, #8b5cf6, #6d28d9); }
                .amount-bubble { background: linear-gradient(135deg, #10b981, #059669); }
                .detail-content { display: flex; flex-direction: column; }
                .detail-content .label { font-size: 0.75rem; color: #64748b; font-weight: 700; text-transform: uppercase; margin-bottom: 2px; letter-spacing: 0.5px; }
                .detail-content .value { font-size: 1rem; color: #0f172a; font-weight: 700; }
                .text-gradient-green { background: linear-gradient(135deg, #10b981, #059669); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 1.25rem !important; font-weight: 900 !important; }

                /* Action Buttons */
                .vibrant-cancel-btn { width: 100%; padding: 14px; border-radius: 14px; background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); color: #dc2626; border: none; font-weight: 800; font-size: 0.95rem; display: flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer; transition: all 0.3s; box-shadow: 0 4px 15px rgba(239, 68, 68, 0.1); }
                .vibrant-cancel-btn:hover { background: linear-gradient(135deg, #fecaca 0%, #fca5a5 100%); color: #b91c1c; transform: translateY(-2px); box-shadow: 0 8px 20px rgba(239, 68, 68, 0.2); }
                .no-action-glass { text-align: center; padding: 14px; font-size: 0.9rem; color: #94a3b8; background: rgba(241, 245, 249, 0.5); border-radius: 14px; font-weight: 600; border: 1px dashed #cbd5e1; }

                /* Enhanced Reviews Styles */
                .colorful-review-card { background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(12px); border-radius: 24px; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); position: relative; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); border: 1px solid rgba(255,255,255,0.8); }
                .glass-glow:hover { transform: translateY(-8px) scale(1.01); box-shadow: 0 25px 50px -12px rgba(124, 58, 237, 0.2); border-color: rgba(124, 58, 237, 0.3); }
                .delete-btn-glass { position: absolute; top: 15px; right: 15px; background: rgba(254, 226, 226, 0.6); border: none; color: #ef4444; cursor: pointer; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: all 0.3s; backdrop-filter: blur(4px); z-index: 5; }
                .delete-btn-glass:hover { background: #ef4444; color: white; transform: rotate(90deg); box-shadow: 0 0 20px rgba(239, 68, 68, 0.4); }
                .gradient-text-purple { background: linear-gradient(135deg, #7c3aed, #db2777); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-weight: 900; font-size: 1.2rem; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; }
                .review-rating-wrap { display: flex; gap: 4px; margin-bottom: 20px; }
                .star-vibrant { color: #f59e0b; fill: #f59e0b; filter: drop-shadow(0 2px 4px rgba(245, 158, 11, 0.3)); }
                .star-dim { color: #e2e8f0; fill: #f1f5f9; }
                .review-comment-box { background: #f8fafc; padding: 20px; border-radius: 20px; margin-bottom: 25px; border-left: 5px solid #7c3aed; position: relative; }
                .review-comment-box p { margin: 0; font-size: 1.05rem; color: #334155; line-height: 1.7; font-weight: 500; font-style: italic; }
                .review-footer-info { display: flex; align-items: center; justify-content: space-between; }
                .bubble-tag-v2 { display: inline-flex; align-items: center; gap: 6px; background: white; padding: 8px 16px; border-radius: 50px; font-size: 0.85rem; color: #64748b; font-weight: 700; box-shadow: 0 4px 10px rgba(0,0,0,0.03); }

                /* Empty States */
                .vibrant-empty-state { text-align: center; padding: 80px 20px; background: rgba(255,255,255,0.6); backdrop-filter: blur(10px); border-radius: 30px; border: 2px dashed #cbd5e1; margin-top: 30px; }
                .vibrant-empty-state .empty-icon-wrap { width: 120px; height: 120px; background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 25px; color: #0284c7; box-shadow: 0 15px 30px rgba(14, 165, 233, 0.2); }
                .vibrant-empty-state h3 { color: #0f172a; font-size: 1.8rem; font-weight: 800; margin-bottom: 12px; }
                .vibrant-empty-state p { color: #64748b; max-width: 400px; margin: 0 auto; line-height: 1.6; font-size: 1.05rem; }
            `}} />
        </>
    );
};

export default CustomerDashboard;
