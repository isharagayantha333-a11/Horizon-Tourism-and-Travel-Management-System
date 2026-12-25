import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Trash2, Star, MessageSquare, TrendingUp, HandHeart, Plus, X, Edit2, User, Mail, ShieldCheck, Video } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { useAuth } from '../context/AuthContext';

const FeedbackDashboard = ({ activeTab }) => {
    const { user } = useAuth();
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterProperty, setFilterProperty] = useState('All');
    const [reels, setReels] = useState([]);
    const [isReelModalOpen, setIsReelModalOpen] = useState(false);
    const [reelFormData, setReelFormData] = useState({ video: null, description: '' });
    const [isUploading, setIsUploading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingReelId, setEditingReelId] = useState(null);
    const [formErrors, setFormErrors] = useState({ video: null, description: null });

    useEffect(() => {
        fetchFeedback();
        fetchReels();
    }, []);

    const fetchReels = async () => {
        try {
            const res = await axios.get('/api/reels');
            setReels(res.data.data);
        } catch (err) {
            console.error('Error fetching reels:', err);
        }
    };

    const fetchFeedback = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/feedback');
            setFeedbacks(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this review from the platform?')) {
            try {
                await axios.delete(`/api/feedback/${id}`);
                fetchFeedback();
            } catch (err) {
                const message = err.response?.data?.error || err.message || 'Delete failed';
                alert(`Delete failed: ${message}`);
            }
        }
    };

    const handleReelSubmit = async (e) => {
        e.preventDefault();
        
        // Final sanity check before submitting to ensure description isn't just empty spaces
        if (!reelFormData.description || reelFormData.description.trim() === '') {
            setFormErrors(prev => ({...prev, description: 'Description is required.'}));
            return;
        }
        
        if (isEditing && !editingReelId) {
            alert('Error: Reel ID missing for update.');
            return;
        }

        try {
            setIsUploading(true);
            const formData = new FormData();
            formData.append('video', reelFormData.video);
            formData.append('description', reelFormData.description);

            // Use relative URL to leverage Vite proxy
            const url = isEditing 
                ? `/api/reels/${editingReelId}`
                : '/api/reels';
            
            const method = isEditing ? 'put' : 'post';

            await axios[method](url, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                timeout: 300000 // 5 minutes timeout
            });
            setIsReelModalOpen(false);
            setReelFormData({ video: null, description: '' });
            setIsEditing(false);
            setEditingReelId(null);
            setFormErrors({ video: null, description: null });
            fetchReels();
            alert(`Reel ${isEditing ? 'updated' : 'added'} successfully!`);
        } catch (err) {
            console.error('FULL UPLOAD ERROR:', err);
            let errorMsg = 'Failed to add reel';
            
            if (err.response) {
                // Server responded with non-2xx code
                errorMsg = err.response.data?.error || err.response.data?.message || `Server Error (${err.response.status})`;
            } else if (err.request) {
                // Request made but no response received
                errorMsg = 'No response from server. The file might be too large or the connection timed out.';
            } else {
                // Something else happened
                errorMsg = err.message;
            }
            
            alert(`Error: ${errorMsg}`);
        } finally {
            setIsUploading(false);
        }
    };

    const handleDeleteReel = async (id) => {
        if (window.confirm('Are you sure you want to delete this reel?')) {
            try {
                await axios.delete(`/api/reels/${id}`);
                fetchReels();
            } catch (err) {
                alert(`Delete failed: ${err.response?.data?.error || err.message}`);
            }
        }
    };

    const handleEditReel = (reel) => {
        setReelFormData({ video: null, description: reel.description });
        setIsEditing(true);
        setEditingReelId(reel._id);
        setFormErrors({ video: null, description: null });
        setIsReelModalOpen(true);
    };

    const avgRating = feedbacks.length > 0
        ? (feedbacks.reduce((acc, f) => acc + f.rating, 0) / feedbacks.length).toFixed(1)
        : 0;

    // Prepare data for Analytics
    const ratingDist = [
        { name: '5 Stars', count: feedbacks.filter(f => f.rating === 5).length, color: '#10b981' },
        { name: '4 Stars', count: feedbacks.filter(f => f.rating === 4).length, color: '#34d399' },
        { name: '3 Stars', count: feedbacks.filter(f => f.rating === 3).length, color: '#fbbf24' },
        { name: '2 Stars', count: feedbacks.filter(f => f.rating === 2).length, color: '#f97316' },
        { name: '1 Star', count: feedbacks.filter(f => f.rating === 1).length, color: '#ef4444' },
    ];

    if (activeTab === 'Profile') {
        return (
            <div className="professional-ui">

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
                    {/* Personal Details Card */}
                    <div className="pro-container" style={{ padding: '40px' }}>
                        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                            <div style={{ 
                                width: '100px', height: '100px', borderRadius: '30px', 
                                background: 'linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)', 
                                margin: '0 auto 15px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', fontSize: '2.5rem', fontWeight: '800',
                                boxShadow: '0 15px 30px rgba(124, 58, 237, 0.2)'
                            }}>
                                {user?.name ? user.name[0].toUpperCase() : <User size={40} />}
                            </div>
                            <h3 style={{ margin: 0, fontSize: '1.8rem', color: '#0f172a' }}>{user?.name || 'Manager'}</h3>
                            <span style={{ 
                                padding: '4px 12px', background: '#f5f3ff', color: '#7c3aed', 
                                borderRadius: '8px', fontSize: '0.8rem', fontWeight: '800', textTransform: 'uppercase' 
                            }}>{user?.role}</span>
                        </div>

                        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '25px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                                <div style={{ padding: '10px', background: '#eff6ff', borderRadius: '12px', color: '#2563eb' }}>
                                    <Mail size={20} />
                                </div>
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Email Address</p>
                                    <p style={{ margin: 0, color: '#1e293b', fontWeight: '600' }}>{user?.email}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
                                <div style={{ padding: '10px', background: '#f0fdf4', borderRadius: '12px', color: '#16a34a' }}>
                                    <ShieldCheck size={20} />
                                </div>
                                <div>
                                    <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8', fontWeight: '700', textTransform: 'uppercase' }}>Account Status</p>
                                    <p style={{ margin: 0, color: '#1e293b', fontWeight: '600' }}>Active & Verified</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Work Summary Card */}
                    <div className="pro-container" style={{ padding: '40px' }}>
                        <div className="pro-container-header" style={{ marginBottom: '30px' }}>
                            <TrendingUp size={24} color="#7c3aed" />
                            <h3 style={{ margin: 0 }}>Professional Summary</h3>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div style={{ 
                                padding: '25px', background: '#f8fafc', borderRadius: '24px', 
                                textAlign: 'center', border: '1px solid #e2e8f0' 
                            }}>
                                <div style={{ color: '#3b82f6', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}>
                                    <MessageSquare size={32} />
                                </div>
                                <h4 style={{ margin: '0 0 5px 0', fontSize: '2rem', color: '#0f172a' }}>{feedbacks.length}</h4>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: '700' }}>REVIEWS MANAGED</p>
                            </div>
                            <div style={{ 
                                padding: '25px', background: '#f8fafc', borderRadius: '24px', 
                                textAlign: 'center', border: '1px solid #e2e8f0' 
                            }}>
                                <div style={{ color: '#10b981', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}>
                                    <Video size={32} />
                                </div>
                                <h4 style={{ margin: '0 0 5px 0', fontSize: '2rem', color: '#0f172a' }}>{reels.length}</h4>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: '700' }}>ADVENTURE REELS</p>
                            </div>
                        </div>

                        <div style={{ 
                            marginTop: '30px', padding: '20px', background: 'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)', 
                            borderRadius: '20px', color: 'white', display: 'flex', alignItems: 'center', gap: '15px' 
                        }}>
                            <div style={{ padding: '10px', background: 'rgba(255,255,255,0.2)', borderRadius: '12px' }}>
                                <Star size={24} fill="white" />
                            </div>
                            <div>
                                <h4 style={{ margin: 0, fontSize: '1rem' }}>Customer Excellence Lead</h4>
                                <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.9 }}>You are maintaining a 4.5+ average rating!</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (activeTab === 'Analytics') {
        return (
            <div className="professional-ui">

                <div className="stats-grid-pro">
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-blue-pro" style={{ fontSize: '1.5rem', fontWeight: '800' }}>
                            {avgRating} <Star size={18} fill="#3b82f6" />
                        </div>
                        <div className="stat-info-pro">
                            <h3>Average Score</h3>
                            <p>Global Target: 4.5</p>
                        </div>
                    </div>
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-green-pro">
                            <HandHeart size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>{feedbacks.filter(f => f.rating >= 4).length}</h3>
                            <p>Positive Reviews</p>
                        </div>
                    </div>
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-red-pro">
                            <MessageSquare size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>{feedbacks.filter(f => f.rating <= 2).length}</h3>
                            <p>Critical Feedback</p>
                        </div>
                    </div>
                </div>

                <div className="pro-container" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                    <div className="pro-container-header">
                        <TrendingUp size={24} color="#f59e0b" />
                        <h2>Ratings Distribution</h2>
                    </div>
                    <div style={{ height: '350px', width: '100%', padding: '0 20px 20px 20px', marginTop: '10px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={ratingDist}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} allowDecimals={false} />
                                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                                <Bar dataKey="count" radius={[10, 10, 0, 0]} barSize={50}>
                                    {ratingDist.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="professional-ui">
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
                <select
                    value={filterProperty}
                    onChange={(e) => setFilterProperty(e.target.value)}
                    style={{ padding: '10px 18px', borderRadius: '12px', border: '1.5px solid #e2e8f0', outline: 'none', background: '#fff', color: '#0f172a', fontWeight: '600', fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                >
                    <option value="All">All Properties</option>
                    <option value="General">General Platform</option>
                    {[...new Set(feedbacks.filter(f => f.residence).map(f => f.residence.name))].map(name => (
                        <option key={name} value={name}>{name}</option>
                    ))}
                </select>
                <button
                    onClick={() => {
                        setReelFormData({ video: null, description: '' });
                        setFormErrors({ video: null, description: null });
                        setIsEditing(false);
                        setEditingReelId(null);
                        setIsReelModalOpen(true);
                    }}
                    style={{ padding: '10px 22px', borderRadius: '12px', border: 'none', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#fff', fontWeight: '700', fontSize: '0.95rem', cursor: 'pointer', boxShadow: '0 4px 14px rgba(16,185,129,0.25)', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <Plus size={18} /> Add Reel
                </button>
            </div>

            <div className="stats-grid-pro">
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-blue-pro">
                        <MessageSquare size={28} />
                    </div>
                    <div className="stat-info-pro">
                        <h3>{feedbacks.length}</h3>
                        <p>Total Reviews</p>
                    </div>
                </div>
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-orange-pro">
                        <Star size={28} fill="#f59e0b" />
                    </div>
                    <div className="stat-info-pro">
                        <h3>{avgRating}</h3>
                        <p>Platform Satisfaction</p>
                    </div>
                </div>
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-green-pro">
                        <TrendingUp size={28} />
                    </div>
                    <div className="stat-info-pro">
                        <h3>{feedbacks.length > 0 ? ((feedbacks.filter(f => f.rating >= 4).length / feedbacks.length) * 100).toFixed(0) : 0}%</h3>
                        <p>Positive Sentiment</p>
                    </div>
                </div>
            </div>

            <div className="pro-container" style={{ marginBottom: '40px', padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ padding: '10px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', color: '#10b981' }}>
                            <TrendingUp size={24} />
                        </div>
                        <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#0f172a' }}>Adventure Reels Management</h2>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                    {reels.map((reel) => (
                        <div key={reel._id} style={{ background: '#f8fafc', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e2e8f0', position: 'relative' }}>
                            <div style={{ position: 'relative', paddingTop: '100%', background: '#000' }}>
                                <video
                                    src={reel.videoUrl}
                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '8px' }}>
                                    <button 
                                        onClick={() => handleEditReel(reel)}
                                        style={{ background: 'white', border: 'none', color: '#3b82f6', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                        title="Edit Reel"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteReel(reel._id)}
                                        style={{ background: 'white', border: 'none', color: '#ef4444', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                                        title="Delete Reel"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                            <div style={{ padding: '15px' }}>
                                <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                    {reel.description}
                                </p>
                            </div>
                        </div>
                    ))}
                    {reels.length === 0 && (
                        <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                            No reels found. Start by adding one!
                        </div>
                    )}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                {feedbacks
                    .filter(f => {
                        if (filterProperty === 'All') return true;
                        if (filterProperty === 'General') return !f.residence;

                        // Robust filtering for property name
                        const filterNameLower = filterProperty.toLowerCase().trim();
                        const residenceNameLower = f.residence?.name?.toLowerCase().trim();

                        return residenceNameLower === filterNameLower;
                    })
                    .map(f => (
                        <div key={f._id} className="pro-container" style={{ padding: '30px', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '6px', background: `linear-gradient(90deg, ${f.rating >= 4 ? '#10b981' : f.rating === 3 ? '#f59e0b' : '#ef4444'} 0%, transparent 100%)` }}></div>
                            <button
                                onClick={() => handleDelete(f._id)}
                                style={{ position: 'absolute', top: '25px', right: '25px', background: 'rgba(239, 68, 68, 0.1)', border: 'none', color: '#ef4444', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.3s' }}
                                title="Remove Review"
                                onMouseEnter={(e) => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.transform = 'scale(1.1)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.transform = 'scale(1)'; }}
                            >
                                <Trash2 size={18} />
                            </button>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <div style={{ width: '50px', height: '50px', borderRadius: '16px', background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.4rem', boxShadow: '0 4px 10px rgba(37, 99, 235, 0.1)' }}>
                                        {(f.user?.name || 'A')[0].toUpperCase()}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '800', fontSize: '1.2rem', color: '#0f172a' }}>{f.user?.name || 'Anonymous Guest'}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '500' }}>Verified Customer</div>
                                    </div>
                                </div>
                            </div>

                            {f.residence && (
                                <div style={{ marginBottom: '20px', padding: '12px 16px', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                                    <div style={{ fontWeight: '800', fontSize: '0.95rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Star size={14} fill="#10b981" /> {f.residence.name}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>{f.residence.location}</div>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '4px', marginBottom: '15px' }}>
                                {[...Array(5)].map((_, idx) => (
                                    <Star key={idx} size={18} fill={idx < f.rating ? "#f59e0b" : "none"} color={idx < f.rating ? "#f59e0b" : "#cbd5e1"} />
                                ))}
                            </div>

                            <p style={{ color: '#334155', fontStyle: 'italic', lineHeight: '1.8', fontSize: '1.05rem', margin: '20px 0', paddingLeft: '15px', borderLeft: '4px solid #e2e8f0' }}>
                                {f.comment ? `"${f.comment}"` : "Submitted rating gracefully without extra comments."}
                            </p>

                            <div style={{ marginTop: '25px', paddingTop: '15px', borderTop: '1px solid #f1f5f9', fontSize: '0.85rem', color: '#94a3b8', display: 'flex', justifyContent: 'space-between', fontWeight: '500' }}>
                                <span>Horizon Connect</span>
                                <span>{new Date(f.createdAt || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                        </div>
                    ))}
            </div>

            {
                feedbacks.length === 0 && !loading && (
                    <div className="pro-container" style={{ textAlign: 'center', padding: '100px 40px', marginTop: '40px' }}>
                        <MessageSquare size={80} style={{ color: '#cbd5e1', marginBottom: '25px', display: 'inline-block' }} />
                        <h3 style={{ color: '#475569', fontSize: '1.5rem', marginBottom: '10px' }}>No reviews have been posted yet.</h3>
                        <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>Fresh reviews from the landing page will appear here instantly in real-time.</p>
                    </div>
                )
            }
            {
                isReelModalOpen && (
                    <div className="modal-overlay">
                        <div className="modal-content-pro" style={{ background: '#fff', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', padding: '30px' }}>
                            <div className="modal-header-pro" style={{ marginBottom: '25px', borderBottom: '1px dashed #cbd5e1', paddingBottom: '15px', display: 'flex', justifyContent: 'space-between' }}>
                                <h3 style={{ margin: 0, fontSize: '1.4rem', color: '#0f172a' }}>{isEditing ? 'Edit Reel' : 'Add New Reel'}</h3>
                                <button onClick={() => { setIsReelModalOpen(false); setIsEditing(false); setEditingReelId(null); }} style={{ background: '#f1f5f9', width: '36px', height: '36px', borderRadius: '50%', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                    <X size={20} color="#64748b" />
                                </button>
                            </div>
                            <form onSubmit={handleReelSubmit}>
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Video File (Desktop)</label>
                                    <input
                                        type="file"
                                        accept="video/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                // ========================================== //
                                                //       🟢 VALIDATION PART: VIDEO FILE       //
                                                // ========================================== //
                                                // Ensure video file does not exceed 15 Megabytes
                                                const maxSize = 15 * 1024 * 1024; // 15 MB in bytes
                                                if (file.size > maxSize) {
                                                    setFormErrors(prev => ({...prev, video: `File size exceeds 15MB limit. Your file is ${(file.size / (1024 * 1024)).toFixed(1)}MB.`}));
                                                    setReelFormData({ ...reelFormData, video: null });
                                                    e.target.value = null; // Clear the input so user must pick again
                                                } else {
                                                    setFormErrors(prev => ({...prev, video: null}));
                                                    setReelFormData({ ...reelFormData, video: file });
                                                }
                                                // ========================================== //
                                            } else {
                                                setReelFormData({ ...reelFormData, video: null });
                                            }
                                        }}
                                        style={{ width: '100%', padding: '12px 14px', borderRadius: '12px', border: `2px dashed ${formErrors.video ? '#ef4444' : '#cbd5e1'}`, outline: 'none' }}
                                        required={!isEditing}
                                    />
                                    {formErrors.video && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: '600' }}>⚠️ {formErrors.video}</span>}
                                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '5px' }}>{isEditing ? 'Leave empty to keep existing video.' : 'Supported: .mp4, .mov, .webm (Max 15MB)'}</p>
                                </div>
                                <div style={{ marginBottom: '30px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Description</label>
                                    <textarea
                                        value={reelFormData.description}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setReelFormData({ ...reelFormData, description: val });
                                            
                                            // ========================================== //
                                            //     🟢 VALIDATION PART: DESCRIPTION        //
                                            // ========================================== //
                                            // Ensure description is compulsory and not just empty spaces
                                            if (!val || val.trim() === '') {
                                                setFormErrors(prev => ({...prev, description: 'Description is entirely compulsory and cannot be empty.'}));
                                            } else {
                                                setFormErrors(prev => ({...prev, description: null}));
                                            }
                                            // ========================================== //
                                        }}
                                        placeholder="Short description for the reel"
                                        style={{ width: '100%', padding: '12px 14px', borderRadius: '12px', border: `1px solid ${formErrors.description ? '#ef4444' : '#cbd5e1'}`, minHeight: '100px' }}
                                        required
                                    />
                                    {formErrors.description && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: '600' }}>⚠️ {formErrors.description}</span>}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                                    <button type="button" onClick={() => setIsReelModalOpen(false)} disabled={isUploading} style={{ background: '#f1f5f9', color: '#64748b', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', opacity: isUploading ? 0.5 : 1 }}>Cancel</button>
                                    <button type="submit" disabled={isUploading} style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)', opacity: isUploading ? 0.7 : 1 }}>
                                        {isUploading ? 'Uploading...' : (isEditing ? 'Update Reel' : 'Add Reel')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div>
    );
};

export default FeedbackDashboard;
