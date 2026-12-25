import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, X, Check, Building, CheckCircle, Clock, PieChart as PieIcon, BarChart3, MapPin, Calendar, ChevronLeft, ChevronRight, Search, LogIn, LogOut, Users, ArrowLeft, ArrowRight, User, Mail, ShieldCheck, History, Award, Activity, CheckCircle2, XCircle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/dashboard.css';

const ReservationDashboard = ({ activeTab }) => {
    const { user } = useAuth();
    const [residences, setResidences] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingResidence, setEditingResidence] = useState(null);
    const [reservations, setReservations] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        type: 'Hotel',
        location: '',
        pricePerNight: '',
        description: '',
        availability: true,
        image: ''
    });
    const [errors, setErrors] = useState({});
    const [currentDate, setCurrentDate] = useState(new Date());
    const [showCalendar, setShowCalendar] = useState(false);
    const [calendarViewDate, setCalendarViewDate] = useState(new Date());

    const nextCalendarMonth = () => setCalendarViewDate(new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() + 1, 1));
    const prevCalendarMonth = () => setCalendarViewDate(new Date(calendarViewDate.getFullYear(), calendarViewDate.getMonth() - 1, 1));

    // Stays Directory — Search box value (filters by name or location as user types)
    const [searchTerm, setSearchTerm] = useState('');

    // Stays Directory — Status dropdown (All / Available Only / Booked Only)
    const [filterStatus, setFilterStatus] = useState('All');

    // Stays Directory — Sort order dropdown (A-Z or Z-A by stay name)
    const [sortOrder, setSortOrder] = useState('A-Z');

    // Operation Timeline — the currently selected date to show check-ins/check-outs for
    const [timelineDate, setTimelineDate] = useState(new Date());

    useEffect(() => {
        fetchResidences();
        fetchReservations();
    }, [activeTab]); // Refetch when tab changes to ensure data is fresh

    const fetchResidences = async () => {
        try {
            const res = await axios.get('/api/residences');
            setResidences(res.data.data);
        } catch (err) {
            console.error('Error fetching residences:', err);
        }
    };
    
    const fetchReservations = async () => {
        try {
            const res = await axios.get('/api/reservations');
            setReservations(res.data.data);
        } catch (err) {
            console.error('Error fetching reservations:', err);
        }
    };

    // Prepare data for Analytics
    const availableCount = residences.filter(r => r.availability).length;
    const bookedCount = residences.filter(r => !r.availability).length;

    const chartData = [
        { name: 'Available Stays', value: availableCount },
        { name: 'Booked Stays', value: bookedCount }
    ];

    const COLORS = ['#10b981', '#ef4444'];
    
    const getBookingAnalytics = () => {
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const currentYear = new Date().getFullYear();
        
        const monthlyStats = months.map(month => ({
            name: month,
            Bookings: 0,
            Revenue: 0
        }));
        
        reservations.forEach(res => {
            const date = new Date(res.createdAt);
            if (date.getFullYear() === currentYear) {
                const monthIndex = date.getMonth();
                monthlyStats[monthIndex].Bookings += 1;
                monthlyStats[monthIndex].Revenue += res.totalPrice || 0;
            }
        });
        
        return monthlyStats;
    };
    
    
    /* ── PDF REPORT GENERATION — Logic to create and download the Monthly Accommodation Report ── */
    const generateBookingReport = () => {
        try {
            const monthlyStats = getBookingAnalytics();
            const doc = new jsPDF();
            
            // Header
            doc.setFontSize(22);
            doc.setTextColor(5, 150, 105); // Green theme for Reservation
            doc.text("Horizon Travel - Booking Insights", 14, 20);
            
            doc.setFontSize(16);
            doc.setTextColor(15, 23, 42);
            doc.text("Monthly Accommodation Performance Report", 14, 32);
            
            doc.setFontSize(10);
            doc.setTextColor(100);
            const currentYear = new Date().getFullYear();
            doc.text(`Calendar Year: ${currentYear} | Generated: ${new Date().toLocaleString()}`, 14, 40);

            // Summary Stats
            autoTable(doc, {
                head: [["Metric", "Value"]],
                body: [
                    ["Total Accommodations", residences.length.toString()],
                    ["Current Available Units", availableCount.toString()],
                    ["Current Booked Units", bookedCount.toString()],
                    ["Total Bookings (YTD)", reservations.filter(r => new Date(r.createdAt).getFullYear() === currentYear).length.toString()]
                ],
                startY: 50,
                theme: 'striped',
                headStyles: { fillColor: [5, 150, 105] },
                styles: { fontSize: 11, cellPadding: 5 }
            });

            // Monthly Breakdown
            doc.setFontSize(14);
            doc.setTextColor(15, 23, 42);
            doc.text("Monthly Booking Trends", 14, doc.lastAutoTable.finalY + 15);

            autoTable(doc, {
                head: [["Month", "Total Bookings", "Estimated Revenue", "Avg. Occupancy Indicator"]],
                body: monthlyStats.map(m => [
                    m.name, 
                    m.Bookings.toString(), 
                    `LKR ${m.Revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    m.Bookings > 0 ? "Active" : "Quiet"
                ]),
                startY: doc.lastAutoTable.finalY + 22,
                theme: 'grid',
                headStyles: { fillColor: [59, 130, 246] },
                styles: { fontSize: 10, cellPadding: 4 }
            });

            // Detailed Property Status
            doc.addPage();
            doc.setFontSize(14);
            doc.text("Property Directory & Real-time Status", 14, 20);

            autoTable(doc, {
                head: [["Property Name", "Type", "Location", "Price/Night", "Current Status"]],
                body: residences.map(r => [
                    r.name,
                    r.type,
                    r.location,
                    `LKR ${Number(r.pricePerNight).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    r.availability ? "AVAILABLE" : "BOOKED"
                ]),
                startY: 28,
                theme: 'striped',
                headStyles: { fillColor: [245, 158, 11] }
            });

            const pageCount = doc.internal.getNumberOfPages();
            for(let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(10);
                doc.setTextColor(150);
                doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
            }

            doc.save(`Accommodations_Report_${currentYear}.pdf`);
        } catch (error) {
            console.error("Error generating report:", error);
            alert("Failed to generate report.");
        }
    };

    // Filtering and Sorting logic for Overvew Tab
    const filteredAndSortedResidences = residences
        .filter(res => {
            const matchesSearch = res.name.toLowerCase().includes(searchTerm.toLowerCase()) || res.location.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = filterStatus === 'All' ? true : filterStatus === 'Available' ? res.availability : !res.availability;
            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            if (sortOrder === 'A-Z') {
                return a.name.localeCompare(b.name);
            } else {
                return b.name.localeCompare(a.name);
            }
        });

    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    
    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

    const calendarDays = (baseDate) => {
        if (!baseDate) return [];
        const year = baseDate.getFullYear();
        const month = baseDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const days = [];
        for (let i = 0; i < firstDayOfMonth; i++) days.push(null);
        for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
        return days;
    };

    const toLocalISO = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getBookingsByDate = (date) => {
        if (!date) return [];
        
        const currentZero = new Date(date).setHours(0,0,0,0);
        
        return reservations.filter(res => {
            if (res.status !== 'Confirmed') return false;
            
            const inZero = new Date(res.checkIn).setHours(0,0,0,0);
            const outZero = new Date(res.checkOut).setHours(0,0,0,0);
            
            return currentZero >= inZero && currentZero <= outZero;
        });
    };

    /* ── ANALYTICS TAB — Renders occupancy charts and monthly performance insights ── */
    if (activeTab === 'Analytics') {

        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro" style={{ overflow: 'visible' }}>
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '20px' }}>
                        <div className="header-glass-overlay"></div>
                    </div>
                    <div className="header-content-pro" style={{ flex: 1 }}>
                        <h2>Analytics Hub</h2>
                        <p>Insights into accommodation occupancy and booking trends.</p>
                    </div>
                    <button 
                        className="glass-btn" 
                        onClick={generateBookingReport}
                        style={{ position: 'relative', zIndex: 10, background: 'rgba(255,255,255,0.2)', border: '1px solid white', color: 'white', padding: '10px 20px', borderRadius: '50px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                        <Download size={18} /> Generate Monthly Report
                    </button>
                </div>

                <div className="stats-grid-pro">
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-green-pro">
                            <CheckCircle size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>{availableCount}</h3>
                            <p>Available Stays</p>
                        </div>
                    </div>
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-red-pro">
                            <Clock size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>{bookedCount}</h3>
                            <p>Booked Units</p>
                        </div>
                    </div>
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-blue-pro">
                            <Building size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>{residences.length}</h3>
                            <p>Total Capacity</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }}>
                    <div className="pro-container" style={{ textAlign: 'center', minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                        <div className="pro-container-header" style={{ justifyContent: 'center' }}>
                            <PieIcon size={24} color="#3b82f6" />
                            <h2>Accommodation Occupancy Analysis</h2>
                        </div>
                        <div style={{ height: '450px', width: '100%', marginTop: '20px' }}>
                            {/* Visual chart showing the ratio of Available Stays vs. Booked Stays */}
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={110}
                                        outerRadius={150}
                                        paddingAngle={8}
                                        fill="#8884d8"
                                        dataKey="value"
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    /* ── SCHEDULES TAB — Renders the Operation Timeline (Arrivals & Departures) ── */
    if (activeTab === 'Schedules') {
        /* ── SCHEDULE LOGIC — Filters reservations to find arrivals and departures for the selected date ── */
        const dateStr = timelineDate.toISOString().split('T')[0];
        
        const checkIns = reservations.filter(r => 
            r.status === 'Confirmed' && r.checkIn && r.checkIn.split('T')[0] === dateStr
        );
        
        const checkOuts = reservations.filter(r => 
            r.status === 'Confirmed' && r.checkOut && r.checkOut.split('T')[0] === dateStr
        );

        const changeDay = (offset) => {
            const nextDay = new Date(timelineDate);
            nextDay.setDate(timelineDate.getDate() + offset);
            setTimelineDate(nextDay);
        };

        const TimelineItem = ({ res, type }) => (
            <div style={{ 
                padding: '20px', borderRadius: '16px', background: 'white', 
                border: `1px solid ${type === 'in' ? '#dcfce7' : '#fee2e2'}`,
                borderLeft: `5px solid ${type === 'in' ? '#10b981' : '#ef4444'}`,
                display: 'flex', gap: '15px', alignItems: 'center', transition: 'all 0.2s',
                marginBottom: '15px'
            }} className="timeline-card-hover">
                <div style={{ 
                    width: '45px', height: '45px', borderRadius: '12px', 
                    background: type === 'in' ? '#ecfdf5' : '#fef2f2',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: type === 'in' ? '#10b981' : '#ef4444'
                }}>
                    {type === 'in' ? <LogIn size={20} /> : <LogOut size={20} />}
                </div>
                <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '800', color: '#1e293b', fontSize: '1.05rem' }}>{res.customerName || 'Valued Guest'}</div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>{res.residence?.name || 'Accommodation'} • {res.residence?.location}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '0.85rem', fontWeight: 'bold' }}>
                        <Users size={14} /> {res.guests} Guests
                    </div>
                    <div style={{ 
                        fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: '800', 
                        color: type === 'in' ? '#10b981' : '#ef4444', marginTop: '4px' 
                    }}>
                        {type === 'in' ? 'Arriving' : 'Departing'}
                    </div>
                </div>
            </div>
        );

        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro" style={{ overflow: 'visible' }}>
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '20px' }}>
                        <div className="header-glass-overlay"></div>
                    </div>
                    <div className="header-content-pro" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div>
                            <h2>Operation Timeline</h2>
                            <p>Daily track of arrivals and departures.</p>
                        </div>
                        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                            <div style={{ position: 'relative' }}>
                                <button 
                                    onClick={() => setShowCalendar(!showCalendar)} 
                                    className="glass-btn" 
                                    style={{ background: 'white', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 20px', borderRadius: '50px' }}
                                >
                                    <Calendar size={18} /> Select Date
                                </button>
                                
                                { /* ── CALENDAR POPOVER — Interactive date picker for the operation timeline ── */ }
                                {showCalendar && (
                                    <div className="pro-container" style={{ 
                                        position: 'absolute', top: '60px', right: '0', zIndex: 100, 
                                        width: '320px', padding: '20px', boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                                        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)'
                                    }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                            <button onClick={prevCalendarMonth} className="glass-btn" style={{ padding: '5px', color: '#3b82f6' }}><ChevronLeft size={18} /></button>
                                            <div style={{ fontWeight: '800', color: '#1e293b' }}>{months[calendarViewDate.getMonth()]} {calendarViewDate.getFullYear()}</div>
                                            <button onClick={nextCalendarMonth} className="glass-btn" style={{ padding: '5px', color: '#3b82f6' }}><ChevronRight size={18} /></button>
                                        </div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px', textAlign: 'center' }}>
                                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => <div key={d} style={{ fontSize: '0.7rem', fontWeight: '800', color: '#94a3b8' }}>{d}</div>)}
                                            {calendarDays(calendarViewDate).map((d, i) => (
                                                <div 
                                                    key={i} 
                                                    onClick={() => { if(d) { setTimelineDate(d); setShowCalendar(false); } }}
                                                    style={{ 
                                                        padding: '8px', borderRadius: '10px', fontSize: '0.85rem', cursor: d ? 'pointer' : 'default',
                                                        background: d && d.toDateString() === timelineDate.toDateString() ? '#3b82f6' : 'transparent',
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
                                <button onClick={() => changeDay(-1)} className="glass-btn" style={{ background: 'white', color: '#3b82f6', width: '45px', height: '45px', padding: 0 }}><ArrowLeft /></button>
                                <div style={{ background: 'white', padding: '10px 30px', borderRadius: '50px', color: '#1e293b', fontWeight: '800', minWidth: '220px', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                                    {timelineDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                                </div>
                                <button onClick={() => changeDay(1)} className="glass-btn" style={{ background: 'white', color: '#3b82f6', width: '45px', height: '45px', padding: 0 }}><ArrowRight /></button>
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                    {/* Check-ins */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', padding: '0 10px' }}>
                            <div style={{ padding: '8px', borderRadius: '8px', background: '#dcfce7', color: '#10b981' }}><LogIn size={20} /></div>
                            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Expected Check-ins <span style={{ color: '#10b981', marginLeft: '5px' }}>({checkIns.length})</span></h3>
                        </div>
                        
                        <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '10px' }}>
                            {checkIns.map((res, i) => <TimelineItem key={i} res={res} type="in" />)}
                            {checkIns.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '60px', borderRadius: '24px', border: '2px dashed #e2e8f0', color: '#94a3b8' }}>
                                    <Clock size={40} style={{ marginBottom: '15px', opacity: 0.3 }} />
                                    <p>No arrivals scheduled for this date.</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Check-outs */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px', padding: '0 10px' }}>
                            <div style={{ padding: '8px', borderRadius: '8px', background: '#fee2e2', color: '#ef4444' }}><LogOut size={20} /></div>
                            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Expected Check-outs <span style={{ color: '#ef4444', marginLeft: '5px' }}>({checkOuts.length})</span></h3>
                        </div>

                        <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '10px' }}>
                            {checkOuts.map((res, i) => <TimelineItem key={i} res={res} type="out" />)}
                            {checkOuts.length === 0 && (
                                <div style={{ textAlign: 'center', padding: '60px', borderRadius: '24px', border: '2px dashed #e2e8f0', color: '#94a3b8' }}>
                                    <Clock size={40} style={{ marginBottom: '15px', opacity: 0.3 }} />
                                    <p>No departures scheduled for this date.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <style>{`
                    .timeline-card-hover:hover {
                        transform: translateX(8px);
                        box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05);
                    }
                    .calendar-day-hover:hover {
                        background: #f1f5f9 !important;
                        color: #3b82f6 !important;
                    }
                `}</style>
            </div>
        );
    }

    /* ── PROFILE TAB — Renders manager credentials and operation audit log ── */
    if (activeTab === 'Profile') {
        const confirmedCount = reservations.filter(r => r.status === 'Confirmed').length;
        const totalProcessed = reservations.length;
        const accuracyRate = totalProcessed > 0 ? ((confirmedCount / totalProcessed) * 100).toFixed(1) : 100;

        // Sort by updatedAt for real-time audit accuracy
        const sortedAudit = [...reservations].sort((a, b) => {
            const dateA = new Date(a.updatedAt || a.createdAt);
            const dateB = new Date(b.updatedAt || b.createdAt);
            return dateB - dateA;
        });

        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro" style={{ height: '220px', display: 'flex', alignItems: 'flex-end', padding: '40px', overflow: 'visible' }}>
                    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '20px' }}>
                        <div className="header-glass-overlay"></div>
                    </div>
                    <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: '25px' }}>
                        <div style={{ 
                            width: '100px', height: '100px', borderRadius: '30px', 
                            background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
                            border: '1px solid rgba(255,255,255,0.4)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '2.5rem', fontWeight: '900', color: 'white'
                        }}>
                            {user?.name?.charAt(0) || 'R'}
                        </div>
                        <div>
                            <h2 style={{ fontSize: '2.5rem', marginBottom: '5px' }}>{user?.name || 'Reservation Manager'}</h2>
                            <p style={{ fontSize: '1.1rem', opacity: 0.9 }}>Senior Reservation Executive • New Horizon Tourism</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '30px', marginTop: '30px' }}>
                    {/* Left Column: Info & Stats */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                        <div className="pro-container" style={{ padding: '30px' }}>
                            <div className="pro-container-header" style={{ marginBottom: '25px' }}>
                                <ShieldCheck size={24} color="#10b981" />
                                <h2>Professional Credentials</h2>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                    <div style={{ padding: '12px', borderRadius: '12px', background: '#f0fdf4', color: '#10b981' }}><User size={20} /></div>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Full Name</div>
                                        <div style={{ fontWeight: '700', color: '#1e293b' }}>{user?.name}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                    <div style={{ padding: '12px', borderRadius: '12px', background: '#f0fdf4', color: '#10b981' }}><Mail size={20} /></div>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Email Address</div>
                                        <div style={{ fontWeight: '700', color: '#1e293b' }}>{user?.email}</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                    <div style={{ padding: '12px', borderRadius: '12px', background: '#f0fdf4', color: '#10b981' }}><ShieldCheck size={20} /></div>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Role Permissions</div>
                                        <div style={{ fontWeight: '700', color: '#1e293b' }}>{user?.role} Access</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                    <div style={{ padding: '12px', borderRadius: '12px', background: '#f0fdf4', color: '#10b981' }}><History size={20} /></div>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Employee ID</div>
                                        <div style={{ fontWeight: '700', color: '#1e293b' }}>NH-RES-{user?._id?.slice(-5).toUpperCase()}</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pro-container" style={{ padding: '30px' }}>
                            <div className="pro-container-header" style={{ marginBottom: '25px' }}>
                                <Award size={24} color="#f59e0b" />
                                <h2>Performance Overview</h2>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                                <div style={{ padding: '20px', borderRadius: '20px', background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)', textAlign: 'center', border: '1px solid #bbf7d0' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: '900', color: '#166534' }}>{totalProcessed}</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#15803d', textTransform: 'uppercase', marginTop: '5px' }}>Reservations Handled</div>
                                </div>
                                <div style={{ padding: '20px', borderRadius: '20px', background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', textAlign: 'center', border: '1px solid #bfdbfe' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: '900', color: '#1e40af' }}>{accuracyRate}%</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#1d4ed8', textTransform: 'uppercase', marginTop: '5px' }}>Confirmation Accuracy</div>
                                </div>
                                <div style={{ padding: '20px', borderRadius: '20px', background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', textAlign: 'center', border: '1px solid #fde68a' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: '900', color: '#92400e' }}>{residences.length}</div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: '800', color: '#b45309', textTransform: 'uppercase', marginTop: '5px' }}>Managed Properties</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Activity Log */}
                    {/* ── OPERATION AUDIT LOG — A vertical timeline of the last 10 reservation activities ── */}
                    <div className="pro-container" style={{ display: 'flex', flexDirection: 'column', padding: '30px', maxHeight: '600px' }}>
                        <div className="pro-container-header" style={{ marginBottom: '20px' }}>
                            <Activity size={24} color="#3b82f6" />
                            <h2>Operation Audit Log</h2>
                        </div>
                        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '10px' }}>
                            <div style={{ borderLeft: '2px dashed #e2e8f0', marginLeft: '15px', paddingLeft: '25px', display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                {sortedAudit.slice(0, 10).map((act, i) => (
                                    <div key={i} style={{ position: 'relative' }}>
                                        <div style={{ 
                                            position: 'absolute', left: '-33px', top: '0', 
                                            width: '16px', height: '16px', borderRadius: '50%', 
                                            background: act.status === 'Confirmed' ? '#10b981' : act.status === 'Cancelled' ? '#ef4444' : '#f59e0b',
                                            border: '4px solid white', boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                                        }}></div>
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontWeight: '800', color: '#1e293b', fontSize: '0.9rem' }}>
                                                    {act.status === 'Confirmed' ? 'Verified' : act.status === 'Cancelled' ? 'Rejection' : 'Processing'} Booking
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(act.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                                                Guest <strong>{act.customerName || 'N/A'}</strong> for <strong>{act.residence?.name || 'Accommodation'}</strong>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '8px' }}>
                                                {act.status === 'Confirmed' ? <CheckCircle2 size={12} color="#10b981" /> : <XCircle size={12} color="#ef4444" />}
                                                <span style={{ fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase', color: act.status === 'Confirmed' ? '#10b981' : '#ef4444' }}>
                                                    {act.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    
    /* ── FORM VALIDATION LOGIC — Ensures names, locations, prices, and images follow strict business rules ── */
    const validateField = (name, value) => {
        let error = '';
        switch (name) {
            case 'name':
                if (!value.trim()) error = 'Stay name is required';
                else if (value.trim().length < 3) error = 'Name must be at least 3 characters';
                break;
            case 'location':
                if (!value.trim()) error = 'Location is required';
                else if (value.trim().length < 2) error = 'Location must be at least 2 characters';
                break;
            case 'pricePerNight':
                if (!value) error = 'Price is required';
                else if (isNaN(value) || Number(value) <= 0) error = 'Price must be a positive number';
                else if (!/^\d+\.\d{1,2}$/.test(value)) error = 'Price must include decimals (e.g. 1000.00)';
                break;
            case 'image':
                if (value.trim() && !value.match(/^(https?:\/\/.*\.(?:png|jpg|jpeg|gif|webp|svg))/i) && !value.includes('unsplash.com')) {
                    error = 'Please enter a valid image URL';
                }
                break;
            case 'description':
                if (!value.trim()) error = 'Description is required';
                else if (value.trim().length < 10) error = 'Description should be at least 10 characters';
                break;
            default:
                break;
        }
        return error;
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        let newValue = type === 'checkbox' ? checked : value;

        if (name === 'name' || name === 'location') {
            // Rule: No numbers or symbols allowed - strip as they type
            newValue = value.replace(/[^A-Za-z\s]/g, '');
        }

        setFormData({
            ...formData,
            [name]: newValue
        });

        // Real-time validation
        if (type !== 'checkbox') {
            const error = validateField(name, value);
            setErrors(prev => ({
                ...prev,
                [name]: error
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Final validation check for all fields
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            if (key !== 'availability' && key !== 'type') {
                const error = validateField(key, formData[key]);
                if (error) newErrors[key] = error;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        try {
            if (editingResidence) {
                await axios.put(`/api/residences/${editingResidence._id}`, formData);
            } else {
                await axios.post('/api/residences', formData);
            }
            setIsModalOpen(false);
            setEditingResidence(null);
            setFormData({ name: '', type: 'Hotel', location: '', pricePerNight: '', description: '', availability: true, image: '' });
            setErrors({});
            fetchResidences();
        } catch (err) {
            alert('Operation failed: ' + (err.response?.data?.error || err.message));
        }
    };

    const handleEdit = (res) => {
        setEditingResidence(res);
        setFormData({
            name: res.name,
            type: res.type,
            location: res.location,
            pricePerNight: Number(res.pricePerNight).toFixed(2),
            description: res.description,
            availability: res.availability,
            image: res.image || ''
        });
        setErrors({});
        setIsModalOpen(true);
    };


    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this residence?')) {
            try {
                await axios.delete(`/api/residences/${id}`);
                fetchResidences();
            } catch (err) {
                alert('Delete failed');
            }
        }
    };

    return (
        <div className="professional-ui" style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
            <style dangerouslySetInnerHTML={{__html: `
                @keyframes pulse-soft {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
                .emoji-bounce {
                    display: inline-block;
                    animation: bounce 2s infinite;
                }
                @keyframes bounce {
                    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
                    40% { transform: translateY(-5px); }
                    60% { transform: translateY(-3px); }
                }
                .table-responsive-ultra { overflow-x: auto; }
                .table-ultra { width: 100%; border-collapse: separate; border-spacing: 0 12px; }
                .table-ultra th { text-align: left; padding: 0 20px 10px; color: #94a3b8; font-weight: 800; text-transform: uppercase; font-size: 0.85rem; letter-spacing: 0.05em; }
                .table-ultra td { padding: 20px; background: #f8fafc; font-size: 1rem; }
                .table-ultra tr td:first-child { border-top-left-radius: 12px; border-bottom-left-radius: 12px; }
                .table-ultra tr td:last-child { border-top-right-radius: 12px; border-bottom-right-radius: 12px; }
                .table-ultra tr { transition: 0.2s; }
                .table-ultra tr:hover td { background: #f1f5f9; transform: scale(1.01); }
                .badge-type { padding: 6px 14px; border-radius: 100px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; background: #e2e8f0; color: #475569; }
                .badge-status { padding: 8px 16px; border-radius: 100px; font-size: 0.85rem; font-weight: 800; }
                .badge-status.avail { background: #dcfce7; color: #166534; }
                .badge-status.booked { background: #fee2e2; color: #991b1b; }
                .dash-input-ultra, .dash-select-ultra { padding: 10px 16px; border-radius: 8px; border: 1px solid #cbd5e1; background: #fff; font-size: 0.9rem; outline: none; transition: 0.3s; }
                .dash-input-ultra:focus, .dash-select-ultra:focus { border-color: #3b82f6; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }
            `}}/>

            <div className="dashboard-header-pro">
                <div className="header-content-pro">
                    <h2>🏨 Accommodation Management <span className="emoji-bounce">✨</span></h2>
                    <p>Manage your hotels, resorts, and homestays effortlessly and professionally.</p>
                </div>
                <button
                    className="btn-pro btn-pro-primary"
                    onClick={() => { setEditingResidence(null); setFormData({ name: '', type: 'Hotel', location: '', pricePerNight: '', description: '', availability: true, image: '' }); setErrors({}); setIsModalOpen(true); }}
                >
                    Add New Stay 🌟
                </button>
            </div>

            <div className="stats-grid-pro">
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-blue-pro" style={{ fontSize: '1.5rem' }}>🏢</div>
                    <div className="stat-info-pro">
                        <p>Total Capacity</p>
                        <h3>{residences.length}</h3>
                    </div>
                </div>
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-green-pro" style={{ fontSize: '1.5rem' }}>✅</div>
                    <div className="stat-info-pro">
                        <p>Available Units</p>
                        <h3>{residences.filter(r => r.availability).length}</h3>
                    </div>
                </div>
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-red-pro" style={{ fontSize: '1.5rem' }}>🔒</div>
                    <div className="stat-info-pro">
                        <p>Booked Units</p>
                        <h3>{residences.filter(r => !r.availability).length}</h3>
                    </div>
                </div>
            </div>

            <div className="pro-container">
                <div className="pro-container-header" style={{ flexWrap: 'wrap', justifyContent: 'space-between' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>📋 Stays Directory</h2>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <input
                            type="text"
                            placeholder="🔍 Search stays..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="dash-input-ultra"
                        />
                        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="dash-select-ultra">
                            <option value="All">All Statuses 🟢🔴</option>
                            <option value="Available">Available Only ✅</option>
                            <option value="Booked">Booked Only 🔒</option>
                        </select>
                        <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="dash-select-ultra">
                            <option value="A-Z">Sort: A-Z ⬇️</option>
                            <option value="Z-A">Sort: Z-A ⬆️</option>
                        </select>
                    </div>
                </div>

                <div className="table-responsive-ultra" style={{ padding: '0 24px 24px 24px' }}>
                    <table className="table-ultra">
                        <thead>
                            <tr>
                                <th>Stay Name</th>
                                <th>Type</th>
                                <th>Location</th>
                                <th>Price / Night</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAndSortedResidences.map(res => (
                                <tr key={res._id}>
                                    <td style={{ fontWeight: '600', color: '#0f172a' }}>{res.name}</td>
                                    <td><span className={`badge-type ${res.type.toLowerCase()}`}>{res.type}</span></td>
                                    <td style={{ color: '#64748b' }}><MapPin size={16} style={{display:'inline', marginBottom:'-2px', color:'#3b82f6'}}/> {res.location}</td>
                                    <td style={{ fontWeight: '600', color: '#10b981' }}>LKR {Number(res.pricePerNight).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                    <td>
                                        <span className={`badge-status ${res.availability ? 'avail' : 'booked'}`}>
                                            {res.availability ? '✅ Available' : '🔒 Booked'}
                                        </span>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button onClick={() => handleEdit(res)} className="action-btn-pro action-edit" title="Edit"><Edit size={18} /></button>
                                            <button onClick={() => handleDelete(res._id)} className="action-btn-pro action-delete" title="Delete"><Trash2 size={18} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredAndSortedResidences.length === 0 && (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>📭 No accommodations match your search.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal for Add/Edit with Enhanced Design */}
            {isModalOpen && (
                <div className="modal-overlay" style={{ background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(3px)' }}>
                    <div className="modal-content-pro" style={{ 
                        background: '#fff', 
                        borderRadius: '28px', 
                        border: '1px solid #e2e8f0', 
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        width: '90%',
                        maxWidth: '900px'
                    }}>
                        {/* ENHANCED MODAL HEADER */}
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
                                    {editingResidence ? '✏️ Update Accommodation' : '🏨 Add New Accommodation'}
                                </h3>
                                <p style={{ margin: '6px 0 0 0', fontSize: '0.85rem', color: '#cbd5e1' }}>
                                    {editingResidence ? 'Modify accommodation details and settings' : 'Create a new accommodation listing'}
                                </p>
                            </div>
                            <button 
                                onClick={() => setIsModalOpen(false)} 
                                className="close-btn" 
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
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    hover: { background: 'rgba(255,255,255,0.2)' }
                                }}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* FORM CONTENT */}
                        <form onSubmit={handleSubmit} style={{ padding: '32px' }}>
                            {/* SECTION 1: BASIC INFORMATION */}
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: '2px' }}></div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>📍 Basic Information</h4>
                                </div>

                                <div className="form-group" style={{ marginBottom: '18px' }}>
                                    <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                        <span style={{ color: '#ef4444' }}>*</span> Stay Name
                                        <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>({formData.name.length}/50)</span>
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input 
                                            type="text" 
                                            name="name" 
                                            value={formData.name} 
                                            onChange={handleInputChange} 
                                            placeholder="e.g., Sunset Beach Resort"
                                            maxLength="50"
                                            required 
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: errors.name ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                transition: 'all 0.2s',
                                                background: errors.name ? '#fff5f5' : '#fff',
                                                boxSizing: 'border-box'
                                            }} 
                                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                            onBlur={(e) => e.target.style.borderColor = errors.name ? '#ef4444' : '#e2e8f0'}
                                        />
                                        {formData.name && !errors.name && <Check size={18} style={{ position: 'absolute', right: '14px', top: '12px', color: '#10b981' }} />}
                                    </div>
                                    {errors.name && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>❌ {errors.name}</span>}
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    <div className="form-group">
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                            <span style={{ color: '#ef4444' }}>*</span> Accommodation Type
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
                                                transition: 'all 0.2s',
                                                boxSizing: 'border-box'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                            onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                                        >
                                            <option value="">Select Type...</option>
                                            <option value="Hotel">🏨 Hotel</option>
                                            <option value="Homestay">🏡 Homestay</option>
                                            <option value="Resort">🏖️ Resort</option>
                                            <option value="Villa">🏛️ Villa</option>
                                            <option value="Apartment">🏢 Apartment</option>
                                            <option value="Cabin">🏕️ Cabin</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                            <span style={{ color: '#ef4444' }}>*</span> Price Per Night (LKR)
                                        </label>
                                        <input 
                                            type="number" 
                                            name="pricePerNight" 
                                            step="0.01"
                                            min="0"
                                            value={formData.pricePerNight} 
                                            onChange={handleInputChange} 
                                            placeholder="5000.00"
                                            required 
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: errors.pricePerNight ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                transition: 'all 0.2s',
                                                background: errors.pricePerNight ? '#fff5f5' : '#fff',
                                                boxSizing: 'border-box'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                            onBlur={(e) => e.target.style.borderColor = errors.pricePerNight ? '#ef4444' : '#e2e8f0'}
                                        />
                                        {errors.pricePerNight && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>❌ {errors.pricePerNight}</span>}
                                    </div>
                                </div>

                                <div className="form-group" style={{ marginTop: '18px' }}>
                                    <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                        <span style={{ color: '#ef4444' }}>*</span> Location
                                        <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>({formData.location.length}/100)</span>
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input 
                                            type="text" 
                                            name="location" 
                                            value={formData.location} 
                                            onChange={handleInputChange} 
                                            placeholder="e.g., Mirissa Beach, Southern Province"
                                            maxLength="100"
                                            required 
                                            style={{ 
                                                width: '100%',
                                                borderRadius: '12px', 
                                                border: errors.location ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                                padding: '12px 16px',
                                                fontSize: '0.95rem',
                                                transition: 'all 0.2s',
                                                background: errors.location ? '#fff5f5' : '#fff',
                                                boxSizing: 'border-box'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                            onBlur={(e) => e.target.style.borderColor = errors.location ? '#ef4444' : '#e2e8f0'}
                                        />
                                        {formData.location && !errors.location && <MapPin size={18} style={{ position: 'absolute', right: '14px', top: '12px', color: '#10b981' }} />}
                                    </div>
                                    {errors.location && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>❌ {errors.location}</span>}
                                </div>
                            </div>

                            {/* SECTION 2: ACCOMMODATION MEDIA */}
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)', borderRadius: '2px' }}></div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>🖼️ Media & Visuals</h4>
                                </div>

                                <div className="form-group">
                                    <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>Feature Image URL</label>
                                    <input 
                                        type="text" 
                                        name="image" 
                                        placeholder="https://images.unsplash.com/photo-..." 
                                        value={formData.image} 
                                        onChange={handleInputChange} 
                                        style={{ 
                                            width: '100%',
                                            borderRadius: '12px', 
                                            border: errors.image ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                            padding: '12px 16px',
                                            fontSize: '0.9rem',
                                            transition: 'all 0.2s',
                                            background: errors.image ? '#fff5f5' : '#fff',
                                            boxSizing: 'border-box'
                                        }}
                                        onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                        onBlur={(e) => e.target.style.borderColor = errors.image ? '#ef4444' : '#e2e8f0'}
                                    />
                                    {errors.image && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>❌ {errors.image}</span>}
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '8px', padding: '10px', background: '#f0f4f8', borderRadius: '8px' }}>
                                        💡 Use URLs from Unsplash, Pixabay, or similar free image platforms
                                    </div>

                                    {formData.image && !errors.image && (
                                        <div style={{ marginTop: '16px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
                                            <img 
                                                src={formData.image} 
                                                alt="Preview" 
                                                style={{ width: '100%', height: '180px', objectFit: 'cover' }}
                                                onError={(e) => e.target.style.display = 'none'}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* SECTION 3: DESCRIPTION & DETAILS */}
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)', borderRadius: '2px' }}></div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>📝 Description & Details</h4>
                                </div>

                                <div className="form-group">
                                    <label style={{ color: '#1e293b', fontWeight: '700', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                                        <span style={{ color: '#ef4444' }}>*</span> Detailed Description
                                        <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>({formData.description.length}/500)</span>
                                    </label>
                                    <textarea 
                                        name="description" 
                                        value={formData.description} 
                                        onChange={handleInputChange} 
                                        placeholder="Describe the accommodation, amenities, ambiance, and what guests can expect..."
                                        rows="4"
                                        maxLength="500"
                                        style={{ 
                                            width: '100%',
                                            borderRadius: '12px', 
                                            border: errors.description ? '2px solid #ef4444' : '2px solid #e2e8f0', 
                                            padding: '12px 16px',
                                            fontSize: '0.95rem',
                                            transition: 'all 0.2s',
                                            fontFamily: 'inherit',
                                            background: errors.description ? '#fff5f5' : '#fff',
                                            boxSizing: 'border-box',
                                            resize: 'vertical'
                                        }}
                                        onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                        onBlur={(e) => e.target.style.borderColor = errors.description ? '#ef4444' : '#e2e8f0'}
                                    ></textarea>
                                    {errors.description && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '6px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>❌ {errors.description}</span>}
                                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '8px' }}>
                                        Minimum 10 characters • Maximum 500 characters
                                    </div>
                                </div>
                            </div>

                            {/* SECTION 4: AVAILABILITY STATUS */}
                            <div style={{ marginBottom: '32px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                                    <div style={{ width: '4px', height: '24px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', borderRadius: '2px' }}></div>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#0f172a' }}>✅ Availability Status</h4>
                                </div>

                                <div 
                                    onClick={() => handleInputChange({ target: { name: 'availability', type: 'checkbox', checked: !formData.availability } })}
                                    style={{ 
                                        background: formData.availability ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(16, 185, 129, 0.04) 100%)' : 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(239, 68, 68, 0.04) 100%)', 
                                        padding: '24px', 
                                        borderRadius: '16px', 
                                        border: `2px solid ${formData.availability ? '#d1fae5' : '#fee2e2'}`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div style={{ 
                                            width: '56px', height: '56px', borderRadius: '14px', 
                                            background: formData.availability ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            color: 'white', transition: 'all 0.3s ease',
                                            boxShadow: formData.availability ? '0 8px 16px rgba(16, 185, 129, 0.3)' : '0 8px 16px rgba(239, 68, 68, 0.3)'
                                        }}>
                                            {formData.availability ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: '800', color: '#0f172a', fontSize: '1rem' }}>
                                                {formData.availability ? '✅ Available' : '🔒 Unavailable'}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                                                {formData.availability ? 'Open for new reservations and bookings' : 'Closed for maintenance or fully booked'}
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ 
                                        width: '60px', height: '32px', borderRadius: '50px', 
                                        background: formData.availability ? '#10b981' : '#cbd5e1',
                                        position: 'relative', transition: 'all 0.3s ease',
                                        boxShadow: formData.availability ? '0 4px 12px rgba(16, 185, 129, 0.4)' : 'none'
                                    }}>
                                        <div style={{ 
                                            width: '24px', height: '24px', borderRadius: '50%', background: 'white',
                                            position: 'absolute', top: '4px', 
                                            left: formData.availability ? '32px' : '4px',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                            boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
                                        }}></div>
                                    </div>
                                </div>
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
                                        transition: 'all 0.2s',
                                        fontSize: '0.95rem'
                                    }}
                                    onMouseEnter={(e) => e.target.style.background = '#e2e8f0'}
                                    onMouseLeave={(e) => e.target.style.background = '#f1f5f9'}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={Object.values(errors).some(e => e) || !formData.name || !formData.location || !formData.pricePerNight || !formData.description}
                                    style={{ 
                                        background: (Object.values(errors).some(e => e) || !formData.name || !formData.location || !formData.pricePerNight || !formData.description) 
                                            ? 'linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%)' 
                                            : 'linear-gradient(135deg, #10b981 0%, #059669 100%)', 
                                        color: 'white', 
                                        border: 'none', 
                                        padding: '12px 32px', 
                                        borderRadius: '12px', 
                                        fontWeight: '700', 
                                        cursor: (Object.values(errors).some(e => e) || !formData.name || !formData.location || !formData.pricePerNight || !formData.description) ? 'not-allowed' : 'pointer', 
                                        boxShadow: (Object.values(errors).some(e => e) || !formData.name || !formData.location || !formData.pricePerNight || !formData.description) 
                                            ? 'none' 
                                            : '0 8px 16px rgba(16, 185, 129, 0.35)',
                                        fontSize: '0.95rem',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => !e.target.disabled && (e.target.style.transform = 'translateY(-2px)')}
                                    onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                                >
                                    {editingResidence ? '💾 Update Accommodation' : '🚀 Create Accommodation'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReservationDashboard;
