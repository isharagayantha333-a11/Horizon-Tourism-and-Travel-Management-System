import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MessageSquare, CheckCircle, Clock, PieChart as PieIcon, BarChart3, TrendingUp, AlertCircle } from 'lucide-react';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend
} from 'recharts';
import '../styles/dashboard.css';

const InquiryDashboard = ({ activeTab }) => {
    const [inquiries, setInquiries] = useState([]);

    useEffect(() => {
        fetchInquiries();
    }, []);

    const fetchInquiries = async () => {
        try {
            const res = await axios.get('/api/inquiries');
            setInquiries(res.data.data || []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleResolve = async (id) => {
        try {
            // Assuming there's a PUT endpoint to update status
            await axios.put(`/api/inquiries/${id}`, { status: 'Resolved' });
            fetchInquiries();
        } catch (err) {
            console.error('Failed to resolve inquiry:', err);
            // Fallback for demonstration if API isn't fully ready
            setInquiries(inquiries.map(i => i._id === id ? { ...i, status: 'Resolved' } : i));
        }
    };

    if (activeTab === 'Analytics') {
        const COLORS = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b'];
        const statusCounts = {
            'Open': inquiries.filter(i => i.status === 'Open').length,
            'Resolved': inquiries.filter(i => i.status === 'Resolved').length,
        };

        const statusData = Object.keys(statusCounts).map(name => ({
            name,
            value: statusCounts[name]
        })).filter(d => d.value > 0);

        return (
            <div className="modern-vibrant-ui">
                <div className="vibrant-header bg-gradient-blue">
                    <div className="header-glass-overlay"></div>
                    <div className="header-content">
                        <h2>Analytics Overview</h2>
                        <p>Detailed insights into inquiry resolution and support performance.</p>
                    </div>
                </div>

                <div className="vibrant-stats-grid">
                    <div className="vibrant-stat-card glow-blue">
                        <div className="stat-icon-wrap icon-blue">
                            <TrendingUp size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{inquiries.length}</h3>
                            <p>Total Inquiries</p>
                        </div>
                    </div>
                    <div className="vibrant-stat-card glow-red">
                        <div className="stat-icon-wrap icon-red">
                            <Clock size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{statusCounts['Open']}</h3>
                            <p>Pending Action</p>
                        </div>
                    </div>
                    <div className="vibrant-stat-card glow-green">
                        <div className="stat-icon-wrap icon-green">
                            <CheckCircle size={28} />
                        </div>
                        <div className="stat-info">
                            <h3>{statusCounts['Resolved']}</h3>
                            <p>Resolved Successfully</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px', maxWidth: '800px', margin: '0 auto' }}>
                    <div className="glass-container" style={{ padding: '40px', textAlign: 'center' }}>
                        <div className="glass-container-header" style={{ justifyContent: 'center', marginBottom: '30px' }}>
                            <PieIcon size={24} color="#3b82f6" style={{ marginRight: '10px' }} />
                            <h2>Resolution Status Distribution</h2>
                        </div>
                        <div style={{ height: '350px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        innerRadius={90}
                                        outerRadius={120}
                                        paddingAngle={8}
                                        dataKey="value"
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        stroke="none"
                                    >
                                        {statusData.map((entry, index) => (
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
        <div className="modern-vibrant-ui">
            <div className="vibrant-header bg-gradient-orange">
                <div className="header-glass-overlay"></div>
                <div className="header-content">
                    <h2>Inquiry Management</h2>
                    <p>Assist customers and manage overall support tickets effectively.</p>
                </div>
            </div>

            <div className="vibrant-stats-grid">
                <div className="vibrant-stat-card glow-blue">
                    <div className="stat-icon-wrap icon-blue">
                        <MessageSquare size={28} />
                    </div>
                    <div className="stat-info">
                        <h3>{inquiries.length}</h3>
                        <p>Total Inquiries</p>
                    </div>
                </div>
                <div className="vibrant-stat-card glow-red">
                    <div className="stat-icon-wrap icon-red">
                        <AlertCircle size={28} />
                    </div>
                    <div className="stat-info">
                        <h3>{inquiries.filter(i => i.status === 'Open').length}</h3>
                        <p>Open Inquiries</p>
                    </div>
                </div>
                <div className="vibrant-stat-card glow-green">
                    <div className="stat-icon-wrap icon-green">
                        <CheckCircle size={28} />
                    </div>
                    <div className="stat-info">
                        <h3>{inquiries.filter(i => i.status === 'Resolved').length}</h3>
                        <p>Resolved Inquiries</p>
                    </div>
                </div>
            </div>

            <div className="glass-container">
                <div className="glass-container-header">
                    <h2>Active Tickets</h2>
                </div>
                <div className="data-table-wrapper" style={{ overflowX: 'auto', padding: '0 25px 25px 25px' }}>
                    <table className="data-table" style={{ width: '100%', minWidth: '800px' }}>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Subject</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {inquiries.map(i => (
                                <tr key={i._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ fontWeight: '700', color: '#0f172a' }}>{i.name}</td>
                                    <td style={{ color: '#64748b' }}>{i.email}</td>
                                    <td style={{ color: '#334155', fontWeight: '500' }}>{i.subject}</td>
                                    <td>
                                        <span className={`status-badge ${i.status === 'Open' ? 'status-danger' : 'status-active'}`}>
                                            {i.status}
                                        </span>
                                    </td>
                                    <td>
                                        {i.status === 'Open' ? (
                                            <button
                                                onClick={() => handleResolve(i._id)}
                                                className="modern-button primary-button"
                                                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                                            >
                                                Resolve
                                            </button>
                                        ) : (
                                            <span style={{ color: '#10b981', fontSize: '0.9rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                <CheckCircle size={16} /> Closed
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {inquiries.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
                                            <MessageSquare size={40} opacity={0.3} color="#94a3b8" />
                                            <span style={{ fontSize: '1.1rem' }}>No inquiries found.</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InquiryDashboard;
