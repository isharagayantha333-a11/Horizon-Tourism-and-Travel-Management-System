import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import LandingPage from './pages/LandingPage';
import BookingForm from './pages/BookingForm';
import Accommodations from './pages/Accommodations';
import AccommodationDetails from './pages/AccommodationDetails';
import Navbar from './components/Navbar';
import Transport from './pages/Transport';
import TourGuides from './pages/TourGuides';
import Chatbot from './components/Chatbot';              // ← added

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <div className="loader">Loading...</div>
        </div>
    );
    if (!user) return <Navigate to="/login" />;
    return children;
};

function App() {
    return (
        <Router>
            <Navbar />
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/book" element={<BookingForm />} />
                <Route path="/accommodations" element={<Accommodations />} />
                <Route path="/vehicles" element={<Transport />} />
                <Route path="/tourguides" element={<TourGuides />} />
                <Route path="/accommodation/:id" element={<AccommodationDetails />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
            </Routes>
            <Chatbot />                                  {/* ← added */}
        </Router>
    );
}

export default App;