import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, UserCheck, ShieldAlert, LogOut, Search, Trash2, Shield } from 'lucide-react';
import '../styles/dashboard.css';

const AdminDashboard = ({ activeTab }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/api/users');
            setUsers(res.data.data);
            setLoading(false);
        } catch (err) {
            console.error('Error fetching users:', err);
            setLoading(false);
        }
    };

    const handleForceLogout = async (userId) => {
        if (window.confirm('Are you sure you want to remove this user from the system? This will effectively log them out permanently.')) {
            try {
                await axios.delete(`/api/users/${userId}`);
                alert('User removed successfully.');
                fetchUsers();
            } catch (err) {
                alert('Operation failed: ' + (err.response?.data?.error || 'Server error'));
            }
        }
    };

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const customers = filteredUsers.filter(u => u.role === 'Customer');
    const managers = filteredUsers.filter(u => u.role !== 'Customer');

    const StatCard = ({ title, value, icon: Icon, glowColor, iconColor }) => (
        <div className="stat-card-pro">
            <div className={`stat-icon-pro icon-${iconColor}-pro`}>
                <Icon size={24} />
            </div>
            <div className="stat-info-pro">
                <p>{title}</p>
                <h3>{value}</h3>
            </div>
        </div>
    );

    if (loading) return <div className="loader" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Synchronizing User Database...</div>;

    return (
        <div className="professional-ui">
            <div className="dashboard-header-pro">
                <div className="header-content-pro">
                    <h2>Admin Overview</h2>
                    <p>Manage platform users, oversee system managers, and maintain operational flow.</p>
                </div>
            </div>

            <div className="stats-grid-pro">
                <StatCard title="Total Users" value={users.length} icon={Users} iconColor="blue" />
                <StatCard title="Active Customers" value={customers.length} icon={UserCheck} iconColor="green" />
                <StatCard title="System Managers" value={managers.length} icon={ShieldAlert} iconColor="orange" />
            </div>

            <div style={{ position: 'relative', marginBottom: '24px' }}>
                <Search style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
                <input
                    type="text"
                    placeholder="Search users by name, email or role..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-input-pro"
                    style={{ paddingLeft: '44px', paddingRight: '16px', paddingTop: '14px', paddingBottom: '14px' }}
                />
            </div>

            <div className="pro-container">
                <div className="pro-container-header">
                    <Shield color="#2563eb" size={20} />
                    <h2>Platform Management Team</h2>
                </div>
                <div className="data-table-wrapper">
                    <table className="data-table-pro">
                        <thead>
                            <tr>
                                <th>Manager Details</th>
                                <th>Designated Role</th>
                                <th>Access Level</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {managers.map(u => (
                                <tr key={u._id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', color: '#0f172a', fontSize: '1rem' }}>
                                                {u.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '600', color: '#0f172a' }}>{u.name}</div>
                                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{u.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`badge-pro ${u.role === 'Admin' ? 'badge-primary' : 'badge-warning'}`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td><span style={{ color: '#10b981', fontSize: '0.85rem', fontWeight: '500' }}>● Full Authority</span></td>
                                    <td style={{ textAlign: 'right' }}>
                                        <button
                                            onClick={() => handleForceLogout(u._id)}
                                            className="action-btn-pro action-delete"
                                            disabled={u.role === 'Admin'}
                                            style={{ opacity: u.role === 'Admin' ? 0.3 : 1 }}
                                        >
                                            <LogOut size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="pro-container">
                <div className="pro-container-header">
                    <Users color="#10b981" size={20} />
                    <h2>Registered Customers</h2>
                </div>
                <div className="data-table-wrapper">
                    <table className="data-table-pro">
                        <thead>
                            <tr>
                                <th>Customer Information</th>
                                <th>Join Date</th>
                                <th>Status</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map(u => (
                                <tr key={u._id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', color: '#0f172a', fontSize: '1rem' }}>
                                                {u.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: '600', color: '#0f172a' }}>{u.name}</div>
                                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{u.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td><span style={{ color: '#475569', fontSize: '0.9rem' }}>{new Date(u.createdAt).toLocaleDateString()}</span></td>
                                    <td>
                                        <span className="badge-pro badge-success">Active Guest</span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        <button
                                            onClick={() => handleForceLogout(u._id)}
                                            className="action-btn-pro action-delete"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {customers.length === 0 && (
                                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8', fontSize: '0.95rem' }}>No customers found in system database.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
