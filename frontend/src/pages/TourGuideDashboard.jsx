import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, Search, TrendingUp, BarChart3, PieChart as PieIcon, Calendar as CalendarIcon, Users, CheckCircle } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { User, Mail, ShieldCheck, Video, MapPin, Award } from 'lucide-react';
import '../styles/dashboard.css';

const TourGuideDashboard = ({ activeTab }) => {
    const { user } = useAuth();
    const [guides, setGuides] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGuide, setEditingGuide] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        languages: '',
        experience: '',
        pricePerDay: '',
        phone: '',
        email: '',
        availability: true,
        description: ''
    });
    const [errors, setErrors] = useState({});
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');

    // Filtering State
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');

    const fetchGuides = async () => {
        try {
            const res = await axios.get('/api/tourguides');
            setGuides(res.data.data);
        } catch (err) {
            console.error(err);
        }
    };

    // --- FILTERING LOGIC ---
    const filteredGuides = guides.filter(g => {
        const matchesSearch = 
            g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            g.languages.some(lang => lang.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (g.email && g.email.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesStatus = filterStatus === 'All' || 
            (filterStatus === 'Available' && g.availability) ||
            (filterStatus === 'Booked' && !g.availability);

        return matchesSearch && matchesStatus;
    });

    useEffect(() => {
        fetchGuides();
        if (activeTab === 'Analytics' || activeTab === 'Schedules') {
            fetchReservations();
        }
    }, [activeTab]);

    const fetchReservations = async () => {
        try {
            const res = await axios.get('/api/reservations');
            // Filter only guide reservations
            const guideBookings = res.data.data.filter(r => r.tourGuide);
            setReservations(guideBookings);
        } catch (err) {
            console.error('Error fetching reservations:', err);
        }
    };

    // --- VALIDATION RULES FOR TOUR GUIDE FORM ---
    const validateField = (name, value) => {
        let error = "";
        switch (name) {
            case "name":
                // No numbers in name
                if (!value.trim()) error = "Name is required";
                else if (/\d/.test(value)) error = "Name cannot contain numbers";
                break;
            case "phone":
                // Exactly 10 digits
                if (!value.trim()) error = "Phone number is required";
                else if (!/^\d{10}$/.test(value)) error = "Must be exactly 10 digits";
                break;
            case "email":
                // Valid email structure
                if (!value.trim()) error = "Email is required";
                else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Invalid email format";
                break;
            case "experience":
                // Experience must be > 0
                if (!value) error = "Experience is required";
                else if (Number(value) <= 0) error = "Must be greater than zero";
                break;
            case "pricePerDay":
                // Price must be in strict double format (e.g. 50.00)
                if (!value) error = "Price is required";
                else if (!/^\d+\.\d{2}$/.test(value)) error = "Price MUST be in double format (e.g. 50.00)";
                else if (Number(value) < 0) error = "Price cannot be negative";
                break;
            case "languages":
                if (!value.trim()) error = "Languages are required";
                break;
            default:
                break;
        }
        return error;
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        
        if (type === 'file') {
            const file = files[0];
            setSelectedFile(file);
            if (file) {
                const reader = new FileReader();
                reader.onloadend = () => setPreviewUrl(reader.result);
                reader.readAsDataURL(file);
            }
            return;
        }

        let newValue = type === 'checkbox' ? checked : value;
        if (name === 'phone' || name === 'experience') {
            // Numbers only - block symbols like '-' or '.'
            newValue = value.replace(/\D/g, '');
        } else if (name === 'pricePerDay') {
            // Numbers and decimal only - block letters and other symbols
            newValue = value.replace(/[^0-9.]/g, '');
            // Ensure only one decimal point
            const parts = newValue.split('.');
            if (parts.length > 2) {
                newValue = parts[0] + '.' + parts.slice(1).join('');
            }
        } else if (name === 'name') {
            newValue = value.replace(/[^A-Za-z\s]/g, '');
        }

        setFormData({
            ...formData,
            [name]: newValue
        });

        if (type !== 'checkbox') {
            const error = validateField(name, newValue);
            setErrors(prev => ({ ...prev, [name]: error }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Final validation check
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            if (key !== 'availability' && key !== 'description') {
                const error = validateField(key, formData[key]);
                if (error) newErrors[key] = error;
            }
        });

        if (Object.values(newErrors).some(err => err)) {
            setErrors(newErrors);
            alert("Please fix the validation errors before submitting.");
            return;
        }
        const data = new FormData();
        data.append('name', formData.name);
        data.append('languages', JSON.stringify(formData.languages.split(',').map(lang => lang.trim())));
        data.append('experience', formData.experience);
        data.append('pricePerDay', formData.pricePerDay);
        data.append('phone', formData.phone);
        data.append('email', formData.email);
        data.append('availability', formData.availability);
        data.append('description', formData.description || '');
        
        if (selectedFile) {
            data.append('image', selectedFile);
        }

        if (editingGuide) {
            try {
                await axios.put(`/api/tourguides/${editingGuide._id}`, data);
                fetchGuides();
                closeModal();
                alert('Tour guide updated successfully!');
            } catch (err) {
                alert(err.response?.data?.error || 'Error updating guide');
            }
        } else {
            try {
                await axios.post('/api/tourguides', data);
                fetchGuides();
                closeModal();
                alert('Tour guide created successfully!');
            } catch (err) {
                alert(err.response?.data?.error || 'Error creating guide');
            }
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this tour guide?')) {
            try {
                await axios.delete(`/api/tourguides/${id}`);
                fetchGuides();
            } catch (err) {
                console.error(err);
                alert('Error deleting tour guide');
            }
        }
    };

    const openModal = (guide = null) => {
        if (guide) {
            setEditingGuide(guide);
            setFormData({
                name: guide.name,
                languages: guide.languages.join(', '),
                experience: guide.experience,
                pricePerDay: Number(guide.pricePerDay).toFixed(2),
                phone: guide.phone || '',
                email: guide.email || '',
                availability: guide.availability,
                description: guide.description || ''
            });
            setPreviewUrl(guide.image || '');
        } else {
            setEditingGuide(null);
            setFormData({
                name: '',
                languages: '',
                experience: '',
                pricePerDay: '',
                phone: '',
                email: '',
                availability: true,
                description: ''
            });
            setPreviewUrl('');
        }
        setErrors({});
        setSelectedFile(null);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingGuide(null);
        setFormData({ name: '', languages: '', experience: '', pricePerDay: '', phone: '', email: '', availability: true, description: '' });
        setErrors({});
        setSelectedFile(null);
        setPreviewUrl('');
    };

    if (activeTab === 'Schedules') {
        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro">
                    <div className="header-glass-overlay"></div>
                    <div className="header-content-pro">
                        <h2>Guide Schedule & Assignment Board</h2>
                        <p>Monitor guide availability and manage upcoming tour assignments.</p>
                    </div>
                </div>

                <div className="stats-grid-pro">
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-blue-pro">
                            <Users size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>{guides.filter(g => g.availability).length}</h3>
                            <p>Available Guides</p>
                        </div>
                    </div>
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-green-pro">
                            <CheckCircle size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>{reservations.length}</h3>
                            <p>Active Assignments</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                    {/* Live Guide Status & Specialties */}
                    <div className="pro-container">
                        <div className="pro-container-header">
                            <Users color="#2563eb" size={24} />
                            <h3>Live Guide Status & Expertise</h3>
                        </div>
                        <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '10px' }}>
                            {guides.map(g => (
                                <div key={g._id} style={{ 
                                    padding: '15px', background: 'rgba(255,255,255,0.5)', borderRadius: '16px', 
                                    marginBottom: '12px', border: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                }}>
                                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                        <div style={{ width: '50px', height: '50px', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', color: '#2563eb' }}>
                                            {g.name[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{g.name}</h4>
                                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>
                                                Specialty: <span style={{ color: '#2563eb', fontWeight: '700' }}>{Array.isArray(g.languages) ? g.languages.join(', ') : g.languages}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <span style={{ 
                                        padding: '5px 12px', borderRadius: '30px', fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase',
                                        background: g.availability ? '#dcfce7' : '#fee2e2',
                                        color: g.availability ? '#166534' : '#991b1b'
                                    }}>
                                        {g.availability ? 'Available' : 'Booked'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Upcoming Tour Assignments */}
                    <div className="pro-container">
                        <div className="pro-container-header">
                            <CalendarIcon color="#10b981" size={24} />
                            <h3>Upcoming Tour Assignments</h3>
                        </div>
                        <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '10px' }}>
                            {reservations.length > 0 ? (
                                reservations.map((res, idx) => (
                                    <div key={res._id || idx} style={{ 
                                        padding: '15px', background: 'white', borderRadius: '16px', 
                                        marginBottom: '12px', borderLeft: `5px solid ${res.status === 'Paid' ? '#10b981' : '#f59e0b'}`,
                                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <h4 style={{ margin: 0, color: '#1e293b' }}>{res.tourGuide?.name || 'Guide Name'}</h4>
                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: res.status === 'Paid' ? '#10b981' : '#f59e0b' }}>{res.status}</span>
                                        </div>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b' }}>
                                            <strong>From:</strong> {res.checkIn ? new Date(res.checkIn).toLocaleDateString() : 'N/A'} 
                                            <strong style={{ marginLeft: '10px' }}>To:</strong> {res.checkOut ? new Date(res.checkOut).toLocaleDateString() : 'N/A'}
                                        </p>
                                        <div style={{ fontSize: '0.8rem', color: '#475569', display: 'flex', gap: '15px' }}>
                                            <span>👤 {res.customerName}</span>
                                            <span>📞 {res.phone}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                                    <CalendarIcon size={48} style={{ opacity: 0.2, marginBottom: '10px' }} />
                                    <p>No active assignments found.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (activeTab === 'Profile') {
        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro">
                    <div className="header-glass-overlay"></div>
                    <div className="header-content-pro">
                        <h2>Manager Profile</h2>
                        <p>Your professional profile and guiding excellence summary.</p>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '30px' }}>
                    {/* Personal Details Card */}
                    <div className="pro-container" style={{ padding: '40px' }}>
                        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                            <div style={{ 
                                width: '100px', height: '100px', borderRadius: '30px', 
                                background: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)', 
                                margin: '0 auto 15px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', fontSize: '2.5rem', fontWeight: '800',
                                boxShadow: '0 15px 30px rgba(37, 99, 235, 0.2)'
                            }}>
                                {user?.name ? user.name[0].toUpperCase() : <User size={40} />}
                            </div>
                            <h3 style={{ margin: 0, fontSize: '1.8rem', color: '#0f172a' }}>{user?.name || 'Manager'}</h3>
                            <span style={{ 
                                padding: '4px 12px', background: '#eff6ff', color: '#2563eb', 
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
                            <TrendingUp size={24} color="#2563eb" />
                            <h3 style={{ margin: 0 }}>Professional Summary</h3>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div style={{ 
                                padding: '25px', background: '#f8fafc', borderRadius: '24px', 
                                textAlign: 'center', border: '1px solid #e2e8f0' 
                            }}>
                                <div style={{ color: '#3b82f6', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}>
                                    <Users size={32} />
                                </div>
                                <h4 style={{ margin: '0 0 5px 0', fontSize: '2rem', color: '#0f172a' }}>{guides.length}</h4>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: '700' }}>GUIDES MANAGED</p>
                            </div>
                            <div style={{ 
                                padding: '25px', background: '#f8fafc', borderRadius: '24px', 
                                textAlign: 'center', border: '1px solid #e2e8f0' 
                            }}>
                                <div style={{ color: '#10b981', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}>
                                    <Award size={32} />
                                </div>
                                <h4 style={{ margin: '0 0 5px 0', fontSize: '2rem', color: '#0f172a' }}>{reservations.length}</h4>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: '700' }}>TOTAL TOURS</p>
                            </div>
                        </div>

                        <div style={{ 
                            marginTop: '30px', padding: '20px', background: 'linear-gradient(135deg, #2563eb 0%, #10b981 100%)', 
                            borderRadius: '20px', color: 'white', display: 'flex', alignItems: 'center', gap: '15px' 
                        }}>
                            <div style={{ padding: '10px', background: 'rgba(255,255,255,0.2)', borderRadius: '12px' }}>
                                <Award size={24} fill="white" />
                            </div>
                            <div>
                                <h4 style={{ margin: 0, fontSize: '1rem' }}>Destination Expert</h4>
                                <p style={{ margin: 0, fontSize: '0.75rem', opacity: 0.9 }}>Managing 5+ top-rated tour destinations!</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (activeTab === 'Analytics') {
        const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#f97316', '#ef4444', '#8b5cf6'];

        // Process data for "Bookings per Month"
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyData = monthNames.map(month => ({ name: month, bookings: 0 }));

        reservations.forEach(res => {
            const date = new Date(res.createdAt);
            const month = date.getMonth();
            monthlyData[month].bookings += 1;
        });

        // Process data for "Guide Popularity"
        const guideCounts = {};
        reservations.forEach(res => {
            const guideName = res.tourGuide?.name || 'Unknown';
            guideCounts[guideName] = (guideCounts[guideName] || 0) + 1;
        });

        const popularityData = Object.keys(guideCounts).map(name => ({
            name,
            value: guideCounts[name]
        })).sort((a, b) => b.value - a.value).slice(0, 5);

        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro">
                    <div className="header-glass-overlay"></div>
                    <div className="header-content-pro">
                        <h2>Analytics Hub</h2>
                        <p>Track your top performing guides, popular destinations, and overall engagement metrics.</p>
                    </div>
                </div>

                <div className="stats-grid-pro">
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-blue-pro">
                            <TrendingUp size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>{reservations.length}</h3>
                            <p>Total Guide Bookings</p>
                        </div>
                    </div>
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-green-pro">
                            <CalendarIcon size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>
                                {reservations.filter(r => new Date(r.createdAt).getMonth() === new Date().getMonth()).length}
                            </h3>
                            <p>This Month</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                    {/* Booking Trends Bar Chart */}
                    <div className="pro-container" style={{ padding: '30px', minHeight: '400px' }}>
                        <div className="pro-container-header" style={{ marginBottom: '25px', padding: '0 0 15px 0' }}>
                            <BarChart3 size={24} color="#3b82f6" />
                            <h2>Booking Trends (Per Month)</h2>
                        </div>
                        <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 13 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 13 }} allowDecimals={false} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                                    />
                                    <Bar dataKey="bookings" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={35} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Guide Popularity Pie Chart */}
                    <div className="pro-container" style={{ padding: '30px', minHeight: '400px' }}>
                        <div className="pro-container-header" style={{ marginBottom: '25px', padding: '0 0 15px 0' }}>
                            <PieIcon size={24} color="#10b981" />
                            <h2>Top Performing Guides</h2>
                        </div>
                        <div style={{ height: '300px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={popularityData}
                                        innerRadius={80}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {popularityData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="professional-ui">
            <div className="dashboard-header-pro">
                <div className="header-glass-overlay"></div>
                <div className="header-content-pro" style={{ flex: 1 }}>
                    <h2>Tour Guide Management</h2>
                    <p>Manage guides, view availability, and update profiles seamlessly.</p>
                </div>
                <div style={{ position: 'relative', zIndex: 10 }}>
                    <button
                        className="modern-button primary-button pulse-effect"
                        onClick={() => openModal()}
                        style={{ padding: '12px 24px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)' }}
                    >
                        <Plus size={20} /> <span style={{ fontWeight: '700' }}>Add New Guide</span>
                    </button>
                </div>
            </div>

            <div className="stats-grid-pro">
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-blue-pro">
                        <Users size={28} />
                    </div>
                    <div className="stat-info-pro">
                        <h3>{guides.length}</h3>
                        <p>Total Guides</p>
                    </div>
                </div>
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-green-pro">
                        <CheckCircle size={28} />
                    </div>
                    <div className="stat-info-pro">
                        <h3>{guides.filter(g => g.availability).length}</h3>
                        <p>Available Now</p>
                    </div>
                </div>
            </div>

            <div className="pro-container">
                <div className="pro-container-header" style={{ flexWrap: 'wrap', gap: '20px' }}>
                    <h2 style={{ margin: 0, flex: 1 }}>Directory Roster</h2>

                    {/* Search and Filters */}
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                        <div style={{ position: 'relative', minWidth: '250px' }}>
                            <input
                                type="text"
                                placeholder="Search name, language, or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ 
                                    padding: '10px 12px 10px 40px', borderRadius: '12px', 
                                    border: '1px solid #e2e8f0', width: '100%', outline: 'none',
                                    fontSize: '0.95rem'
                                }}
                            />
                            <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                        </div>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            style={{ 
                                padding: '10px 15px', borderRadius: '12px', border: '1px solid #e2e8f0', 
                                outline: 'none', cursor: 'pointer', background: 'white', 
                                color: '#475569', fontWeight: '600', fontSize: '0.95rem' 
                            }}
                        >
                            <option value="All">All Status</option>
                            <option value="Available">Available</option>
                            <option value="Booked">Booked</option>
                        </select>
                    </div>
                </div>
                <div className="data-table-wrapper" style={{ overflowX: 'auto', padding: '0 25px 25px 25px' }}>
                    <table className="data-table" style={{ width: '100%', minWidth: '1000px' }}>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Languages</th>
                                <th>Experience</th>
                                <th>Price /Day</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredGuides.map(g => (
                                <tr key={g._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ fontWeight: '700', color: '#0f172a' }}>{g.name}</td>
                                    <td style={{ color: '#64748b' }}>{g.email || <span style={{ color: '#cbd5e1' }}>N/A</span>}</td>
                                    <td style={{ color: '#64748b' }}>{g.phone || <span style={{ color: '#cbd5e1' }}>N/A</span>}</td>
                                    <td style={{ color: '#334155', fontWeight: '500' }}>{Array.isArray(g.languages) ? g.languages.join(', ') : (g.languages || 'N/A')}</td>
                                    <td style={{ color: '#334155' }}>{g.experience} Years</td>
                                    <td style={{ fontWeight: '700', color: '#10b981' }}>LKR {g.pricePerDay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                    <td>
                                        <span className={`status-badge ${g.availability ? 'status-active' : 'status-danger'}`}>
                                            {g.availability ? 'Available' : 'Booked'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '15px' }}>
                                            <button
                                                onClick={() => openModal(g)}
                                                className="icon-btn edit-btn"
                                                title="Edit Guide"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(g._id)}
                                                className="icon-btn delete-btn"
                                                title="Delete Guide"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredGuides.length === 0 && (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '80px', color: '#94a3b8', fontSize: '1.2rem' }}>No guides match your search.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="modal-overlay-pro">
                    <div className="modal-content-pro" style={{ maxWidth: '600px', width: '90%', borderRadius: '24px', overflow: 'hidden', padding: 0 }}>
                        <div style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', padding: '25px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '1.4rem' }}>{editingGuide ? 'Edit Tour Guide' : 'Add New Tour Guide'}</h3>
                            <button onClick={closeModal} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', cursor: 'pointer', borderRadius: '50%', padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={20} /></button>
                        </div>
                        <div style={{ padding: '30px' }}>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Name</label>
                                    <input name="name" value={formData.name} onChange={handleInputChange} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: `1px solid ${errors.name ? '#ef4444' : '#cbd5e1'}`, outline: 'none', fontSize: '1rem' }} />
                                    {errors.name && <span style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>{errors.name}</span>}
                                </div>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Languages (comma separated)</label>
                                    <input name="languages" value={formData.languages} onChange={handleInputChange} placeholder="e.g. English, Sinhala" required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: `1px solid ${errors.languages ? '#ef4444' : '#cbd5e1'}`, outline: 'none', fontSize: '1rem' }} />
                                    {errors.languages && <span style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>{errors.languages}</span>}
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                    <div className="form-group">
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Phone Number</label>
                                        <input name="phone" value={formData.phone} onChange={handleInputChange} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: `1px solid ${errors.phone ? '#ef4444' : '#cbd5e1'}`, outline: 'none', fontSize: '1rem' }} />
                                        {errors.phone && <span style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>{errors.phone}</span>}
                                    </div>
                                    <div className="form-group">
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Email Address</label>
                                        <input type="email" name="email" value={formData.email} onChange={handleInputChange} required style={{ width: '100%', padding: '12px', borderRadius: '10px', border: `1px solid ${errors.email ? '#ef4444' : '#cbd5e1'}`, outline: 'none', fontSize: '1rem' }} />
                                        {errors.email && <span style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>{errors.email}</span>}
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                    <div className="form-group">
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Experience (Years)</label>
                                        <input 
                                            type="text" 
                                            name="experience" 
                                            value={formData.experience} 
                                            onChange={handleInputChange} 
                                            onKeyDown={(e) => { if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault(); }}
                                            required 
                                            style={{ width: '100%', padding: '12px', borderRadius: '10px', border: `1px solid ${errors.experience ? '#ef4444' : '#cbd5e1'}`, outline: 'none', fontSize: '1rem' }} 
                                        />
                                        {errors.experience && <span style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>{errors.experience}</span>}
                                    </div>
                                    <div className="form-group">
                                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Price Per Day (LKR)</label>
                                        <input 
                                            name="pricePerDay" 
                                            value={formData.pricePerDay} 
                                            onChange={handleInputChange} 
                                            onKeyDown={(e) => { if (['-', '+', 'e', 'E'].includes(e.key)) e.preventDefault(); }}
                                            required 
                                            style={{ width: '100%', padding: '12px', borderRadius: '10px', border: `1px solid ${errors.pricePerDay ? '#ef4444' : '#cbd5e1'}`, outline: 'none', fontSize: '1rem' }} 
                                            placeholder="0.00" 
                                        />
                                        {errors.pricePerDay && <span style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>{errors.pricePerDay}</span>}
                                    </div>
                                </div>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Profile Photo (JPG/JPEG)</label>
                                    <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                                        <div style={{ 
                                            width: '80px', height: '80px', borderRadius: '15px', 
                                            background: '#f8fafc', border: '2px dashed #cbd5e1',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            overflow: 'hidden'
                                        }}>
                                            {previewUrl ? (
                                                <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                <Plus size={24} color="#94a3b8" />
                                            )}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <input 
                                                type="file" 
                                                accept=".jpg,.jpeg" 
                                                onChange={handleInputChange}
                                                style={{ 
                                                    width: '100%', padding: '10px', borderRadius: '10px', 
                                                    background: '#f1f5f9', fontSize: '0.9rem', cursor: 'pointer'
                                                }} 
                                            />
                                            <p style={{ margin: '5px 0 0 0', fontSize: '0.75rem', color: '#64748b' }}>Select a clear profile photo from your desktop.</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>Description</label>
                                    <textarea name="description" value={formData.description} onChange={handleInputChange} style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', minHeight: '100px', resize: 'vertical' }} />
                                </div>
                                <div className="form-group checkbox-group" style={{ marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <input type="checkbox" name="availability" checked={formData.availability} onChange={handleInputChange} style={{ width: '20px', height: '20px' }} />
                                    <label style={{ fontWeight: '600', color: '#475569' }}>Currently Available for Booking</label>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                                    <button type="button" onClick={closeModal} style={{ padding: '12px 24px', borderRadius: '10px', border: 'none', background: '#e2e8f0', color: '#475569', fontWeight: '700', cursor: 'pointer', fontSize: '1rem' }}>Cancel</button>
                                    <button type="submit" style={{ padding: '12px 24px', borderRadius: '10px', border: 'none', background: '#3b82f6', color: 'white', fontWeight: '700', cursor: 'pointer', fontSize: '1rem', boxShadow: '0 4px 10px rgba(59, 130, 246, 0.3)' }}>{editingGuide ? 'Update Guide' : 'Add Guide'}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TourGuideDashboard;
