import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { TrendingUp, DollarSign, PieChart as PieIcon, BarChart3, ArrowDownCircle, ArrowUpCircle, Filter, Calendar, CreditCard, Banknote, RotateCcw, ChevronLeft, ChevronRight, Clock, User, Mail, ShieldCheck, History, Award, Activity, CheckCircle2, XCircle } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import '../styles/dashboard.css';

const FinanceDashboard = ({ activeTab }) => {
    const { user } = useAuth();
    const [stats, setStats] = useState([]);
    const [payments, setPayments] = useState([]);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [selectedPaymentForReport, setSelectedPaymentForReport] = useState(null);
    const [editableReportData, setEditableReportData] = useState({
        customerName: '', email: '', paymentDate: '', bookedItem: '', paymentMethod: '', amount: ''
    });
    const [formErrors, setFormErrors] = useState({});
    const [customerReportNotes, setCustomerReportNotes] = useState('');
    const [selectedCardInfo, setSelectedCardInfo] = useState(null);
    const [filterMethod, setFilterMethod] = useState('All');
    const [filterDate, setFilterDate] = useState('');
    const [calendarDate, setCalendarDate] = useState(new Date());
    const [selectedDayPayments, setSelectedDayPayments] = useState([]);
    const [reservations, setReservations] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
            const statsRes = await axios.get('/api/finance/stats', config);
            const paymentsRes = await axios.get('/api/finance', config);
            const reservationsRes = await axios.get('/api/reservations', config);

            setStats(statsRes.data.data || []);
            setPayments(paymentsRes.data.data || []);
            setReservations(reservationsRes.data.data || []);
        } catch (err) {
            console.error('Finance fetch error:', err.response?.status, err.response?.data?.message || err.message);
        }
    };

    const markAsPaid = async (id) => {
        if (!window.confirm('Are you sure you want to mark this as completed?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/finance/${id}`, 
                { status: 'Completed', paymentDate: new Date() },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchData();
        } catch (err) {
            console.error('Error updating payment:', err);
            alert('Failed to update payment status.');
        }
    };

    const handleRejectPayment = async (id) => {
        if (!window.confirm('Are you sure you want to REJECT this payment? This will permanently cancel it and email the customer.')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/finance/${id}/reject`, {}, { headers: { Authorization: `Bearer ${token}` } });
            fetchData();
            alert('Payment successfully rejected and customer notified!');
        } catch (err) {
            console.error('Error rejecting payment:', err);
            alert('Failed to reject payment.');
        }
    };

    const handleDeletePayment = async (id) => {
        if (!window.confirm('WARNING: Are you sure you want to permanently DELETE this financial record? This action cannot be undone.')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/finance/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
            alert('Payment record deleted permanently!');
        } catch (err) {
            console.error('Error deleting payment:', err);
            alert('Failed to delete payment.');
        }
    };

    const handleSendReceipt = async (id) => {
        try {
            const p = payments.find(pay => pay._id === id);
            let targetEmail = p?.user?.email;
            
            if (!targetEmail || targetEmail === 'N/A') {
                targetEmail = window.prompt("The customer doesn't have an email address on file. Please enter an email address to send the receipt:");
                if (!targetEmail) return; // User cancelled
            }

            alert('Sending receipt...');
            const res = await axios.post(`/api/finance/${id}/receipt`, { targetEmail });
            if (res.data.success) {
                alert('Receipt sent to ' + targetEmail + ' successfully!');
            }
        } catch (err) {
            console.error('Error sending receipt:', err);
            alert(err.response?.data?.error || 'Failed to send receipt.');
        }
    };



    const totalIncome = stats.find(s => s._id === 'Income')?.total || 0;
    const totalExpense = stats.find(s => s._id === 'Expense')?.total || 0;

    // Helper: get local date string YYYY-MM-DD without UTC shift
    const toLocalDateStr = (date) => {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    };

    // Filtering Logic
    const filteredPayments = payments.filter(p => {
        const matchesMethod = filterMethod === 'All' || p.paymentMethod === filterMethod;
        
        let matchesDate = true;
        if (filterDate) {
            // Use updatedAt for Completed (= verified date), createdAt for others
            const refDate = p.status === 'Completed'
                ? (p.updatedAt || p.paymentDate || p.createdAt)
                : (p.createdAt);
            matchesDate = toLocalDateStr(refDate) === filterDate;
        }

        return matchesMethod && matchesDate;
    });
    
    // Calendar Helpers
    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const days = [];
        // Padding for previous month
        for (let i = 0; i < firstDay; i++) {
            days.push({ day: null, currentMonth: false });
        }
        // Current month days
        for (let i = 1; i <= daysInMonth; i++) {
            days.push({ day: i, currentMonth: true, date: new Date(year, month, i) });
        }
        return days;
    };

    const changeMonth = (offset) => {
        const newDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + offset, 1);
        setCalendarDate(newDate);
    };

    const handleDayClick = (dayDate) => {
        if (!dayDate) return;
        const dayStr = toLocalDateStr(dayDate);
        const dayPayments = payments.filter(p => {
            const refDate = p.status === 'Completed'
                ? (p.updatedAt || p.paymentDate || p.createdAt)
                : p.createdAt;
            return toLocalDateStr(refDate) === dayStr;
        });
        setSelectedDayPayments(dayPayments);
    };

    const openReportModal = (p) => {
        if (!p) {
            setSelectedPaymentForReport(null);
            return;
        }
        const reservation = p.reservation;
        const itemName = reservation?.tourGuide?.name || reservation?.residence?.name || reservation?.vehicle?.name || p.category;
        
        setEditableReportData({
            customerName: p.user?.name || 'N/A',
            email: p.user?.email || 'N/A',
            paymentDate: new Date(p.paymentDate || p.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }),
            bookedItem: `${itemName} - (${p.category})`,
            paymentMethod: p.paymentMethod === 'Card' ? 'Card' : 'Cash',
            amount: p.amount?.toString() || '0'
        });
        setSelectedPaymentForReport(p);
        setCustomerReportNotes('');
        setFormErrors({});
        setIsReportModalOpen(true);
    };

    // Form validation function to catch empty fields and invalid data types
    const validateForm = (isSaveOnly = false) => {
        let errors = {};
        let isValid = true;
        
        // 1. AMOUNT VALIDATION: Ensure the amount exists, is a number, and is strictly positive
        if (!editableReportData.amount || isNaN(editableReportData.amount) || Number(editableReportData.amount) <= 0) {
            errors.amount = 'Amount must be a valid number greater than 0.';
            isValid = false;
        }
        
        // 2. PAYMENT METHOD VALIDATION: Ensure the method is specified
        if (!editableReportData.paymentMethod) {
            errors.paymentMethod = 'Payment Method is required.';
            isValid = false;
        }

        // 3. DATE VALIDATION: Ensure a date is provided
        if (!editableReportData.paymentDate) {
            errors.paymentDate = 'Payment Date is required.';
            isValid = false;
        }

        // The following constraints are specifically meant for PDF Invoice generation 
        // (Customer details are strictly required for the document)
        if (!isSaveOnly) {
            // 4. NAME VALIDATION: Ensure a name exists and does not contain any digits
            if (!editableReportData.customerName) {
                errors.customerName = 'Customer Name is required.';
                isValid = false;
            } else if (/\d/.test(editableReportData.customerName)) {
                errors.customerName = 'Customer Name cannot contain numbers.';
                isValid = false;
            }

            // 5. EMAIL VALIDATION: Ensure email exists and mathematically matches standard RFC format (User@Domain.com)
            if (!editableReportData.email) {
                errors.email = 'Email Address is required.';
                isValid = false;
            } else {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(editableReportData.email)) {
                    errors.email = 'Please enter a valid email address.';
                    isValid = false;
                }
            }

            // 6. CATEGORY VALIDATION: Ensure the receipt displays what the customer booked
            if (!editableReportData.bookedItem) {
                errors.bookedItem = 'Item / Category is required.';
                isValid = false;
            }
        }
        
        // Update the state errors object to display warnings inline on the UI
        setFormErrors(errors);
        return isValid;
    };

    const generateCustomerPDF = async (action = 'download') => {
        if (!selectedPaymentForReport) return;
        
        if (!validateForm(false)) {
            return;
        }

        try {
            // Save updates to the DB before generating the PDF
            const token = localStorage.getItem('token');
            if (token) {
                let method = 'Cash';
                if (editableReportData.paymentMethod.toLowerCase().includes('card')) method = 'Card';
                await axios.put(`/api/finance/${selectedPaymentForReport._id}`, {
                    amount: Number(editableReportData.amount),
                    paymentMethod: method,
                    paymentDate: editableReportData.paymentDate ? new Date(editableReportData.paymentDate) : new Date()
                }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchData(); // Refresh background data silently
            }

            const p = selectedPaymentForReport;
            const doc = new jsPDF();
            
            // Header
            doc.setFontSize(26);
            doc.setTextColor(79, 70, 229);
            doc.text("Horizon Travel and Tourism", 14, 25);
            
            doc.setFontSize(16);
            doc.setTextColor(15, 23, 42);
            doc.text("Payment Receipt / Invoice", 14, 38);
            
            // Customer Info
            doc.setFontSize(12);
            doc.setTextColor(50);
            doc.text(`Receipt ID: ${p._id}`, 14, 55);
            doc.text(`Date: ${editableReportData.paymentDate}`, 14, 63);
            
            doc.setFontSize(14);
            doc.setTextColor(15, 23, 42);
            doc.text("Customer Details:", 14, 80);
            
            doc.setFontSize(12);
            doc.setTextColor(50);
            doc.text(`Name: ${editableReportData.customerName}`, 14, 90);
            doc.text(`Email: ${editableReportData.email}`, 14, 98);

            autoTable(doc, {
                head: [["Description", "Payment Method", "Status", "Total Amount"]],
                body: [
                    [editableReportData.bookedItem, editableReportData.paymentMethod, p.status, `LKR ${Number(editableReportData.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`]
                ],
                startY: 115,
                theme: 'grid',
                headStyles: { fillColor: [79, 70, 229] },
                alternateRowStyles: { fillColor: [248, 250, 252] },
                styles: { fontSize: 11, cellPadding: 5 }
            });

            // Notes
            if (customerReportNotes) {
                const finalY = doc.lastAutoTable.finalY || 140;
                doc.setFontSize(12);
                doc.setTextColor(15, 23, 42);
                doc.text("Additional Notes:", 14, finalY + 15);
                
                doc.setFontSize(11);
                doc.setTextColor(50);
                doc.text(customerReportNotes, 14, finalY + 23, { maxWidth: 180 });
            }

            // Footer
            const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
            doc.setFontSize(10);
            doc.setTextColor(150);
            doc.text("Thank you for choosing Horizon Travel and Tourism!", 14, pageHeight - 20);

            if (action === 'view') {
                const pdfBlob = doc.output('blob');
                const pdfUrl = URL.createObjectURL(pdfBlob);
                window.open(pdfUrl, '_blank');
            } else {
                doc.save(`Receipt_${p.user?.name?.replace(/\s+/g, '_') || 'Customer'}_${new Date().toISOString().split('T')[0]}.pdf`);
            }
            
            setSelectedPaymentForReport(null);
            setIsReportModalOpen(false);
            setCustomerReportNotes('');
        } catch (error) {
            console.error("Error generating PDF:", error);
            alert("There was an error generating the PDF format.");
        }
    };

    const generateMonthlyReport = () => {
        try {
            const { monthlyData, categoryData } = getAnalyticsData();
            const doc = jsPDF();
            
            // Header
            doc.setFontSize(22);
            doc.setTextColor(79, 70, 229);
            doc.text("Horizon Travel and Tourism", 14, 20);
            
            doc.setFontSize(16);
            doc.setTextColor(15, 23, 42);
            doc.text("Monthly Financial Performance Report", 14, 32);
            
            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 40);

            // Summary Stats table
            autoTable(doc, {
                head: [["Metric", "Value"]],
                body: [
                    ["Total Gross Income", `LKR ${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
                    ["Total Expenses", `LKR ${totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
                    ["Net Profit / Loss", `LKR ${(totalIncome - totalExpense).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`]
                ],
                startY: 50,
                theme: 'striped',
                headStyles: { fillColor: [79, 70, 229] },
                styles: { fontSize: 11, cellPadding: 5 }
            });

            // Monthly Breakdown table
            doc.setFontSize(14);
            doc.setTextColor(15, 23, 42);
            doc.text("Monthly Cash Flow Breakdown", 14, doc.lastAutoTable.finalY + 15);

            autoTable(doc, {
                head: [["Month", "Income", "Expense", "Net"]],
                body: monthlyData.filter(m => m.Income > 0 || m.Expense > 0).map(m => [
                    m.name, 
                    `LKR ${m.Income.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
                    `LKR ${m.Expense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
                    `LKR ${(m.Income - m.Expense).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                ]),
                startY: doc.lastAutoTable.finalY + 22,
                theme: 'grid',
                headStyles: { fillColor: [16, 185, 129] },
                styles: { fontSize: 10, cellPadding: 4 }
            });

            // Expense Category table
            doc.setFontSize(14);
            doc.setTextColor(15, 23, 42);
            doc.text("Expenses by Category", 14, doc.lastAutoTable.finalY + 15);

            autoTable(doc, {
                head: [["Category", "Total Spent", "% of Total"]],
                body: categoryData.map(c => [
                    c.name, 
                    `LKR ${c.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
                    `${totalExpense > 0 ? ((c.value / totalExpense) * 100).toFixed(1) : '0'}%`
                ]),
                startY: doc.lastAutoTable.finalY + 22,
                theme: 'grid',
                headStyles: { fillColor: [245, 158, 11] },
                styles: { fontSize: 10, cellPadding: 4 }
            });

            const pageCount = doc.internal.getNumberOfPages();
            for(let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(10);
                doc.setTextColor(150);
                doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
            }

            doc.save(`Monthly_Report_${new Date().getFullYear()}_${new Date().getMonth() + 1}.pdf`);
        } catch (error) {
            console.error("Error generating monthly report:", error);
            alert("Failed to generate report.");
        }
    };

    const getAnalyticsData = () => {
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const mData = monthNames.map(month => ({ name: month, Income: 0, Expense: 0 }));

        payments.forEach(p => {
            const date = new Date(p.paymentDate);
            const month = date.getMonth();
            if (p.type === 'Income') mData[month].Income += p.amount;
            else mData[month].Expense += p.amount;
        });

        const categoryCounts = {};
        payments.filter(p => p.type === 'Expense').forEach(p => {
            categoryCounts[p.category] = (categoryCounts[p.category] || 0) + p.amount;
        });

        const cData = Object.keys(categoryCounts).map(name => ({
            name,
            value: categoryCounts[name]
        })).sort((a, b) => b.value - a.value);

        return { monthlyData: mData, categoryData: cData };
    };

    const savePaymentChanges = async () => {
        try {
            if (!validateForm(true)) {
                return;
            }

            const token = localStorage.getItem('token');
            if (!token) return;

            let method = 'Cash';
            if (editableReportData.paymentMethod.toLowerCase().includes('card')) method = 'Card';

            await axios.put(`/api/finance/${selectedPaymentForReport._id}`, {
                amount: Number(editableReportData.amount),
                paymentMethod: method,
                paymentDate: editableReportData.paymentDate ? new Date(editableReportData.paymentDate) : new Date()
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert('Payment details updated successfully!');
            fetchData();
        } catch (error) {
            console.error("Error saving payment changes:", error);
            alert("Failed to save changes.");
        }
    };

    if (activeTab === 'Analytics') {
        const COLORS = ['#10b981', '#ef4444', '#3b82f6', '#f59e0b', '#a855f7', '#ec4899'];
        const { monthlyData, categoryData } = getAnalyticsData();

        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro">
                    <div className="header-glass-overlay"></div>
                    <div className="header-content-pro" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div>
                            <h2>Financial Analytics</h2>
                            <p>Visualizing income, expenses, and overall flow.</p>
                        </div>
                        <button 
                            onClick={generateMonthlyReport}
                            className="glass-btn" 
                            style={{ background: 'white', color: '#7c3aed', padding: '12px 24px', borderRadius: '50px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}
                        >
                            📊 Generate Monthly Report
                        </button>
                    </div>
                </div>

                <div className="stats-grid-pro">
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-green-pro">
                            <ArrowUpCircle size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>LKR {totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                            <p>Gross Income</p>
                        </div>
                    </div>
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-red-pro">
                            <ArrowDownCircle size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3>LKR {totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                            <p>Total Expenses</p>
                        </div>
                    </div>
                    <div className="stat-card-pro">
                        <div className="stat-icon-pro icon-blue-pro">
                            <TrendingUp size={28} />
                        </div>
                        <div className="stat-info-pro">
                            <h3 style={{ color: (totalIncome - totalExpense) >= 0 ? '#059669' : '#dc2626' }}>
                                LKR {(totalIncome - totalExpense).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </h3>
                            <p>Net Profit</p>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '30px' }}>
                    <div className="pro-container" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                        <div className="pro-container-header">
                            <BarChart3 size={24} color="#3b82f6" />
                            <h3>Monthly Cash Flow</h3>
                        </div>
                        <div style={{ height: '300px', width: '100%', marginTop: '20px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                                    />
                                    <Legend iconType="circle" />
                                    <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} barSize={20} />
                                    <Bar dataKey="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="pro-container" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
                        <div className="pro-container-header">
                            <PieIcon size={24} color="#f59e0b" />
                            <h3>Expense Breakdown</h3>
                        </div>
                        <div style={{ height: '300px', width: '100%', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {categoryData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            innerRadius={80}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                                        <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{ textAlign: 'center', color: '#64748b' }}>
                                    <PieIcon size={48} color="#e2e8f0" style={{ marginBottom: '10px' }} />
                                    <p>No expense data recorded yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (activeTab === 'Schedules') {
        const days = getDaysInMonth(calendarDate);
        const monthName = calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });
        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
        
        // Calculate dynamic monthly income for the selected calendar month
        const currentMonthIncome = payments
            .filter(p => {
                const pDate = new Date(p.paymentDate || p.createdAt);
                return pDate.getMonth() === calendarDate.getMonth() && 
                       pDate.getFullYear() === calendarDate.getFullYear() &&
                       p.type === 'Income';
            })
            .reduce((sum, p) => sum + p.amount, 0);

        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro">
                    <div className="header-glass-overlay"></div>
                    <div className="header-content-pro" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <div>
                            <h2>Financial Schedule</h2>
                            <p>Monthly payment roadmap and transaction history.</p>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => changeMonth(-1)} className="glass-btn" style={{ background: 'white', color: '#059669', width: '45px', height: '45px', padding: 0 }}><ChevronLeft /></button>
                            <div style={{ background: 'white', padding: '10px 25px', borderRadius: '50px', color: '#059669', fontWeight: 'bold', minWidth: '180px', textAlign: 'center' }}>{monthName}</div>
                            <button onClick={() => changeMonth(1)} className="glass-btn" style={{ background: 'white', color: '#059669', width: '45px', height: '45px', padding: 0 }}><ChevronRight /></button>
                        </div>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px' }}>
                    <div className="pro-container" style={{ padding: '30px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                                <div key={d} style={{ textAlign: 'center', fontWeight: '800', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase', paddingBottom: '15px' }}>{d}</div>
                            ))}
                            {days.map((d, idx) => {
                                const dayDateStr = d.date 
                                    ? `${d.date.getFullYear()}-${String(d.date.getMonth()+1).padStart(2,'0')}-${String(d.date.getDate()).padStart(2,'0')}`
                                    : null;
                                const isToday = dayDateStr === todayStr;
                                const dayPayments = d.date ? payments.filter(p => {
                                    const refDate = p.status === 'Completed'
                                        ? (p.updatedAt || p.paymentDate || p.createdAt)
                                        : p.createdAt;
                                    return toLocalDateStr(refDate) === dayDateStr;
                                }) : [];
                                
                                const dayIncome = dayPayments.filter(p => p.type === 'Income').reduce((sum, p) => sum + p.amount, 0);
                                const dayExpense = dayPayments.filter(p => p.type === 'Expense').reduce((sum, p) => sum + p.amount, 0);

                                // Booking Logic for this day using full reservations data
                                const activeBookings = reservations
                                    .filter(res => res.status !== 'Cancelled')
                                    .map(res => {
                                        const checkIn = new Date(res.checkIn);
                                        const checkOut = new Date(res.checkOut);
                                        const current = d.date;
                                        
                                        if (!current) return null;

                                        // Accurate date comparison (normalized to YYYY-MM-DD)
                                        const normalize = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
                                        
                                        const currentVal = normalize(current);
                                        const inVal = normalize(checkIn);
                                        const outVal = normalize(checkOut);

                                        // Resolve a friendly name for the booking
                                        const resName = res.residence?.name || res.vehicle?.model || res.tourGuide?.name || "Booking";

                                        if (currentVal === inVal) return { type: 'IN', name: resName };
                                        if (currentVal === outVal) return { type: 'OUT', name: resName };
                                        if (currentVal > inVal && currentVal < outVal) return { type: 'STAY', name: resName };
                                        
                                        return null;
                                    })
                                    .filter(Boolean);

                                return (
                                    <div 
                                        key={idx} 
                                        onClick={() => handleDayClick(d.date)}
                                        style={{ 
                                            minHeight: '130px', padding: '10px', borderRadius: '16px', 
                                            background: !d.currentMonth ? 'rgba(0,0,0,0.02)' : isToday ? '#ecfdf5' : 'white',
                                            border: isToday ? '2px solid #10b981' : '1px solid #f1f5f9',
                                            cursor: d.currentMonth ? 'pointer' : 'default',
                                            transition: 'all 0.2s',
                                            boxShadow: isToday ? '0 4px 12px rgba(16, 185, 129, 0.1)' : 'none',
                                            display: 'flex', flexDirection: 'column', gap: '4px',
                                            overflow: 'hidden'
                                        }}
                                        className={d.currentMonth ? "calendar-day-hover" : ""}
                                    >
                                        <span style={{ fontWeight: '800', color: !d.currentMonth ? '#cbd5e1' : '#1e293b', fontSize: '0.9rem' }}>{d.day}</span>
                                        
                                        {/* Confirmed Transaction Tags only */}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                            {dayPayments
                                                .filter(p => p.status === 'Completed')
                                                .map((p, pi) => (
                                                <div key={pi} style={{ 
                                                    fontSize: '0.65rem', fontWeight: '700', padding: '3px 6px', borderRadius: '6px',
                                                    background: p.type === 'Income' ? '#dcfce7' : '#fee2e2',
                                                    color: p.type === 'Income' ? '#166534' : '#991b1b',
                                                    borderLeft: `3px solid ${p.type === 'Income' ? '#10b981' : '#ef4444'}`,
                                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                                                }}>
                                                    {p.user?.name || 'Customer'} · LKR {p.amount?.toLocaleString()}
                                                </div>
                                            ))}
                                        </div>

                                        {/* Financial Summary at bottom */}
                                        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                            {dayIncome > 0 && (
                                                <div style={{ fontSize: '0.65rem', color: '#10b981', fontWeight: '800', textAlign: 'right' }}>
                                                    +LKR {dayIncome.toLocaleString()}
                                                </div>
                                            )}
                                            {dayExpense > 0 && (
                                                <div style={{ fontSize: '0.65rem', color: '#ef4444', fontWeight: '800', textAlign: 'right' }}>
                                                    -LKR {dayExpense.toLocaleString()}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="pro-container" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                            <Clock size={20} color="#3b82f6" />
                            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Day Breakdown</h3>
                        </div>

                        {selectedDayPayments.length > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '500px' }}>
                                {selectedDayPayments.map((p, i) => (
                                    <div key={i} style={{ padding: '15px', borderRadius: '12px', border: '1px solid #f1f5f9', background: '#f8fafc' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                            <span style={{ fontWeight: '700', color: '#0f172a' }}>{p.user?.name || 'Customer'}</span>
                                            <span style={{ fontWeight: '800', color: p.type === 'Income' ? '#10b981' : '#ef4444' }}>
                                                {p.type === 'Income' ? '+' : '-'} {p.amount.toLocaleString()}
                                            </span>
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{p.category}</div>
                                        <div style={{ fontSize: '0.75rem', marginTop: '5px', color: '#94a3b8' }}>{p.paymentMethod} • {p.status}</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', padding: '40px 0', color: '#94a3b8' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '10px' }}>📅</div>
                                <p>Select a day to view transaction details.</p>
                            </div>
                        )}

                        <div style={{ marginTop: 'auto', padding: '20px', borderRadius: '16px', background: 'linear-gradient(135deg, #3b82f6, #2563eb)', color: 'white' }}>
                            <h4 style={{ margin: '0 0 5px 0', fontSize: '0.9rem', opacity: 0.9 }}>Monthly Forecast ({calendarDate.toLocaleString('default', { month: 'short' })})</h4>
                            <div style={{ fontSize: '1.4rem', fontWeight: '800' }}>LKR {currentMonthIncome.toLocaleString()}</div>
                            <div style={{ fontSize: '0.75rem', opacity: 0.8, marginTop: '5px' }}>Total expected income this month</div>
                        </div>
                    </div>
                </div>
                <style>{`
                    .calendar-day-hover:hover {
                        transform: translateY(-4px);
                        border-color: #3b82f6 !important;
                        box-shadow: 0 10px 20px -5px rgba(0,0,0,0.05);
                    }
                `}</style>
            </div>
        );
    }

    if (activeTab === 'Profile') {
        const completedCount = payments.filter(p => p.status === 'Completed').length;
        const rejectedCount = payments.filter(p => p.status === 'Rejected').length;
        const totalProcessed = completedCount + rejectedCount;
        const accuracyRate = totalProcessed > 0 ? ((completedCount / totalProcessed) * 100).toFixed(1) : '100';
        const totalValue = payments.reduce((sum, p) => sum + p.amount, 0);

        return (
            <div className="professional-ui">
                <div className="dashboard-header-pro">
                    <div className="header-glass-overlay"></div>
                    <div className="header-content-pro">
                        <h2>Manager Profile</h2>
                        <p>Your professional identity and performance summary.</p>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '30px' }}>
                    {/* Left Column: Personal Info */}
                    <div className="pro-container" style={{ padding: '40px', textAlign: 'center' }}>
                        <div style={{ 
                            width: '120px', height: '120px', borderRadius: '50%', 
                            background: 'linear-gradient(135deg, #4f46e5, #6366f1)', 
                            margin: '0 auto 20px', display: 'flex', alignItems: 'center', 
                            justifyContent: 'center', color: 'white', fontSize: '3rem', fontWeight: '800',
                            boxShadow: '0 10px 25px rgba(79, 70, 229, 0.3)', border: '4px solid white'
                        }}>
                            {user?.name?.charAt(0) || 'F'}
                        </div>
                        <h3 style={{ fontSize: '1.6rem', marginBottom: '5px' }}>{user?.name || 'Finance Manager'}</h3>
                        <p style={{ color: '#64748b', fontWeight: '600', marginBottom: '30px' }}>Official {user?.role || 'Finance Manager'}</p>
                        
                        <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', borderRadius: '12px', background: '#f8fafc' }}>
                                <div style={{ background: '#e0f2fe', padding: '10px', borderRadius: '10px' }}><Mail size={18} color="#0ea5e9" /></div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>Email Address</div>
                                    <div style={{ fontWeight: '600', color: '#1e293b' }}>{user?.email || 'N/A'}</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', borderRadius: '12px', background: '#f8fafc' }}>
                                <div style={{ background: '#dcfce7', padding: '10px', borderRadius: '10px' }}><ShieldCheck size={18} color="#10b981" /></div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>Security Level</div>
                                    <div style={{ fontWeight: '600', color: '#1e293b' }}>High Priority Admin</div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '15px', borderRadius: '12px', background: '#f8fafc' }}>
                                <div style={{ background: '#fee2e2', padding: '10px', borderRadius: '10px' }}><Award size={18} color="#ef4444" /></div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>Employee ID</div>
                                    <div style={{ fontWeight: '600', color: '#1e293b' }}>FIN-2024-0089</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Performance & Activity */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                        {/* Performance Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                            <div className="pro-container" style={{ padding: '25px', position: 'relative', overflow: 'hidden' }}>
                                <Activity size={40} color="#3b82f6" style={{ position: 'absolute', right: '-10px', bottom: '-10px', opacity: 0.1 }} />
                                <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: '10px' }}>Total Records</div>
                                <div style={{ fontSize: '2rem', fontWeight: '800', color: '#1e293b' }}>{payments.length}</div>
                            </div>
                            <div className="pro-container" style={{ padding: '25px', position: 'relative', overflow: 'hidden' }}>
                                <CheckCircle2 size={40} color="#10b981" style={{ position: 'absolute', right: '-10px', bottom: '-10px', opacity: 0.1 }} />
                                <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: '10px' }}>Accuracy Rate</div>
                                <div style={{ fontSize: '2rem', fontWeight: '800', color: '#10b981' }}>{accuracyRate}%</div>
                            </div>
                            <div className="pro-container" style={{ padding: '25px', position: 'relative', overflow: 'hidden' }}>
                                <TrendingUp size={40} color="#f59e0b" style={{ position: 'absolute', right: '-10px', bottom: '-10px', opacity: 0.1 }} />
                                <div style={{ fontSize: '0.85rem', fontWeight: '800', color: '#64748b', textTransform: 'uppercase', marginBottom: '10px' }}>Volume</div>
                                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#1e293b' }}>LKR {(totalValue / 1000).toFixed(1)}K</div>
                            </div>
                        </div>

                        {/* Audit Log / Recent Activity */}
                        <div className="pro-container" style={{ flex: 1, padding: '30px', display: 'flex', flexDirection: 'column' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px' }}>
                                <History size={22} color="#4f46e5" />
                                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Audit Log / Recent Activity</h3>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                                {payments
                                    .sort((a, b) => new Date(b.updatedAt || b.paymentDate || b.createdAt) - new Date(a.updatedAt || a.paymentDate || a.createdAt))
                                    .slice(0, 6)
                                    .map((p, i) => (
                                    <div key={i} style={{ 
                                        display: 'flex', gap: '20px', padding: '15px 0', 
                                        borderBottom: i === 5 ? 'none' : '1px solid #f1f5f9',
                                        alignItems: 'flex-start'
                                    }}>
                                        <div style={{ 
                                            marginTop: '4px', width: '32px', height: '32px', borderRadius: '50%', 
                                            background: p.status === 'Completed' ? '#dcfce7' : p.status === 'Rejected' ? '#fee2e2' : '#fef3c7',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            {p.status === 'Completed' ? <CheckCircle2 size={16} color="#10b981" /> : 
                                             p.status === 'Rejected' ? <XCircle size={16} color="#ef4444" /> : 
                                             <Clock size={16} color="#f59e0b" />}
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#1e293b' }}>
                                                {p.status === 'Completed' ? 'Verified payment' : p.status === 'Rejected' ? 'Rejected payment' : 'Reviewed record'} for {p.user?.name || 'Customer'}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>
                                                Category: {p.category} • Amount: LKR {p.amount.toLocaleString()}
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '600' }}>
                                            {new Date(p.updatedAt || p.paymentDate || p.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </div>
                                    </div>
                                ))}
                                {payments.length === 0 && (
                                    <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                                        No recent activities found in logs.
                                    </div>
                                )}
                            </div>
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
                <div className="header-content-pro" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', width: '100%' }}>
                    <div>
                        <h2>Financial Overview</h2>
                        <p>Track your business health, income streams, and pending payments.</p>
                    </div>

                </div>
            </div>

            <div className="stats-grid-pro">
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-green-pro">
                        <ArrowUpCircle size={28} />
                    </div>
                    <div className="stat-info-pro">
                        <h3>LKR {totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                        <p>Total Income</p>
                    </div>
                </div>
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-red-pro">
                        <ArrowDownCircle size={28} />
                    </div>
                    <div className="stat-info-pro">
                        <h3>LKR {totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                        <p>Total Expenses</p>
                    </div>
                </div>
                <div className="stat-card-pro">
                    <div className="stat-icon-pro icon-blue-pro">
                        <TrendingUp size={28} />
                    </div>
                    <div className="stat-info-pro">
                        <h3 style={{ color: (totalIncome - totalExpense) >= 0 ? '#059669' : '#dc2626' }}>
                            LKR {(totalIncome - totalExpense).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </h3>
                        <p>Net Profit</p>
                    </div>
                </div>
            </div>

            <div className="pro-container">
                <div className="pro-container-header" style={{ flexWrap: 'wrap', gap: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                        <DollarSign color="#10b981" size={24} />
                        <h2>Recent Financial Records</h2>
                    </div>

                    {/* Premium Filter Controls */}
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {/* Method Filter */}
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <div style={{ 
                                position: 'absolute', left: '12px', zIndex: 1, 
                                display: 'flex', alignItems: 'center', pointerEvents: 'none' 
                            }}>
                                {filterMethod === 'Card' ? <CreditCard size={16} color="#3b82f6" /> : 
                                 filterMethod === 'Cash' ? <Banknote size={16} color="#10b981" /> : 
                                 <Filter size={16} color="#94a3b8" />}
                            </div>
                            <select
                                value={filterMethod}
                                onChange={(e) => setFilterMethod(e.target.value)}
                                style={{ 
                                    padding: '10px 15px 10px 38px', borderRadius: '12px', 
                                    border: '1px solid #e2e8f0', background: 'white',
                                    fontSize: '0.9rem', fontWeight: '600', color: '#1e293b',
                                    cursor: 'pointer', outline: 'none', transition: 'all 0.2s',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                            >
                                <option value="All">All Methods</option>
                                <option value="Card">Card Payment</option>
                                <option value="Cash">Cash Payment</option>
                            </select>
                        </div>

                        {/* Date Filter */}
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <div style={{ 
                                position: 'absolute', left: '12px', zIndex: 1, 
                                display: 'flex', alignItems: 'center', pointerEvents: 'none' 
                            }}>
                                <Calendar size={16} color={filterDate ? "#3b82f6" : "#94a3b8"} />
                            </div>
                            <input
                                type="date"
                                value={filterDate}
                                onChange={(e) => setFilterDate(e.target.value)}
                                style={{ 
                                    padding: '9px 15px 9px 38px', borderRadius: '12px', 
                                    border: '1px solid #e2e8f0', background: 'white',
                                    fontSize: '0.9rem', fontWeight: '600', color: '#1e293b',
                                    outline: 'none', transition: 'all 0.2s',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                }}
                                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                                onBlur={(e) => e.target.style.borderColor = '#e2e8f0'}
                            />
                        </div>

                        {/* Reset Button */}
                        {(filterMethod !== 'All' || filterDate) && (
                            <button
                                onClick={() => { setFilterMethod('All'); setFilterDate(''); }}
                                className="glass-btn"
                                style={{ 
                                    background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', 
                                    padding: '10px 18px', borderRadius: '12px',
                                    fontSize: '0.85rem', fontWeight: '700', gap: '6px'
                                }}
                            >
                                <RotateCcw size={14} /> Clear
                            </button>
                        )}
                    </div>
                </div>
                <div className="data-table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Category / Item</th>
                                <th>Customer</th>
                                <th>Method</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredPayments.map(p => {
                                const reservation = p.reservation;
                                const itemName = reservation?.tourGuide?.name || reservation?.residence?.name || reservation?.vehicle?.name || p.category;
                                const isIncome = p.type === 'Income';

                                return (
                                    <tr key={p._id}>
                                        <td>
                                            <div style={{ fontWeight: '700', color: '#0f172a' }}>
                                                {new Date(p.paymentDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{new Date(p.paymentDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                <div style={{
                                                    width: '40px', height: '40px', borderRadius: '12px',
                                                    background: isIncome ? '#dcfce7' : '#fee2e2',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontSize: '1.2rem'
                                                }}>
                                                    {p.category === 'Reservation' ? '🏨' : p.category === 'Tour Guide' ? '🧭' : p.category === 'Transport' ? '🚗' : p.category === 'Salary' ? '💼' : '🛠️'}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: '700', color: '#1e293b' }}>{itemName}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{p.category}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: '600', color: '#334155' }}>
                                                {p.user?.name || 'N/A'}
                                            </div>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                                                {p.user?.email || ''}
                                            </div>
                                        </td>
                                        <td>
                                            <span style={{
                                                display: 'inline-flex', alignItems: 'center', gap: '5px',
                                                padding: '6px 14px', borderRadius: '20px', background: '#f1f5f9',
                                                fontSize: '0.85rem', fontWeight: '600', color: '#475569'
                                            }}>
                                                {p.paymentMethod === 'Card' ? '💳 Card' : '💵 Cash'}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{
                                                fontWeight: '800',
                                                color: isIncome ? '#16a34a' : '#dc2626',
                                                fontSize: '1.15rem'
                                            }}>
                                                {isIncome ? '+' : '-'} LKR {p.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </div>
                                        </td>
                                        <td>
                                            <span style={{
                                                padding: '6px 14px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '800',
                                                textTransform: 'uppercase', letterSpacing: '0.5px',
                                                background: p.status === 'Completed' ? '#dcfce7' : p.status === 'Rejected' ? '#fee2e2' : '#fef3c7',
                                                color: p.status === 'Completed' ? '#166534' : p.status === 'Rejected' ? '#991b1b' : '#b45309'
                                            }}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                {p.status === 'Pending' && (
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        <button
                                                            onClick={() => markAsPaid(p._id)}
                                                            className="glass-btn glass-btn-green"
                                                        >
                                                            Confirm Payment
                                                        </button>
                                                        <button
                                                            onClick={() => handleRejectPayment(p._id)}
                                                            className="glass-btn glass-btn-red"
                                                            style={{ background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }}
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}
                                                {p.status === 'Completed' && p.user && (
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        <button
                                                            onClick={() => handleSendReceipt(p._id)}
                                                            className="glass-btn glass-btn-blue"
                                                            style={{ padding: '8px 14px', fontSize: '0.85rem' }}
                                                        >
                                                            ✉️ Send Receipt
                                                        </button>
                                                        <button
                                                            onClick={() => openReportModal(p)}
                                                            className="glass-btn glass-btn-blue"
                                                            style={{ padding: '8px 14px', fontSize: '0.85rem', background: '#e2e8f0', color: '#1e293b' }}
                                                        >
                                                            📄 Create Report
                                                        </button>
                                                    </div>
                                                )}
                                                
                                                {p.paymentMethod === 'Card' && p.reservation && (
                                                    <button
                                                        onClick={() => setSelectedCardInfo(p.reservation)}
                                                        className="glass-btn"
                                                        style={{ padding: '8px 14px', fontSize: '0.85rem', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' }}
                                                    >
                                                        💳 Card Info
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => handleDeletePayment(p._id)}
                                                    className="glass-btn glass-btn-red"
                                                    style={{ padding: '8px 14px', fontSize: '0.85rem', background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171', marginLeft: 'auto' }}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredPayments.length === 0 && (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>
                                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🔍</div>
                                        <p>No financial records found matching your filters.</p>
                                    </td>
                                </tr>
                            )}
                    </tbody>
                    </table>
                </div>
            </div>

            {selectedPaymentForReport && (
                <div className="modal-overlay">
                    <div className="modal-content-pro" style={{ maxWidth: '600px', padding: '30px 40px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <h3 style={{ borderBottom: 'none', paddingBottom: '0', marginBottom: '0' }}>📄 Generate Customer Report</h3>
                            <button 
                                onClick={() => setSelectedPaymentForReport(null)}
                                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', width: '32px', height: '32px', borderRadius: '50%', fontSize: '1.2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
                            >
                                ×
                            </button>
                        </div>
                        <p style={{ color: '#64748b', marginBottom: '25px', fontSize: '0.9rem' }}>Generate an official PDF invoice for this booking.</p>


                        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '25px', border: '1px solid #e2e8f0', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px dashed #cbd5e1' }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Customer Name</label>
                                    <input required type="text" value={editableReportData.customerName} onChange={e => {setEditableReportData({...editableReportData, customerName: e.target.value.replace(/\d/g, '')}); setFormErrors({...formErrors, customerName: null});}} style={{ border: `1px solid ${formErrors.customerName ? '#ef4444' : '#e2e8f0'}`, borderRadius: '8px', padding: '8px 12px', fontSize: '1.05rem', fontWeight: '600', width: '100%' }} />
                                    {formErrors.customerName && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: '600' }}>⚠️ {formErrors.customerName}</span>}
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Email Address</label>
                                    <input required type="email" value={editableReportData.email} onChange={e => {
                                        const newEmail = e.target.value;
                                        setEditableReportData({...editableReportData, email: newEmail});
                                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                                        if (newEmail && !emailRegex.test(newEmail)) {
                                            setFormErrors({...formErrors, email: 'Please enter a valid email address format (e.g., name@domain.com).'});
                                        } else {
                                            setFormErrors({...formErrors, email: null});
                                        }
                                    }} style={{ border: `1px solid ${formErrors.email ? '#ef4444' : '#e2e8f0'}`, borderRadius: '8px', padding: '8px 12px', fontSize: '1.05rem', fontWeight: '600', width: '100%' }} />
                                    {formErrors.email && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: '600' }}>⚠️ {formErrors.email}</span>}
                                </div>
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px dashed #cbd5e1' }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Payment Date & Time</label>
                                    <input required type="text" value={editableReportData.paymentDate} onChange={e => {setEditableReportData({...editableReportData, paymentDate: e.target.value}); setFormErrors({...formErrors, paymentDate: null});}} style={{ border: `1px solid ${formErrors.paymentDate ? '#ef4444' : '#e2e8f0'}`, borderRadius: '8px', padding: '8px 12px', fontSize: '1rem', fontWeight: '600', width: '100%' }} />
                                    {formErrors.paymentDate && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: '600' }}>⚠️ {formErrors.paymentDate}</span>}
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Booked Item / Category</label>
                                    <input required type="text" value={editableReportData.bookedItem} onChange={e => {setEditableReportData({...editableReportData, bookedItem: e.target.value}); setFormErrors({...formErrors, bookedItem: null});}} style={{ border: `1px solid ${formErrors.bookedItem ? '#ef4444' : '#e2e8f0'}`, borderRadius: '8px', padding: '8px 12px', fontSize: '1rem', fontWeight: '600', width: '100%' }} />
                                    {formErrors.bookedItem && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: '600' }}>⚠️ {formErrors.bookedItem}</span>}
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Payment Method</label>
                                    <input required type="text" value={editableReportData.paymentMethod} onChange={e => {setEditableReportData({...editableReportData, paymentMethod: e.target.value}); setFormErrors({...formErrors, paymentMethod: null});}} style={{ border: `1px solid ${formErrors.paymentMethod ? '#ef4444' : '#e2e8f0'}`, borderRadius: '8px', padding: '8px 12px', fontSize: '1.05rem', fontWeight: '600', width: '100%' }} />
                                    {formErrors.paymentMethod && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block', fontWeight: '600' }}>⚠️ {formErrors.paymentMethod}</span>}
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 'bold' }}>Total Amount</label>
                                    <input readOnly type="number" value={editableReportData.amount} style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', fontSize: '1.2rem', fontWeight: '800', color: '#16a34a', width: '100%', background: '#f1f5f9', cursor: 'not-allowed' }} />
                                    <span style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>* Amount is locked to the original transaction price.</span>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={(e) => { e.preventDefault(); generateCustomerPDF('download'); }}>
                            <div className="form-group">
                                <label style={{ fontWeight: '600' }}>Additional Notes / Comments (Optional)</label>
                                <textarea 
                                    rows="3"
                                    placeholder="Enter any notes, payment terms, or thank you message for the customer..."
                                    value={customerReportNotes}
                                    onChange={(e) => setCustomerReportNotes(e.target.value)}
                                    style={{ width: '100%', padding: '12px', border: '1px solid #e2e8f0', borderRadius: '12px', resize: 'vertical' }}
                                />
                            </div>

                            <div className="modal-actions" style={{ marginTop: '30px', display: 'flex', gap: '15px', alignItems: 'center' }}>
                                <button type="button" className="glass-btn" onClick={savePaymentChanges} style={{ padding: '12px 28px', fontSize: '1rem', borderRadius: '50px', background: '#e2e8f0', color: '#1e293b', border: 'none', fontWeight: 'bold' }}>💾 Save Changes</button>
                                <div style={{ flexGrow: 1 }}></div>
                                <button type="button" className="btn-secondary" onClick={() => generateCustomerPDF('view')}>👁️ Preview PDF</button>
                                <button type="submit" className="glass-btn glass-btn-blue" style={{ padding: '12px 28px', fontSize: '1rem', borderRadius: '50px' }}>⬇️ Download Invoice</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {selectedCardInfo && (
                <div className="modal-overlay">
                    <div className="modal-content-pro" style={{ maxWidth: '400px', padding: '30px', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0 }}>💳 Card Details</h3>
                            <button onClick={() => setSelectedCardInfo(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>×</button>
                        </div>
                        <div style={{ background: 'linear-gradient(135deg, #1e293b, #334155)', color: 'white', padding: '25px', borderRadius: '20px', position: 'relative', overflow: 'hidden', marginBottom: '25px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
                            <div style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '5px' }}>CARDHOLDER</div>
                            <div style={{ fontSize: '1.2rem', fontWeight: 'bold', letterSpacing: '1px', marginBottom: '25px' }}>{selectedCardInfo.cardHolder?.toUpperCase() || 'N/A'}</div>
                            
                            <div style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '5px' }}>CARD NUMBER</div>
                            <div style={{ fontSize: '1.3rem', fontWeight: 'bold', letterSpacing: '2px', marginBottom: '25px' }}>
                                {selectedCardInfo.cardNumber?.replace(/(\d{4})/g, '$1 ').trim() || '**** **** **** ****'}
                            </div>

                            <div style={{ display: 'flex', gap: '40px' }}>
                                <div>
                                    <div style={{ fontSize: '0.7rem', opacity: 0.7, marginBottom: '2px' }}>EXPIRY</div>
                                    <div style={{ fontWeight: 'bold' }}>{selectedCardInfo.cardExpiry || 'MM/YY'}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.7rem', opacity: 0.7, marginBottom: '2px' }}>CVV</div>
                                    <div style={{ fontWeight: 'bold' }}>{selectedCardInfo.cardCVV || '***'}</div>
                                </div>
                            </div>
                            <div style={{ position: 'absolute', right: '20px', bottom: '20px', fontSize: '2rem', opacity: 0.2, fontWeight: '800', fontStyle: 'italic' }}>VISA</div>
                        </div>
                        <p style={{ fontSize: '12px', color: '#64748b', textAlign: 'center', marginBottom: '20px' }}>
                            Confidential payment information for administrative verification only.
                        </p>
                        <button 
                            onClick={() => setSelectedCardInfo(null)}
                            style={{ 
                                width: '100%', padding: '14px', background: '#3b82f6', color: 'white', 
                                border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer',
                                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                            }}
                        >
                            Close Preview
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default FinanceDashboard;
