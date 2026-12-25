import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const formattedEmail = email.trim().toLowerCase();
            const user = await login(formattedEmail, password);

            // Check for pending booking from BookingForm
            const pendingBooking = localStorage.getItem('pendingBooking');
            if (pendingBooking && user.role === 'Customer') {
                const bookingData = JSON.parse(pendingBooking);
                localStorage.removeItem('pendingBooking');
                try {
                    // Get the token that was just set by the login call
                    const token = localStorage.getItem('token');
                    await axios.post('/api/reservations', bookingData, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    alert(`Login Successful! Your booking for "${bookingData.propertyName}" has been confirmed. Check your dashboard for details.`);
                    navigate('/dashboard');
                    return;
                } catch (err) {
                    console.error('Pending booking failed:', err);
                    localStorage.removeItem('pendingBooking');
                    alert('Login Successful, but the reservation could not be completed: ' + (err.response?.data?.error || 'Please try again.'));
                }
            }

            // Check for pending feedback from LandingPage or Accommodation Details
            const pendingFeedback = localStorage.getItem('pendingFeedback');
            if (pendingFeedback && user.role === 'Customer') {
                const feedbackData = JSON.parse(pendingFeedback);
                try {
                    await axios.post('/api/feedback', feedbackData);
                    alert('Login Successful! Your review has been submitted.');
                    localStorage.removeItem('pendingFeedback');

                    // Redirect back to specific property if residence ID exists
                    if (feedbackData.residence) {
                        navigate(`/accommodation/${feedbackData.residence}`);
                    } else {
                        navigate('/');
                    }
                    return;
                } catch (err) {
                    console.error('Pending feedback submission failed:', err);
                    alert('Login Successful, but feedback submission failed.');
                    localStorage.removeItem('pendingFeedback');
                }
            }

            if (user.role === 'Customer') {
                navigate('/');
            } else {
                navigate('/dashboard');
            }
        } catch (err) {
            const errorMsg = err.response?.data?.error || 'Login failed';
            if (errorMsg === 'User not found') {
                alert('This email is not registered. Please register first.');
            }
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h2 style={{ marginBottom: '20px', textAlign: 'center', color: 'var(--primary)' }}>Horizon Tourism</h2>
                <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px' }}>Sri Lanka Travel Management</p>

                {error && <p style={{ color: 'var(--danger)', textAlign: 'center', marginBottom: '15px', fontSize: '14px' }}>{error}</p>}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Email Address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
                            placeholder="admin@sltourism.com"
                        />
                    </div>
                    <div style={{ marginBottom: '30px' }}>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
                            placeholder="••••••••"
                        />
                    </div>
                    <button 
                        type="submit" 
                        className="btn-primary" 
                        style={{ width: '100%', opacity: loading ? 0.7 : 1, cursor: loading ? 'wait' : 'pointer' }}
                        disabled={loading}
                    >
                        {loading ? 'Signing In...' : 'Sign In'}
                    </button>
                    <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '13px', color: '#888' }}>
                        Don't have an account? <Link to="/register" style={{ color: 'var(--accent)', cursor: 'pointer', textDecoration: 'none', fontWeight: '700' }}>Register</Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
