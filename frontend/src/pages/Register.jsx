import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { User, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();

    // Check if tourist came from chatbot via URL parameter
    const fromChatbot = new URLSearchParams(location.search).get('from') === 'chatbot';

    const handleChange = (e) => {
        const { name, value } = e.target;
        let finalValue = value;
        
        if (name === 'name') {
            // Rule: Only letters and spaces allowed - strip numbers and symbols as they type
            finalValue = value.replace(/[^A-Za-z\s]/g, '');
        }
        
        setFormData({ ...formData, [name]: finalValue });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }

        setLoading(true);
        try {
            const res = await axios.post('/api/auth/register', {
                name: formData.name,
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
                role: 'Customer'
            });

            if (res.data.success) {
                // Automatically log them in after registration
                await login(formData.email.trim().toLowerCase(), formData.password);

                // Check if they had a pending booking
                const pendingBooking = localStorage.getItem('pendingBooking');
                if (pendingBooking) {
                    const bookingData = JSON.parse(pendingBooking);
                    try {
                        await axios.post('/api/reservations', bookingData);
                        localStorage.removeItem('pendingBooking');
                        alert('Registration Successful! Your booking is also confirmed.');
                    } catch (err) {
                        console.error('Booking failed after registration:', err);
                    }
                }

                // If came from chatbot, close this tab to return to chatbot
                if (fromChatbot) {
                    setTimeout(() => window.close(), 500);
                } else {
                    navigate('/');
                }
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed. Email might already exist.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8f9fa', padding: '20px' }}>
            <div className="auth-card" style={{ width: '100%', maxWidth: '450px', background: 'white', padding: '40px', borderRadius: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.05)' }}>
                <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: '10px', color: '#1a2a3a' }}>Join Horizon</h2>
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '35px' }}>Start your journey with us today.</p>

                {error && (
                    <div style={{ background: '#fff1f0', color: '#f5222d', padding: '12px', borderRadius: '10px', marginBottom: '20px', fontSize: '0.9rem', border: '1px solid #ffccc7', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}><User size={16} /> Full Name</label>
                        <input
                            type="text"
                            name="name"
                            required
                            placeholder="John Doe"
                            onChange={handleChange}
                            style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}><Mail size={16} /> Email Address</label>
                        <input
                            type="email"
                            name="email"
                            required
                            placeholder="example@gmail.com"
                            onChange={handleChange}
                            style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}><Lock size={16} /> Password</label>
                        <input
                            type="password"
                            name="password"
                            required
                            placeholder="Create a strong password"
                            onChange={handleChange}
                            style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }}
                        />
                    </div>

                    <div style={{ marginBottom: '30px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: '600', fontSize: '0.9rem' }}><Lock size={16} /> Confirm Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            required
                            placeholder="Repeat your password"
                            onChange={handleChange}
                            style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #ddd' }}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%', padding: '15px', borderRadius: '50px',
                            background: 'linear-gradient(45deg, #3498db, #2980b9)',
                            color: 'white', border: 'none', fontWeight: '700',
                            fontSize: '1rem', cursor: loading ? 'wait' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            gap: '10px', boxShadow: '0 8px 15px rgba(52,152,219,0.3)',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Creating Account...' : 'Create Account'} <ArrowRight size={18} />
                    </button>
                </form>

                <div style={{ marginTop: '25px', textAlign: 'center', color: '#666', fontSize: '0.95rem' }}>
                    Already have an account? <Link to="/login" style={{ color: '#3498db', fontWeight: '700', textDecoration: 'none' }}>Sign In</Link>
                </div>

                <div style={{ marginTop: '30px', display: 'flex', alignItems: 'center', gap: '10px', padding: '15px', background: '#f0f9ff', borderRadius: '12px' }}>
                    <ShieldCheck size={20} color="#3498db" />
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#555' }}>Your data is end-to-end encrypted and safe with Horizon Tourism.</p>
                </div>
            </div>
        </div>
    );
};

export default Register;