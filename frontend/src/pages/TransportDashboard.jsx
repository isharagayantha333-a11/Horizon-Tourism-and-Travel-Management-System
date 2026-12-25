import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, AlertCircle, TrendingUp, Search, DollarSign, PieChart as PieIcon, BarChart3, Truck, Users, Calendar, ChevronLeft, ChevronRight, ArrowLeft, ArrowRight, Clock, MapPin } from 'lucide-react';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import '../styles/dashboard.css';

const TransportDashboard = ({ activeTab }) => {
    const [vehicles, setVehicles] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
    const [editingVehicle, setEditingVehicle] = useState(null);
    const [editingDriver, setEditingDriver] = useState(null);
    const [formData, setFormData] = useState({
        type: 'Car',
        model: '',
        plateNumber: '',
        location: '',
        pricePerDay: '',
        status: 'Available',
        driverName: 'Unassigned',
        image: ''
    });
    const [driverFormData, setDriverFormData] = useState({
        name: '',
        phone: '',
        licenseNumber: '',
        type: 'All',
        status: 'Available'
    });
    const [errors, setErrors] = useState({});
    const [driverErrors, setDriverErrors] = useState({});
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');

    // Filtering State for Vehicles
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');

    // Filtering State for Drivers
    const [driverSearchTerm, setDriverSearchTerm] = useState('');
    const [driverFilterType, setDriverFilterType] = useState('All');
    const [driverFilterStatus, setDriverFilterStatus] = useState('All');

    const [timelineDate, setTimelineDate] = useState(new Date());
    const [showCalendar, setShowCalendar] = useState(false);
    const [calendarViewDate, setCalendarViewDate] = useState(new Date());

    const nextCalendarMonth = () => setCalendarViewDate(new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1));
    const prevCalendarMonth = () => setCalendarViewDate(new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1));

    useEffect(() => {
        fetchVehicles();
        if (activeTab === 'Analytics' || activeTab === 'Schedules') {
            fetchReservations();
        }
        if (activeTab === 'Drivers' || activeTab === 'Overview' || activeTab === 'Schedules') {
            fetchDrivers();
        }
    }, [activeTab]);

    const fetchVehicles = async () => {
        try {
            setLoading(true);
            const res = await axios.get('/api/transport');
            setVehicles(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchReservations = async () => {
        try {
            const res = await axios.get('/api/reservations');
            // Filter only transport reservations
            const transportBookings = res.data.data.filter(r => r.vehicle);
            setReservations(transportBookings);
        } catch (err) {
            console.error('Error fetching reservations:', err);
        }
    };

    // --- FILTERING LOGIC ---
    const filteredVehicles = vehicles.filter(v => {
        const matchesSearch = 
            v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
            v.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            v.location.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesType = filterType === 'All' || v.type === filterType;
        const matchesStatus = filterStatus === 'All' || v.status === filterStatus;

        return matchesSearch && matchesType && matchesStatus;
    });

    const filteredDrivers = drivers.filter(d => {
        const matchesSearch = 
            d.name.toLowerCase().includes(driverSearchTerm.toLowerCase()) ||
            d.licenseNumber.toLowerCase().includes(driverSearchTerm.toLowerCase()) ||
            d.phone.includes(driverSearchTerm);
        
        const matchesType = driverFilterType === 'All' || d.type === driverFilterType;
        const matchesStatus = driverFilterStatus === 'All' || d.status === driverFilterStatus;

        return matchesSearch && matchesType && matchesStatus;
    });

    const fetchDrivers = async () => {
        try {
            const res = await axios.get('/api/drivers');
            setDrivers(res.data.data);
        } catch (err) {
            console.error('Error fetching drivers:', err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this vehicle from the fleet?')) {
            try {
                await axios.delete(`/api/transport/${id}`);
                fetchVehicles();
            } catch (err) {
                alert(err.response?.data?.error || 'Failed to delete vehicle');
            }
        }
    };

    const handleEdit = (vehicle) => {
        setEditingVehicle(vehicle);
        setFormData({
            type: vehicle.type,
            model: vehicle.model,
            plateNumber: vehicle.plateNumber,
            pricePerDay: Number(vehicle.pricePerDay).toFixed(2),
            location: vehicle.location,
            status: vehicle.status,
            driverName: vehicle.driverName || 'Unassigned',
            image: vehicle.image || ''
        });
        setIsModalOpen(true);
        setErrors({});
    };

    const handleDriverDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this driver?')) {
            try {
                await axios.delete(`/api/drivers/${id}`);
                fetchDrivers();
            } catch (err) {
                alert(err.response?.data?.error || 'Failed to delete driver');
            }
        }
    };

    const handleDriverEdit = (driver) => {
        setEditingDriver(driver);
        setDriverFormData({
            name: driver.name,
            phone: driver.phone,
            licenseNumber: driver.licenseNumber,
            type: driver.type,
            status: driver.status
        });
        setIsDriverModalOpen(true);
        setDriverErrors({});
    };

    // --- VEHICLE FORM VALIDATION ---
    const validateVehicleField = (name, value) => {
        let error = "";
        // driverName is not mandatory in the form as it defaults to 'Unassigned'
        if (name === 'driverName') return "";

        if (!value || (typeof value === 'string' && value.trim() === '')) {
            error = "This field is required";
        } else if (name === 'pricePerDay') {
            const numValue = Number(value);
            if (isNaN(numValue) || numValue <= 0) {
                error = "Price must be a valid positive number";
            } else if (!value.toString().includes('.')) {
                error = "Price must include decimals (e.g. 5000.00)";
            }
        } else if (name === 'model') {
            // Can be mix, but not only numbers
            if (/^\d+$/.test(value)) error = "Model name cannot be only numbers";
        } else if (name === 'plateNumber') {
            // Strict check: letters, numbers, and dashes allowed
            if (!/^[A-Z0-9\-]{4,12}$/i.test(value)) error = "Invalid plate number (Letters, Numbers & Dash '-' only)";
        } else if (name === 'image') {
            if (value && !value.match(/^(https?:\/\/.*\.(?:png|jpg|jpeg|webp|svg))/i)) {
                error = "Please enter a valid image URL (JPG, JPEG, PNG)";
            }
        }
        return error;
    };

    // --- DRIVER FORM VALIDATION ---
    const validateDriverField = (name, value) => {
        let error = "";
        if (!value || (typeof value === 'string' && value.trim() === '')) {
            error = "This field is required";
        } else if (name === 'name') {
            // Name cannot contain numbers
            if (/\d/.test(value)) error = "Name cannot contain numbers";
        } else if (name === 'phone') {
            // Exactly 10 digits
            if (!/^\d{10}$/.test(value)) error = "Phone must be exactly 10 digits";
        } else if (name === 'licenseNumber') {
            // Basic length check for license
            if (value.length < 5) error = "Invalid license number";
        }
        return error;
    };

    const handleInputChange = (e) => {
        const { name, value, type, files } = e.target;
        let finalValue = value;

        if (name === 'model') {
            // Rule: No symbols - only letters, numbers, spaces
            const sanitized = value.replace(/[^A-Za-z0-9\s]/g, '');
            
            // Strictly block typing ONLY numbers if it exceeds 3 digits
            // This prevents long numeric strings while allowing names like "BMW X5" or "911"
            if (sanitized && /^\d+$/.test(sanitized) && sanitized.length > 3) {
                return; 
            }
            finalValue = sanitized;
        } else if (name === 'plateNumber') {
            // Rule: No symbols - only letters, numbers, and dashes '-'
            finalValue = value.replace(/[^A-Za-z0-9\-]/g, '');
        } else if (name === 'location') {
            // Rule: No numbers or symbols allowed
            finalValue = value.replace(/[^A-Za-z\s]/g, '');
        }

        if (type === 'file') {
            const file = files[0];
            setSelectedFile(file);
            if (file) {
                const reader = new FileReader();
                reader.onloadend = () => setPreviewUrl(reader.result);
                reader.readAsDataURL(file);
            }
        } else {
            setFormData(prev => ({ ...prev, [name]: finalValue }));
            const error = validateVehicleField(name, finalValue);
            setErrors(prev => ({ ...prev, [name]: error }));
        }
    };

    const handleDriverInputChange = (e) => {
        let { name, value } = e.target;
        
        // Ensure only numbers are entered into phone and license fields
        if (name === 'phone' || name === 'licenseNumber') {
            value = value.replace(/\D/g, '');
        } else if (name === 'name') {
            // Rule: Only letters and spaces allowed - strip numbers and symbols as they type
            value = value.replace(/[^A-Za-z\s]/g, '');
        }

        setDriverFormData(prev => ({ ...prev, [name]: value }));
        const error = validateDriverField(name, value);
        setDriverErrors(prev => ({ ...prev, [name]: error }));
    };

    const handleDriverSubmit = async (e) => {
        e.preventDefault();

        // Final Pre-Submit Validation
        const newErrors = {};
        Object.keys(driverFormData).forEach(key => {
            const err = validateDriverField(key, driverFormData[key]);
            if (err) newErrors[key] = err;
        });

        if (Object.keys(newErrors).length > 0) {
            setDriverErrors(newErrors);
            return;
        }

        try {
            if (editingDriver) {
                await axios.put(`/api/drivers/${editingDriver._id}`, driverFormData);
            } else {
                await axios.post('/api/drivers', driverFormData);
            }
            setIsDriverModalOpen(false);
            setEditingDriver(null);
            setDriverFormData({ name: '', phone: '', licenseNumber: '', type: 'All', status: 'Available' });
            setDriverErrors({});
            fetchDrivers();
        } catch (err) {
            console.error('Save error:', err);
            let msg = 'Failed to save driver';
            if (err.response) {
                msg = err.response.data?.error || err.response.data?.message || `Server Error: ${err.response.status}`;
            } else if (err.request) {
                msg = 'No response from server. Please check your connection.';
            } else {
                msg = err.message;
            }
            alert(msg);
        }
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        // Final Pre-Submit Validation
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            if (key !== 'image') {
                const err = validateVehicleField(key, formData[key]);
                if (err) newErrors[key] = err;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                if (key !== 'image') {
                    data.append(key, formData[key]);
                }
            });
            if (selectedFile) {
                data.append('image', selectedFile);
            }

            if (editingVehicle) {
                await axios.put(`/api/transport/${editingVehicle._id}`, data);
            } else {
                await axios.post('/api/transport', data);
            }
            setEditingVehicle(null);
            setFormData({ type: 'Car', model: '', plateNumber: '', pricePerDay: '', location: '', status: 'Available', driverName: 'Unassigned', image: '' });
            setSelectedFile(null);
            setPreviewUrl('');
            setErrors({});
            setIsModalOpen(false);
            fetchVehicles();
        } catch (err) {
            const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Failed to save vehicle';
            alert(errorMsg);
        }
    };

    if (activeTab === 'Schedules') {
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

        const calendarDays = (baseDate) => {
            const year = baseDate.getFullYear();
            const month = baseDate.getMonth();
            const firstDayOfMonth = new Date(year, month, 1).getDay();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const days = [];
            for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
            for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
            return days;
        };

        const dateStr = timelineDate.toISOString().split('T')[0];
        const dailyTrips = reservations.filter(res => {
            if (!res.checkIn || !res.checkOut) return false;
            const inDate = res.checkIn.split('T')[0];
            const outDate = res.checkOut.split('T')[0];
            return dateStr >= inDate && dateStr <= outDate;
        });

        const changeDay = (offset) => {
            const nextDay = new Date(timelineDate);
            nextDay.setDate(timelineDate.getDate() + offset);
            setTimelineDate(nextDay);
        };

        return (
            <div className="modern-vibrant-ui">
                <div className="vibrant-header bg-gradient-blue" style={{ overflow: 'visible' }}>
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '20px' }}>
                        <div className="header-glass-overlay"></div>
                    </div>
                    <div className="header-content" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div>
                            <h2>Fleet Schedule & Duty Board</h2>
                            <p>Monitor real-time vehicle availability and upcoming bookings.</p>
                        </div>
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                            <div style={{ position: 'relative' }}>
                                <button 
                                    onClick={() => setShowCalendar(!showCalendar)} 
                                    className="glass-btn" 
                                    style={{ background: 'white', color: '#2563eb', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 20px', borderRadius: '50px' }}
                                >
                                    <Calendar size={18} /> Select Date
                                </button>
                                
                                {showCalendar && (
                                    <div className="glass-container" style={{ 
                                        position: 'absolute', top: '60px', right: '0', zIndex: 100, 
                                        width: '320px', padding: '20px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                                        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                            <button onClick={prevCalendarMonth} className="glass-btn" style={{ padding: '5px', color: '#2563eb' }}><ChevronLeft size={18} /></button>
                                            <div style={{ fontWeight: '800', color: '#1e293b' }}>{months[calendarViewDate.getMonth()]} {calendarViewDate.getFullYear()}</div>
                                            <button onClick={nextCalendarMonth} className="glass-btn" style={{ padding: '5px', color: '#2563eb' }}><ChevronRight size={18} /></button>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px', textAlign: 'center' }}>
                                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <div key={d} style={{ fontSize: '0.7rem', fontWeight: '800', color: '#94a3b8' }}>{d}</div>)}
                                            {calendarDays(calendarViewDate).map((d, i) => (
                                                <div 
                                                    key={i} 
                                                    onClick={() => { if(d) { setTimelineDate(d); setShowCalendar(false); } }}
                                                    style={{ 
                                                        padding: '8px', borderRadius: '10px', fontSize: '0.85rem', cursor: d ? 'pointer' : 'default',
                                                        background: d && d.toDateString() === timelineDate.toDateString() ? '#2563eb' : 'transparent',
                                                        color: d && d.toDateString() === timelineDate.toDateString() ? 'white' : (d ? '#1e293b' : 'transparent'),
                                                        fontWeight: d && d.toDateString() === timelineDate.toDateString() ? '800' : '500'
                                                    }}
                                                    className={d ? "calendar-day-hover" : ""}
                                                >
                                                    {d ? d.getDate() : ''}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                <button onClick={() => changeDay(-1)} className="glass-btn" style={{ background: 'white', color: '#2563eb', width: '45px', height: '45px', padding: 0 }}><ArrowLeft /></button>
                                <div style={{ background: 'white', padding: '10px 30px', borderRadius: '50px', color: '#1e293b', fontWeight: '800', minWidth: '220px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                                    {timelineDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                                </div>
                                <button onClick={() => changeDay(1)} className="glass-btn" style={{ background: 'white', color: '#2563eb', width: '45px', height: '45px', padding: 0 }}><ArrowRight /></button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="vibrant-stats-grid">
                    <div className="vibrant-stat-card glow-blue">
                        <div className="stat-icon-wrap icon-blue">
                            <Truck size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{vehicles.filter(v => v.status === 'Available').length}</h3>
                            <p>Vehicles Ready</p>
                        </div>
                    </div>
                    <div className="vibrant-stat-card glow-purple">
                        <div className="stat-icon-wrap icon-purple">
                            <Users size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{drivers.filter(d => d.status === 'Available').length}</h3>
                            <p>Drivers Ready</p>
                        </div>
                    </div>
                    <div className="vibrant-stat-card glow-orange">
                        <div className="stat-icon-wrap icon-orange">
                            <TrendingUp size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{dailyTrips.length}</h3>
                            <p>Trips on {timelineDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                    {/* Live Fleet Status */}
                    <div className="glass-container">
                        <div className="glass-container-header">
                            <Truck color="#2563eb" size={24} />
                            <h3>Live Fleet Status & Driver Assignment</h3>
                        </div>
                        <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '10px' }}>
                            {vehicles.map(v => (
                                <div key={v._id} style={{ 
                                    padding: '15px', background: 'rgba(255,255,255,0.5)', borderRadius: '16px', 
                                    marginBottom: '12px', border: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                }}>
                                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                        <div style={{ width: '50px', height: '50px', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}>
                                            {v.type === 'Car' ? '🚗' : v.type === 'Van' ? '🚐' : '🏍️'}
                                        </div>
                                        <div>
                                            <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{v.model}</h4>
                                            <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>Driver: <span style={{ color: '#2563eb', fontWeight: '700' }}>{v.driverName}</span></p>
                                        </div>
                                    </div>
                                    <span style={{ 
                                        padding: '5px 12px', borderRadius: '30px', fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase',
                                        background: v.status === 'Available' ? '#dcfce7' : v.status === 'Maintenance' ? '#fee2e2' : '#fef3c7',
                                        color: v.status === 'Available' ? '#166534' : v.status === 'Maintenance' ? '#991b1b' : '#92400e'
                                    }}>
                                        {v.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Upcoming Bookings / Calendar List */}
                    <div className="glass-container">
                        <div className="glass-container-header">
                            <TrendingUp color="#10b981" size={24} />
                            <h3>Trips for {timelineDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</h3>
                        </div>
                        <div style={{ maxHeight: '500px', overflowY: 'auto', paddingRight: '10px' }}>
                            {dailyTrips.length > 0 ? (
                                dailyTrips.map((res, idx) => (
                                    <div key={res._id || idx} style={{ 
                                        padding: '15px', background: 'white', borderRadius: '16px', 
                                        marginBottom: '12px', borderLeft: `5px solid ${res.status === 'Paid' ? '#10b981' : '#f59e0b'}`,
                                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                            <h4 style={{ margin: 0, color: '#1e293b' }}>{res.vehicle?.model || 'Vehicle'} - {res.vehicle?.plateNumber}</h4>
                                            <span style={{ fontSize: '0.75rem', fontWeight: '700', color: res.status === 'Paid' ? '#10b981' : '#f59e0b' }}>{res.status}</span>
                                        </div>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: '#64748b' }}>
                                            <strong>From:</strong> {res.checkIn ? new Date(res.checkIn).toLocaleDateString() : 'N/A'} 
                                            <strong style={{ marginLeft: '10px' }}>To:</strong> {res.checkOut ? new Date(res.checkOut).toLocaleDateString() : 'N/A'}
                                        </p>
                                        <div style={{ fontSize: '0.8rem', color: '#475569', display: 'flex', gap: '15px' }}>
                                            <span>👤 {res.customerName}</span>
                                            <span>📍 {res.vehicle?.location}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', padding: '60px', borderRadius: '24px', border: '2px dashed #e2e8f0', color: '#94a3b8' }}>
                                    <Clock size={48} style={{ opacity: 0.2, marginBottom: '10px' }} />
                                    <p>No active trips found for this date.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <style>{`
                    .calendar-day-hover:hover {
                        background: #f1f5f9 !important;
                        color: #2563eb !important;
                    }
                `}</style>
            </div>
        );
    }

    if (activeTab === 'Analytics') {
        // Data Aggregation for Charts
        const typeData = [
            { name: 'Cars', value: vehicles.filter(v => v.type === 'Car').length, color: '#3b82f6' },
            { name: 'Vans', value: vehicles.filter(v => v.type === 'Van').length, color: '#f59e0b' },
            { name: 'Bikes', value: vehicles.filter(v => v.type === 'Bike').length, color: '#10b981' },
        ].filter(d => d.value > 0);

        const revenueData = [
            { name: 'Cars', revenue: reservations.filter(r => r.vehicle?.type === 'Car').reduce((sum, r) => sum + r.totalPrice, 0) },
            { name: 'Vans', revenue: reservations.filter(r => r.vehicle?.type === 'Van').reduce((sum, r) => sum + r.totalPrice, 0) },
            { name: 'Bikes', revenue: reservations.filter(r => r.vehicle?.type === 'Bike').reduce((sum, r) => sum + r.totalPrice, 0) },
        ];

        const totalRevenue = reservations.reduce((sum, r) => sum + r.totalPrice, 0);

        return (
            <div className="modern-vibrant-ui">
                <div className="vibrant-header bg-gradient-orange" style={{ overflow: 'visible' }}>
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '20px' }}>
                        <div className="header-glass-overlay"></div>
                    </div>
                    <div className="header-content">
                        <h2>Analytics Hub</h2>
                        <p>Evaluate fleet utilization and revenue performance.</p>
                    </div>
                </div>

                <div className="vibrant-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                    <div className="vibrant-stat-card glow-blue">
                        <div className="stat-icon-wrap icon-blue">
                            <TrendingUp size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{reservations.length}</h3>
                            <p>Total Bookings</p>
                        </div>
                    </div>
                    <div className="vibrant-stat-card glow-green">
                        <div className="stat-icon-wrap icon-green">
                            <DollarSign size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>LKR {totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                            <p>Gross Revenue</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                    {/* Fleet Composition */}
                    <div className="glass-container" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                        <div className="glass-container-header">
                            <PieIcon size={24} color="#3b82f6" />
                            <h3>Fleet Composition</h3>
                        </div>
                        <div style={{ height: '300px', width: '100%', marginTop: '20px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={typeData}
                                        innerRadius={80}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {typeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Revenue Performance */}
                    <div className="glass-container" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                        <div className="glass-container-header">
                            <BarChart3 size={24} color="#10b981" />
                            <h3>Revenue by Category (LKR)</h3>
                        </div>
                        <div style={{ height: '300px', width: '100%', marginTop: '20px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={revenueData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="revenue" fill="#10b981" radius={[10, 10, 0, 0]} barSize={40} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (activeTab === 'Drivers') {
        return (
            <div className="modern-vibrant-ui">
                <div className="vibrant-header bg-gradient-purple" style={{ overflow: 'visible' }}>
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '20px' }}>
                        <div className="header-glass-overlay"></div>
                    </div>
                    <div className="header-content" style={{ flex: 1 }}>
                        <h2>Driver Fleet Management</h2>
                        <p>Manage human resources for your transport services.</p>
                    </div>
                    <button
                        className="glass-btn glass-btn-blue"
                        onClick={() => {
                            setEditingDriver(null);
                            setDriverFormData({ name: '', phone: '', licenseNumber: '', type: 'All', status: 'Available' });
                            setIsDriverModalOpen(true);
                            setDriverErrors({});
                        }}
                        style={{ background: 'white', color: '#7c3aed', fontSize: '1rem', padding: '12px 24px', position: 'relative', zIndex: 2 }}
                    >
                        <Plus size={20} /> Add New Driver
                    </button>
                </div>

                <div className="vibrant-stats-grid">
                    <div className="vibrant-stat-card glow-blue">
                        <div className="stat-icon-wrap icon-blue">
                            <Users size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{drivers.length}</h3>
                            <p>Total Drivers</p>
                        </div>
                    </div>
                    <div className="vibrant-stat-card glow-green">
                        <div className="stat-icon-wrap icon-green">
                            <TrendingUp size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{drivers.filter(d => d.status === 'Available').length}</h3>
                            <p>Available Now</p>
                        </div>
                    </div>
                    <div className="vibrant-stat-card glow-red">
                        <div className="stat-icon-wrap icon-red">
                            <AlertCircle size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{drivers.filter(d => d.status === 'On Trip').length}</h3>
                            <p>On Request</p>
                        </div>
                    </div>
                </div>

                <div className="glass-container">
                    <div className="glass-container-header" style={{ flexWrap: 'wrap', gap: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                            <Users color="#7c3aed" size={24} />
                            <h2 style={{ margin: 0 }}>Active Drivers Directory</h2>
                        </div>
                        
                        {/* Search and Filters */}
                        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <div style={{ position: 'relative', minWidth: '200px' }}>
                                <input
                                    type="text"
                                    placeholder="Search name or license..."
                                    value={driverSearchTerm}
                                    onChange={(e) => setDriverSearchTerm(e.target.value)}
                                    style={{ 
                                        padding: '8px 12px 8px 35px', borderRadius: '10px', 
                                        border: '1px solid #e2e8f0', width: '100%', outline: 'none' 
                                    }}
                                />
                                <Search style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={16} />
                            </div>
                            <select
                                value={driverFilterType}
                                onChange={(e) => setDriverFilterType(e.target.value)}
                                style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none', cursor: 'pointer' }}
                            >
                                <option value="All">All Types</option>
                                <option value="Car">Car Only</option>
                                <option value="Van">Van Only</option>
                                <option value="Bike">Bike Only</option>
                            </select>
                            <select
                                value={driverFilterStatus}
                                onChange={(e) => setDriverFilterStatus(e.target.value)}
                                style={{ padding: '8px 12px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none', cursor: 'pointer' }}
                            >
                                <option value="All">All Status</option>
                                <option value="Available">Available</option>
                                <option value="On Trip">On Trip</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                    <div className="data-table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Phone</th>
                                    <th>License Number</th>
                                    <th>Type Support</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDrivers.map(d => (
                                    <tr key={d._id}>
                                        <td style={{ fontWeight: '700', color: '#0f172a' }}>{d.name}</td>
                                        <td style={{ color: '#475569', fontWeight: '500' }}>{d.phone}</td>
                                        <td style={{ fontFamily: 'monospace', color: '#64748b', fontSize: '1.05rem' }}>{d.licenseNumber}</td>
                                        <td>
                                            <span style={{
                                                padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800',
                                                background: '#f1f5f9', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.5px'
                                            }}>
                                                {d.type}
                                            </span>
                                        </td>
                                        <td>
                                            <span style={{
                                                padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800',
                                                textTransform: 'uppercase', letterSpacing: '0.5px',
                                                background: d.status === 'Available' ? '#dcfce7' : d.status === 'Inactive' ? '#fee2e2' : '#fef3c7',
                                                color: d.status === 'Available' ? '#166534' : d.status === 'Inactive' ? '#b45309' : '#b45309'
                                            }}>
                                                {d.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                <button onClick={() => handleDriverEdit(d)} className="glass-btn glass-btn-blue" title="Edit">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDriverDelete(d._id)} className="glass-btn glass-btn-red" title="Delete">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredDrivers.length === 0 && (
                                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8', fontSize: '1.1rem' }}>No drivers match your filters.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ENHANCED DRIVER MODAL */}
                {isDriverModalOpen && (
                    <div className="modal-overlay" style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(3px)' }}>
                        <div style={{ 
                            background: '#fff', 
                            borderRadius: '28px', 
                            border: '1px solid #e2e8f0', 
                            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            width: '90%',
                            maxWidth: '900px'
                        }}>
                            {/* HEADER */}
                            <div style={{ 
                                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                                borderRadius: '28px 28px 0 0',
                                padding: '30px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10
                            }}>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '1.6rem', color: '#fff', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        {editingDriver ? '✏️ Update Driver' : '👤 Add New Driver'}
                                    </h3>
                                    <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: '#cbd5e1' }}>
                                        {editingDriver ? 'Modify driver credentials and qualifications' : 'Register a new driver to your team'}
                                    </p>
                                </div>
                                <button 
                                    onClick={() => setIsDriverModalOpen(false)} 
                                    style={{ 
                                        background: 'rgba(255,255,255,0.1)', 
                                        width: '40px', 
                                        height: '40px', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center',
                                        color: 'white',
                                        border: '1px solid rgba(255,255,255,0.2)',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleDriverSubmit} style={{ padding: '32px' }}>
                                {/* SECTION 1: PERSONAL INFORMATION */}
                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                        <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)', borderRadius: '2px' }}></div>
                                        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>👤 Personal Information</h4>
                                    </div>

                                    <div className="form-group">
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                            <span style={{ color: '#ef4444' }}>*</span> Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={driverFormData.name}
                                            onChange={handleDriverInputChange}
                                            placeholder="e.g., John Silva"
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: driverErrors.name ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                background: driverErrors.name ? '#fff5f5' : '#fff',
                                                boxSizing: 'border-box',
                                                transition: 'all 0.2s'
                                            }}
                                            required
                                        />
                                        {driverErrors.name && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'block' }}>❌ {driverErrors.name}</span>}
                                    </div>
                                </div>

                                {/* SECTION 2: CONTACT & LICENSE */}
                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                        <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)', borderRadius: '2px' }}></div>
                                        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>📋 Credentials & Contact</h4>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                                        <div>
                                            <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                                <span style={{ color: '#ef4444' }}>*</span> Phone Number
                                            </label>
                                            <input
                                                type="text"
                                                name="phone"
                                                value={driverFormData.phone}
                                                onChange={handleDriverInputChange}
                                                placeholder="0771234567"
                                                maxLength="10"
                                                style={{ 
                                                    width: '100%',
                                                    borderRadius: '12px', 
                                                    border: driverErrors.phone ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                    padding: '12px 16px',
                                                    fontSize: '0.95rem',
                                                    background: driverErrors.phone ? '#fff5f5' : '#fff',
                                                    boxSizing: 'border-box',
                                                    transition: 'all 0.2s'
                                                }}
                                                required
                                            />
                                            {driverErrors.phone && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'block' }}>❌ {driverErrors.phone}</span>}
                                        </div>
                                        <div>
                                            <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                                <span style={{ color: '#ef4444' }}>*</span> License Number
                                            </label>
                                            <input
                                                type="text"
                                                name="licenseNumber"
                                                value={driverFormData.licenseNumber}
                                                onChange={handleDriverInputChange}
                                                placeholder="e.g., DLN12345678"
                                                style={{ 
                                                    width: '100%',
                                                    borderRadius: '12px', 
                                                    border: driverErrors.licenseNumber ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                    padding: '12px 16px',
                                                    fontSize: '0.95rem',
                                                    background: driverErrors.licenseNumber ? '#fff5f5' : '#fff',
                                                    boxSizing: 'border-box',
                                                    fontFamily: 'monospace',
                                                    textTransform: 'uppercase',
                                                    transition: 'all 0.2s'
                                                }}
                                                required
                                            />
                                            {driverErrors.licenseNumber && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'block' }}>❌ {driverErrors.licenseNumber}</span>}
                                        </div>
                                    </div>
                                </div>

                                {/* SECTION 3: QUALIFICATIONS & STATUS */}
                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                        <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', borderRadius: '2px' }}></div>
                                        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>⚙️ Vehicle Type Qualifications</h4>
                                    </div>

                                    <div className="form-group">
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>Certified Vehicle Types</label>
                                        <select
                                            name="type"
                                            value={driverFormData.type}
                                            onChange={handleDriverInputChange}
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                background: 'white',
                                                cursor: 'pointer',
                                                boxSizing: 'border-box'
                                            }}
                                        >
                                            <option value="All">✅ All Types (Car, Van & Bike)</option>
                                            <option value="Car">🚗 Cars Only</option>
                                            <option value="Van">🚐 Vans Only</option>
                                            <option value="Bike">🏍️ Bikes Only</option>
                                        </select>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '8px', padding: '10px', background: '#f0f4f8', borderRadius: '8px' }}>
                                            💡 Select which vehicle types this driver is certified to operate
                                        </div>
                                    </div>
                                </div>

                                {/* SECTION 4: EMPLOYMENT STATUS */}
                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                        <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: '2px' }}></div>
                                        <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>💼 Employment Status</h4>
                                    </div>

                                    <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>Current Status</label>
                                    <select
                                        name="status"
                                        value={driverFormData.status}
                                        onChange={handleDriverInputChange}
                                        style={{ 
                                            width: '100%',
                                            borderRadius: '12px', 
                                            border: '2px solid #e2e8f0', 
                                            padding: '12px 16px',
                                            fontSize: '0.95rem',
                                            background: 'white',
                                            cursor: 'pointer',
                                            boxSizing: 'border-box'
                                        }}
                                    >
                                        <option value="Available">✅ Available (Ready for Dispatch)</option>
                                        <option value="On Trip">🚗 On Trip (Currently Driving)</option>
                                        <option value="Inactive">⏸️ Inactive (Off Duty)</option>
                                    </select>
                                </div>

                                {/* FORM ACTIONS */}
                                <div style={{ 
                                    display: 'flex', 
                                    gap: '12px', 
                                    paddingTop: '24px',
                                    borderTop: '1px solid #e2e8f0',
                                    justifyContent: 'flex-end'
                                }}>
                                    <button 
                                        type="button" 
                                        onClick={() => setIsDriverModalOpen(false)} 
                                        style={{ 
                                            background: '#f1f5f9', 
                                            color: '#64748b', 
                                            border: 'none', 
                                            padding: '12px 28px', 
                                            borderRadius: '12px', 
                                            fontWeight: '700', 
                                            cursor: 'pointer',
                                            fontSize: '0.95rem'
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        disabled={Object.values(driverErrors).some(e => e) || !driverFormData.name || !driverFormData.phone || !driverFormData.licenseNumber}
                                        style={{ 
                                            background: (Object.values(driverErrors).some(e => e) || !driverFormData.name || !driverFormData.phone || !driverFormData.licenseNumber)
                                                ? 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)'
                                                : 'linear-gradient(135deg, #7c3aed 0%, #c026d3 100%)',
                                            color: 'white', 
                                            border: 'none', 
                                            padding: '12px 32px', 
                                            borderRadius: '12px', 
                                            fontWeight: '700', 
                                            cursor: (Object.values(driverErrors).some(e => e) || !driverFormData.name || !driverFormData.phone || !driverFormData.licenseNumber) ? 'not-allowed' : 'pointer',
                                            boxShadow: (Object.values(driverErrors).some(e => e) || !driverFormData.name || !driverFormData.phone || !driverFormData.licenseNumber)
                                                ? 'none'
                                                : '0 8px 16px rgba(124, 58, 237, 0.35)',
                                            fontSize: '0.95rem'
                                        }}
                                    >
                                        {editingDriver ? '💾 Update Driver' : '👤 Add to Fleet'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="dashboard-ultra">
            <style dangerouslySetInnerHTML={{__html: `
                .dashboard-ultra {
                    font-family: 'Plus Jakarta Sans', sans-serif;
                    padding: 10px;
                    display: flex;
                    flex-direction: column;
                    gap: 30px;
                }
                .dash-hero {
                    position: relative;
                    padding: 40px;
                    border-radius: 32px;
                    color: white;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    overflow: hidden;
                    box-shadow: 0 20px 40px rgba(59, 130, 246, 0.2);
                }
                .dash-hero.bg-indigo {
                    background: linear-gradient(135deg, #3b82f6, #4f46e5);
                }
                .dash-hero-bg {
                    position: absolute;
                    inset: 0;
                    background: url('https://www.transparenttextures.com/patterns/cubes.png');
                    opacity: 0.1;
                }
                .dash-hero-content {
                    position: relative;
                    z-index: 10;
                }
                .dash-hero-content h2 {
                    font-size: 2.2rem;
                    font-weight: 900;
                    margin-bottom: 8px;
                    letter-spacing: -0.02em;
                }
                .dash-hero-content p {
                    font-size: 1.1rem;
                    opacity: 0.9;
                }
                .btn-ultra-white {
                    position: relative;
                    z-index: 10;
                    background: white;
                    color: #4f46e5;
                    border: none;
                    padding: 14px 28px;
                    border-radius: 100px;
                    font-weight: 800;
                    font-size: 1.05rem;
                    cursor: pointer;
                    box-shadow: 0 10px 20px rgba(0,0,0,0.1);
                    transition: 0.3s;
                }
                .btn-ultra-white:hover {
                    transform: translateY(-3px) scale(1.02);
                    box-shadow: 0 15px 30px rgba(0,0,0,0.15);
                }
                .dash-bento-stats {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 24px;
                }
                .dash-bento-card {
                    padding: 30px;
                    border-radius: 24px;
                    display: flex;
                    align-items: center;
                    gap: 20px;
                    transition: 0.3s;
                    border: 1px solid rgba(0,0,0,0.05);
                }
                .dash-bento-card:hover {
                    transform: translateY(-5px);
                }
                .dash-bento-card.bg-blue { background: linear-gradient(135deg, #eff6ff, #dbeafe); box-shadow: 0 10px 30px rgba(59, 130, 246, 0.1); }
                .dash-bento-card.bg-green { background: linear-gradient(135deg, #ecfdf5, #d1fae5); box-shadow: 0 10px 30px rgba(16, 185, 129, 0.1); }
                .dash-bento-card.bg-red { background: linear-gradient(135deg, #fef2f2, #fee2e2); box-shadow: 0 10px 30px rgba(239, 68, 68, 0.1); }
                
                .bento-icon {
                    font-size: 3.5rem;
                    filter: drop-shadow(0 4px 6px rgba(0,0,0,0.1));
                }
                .bento-info h3 {
                    font-size: 2.8rem;
                    font-weight: 900;
                    margin-bottom: 0;
                    line-height: 1;
                    color: #0f172a;
                }
                .bento-info p {
                    font-size: 1rem;
                    font-weight: 800;
                    color: #64748b;
                    text-transform: uppercase;
                    margin-top: 8px;
                }
                .dash-content-box {
                    background: white;
                    border-radius: 32px;
                    padding: 40px;
                    box-shadow: 0 20px 50px rgba(0,0,0,0.03);
                    border: 1px solid #f1f5f9;
                }
                .dash-box-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 30px;
                    flex-wrap: wrap;
                    gap: 20px;
                }
                .dash-box-header h2 {
                    font-size: 1.8rem;
                    font-weight: 900;
                    color: #0f172a;
                }
                .dash-filters {
                    display: flex;
                    gap: 12px;
                    flex-wrap: wrap;
                }
                .dash-input-ultra, .dash-select-ultra {
                    padding: 12px 20px;
                    border-radius: 100px;
                    border: 2px solid #e2e8f0;
                    background: #f8fafc;
                    font-family: inherit;
                    font-weight: 700;
                    font-size: 0.95rem;
                    color: #334155;
                    outline: none;
                    transition: 0.3s;
                }
                .dash-input-ultra:focus, .dash-select-ultra:focus {
                    border-color: #3b82f6;
                    background: white;
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
                }
                .table-responsive-ultra {
                    overflow-x: auto;
                }
                .table-ultra {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0 12px;
                }
                .table-ultra th {
                    text-align: left;
                    padding: 0 20px 10px;
                    color: #94a3b8;
                    font-weight: 800;
                    text-transform: uppercase;
                    font-size: 0.85rem;
                    letter-spacing: 0.05em;
                }
                .table-ultra td {
                    padding: 20px;
                    background: #f8fafc;
                    font-size: 1rem;
                }
                .table-ultra tr td:first-child { border-top-left-radius: 20px; border-bottom-left-radius: 20px; }
                .table-ultra tr td:last-child { border-top-right-radius: 20px; border-bottom-right-radius: 20px; }
                .table-ultra tr { transition: 0.2s; }
                .table-ultra tr:hover td { background: #f1f5f9; transform: scale(1.01); }
                
                .fw-800 { font-weight: 800; color: #0f172a; }
                .text-mut { color: #64748b; font-weight: 600; font-size: 0.95rem; }
                .text-indigo { color: #4f46e5; font-size: 1.15rem; }
                
                .badge-type {
                    padding: 6px 14px;
                    border-radius: 100px;
                    font-size: 0.75rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    background: #e2e8f0;
                    color: #475569;
                }
                .badge-status {
                    padding: 8px 16px;
                    border-radius: 100px;
                    font-size: 0.85rem;
                    font-weight: 800;
                }
                .badge-status.avail { background: #dcfce7; color: #166534; }
                .badge-status.booked { background: #dbeafe; color: #1e40af; }
                .badge-status.maint { background: #fee2e2; color: #991b1b; }
                
                .action-btns {
                    display: flex;
                    gap: 8px;
                }
                .btn-icon {
                    width: 40px;
                    height: 40px;
                    border-radius: 12px;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: 0.2s;
                }
                .btn-icon.edit { background: #dbeafe; color: #2563eb; }
                .btn-icon.edit:hover { background: #bfdbfe; transform: translateY(-3px); }
                .btn-icon.delete { background: #fee2e2; color: #dc2626; }
                .btn-icon.delete:hover { background: #fecaca; transform: translateY(-3px); }
                
                .empty-state {
                    text-align: center;
                    padding: 60px !important;
                    font-size: 1.2rem;
                    font-weight: 700;
                    color: #94a3b8;
                    background: transparent !important;
                }
            `}}/>

            <div className="dash-hero bg-indigo">
                <div className="dash-hero-bg"></div>
                <div className="dash-hero-content">
                    <h2>🚙 Vehicle Fleet Management</h2>
                    <p>Manage your diverse fleet of cars, vans, and bikes.</p>
                </div>
                <button
                    className="btn-ultra-white"
                    onClick={() => {
                        setEditingVehicle(null);
                        setFormData({ type: 'Car', model: '', plateNumber: '', driverName: 'Unassigned', pricePerDay: '', location: '', status: 'Available' });
                        setIsModalOpen(true);
                        setErrors({});
                    }}
                >
                    Add New Vehicle ✨
                </button>
            </div>

            <div className="dash-bento-stats">
                <div className="dash-bento-card bg-blue">
                    <div className="bento-icon">🚙</div>
                    <div className="bento-info">
                        <h3>{vehicles.length}</h3>
                        <p>Total Fleet</p>
                    </div>
                </div>
                <div className="dash-bento-card bg-green">
                    <div className="bento-icon">✅</div>
                    <div className="bento-info">
                        <h3>{vehicles.filter(v => v.status === 'Available').length}</h3>
                        <p>Available Now</p>
                    </div>
                </div>
                <div className="dash-bento-card bg-red">
                    <div className="bento-icon">🔧</div>
                    <div className="bento-info">
                        <h3>{vehicles.filter(v => v.status === 'Maintenance').length}</h3>
                        <p>Under Repair</p>
                    </div>
                </div>
            </div>

            <div className="dash-content-box">
                <div className="dash-box-header">
                    <h2>📋 Vehicles Directory</h2>
                    <div className="dash-filters">
                        <input
                            type="text"
                            placeholder="🔍 Search model, plate, or location..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="dash-input-ultra"
                        />
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="dash-select-ultra"
                        >
                            <option value="All">All Types 🚙🚐🏍️</option>
                            <option value="Car">Car 🚙</option>
                            <option value="Van">Van 🚐</option>
                            <option value="Bike">Bike 🏍️</option>
                        </select>
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="dash-select-ultra"
                        >
                            <option value="All">All Statuses 🟢🔴</option>
                            <option value="Available">Available ✅</option>
                            <option value="Booked">Booked 🔒</option>
                            <option value="Maintenance">Maintenance 🔧</option>
                        </select>
                    </div>
                </div>

                <div className="table-responsive-ultra">
                    <table className="table-ultra">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th>Model</th>
                                <th>Plate Number</th>
                                <th>Location</th>
                                <th>Price /Day</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredVehicles.map(v => (
                                <tr key={v._id}>
                                    <td><span className={`badge-type ${v.type.toLowerCase()}`}>{v.type}</span></td>
                                    <td className="fw-800">{v.model}</td>
                                    <td className="text-mut" style={{ fontFamily: 'monospace' }}>{v.plateNumber}</td>
                                    <td className="text-mut"><MapPin size={16} style={{display:'inline', marginBottom:'-2px', color:'#3b82f6'}}/> {v.location}</td>
                                    <td className="fw-800 text-indigo">LKR {v.pricePerDay.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                    <td>
                                        <span className={`badge-status ${v.status === 'Available' ? 'avail' : v.status === 'Maintenance' ? 'maint' : 'booked'}`}>
                                            {v.status === 'Available' ? '✅ Available' : v.status === 'Maintenance' ? '🔧 Maintenance' : '🔒 Booked'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="action-btns">
                                            <button onClick={() => handleEdit(v)} className="btn-icon edit" title="Edit Fleet Item"><Edit2 size={18} /></button>
                                            <button onClick={() => handleDelete(v._id)} className="btn-icon delete" title="Remove from Fleet"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredVehicles.length === 0 && (
                                <tr><td colSpan="7" className="empty-state">📭 No vehicles match your filters.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ENHANCED VEHICLE MODAL */}
            {isModalOpen && (
                <div className="modal-overlay" style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(3px)' }}>
                    <div style={{ 
                        background: '#fff', 
                        borderRadius: '28px', 
                        border: '1px solid #e2e8f0', 
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        width: '90%',
                        maxWidth: '900px'
                    }}>
                        {/* HEADER */}
                        <div style={{ 
                            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                            borderRadius: '28px 28px 0 0',
                            padding: '30px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            position: 'sticky',
                            top: 0,
                            zIndex: 10
                        }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.6rem', color: '#fff', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    {editingVehicle ? '✏️ Update Vehicle' : '🚗 Add New Vehicle'}
                                </h3>
                                <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: '#cbd5e1' }}>
                                    {editingVehicle ? 'Modify vehicle details and specifications' : 'Register a new vehicle to your fleet'}
                                </p>
                            </div>
                            <button 
                                onClick={() => setIsModalOpen(false)} 
                                style={{ 
                                    background: 'rgba(255,255,255,0.1)', 
                                    width: '40px', 
                                    height: '40px', 
                                    borderRadius: '50%', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    color: 'white',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    cursor: 'pointer'
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
                            {/* SECTION 1: VEHICLE IDENTIFICATION */}
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: '2px' }}></div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>🚗 Vehicle Identification</h4>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                                    <div>
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                            <span style={{ color: '#ef4444' }}>*</span> Vehicle Type
                                        </label>
                                        <select
                                            name="type"
                                            value={formData.type}
                                            onChange={handleInputChange}
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                background: 'white',
                                                cursor: 'pointer',
                                                boxSizing: 'border-box'
                                            }}
                                            required
                                        >
                                            <option value="">Select Type...</option>
                                            <option value="Car">🚗 Car (Sedan/SUV)</option>
                                            <option value="Van">🚐 Van (Passenger)</option>
                                            <option value="Bike">🏍️ Motorcycle/Bike</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                            <span style={{ color: '#ef4444' }}>*</span> Model Name
                                        </label>
                                        <input
                                            type="text"
                                            name="model"
                                            value={formData.model}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Honda Civic, Toyota Fortuner"
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: errors.model ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                background: errors.model ? '#fff5f5' : '#fff',
                                                boxSizing: 'border-box',
                                                transition: 'all 0.2s'
                                            }}
                                            required
                                        />
                                        {errors.model && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'block' }}>❌ {errors.model}</span>}
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    <div>
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                            <span style={{ color: '#ef4444' }}>*</span> License Plate
                                        </label>
                                        <input
                                            type="text"
                                            name="plateNumber"
                                            value={formData.plateNumber}
                                            onChange={handleInputChange}
                                            placeholder="e.g., ABC-1234"
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: errors.plateNumber ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                background: errors.plateNumber ? '#fff5f5' : '#fff',
                                                boxSizing: 'border-box',
                                                fontFamily: 'monospace',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.1em',
                                                transition: 'all 0.2s'
                                            }}
                                            required
                                        />
                                        {errors.plateNumber && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'block' }}>❌ {errors.plateNumber}</span>}
                                    </div>
                                    <div>
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                            <span style={{ color: '#ef4444' }}>*</span> Location / Base
                                        </label>
                                        <input
                                            type="text"
                                            name="location"
                                            value={formData.location}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Colombo Central"
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: errors.location ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                background: errors.location ? '#fff5f5' : '#fff',
                                                boxSizing: 'border-box',
                                                transition: 'all 0.2s'
                                            }}
                                            required
                                        />
                                        {errors.location && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'block' }}>❌ {errors.location}</span>}
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 2: PRICING & OPERATIONAL */}
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)', borderRadius: '2px' }}></div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>💰 Pricing & Operations</h4>
                                </div>

                                <div>
                                    <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                        <span style={{ color: '#ef4444' }}>*</span> Daily Rental Rate (LKR)
                                    </label>
                                    <input
                                        type="number"
                                        name="pricePerDay"
                                        step="0.01"
                                        min="0"
                                        value={formData.pricePerDay}
                                        onChange={handleInputChange}
                                        placeholder="3500.00"
                                        style={{ 
                                            width: '100%',
                                            borderRadius: '12px', 
                                            border: errors.pricePerDay ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                            padding: '12px 16px',
                                            fontSize: '0.95rem',
                                            background: errors.pricePerDay ? '#fff5f5' : '#fff',
                                            boxSizing: 'border-box',
                                            transition: 'all 0.2s'
                                        }}
                                        required
                                    />
                                    {errors.pricePerDay && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'block' }}>❌ {errors.pricePerDay}</span>}
                                </div>
                            </div>

                            {/* SECTION 3: VEHICLE IMAGE */}
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', borderRadius: '2px' }}></div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>📸 Vehicle Photo</h4>
                                </div>

                                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                                    <div style={{ 
                                        width: '120px', height: '120px', borderRadius: '16px', background: '#f1f5f9', 
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', 
                                        border: '2px dashed #cbd5e1', flexShrink: 0
                                    }}>
                                        {previewUrl ? (
                                            <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <Truck size={48} color="#94a3b8" />
                                        )}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>Upload Vehicle Image</label>
                                        <input
                                            type="file"
                                            name="image"
                                            onChange={handleInputChange}
                                            accept="image/*"
                                            style={{ 
                                                width: '100%', 
                                                padding: '12px 16px', 
                                                borderRadius: '12px', 
                                                border: '2px dashed #e2e8f0',
                                                cursor: 'pointer'
                                            }}
                                        />
                                        {errors.image && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'block' }}>❌ {errors.image}</span>}
                                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '8px' }}>
                                            💡 Supported formats: JPG, JPEG, PNG, WebP (Max 5MB)
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 4: OPERATIONAL STATUS */}
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', borderRadius: '2px' }}></div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>⚙️ Operational Status</h4>
                                </div>

                                <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>Current Status</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleInputChange}
                                    style={{ 
                                        width: '100%',
                                        borderRadius: '12px', 
                                        border: '2px solid #e2e8f0', 
                                        padding: '12px 16px',
                                        fontSize: '0.95rem',
                                        background: 'white',
                                        cursor: 'pointer',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    <option value="Available">✅ Available (Ready for Booking)</option>
                                    <option value="Booked">🔒 Booked (Currently Reserved)</option>
                                    <option value="Maintenance">🔧 Maintenance (Under Repair)</option>
                                </select>
                            </div>

                            {/* FORM ACTIONS */}
                            <div style={{ 
                                display: 'flex', 
                                gap: '12px', 
                                paddingTop: '24px',
                                borderTop: '1px solid #e2e8f0',
                                justifyContent: 'flex-end'
                            }}>
                                <button 
                                    type="button" 
                                    onClick={() => setIsModalOpen(false)} 
                                    style={{ 
                                        background: '#f1f5f9', 
                                        color: '#64748b', 
                                        border: 'none', 
                                        padding: '12px 28px', 
                                        borderRadius: '12px', 
                                        fontWeight: '700', 
                                        cursor: 'pointer',
                                        fontSize: '0.95rem'
                                    }}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={Object.values(errors).some(e => e) || !formData.model || !formData.plateNumber || !formData.pricePerDay || !formData.location}
                                    style={{ 
                                        background: (Object.values(errors).some(e => e) || !formData.model || !formData.plateNumber || !formData.pricePerDay || !formData.location)
                                            ? 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)'
                                            : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                        color: 'white', 
                                        border: 'none', 
                                        padding: '12px 32px', 
                                        borderRadius: '12px', 
                                        fontWeight: '700', 
                                        cursor: (Object.values(errors).some(e => e) || !formData.model || !formData.plateNumber || !formData.pricePerDay || !formData.location) ? 'not-allowed' : 'pointer',
                                        boxShadow: (Object.values(errors).some(e => e) || !formData.model || !formData.plateNumber || !formData.pricePerDay || !formData.location)
                                            ? 'none'
                                            : '0 8px 16px rgba(59, 130, 246, 0.35)',
                                        fontSize: '0.95rem'
                                    }}
                                >
                                    {editingVehicle ? '💾 Update Vehicle' : '🚀 Add to Fleet'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div >
    );
};

export default TransportDashboard;
