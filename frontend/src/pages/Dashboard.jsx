import React from 'react';
import { useAuth } from '../context/AuthContext';
import AdminDashboard from './AdminDashboard';
import ReservationDashboard from './ReservationDashboard';
import CustomerDashboard from './CustomerDashboard';
import TransportDashboard from './TransportDashboard';
import TourGuideDashboard from './TourGuideDashboard';
import FinanceDashboard from './FinanceDashboard';
import FeedbackDashboard from './FeedbackDashboard';
import InquiryDashboard from './InquiryDashboard';
import '../styles/dashboard.css';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = React.useState('Overview');

    const renderRoleDashboard = () => {
        switch (user?.role) {
            case 'Admin':
                return <AdminDashboard activeTab={activeTab} />;
            case 'Reservation Manager':
                return <ReservationDashboard activeTab={activeTab} />;
            case 'Transport Manager':
                return <TransportDashboard activeTab={activeTab} />;
            case 'Tour Guide Manager':
                return <TourGuideDashboard activeTab={activeTab} />;
            case 'Finance Manager':
                return <FinanceDashboard activeTab={activeTab} />;
            case 'Feedback Manager':
                return <FeedbackDashboard activeTab={activeTab} />;
            case 'Inquiry Manager':
                return <InquiryDashboard activeTab={activeTab} />;
            case 'Customer':
                return <CustomerDashboard activeTab={activeTab} />;
            default:
                return <div>Unauthorized Role</div>;
        }
    };

    return (
        <div className="dashboard-container">
            <div className="sidebar">
                <h2>Horizon <span>Tourism</span></h2>
                <nav>
                    <ul>
                        <li className={activeTab === 'Overview' ? 'active' : ''} onClick={() => setActiveTab('Overview')}>
                            🏠 <span>Overview</span>
                        </li>
                        <li className={activeTab === 'Analytics' ? 'active' : ''} onClick={() => setActiveTab('Analytics')}>
                            📊 <span>Analytics</span>
                        </li>
                        {user?.role === 'Transport Manager' && (
                            <li className={activeTab === 'Drivers' ? 'active' : ''} onClick={() => setActiveTab('Drivers')}>
                                👨‍✈️ <span>Drivers</span>
                            </li>
                        )}
                        {user?.role !== 'Feedback Manager' && (
                            <li className={activeTab === 'Schedules' ? 'active' : ''} onClick={() => setActiveTab('Schedules')}>
                                {user?.role === 'Customer' ? <span>⭐ My Reviews</span> : <span>📅 Schedules</span>}
                            </li>
                        )}
                        <li className={activeTab === 'Profile' ? 'active' : ''} onClick={() => setActiveTab('Profile')}>
                            ⚙️ <span>Profile</span>
                        </li>
                    </ul>
                </nav>
                <div style={{ marginTop: 'auto', padding: '20px 0' }}>
                    <p style={{ fontSize: '12px', opacity: 0.6, textAlign: 'center' }}>v 1.0.4 - Premium</p>
                </div>
            </div>
            <div className="main-content">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: '900', margin: '0 0 8px 0', background: 'linear-gradient(to right, var(--primary-color), var(--accent-color))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-1px' }}>{user?.role} {activeTab}</h1>
                        <p style={{ color: 'var(--text-secondary)', margin: '0', fontSize: '1.1rem', fontWeight: '500' }}>Welcome back, <span style={{ color: 'var(--primary-color)', fontWeight: '700' }}>{user?.name}</span>! 👋</p>
                    </div>
                </div>
                <div className="dashboard-body">
                    {renderRoleDashboard()}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
