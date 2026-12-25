import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, User, Mail, Users, Clock, ArrowLeft, ShieldCheck, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import '../styles/dashboard.css';

const BookingForm = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();

    // Item data from Landing Page/Transport Page/Tour Guides Page
    const residence = location.state?.property;
    const transport = location.state?.transport;
    const guide = location.state?.guide;
    const isVehicle = !!transport;
    const isGuide = !!guide;
    const item = guide || transport || residence || { name: "The King's Pavillion", pricePerNight: 180, location: "Colombo" };


    const [formData, setFormData] = useState({
        customerName: '',
        idNo: '',
        email: '',
        phone: '',
        checkIn: '',
        checkOut: '',
        guests: 1,
        stayType: isVehicle ? 'Day' : (isGuide ? 'Day' : 'Night'),
        driver: '',
        paymentMethod: 'Cash',
        cardHolder: '',
        cardNumber: '',
        cardExpiry: '',
        cardCVV: ''
    });

    const [totalPrice, setTotalPrice] = useState(0);
    const [duration, setDuration] = useState(0);
    const [loading, setLoading] = useState(false);
    const [drivers, setDrivers] = useState([]);
    const [errors, setErrors] = useState({});

    // Custom state for Tour Guide Map pickup
    const [residences, setResidences] = useState([]);
    const [selectedPickup, setSelectedPickup] = useState(null);

    useEffect(() => {
        if (isVehicle) {
            fetchDrivers();
        }
    }, [isVehicle]);

    // Fetch residences for the map if isGuide
    useEffect(() => {
        if (isGuide) {
            fetchResidencesForMap();
        }
    }, [isGuide]);

    const fetchResidencesForMap = async () => {
        try {
            const res = await axios.get('/api/residences');
            setResidences(res.data.data);
        } catch (err) {
            console.error('Error fetching accommodations for map:', err);
        }
    };

    const getCoordinates = (locationString) => {
        if (!locationString) return [7.8731, 80.7718];
        const loc = locationString.toLowerCase();
        if (loc.includes('colombo')) return [6.9271, 79.8612];
        if (loc.includes('kandy')) return [7.2906, 80.6337];
        if (loc.includes('galle')) return [6.0367, 80.2170];
        if (loc.includes('nuwara eliya')) return [6.9497, 80.7829];
        if (loc.includes('ella')) return [6.8667, 81.0466];
        if (loc.includes('sigiriya')) return [7.9570, 80.7603];
        if (loc.includes('mirissa')) return [5.9483, 80.4531];
        if (loc.includes('gampaha')) return [7.0873, 79.9992];
        if (loc.includes('negombo')) return [7.2008, 79.8737];
        if (loc.includes('bentota')) return [6.4200, 79.9992];
        if (loc.includes('anuradhapura')) return [8.3114, 80.4037];
        return [7.8731 + (Math.random() - 0.5) * 0.1, 80.7718 + (Math.random() - 0.5) * 0.1];
    };

    const [customIcon, setCustomIcon] = useState(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const icon = new L.Icon({
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
                shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });
            setCustomIcon(icon);
        }
    }, []);

    const fetchDrivers = async () => {
        try {
            const res = await axios.get('/api/drivers?status=Available');
            setDrivers(res.data.data);
        } catch (err) {
            console.error('Error fetching drivers:', err);
        }
    };

    useEffect(() => {
        if (formData.checkIn && formData.checkOut) {
            const start = new Date(formData.checkIn);
            const end = new Date(formData.checkOut);
            if (end < start) {
                setDuration(0);
                setTotalPrice(0);
                return;
            }
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
            setDuration(diffDays);
            const basePrice = isVehicle ? (transport?.pricePerDay) : (isGuide ? guide?.pricePerDay : (residence?.pricePerNight || residence?.price || item?.pricePerNight || 0));
            setTotalPrice(diffDays * basePrice);
        } else {
            const basePrice = isVehicle ? (transport?.pricePerDay) : (isGuide ? guide?.pricePerDay : (item?.pricePerNight || item?.price || 0));
            setTotalPrice(basePrice || 0);
            setDuration(1);
        }
    }, [formData.checkIn, formData.checkOut, item.pricePerNight, item.price, isVehicle, transport, residence, isGuide, guide]);

    // --- FORM VALIDATION RULES (Added as per user requests) ---
    const validateField = (name, value) => {
        let error = "";
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        switch (name) {
            case "customerName":
                // Rule: No numbers allowed in name
                if (!value.trim()) error = "Name is required";
                else if (/\d/.test(value)) error = "Name cannot contain numbers";
                break;
            case "email":
                // Rule: Valid email format
                if (!value.trim()) error = "Email is required";
                else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Invalid email format";
                break;
            case "phone":
                // Rule: Exactly 10 digits
                if (!value.trim()) error = "Phone number is required";
                else if (!/^\d{10}$/.test(value)) error = "Must be exactly 10 digits";
                break;
            case "idNo":
                // Rule: Exactly 12 digits for NIC
                if (!value.trim()) error = "ID/Passport is required";
                else if (!/^\d{12}$/.test(value)) error = "NIC must be 12 digits";
                break;
            case "checkIn":
                // Rule: No past dates
                if (!value) error = "Start date required";
                else if (new Date(value) < today) error = "Cannot be in the past";
                break;
            case "checkOut":
                // Rule: No past dates and must be after check-in
                if (!value) error = "End date required";
                else if (new Date(value) < today) error = "Cannot be in the past";
                else if (formData.checkIn && new Date(value) < new Date(formData.checkIn)) error = "Cannot be before start date";
                break;
            case "cardNumber":
                // Credit Card: 16 digits
                if (formData.paymentMethod === 'Card') {
                    if (!value.trim()) error = "Required";
                    else if (!/^\d{16}$/.test(value.replace(/\s/g, ''))) error = "Must be 16 digits";
                }
                break;
            case "cardExpiry":
                // Credit Card: MM/YY
                if (formData.paymentMethod === 'Card') {
                    if (!value.trim()) error = "Required";
                    else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(value)) error = "Use MM/YY";
                }
                break;
            case "cardCVV":
                // Credit Card: 3 digits
                if (formData.paymentMethod === 'Card') {
                    if (!value.trim()) error = "Required";
                    else if (!/^\d{3}$/.test(value)) error = "Must be 3 digits";
                }
                break;
            case "cardHolder":
                // Credit Card: Holder name required
                if (formData.paymentMethod === 'Card' && !value.trim()) error = "Required";
                break;
            default:
                break;
        }
        return error;
    };

    const validate = () => {
        let newErrors = {};

        // Validate all relevant fields
        let fieldsToValidate = ['customerName', 'idNo', 'email', 'phone', 'checkIn', 'checkOut'];
        if (formData.paymentMethod === 'Card') {
            fieldsToValidate = [...fieldsToValidate, 'cardHolder', 'cardNumber', 'cardExpiry', 'cardCVV'];
        }
        fieldsToValidate.forEach(field => {
            const error = validateField(field, formData[field]);
            if (error) newErrors[field] = error;
        });

        if (isGuide && !selectedPickup) {
            newErrors.map = "Please select a pickup hotel on the map";
            alert('Please select a pickup location (Hotel/Residence) on the map before continuing.');
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        let finalValue = value;
        // Strictly prevent typing anything other than numbers for phone, card number, and CVV
        if (name === 'phone' || name === 'cardNumber' || name === 'cardCVV') {
            finalValue = value.replace(/\D/g, '');
        } else if (name === 'cardExpiry') {
            // Rule: Only numbers allowed, auto-insert / after 2 digits
            const digits = value.replace(/\D/g, '');
            if (digits.length <= 2) {
                finalValue = digits;
            } else {
                finalValue = `${digits.slice(0, 2)}/${digits.slice(2, 4)}`;
            }
        } else if (name === 'idNo') {
            // Remove spaces for ID if needed, but here we just strict 12 digits as well based on previous validation
            finalValue = value.replace(/\D/g, '');
        } else if (name === 'customerName' || name === 'cardHolder') {
            // Rule: Only letters and spaces allowed - remove numbers and symbols as they type
            finalValue = value.replace(/[^A-Za-z\s]/g, '');
        }

        setFormData({ ...formData, [name]: finalValue });

        // Real-time validation
        const fieldError = validateField(name, finalValue);
        setErrors(prev => ({ ...prev, [name]: fieldError }));
    };

    // Helper for today's date in YYYY-MM-DD format
    const getTodayString = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        const finalResidenceId = isGuide && selectedPickup ? selectedPickup._id : residence?._id;

        const bookingPayload = {
            residence: finalResidenceId,
            vehicle: transport?._id,
            tourGuide: guide?._id,
            checkIn: formData.checkIn,
            checkOut: formData.checkOut,
            guests: formData.guests,
            totalPrice: totalPrice,
            customerName: formData.customerName,
            idNo: formData.idNo,
            email: formData.email,
            phone: formData.phone,
            driver: formData.driver || undefined,
            propertyName: item.name,
            paymentMethod: formData.paymentMethod,
            cardHolder: formData.paymentMethod === 'Card' ? formData.cardHolder : undefined,
            cardNumber: formData.paymentMethod === 'Card' ? formData.cardNumber : undefined,
            cardExpiry: formData.paymentMethod === 'Card' ? formData.cardExpiry : undefined,
            cardCVV: formData.paymentMethod === 'Card' ? formData.cardCVV : undefined
        };

        if (user && user.role === 'Customer') {
            setLoading(true);
            try {
                await axios.post('/api/reservations', bookingPayload);
                alert(`Success! Your ${isVehicle ? 'vehicle rental' : (isGuide ? 'tour guide booking' : 'stay')} is confirmed.`);
                navigate('/dashboard');
            } catch (err) {
                alert(err.response?.data?.error || 'Booking failed.');
            } finally {
                setLoading(false);
            }
        } else {
            localStorage.setItem('pendingBooking', JSON.stringify(bookingPayload));
            alert('Details Validated! Please Sign In to finalize your secure reservation.');
            navigate('/login');
        }
    };

    return (
        <div style={{ background: '#f8f9fa', minHeight: '100vh', padding: '120px 20px 60px' }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 380px', gap: '40px' }}>

                <div style={{ background: 'white', padding: '40px', borderRadius: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
                    <button onClick={() => navigate(-1)} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#666', cursor: 'pointer', marginBottom: '25px', fontWeight: '600' }}>
                        <ArrowLeft size={18} /> Back
                    </button>

                    <h2 style={{ fontSize: '2rem', marginBottom: '10px', color: '#1a2a3a' }}>
                        {isVehicle ? 'Book Your Ride' : (isGuide ? 'Book Your Guide' : 'Secure Your Dream Stay')}
                    </h2>
                    <p style={{ color: '#666', marginBottom: '35px' }}>
                        Reservation for <strong>{item.name}</strong>.
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><User size={16} /> Full Name</label>
                                <input type="text" name="customerName" required placeholder="Enter full name" value={formData.customerName} onChange={handleChange} style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.customerName ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                {errors.customerName && <span style={{ color: '#e74c3c', fontSize: '12px' }}>{errors.customerName}</span>}
                            </div>
                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><ShieldCheck size={16} /> ID / Passport</label>
                                <input type="text" name="idNo" required placeholder="NIC / Passport No" value={formData.idNo} onChange={handleChange} style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.idNo ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                {errors.idNo && <span style={{ color: '#e74c3c', fontSize: '12px' }}>{errors.idNo}</span>}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Mail size={16} /> Email Address</label>
                                <input type="email" name="email" required placeholder="email@example.com" value={formData.email} onChange={handleChange} style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.email ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                {errors.email && <span style={{ color: '#e74c3c', fontSize: '12px' }}>{errors.email}</span>}
                            </div>
                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Phone size={16} /> Phone Number</label>
                                <input type="text" name="phone" required placeholder="Contact Number" value={formData.phone} onChange={handleChange} style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.phone ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                {errors.phone && <span style={{ color: '#e74c3c', fontSize: '12px' }}>{errors.phone}</span>}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div className="form-group">
                                <label><Calendar size={16} /> {isVehicle ? 'Pickup Date' : 'Check-In'}</label>
                                <input type="date" name="checkIn" required value={formData.checkIn} onChange={handleChange} min={getTodayString()} style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.checkIn ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                {errors.checkIn && <span style={{ color: '#e74c3c', fontSize: '12px' }}>{errors.checkIn}</span>}
                            </div>
                            <div className="form-group">
                                <label><Calendar size={16} /> {isVehicle ? 'Return Date' : 'Check-Out'}</label>
                                <input type="date" name="checkOut" required value={formData.checkOut} onChange={handleChange} min={formData.checkIn || getTodayString()} style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.checkOut ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                {errors.checkOut && <span style={{ color: '#e74c3c', fontSize: '12px' }}>{errors.checkOut}</span>}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '35px' }}>
                            <div className="form-group">
                                <label><Users size={16} /> {isVehicle ? 'Passengers' : 'Persons'}</label>
                                <input type="number" name="guests" min="1" required value={formData.guests} onChange={handleChange} style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd', width: '100%' }} />
                            </div>
                            <div className="form-group">
                                <label><Clock size={16} /> Category</label>
                                <select name="stayType" value={formData.stayType} onChange={handleChange} style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd', width: '100%', background: 'white' }}>
                                    {isVehicle ? (
                                        <>
                                            <option value="Day">Daily Rental</option>
                                            <option value="Long">Long Term</option>
                                        </>
                                    ) : (
                                        isGuide ? (
                                            <>
                                                <option value="Day">Daily Guide</option>
                                                <option value="Multiple">Multiple Days</option>
                                            </>
                                        ) : (
                                            <>
                                                <option value="Night">Per Night</option>
                                                <option value="Day">Day Room</option>
                                            </>
                                        )
                                    )}
                                </select>
                            </div>
                        </div>

                        {isVehicle && (
                            <div className="form-group" style={{ marginBottom: '35px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    👨‍✈️ Select Preferred Driver
                                </label>
                                <select
                                    name="driver"
                                    value={formData.driver}
                                    onChange={handleChange}
                                    style={{ padding: '12px', borderRadius: '10px', border: '1px solid #ddd', width: '100%', background: 'white' }}
                                    required
                                >
                                    <option value="">-- Choose a Professional Driver --</option>
                                    {drivers.map(d => (
                                        <option key={d._id} value={d._id}>
                                            {d.name} ({d.type === 'All' ? 'All Vehicles' : d.type})
                                        </option>
                                    ))}
                                </select>
                                <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
                                    * All our drivers are licensed professionals with 5+ years experience.
                                </p>
                            </div>
                        )}

                        {isGuide && (
                            <div className="form-group" style={{ marginBottom: '35px' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', fontWeight: 'bold' }}>
                                    🗺️ Select Pickup Location from Live Map (Our Partner Hotels & Stays)
                                </label>
                                <div style={{ height: '350px', width: '100%', borderRadius: '15px', overflow: 'hidden', border: `2px solid ${errors.map ? '#e74c3c' : '#ddd'}`, marginBottom: '10px', position: 'relative', zIndex: 0 }}>
                                    <MapContainer center={[7.8731, 80.7718]} zoom={7} style={{ height: '100%', width: '100%' }}>
                                        <TileLayer
                                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                        />
                                        {residences.map(res => (
                                            customIcon ? (
                                                <Marker
                                                    key={res._id}
                                                    position={getCoordinates(res.location)}
                                                    icon={customIcon}
                                                    eventHandlers={{
                                                        click: () => {
                                                            setSelectedPickup(res);
                                                            setErrors({ ...errors, map: null });
                                                        },
                                                    }}
                                                >
                                                    <Popup>
                                                        <div style={{ textAlign: 'center' }}>
                                                            <strong style={{ display: 'block', fontSize: '1rem', marginBottom: '5px' }}>{res.name}</strong>
                                                            <span style={{ color: '#666', fontSize: '0.85rem' }}>{res.location}</span><br />
                                                            <button
                                                                onClick={(e) => { e.stopPropagation(); setSelectedPickup(res); setErrors({ ...errors, map: null }); }}
                                                                style={{ marginTop: '10px', background: '#10b981', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}
                                                            >
                                                                Select as Pickup
                                                            </button>
                                                        </div>
                                                    </Popup>
                                                </Marker>
                                            ) : null
                                        ))}
                                    </MapContainer>
                                </div>
                                {selectedPickup ? (
                                    <div style={{ padding: '15px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ color: '#065f46' }}><strong>✅ Selected Pickup:</strong> {selectedPickup.name} ({selectedPickup.location})</span>
                                        <button type="button" onClick={() => setSelectedPickup(null)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontWeight: 'bold' }}>Clear</button>
                                    </div>
                                ) : (
                                    <div style={{ padding: '15px', background: 'rgba(52, 152, 219, 0.1)', border: '1px dotted #3498db', borderRadius: '10px', color: '#2980b9' }}>
                                        👉 Please tap on a map marker to select your preferred pickup hotel/residence for the Tour Guide.
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="form-group" style={{ marginBottom: '35px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
                                💳 Payment Method
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div
                                    onClick={() => setFormData({ ...formData, paymentMethod: 'Cash' })}
                                    style={{
                                        padding: '15px', borderRadius: '15px', border: `2px solid ${formData.paymentMethod === 'Cash' ? '#3498db' : '#eee'}`,
                                        background: formData.paymentMethod === 'Cash' ? 'rgba(52, 152, 219, 0.05)' : 'white',
                                        cursor: 'pointer', textAlign: 'center', transition: 'all 0.3s ease'
                                    }}
                                >
                                    <span style={{ fontSize: '1.5rem', display: 'block' }}>💵</span>
                                    <span style={{ fontWeight: '600', color: formData.paymentMethod === 'Cash' ? '#3498db' : '#666' }}>Cash</span>
                                </div>
                                <div
                                    onClick={() => setFormData({ ...formData, paymentMethod: 'Card' })}
                                    style={{
                                        padding: '15px', borderRadius: '15px', border: `2px solid ${formData.paymentMethod === 'Card' ? '#3498db' : '#eee'}`,
                                        background: formData.paymentMethod === 'Card' ? 'rgba(52, 152, 219, 0.05)' : 'white',
                                        cursor: 'pointer', textAlign: 'center', transition: 'all 0.3s ease'
                                    }}
                                >
                                    <span style={{ fontSize: '1.5rem', display: 'block' }}>💳</span>
                                    <span style={{ fontWeight: '600', color: formData.paymentMethod === 'Card' ? '#3498db' : '#666' }}>Credit Card</span>
                                </div>
                            </div>
                        </div>

                        {formData.paymentMethod === 'Card' && (
                            <div style={{ padding: '25px', background: '#f8fafc', borderRadius: '15px', border: '1px solid #e2e8f0', marginBottom: '35px' }}>
                                <h4 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    💳 Credit Card Information
                                </h4>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Cardholder Name</label>
                                    <input type="text" name="cardHolder" value={formData.cardHolder} onChange={handleChange} placeholder="As printed on card" style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.cardHolder ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                    {errors.cardHolder && <span style={{ color: '#e74c3c', fontSize: '11px' }}>{errors.cardHolder}</span>}
                                </div>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Card Number</label>
                                    <input type="text" name="cardNumber" maxLength="16" value={formData.cardNumber} onChange={handleChange} placeholder="0000 0000 0000 0000" style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.cardNumber ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                    {errors.cardNumber && <span style={{ color: '#e74c3c', fontSize: '11px' }}>{errors.cardNumber}</span>}
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div className="form-group">
                                        <label>Expiry Date</label>
                                        <input type="text" name="cardExpiry" maxLength="5" value={formData.cardExpiry} onChange={handleChange} placeholder="MM/YY" style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.cardExpiry ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                        {errors.cardExpiry && <span style={{ color: '#e74c3c', fontSize: '11px' }}>{errors.cardExpiry}</span>}
                                    </div>
                                    <div className="form-group">
                                        <label>CVV</label>
                                        <input type="text" name="cardCVV" maxLength="3" value={formData.cardCVV} onChange={handleChange} placeholder="123" style={{ padding: '12px', borderRadius: '10px', border: `1px solid ${errors.cardCVV ? '#e74c3c' : '#ddd'}`, width: '100%' }} />
                                        {errors.cardCVV && <span style={{ color: '#e74c3c', fontSize: '11px' }}>{errors.cardCVV}</span>}
                                    </div>
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                            style={{
                                width: '100%', padding: '16px', fontSize: '1.1rem', borderRadius: '50px',
                                background: 'linear-gradient(45deg, #3498db, #2980b9)', border: 'none',
                                boxShadow: '0 8px 15px rgba(52, 152, 219, 0.3)',
                                opacity: loading ? 0.7 : 1,
                                cursor: loading ? 'wait' : 'pointer'
                            }}
                        >
                            {loading ? 'Processing...' : user ? `Confirm & Book ${isVehicle ? 'Ride' : (isGuide ? 'Guide' : 'Stay')} →` : 'Confirm & Proceed →'}
                        </button>
                    </form>
                </div>

                <div style={{ position: 'sticky', top: '120px', height: 'fit-content' }}>
                    <div style={{ background: '#1a2a3a', color: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }}>
                        <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px', marginBottom: '20px' }}>Summary</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                            <span style={{ opacity: 0.7 }}>Base Rate</span>
                            <span>LKR {Number(isVehicle ? transport?.pricePerDay : (residence?.pricePerNight || residence?.price || item?.pricePerNight || 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                            <span style={{ opacity: 0.7 }}>Duration</span>
                            <span>{duration} {formData.stayType}(s)</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px', padding: '20px 0', borderTop: '1px dotted rgba(255,255,255,0.2)', borderBottom: '1px dotted rgba(255,255,255,0.2)' }}>
                            <span style={{ fontSize: '1.2rem', fontWeight: '700' }}>Total</span>
                            <span style={{ fontSize: '1.8rem', fontWeight: '800', color: '#2ecc71' }}>LKR {totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }
    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }
    componentDidCatch(error, errorInfo) {
        console.error("BookingForm Caught Error:", error, errorInfo);
        this.setState({ errorInfo });
    }
    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '50px', background: '#ffebee', color: '#c0392b', minHeight: '100vh', whiteSpace: 'pre-wrap' }}>
                    <h1>Something went wrong rendering the booking form.</h1>
                    <p>{this.state.error && this.state.error.toString()}</p>
                    <details style={{ marginTop: '20px' }}>
                        <summary>Error Details</summary>
                        {this.state.errorInfo && this.state.errorInfo.componentStack}
                    </details>
                </div>
            );
        }
        return this.props.children;
    }
}

export default function BookingFormWithErrorBoundary() {
    return (
        <ErrorBoundary>
            <BookingForm />
        </ErrorBoundary>
    );
}
