const Payment = require('../models/Payment');
const Reservation = require('../models/Reservation');

exports.getPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate('user')
            /* ── INTEGRATION POINT 1: SHARED DATA ── 
               Finance module fetches data directly from the Reservation module to calculate revenue. */
            .populate({
                path: 'reservation',
                populate: [
                    { path: 'residence' },
                    { path: 'vehicle' },
                    { path: 'tourGuide' }
                ]
            });
        res.status(200).json({ success: true, count: payments.length, data: payments });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.getFinanceStats = async (req, res) => {
    try {
        const stats = await Payment.aggregate([
            { $group: { _id: '$type', total: { $sum: '$amount' } } }
        ]);
        res.status(200).json({ success: true, data: stats });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

exports.updatePayment = async (req, res) => {
    try {
        const payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!payment) {
            return res.status(404).json({ success: false, error: 'Payment record not found' });
        }

        /* ── INTEGRATION POINT 2: STATUS AUTO-SYNC ── 
           If Finance Manager confirms a payment, it automatically updates the Reservation Manager's dashboard. */
        if (req.body.status === 'Completed' && payment.reservation) {
            await Reservation.findByIdAndUpdate(payment.reservation, { status: 'Confirmed' });
        }

        res.status(200).json({ success: true, data: payment });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Delete a payment completely from database
// @route   DELETE /api/finance/:id
// @access  Private (Admin, Finance Manager)
exports.deletePayment = async (req, res) => {
    try {
        const payment = await Payment.findByIdAndDelete(req.params.id);

        if (!payment) {
            return res.status(404).json({ success: false, error: 'Payment record not found' });
        }

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Create a payment (e.g., for reservations by Finance Manager)
// @route   POST /api/finance
// @access  Private (Admin, Finance Manager)
exports.createPayment = async (req, res) => {
    try {
        const payment = await Payment.create(req.body);
        res.status(201).json({ success: true, data: payment });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};

// @desc    Send receipt email to user
// @route   POST /api/finance/:id/receipt
// @access  Private (Admin, Finance Manager)
exports.sendReceipt = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('user')
            .populate({
                path: 'reservation',
                populate: [
                    { path: 'residence' },
                    { path: 'vehicle' },
                    { path: 'tourGuide' }
                ]
            });

        if (!payment) {
            return res.status(404).json({ success: false, error: 'Payment record not found' });
        }

        /* ── EMAIL TRACKING ── 
           Extracts the user's email from the payment record or request body to send the receipt. */
        const targetEmail = req.body.targetEmail || payment.user?.email;

        if (!targetEmail) {
            return res.status(400).json({ success: false, error: 'No valid email address provided or found for this payment' });
        }

        const date = new Date(payment.paymentDate || payment.createdAt).toLocaleDateString();
        const itemName = payment.reservation?.residence?.name || payment.reservation?.vehicle?.name || payment.reservation?.tourGuide?.name || payment.category;
        const userName = payment.user?.name || 'Customer';

        const emailMessage = `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #eaeaea; border-radius: 10px;">
                <div style="text-align: center; border-bottom: 2px solid #4f46e5; padding-bottom: 10px; margin-bottom: 20px;">
                    <h2 style="color: #4f46e5; margin: 0;">Payment Receipt</h2>
                    <p style="color: #666; margin: 5px 0 0 0;">Horizon Travel and Tourism</p>
                </div>
                <p>Dear <strong>${userName}</strong>,</p>
                <p>Thank you for your payment. Here are the details of your transaction:</p>
                
                <table style="width: 100%; border-collapse: collapse; margin-top: 20px; background: #f9f9f9; border-radius: 8px; overflow: hidden;">
                    <tr>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #555;"><strong>Receipt ID:</strong></td>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #333;">${payment._id}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #555;"><strong>Date:</strong></td>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #333;">${date}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #555;"><strong>Item/Category:</strong></td>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #333;">${itemName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #555;"><strong>Payment Method:</strong></td>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #333;">${payment.paymentMethod}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #555;"><strong>Status:</strong></td>
                        <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #10b981; font-weight: bold;">${payment.status}</td>
                    </tr>
                    <tr style="background: #4f46e5; color: white;">
                        <td style="padding: 15px; font-size: 1.1rem;"><strong>Total Amount:</strong></td>
                        <td style="padding: 15px; font-weight: bold; font-size: 1.2rem;">LKR ${Number(payment.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    </tr>
                </table>
                
                <p style="margin-top: 30px; text-align: center; color: #666; font-size: 0.9rem;">We appreciate your business! If you have any questions, please reply to this email.</p>
                <div style="margin-top: 20px; text-align: center; border-top: 1px solid #eaeaea; padding-top: 15px;">
                    <p style="margin: 0; color: #333;"><strong>The Horizon Tours Team</strong></p>
                </div>
            </div>
        `;

        const sendEmail = require('../utils/sendEmail');
        
        try {
            /* ── EMAIL DISPATCH ── 
               Uses the sendEmail utility to send the generated HTML receipt to the tracked email address. */
            const emailResult = await sendEmail({
                email: targetEmail,
                subject: 'Horizon Tours - Payment Receipt',
                message: 'Your payment receipt is attached.',
                html: emailMessage
            });
            
            if (emailResult && emailResult.success === false) {
                 throw emailResult.error;
            }

            res.status(200).json({ success: true, data: 'Email sent successfully' });
        } catch (emailErr) {
            console.error('Error internally in sendEmail:', emailErr);
            return res.status(500).json({ success: false, error: 'Email could not be sent due to mailer error.' });
        }

    } catch (err) {
        console.error('Error sending receipt:', err);
        res.status(500).json({ success: false, error: 'Email could not be sent. Please check mail settings.' });
    }
};

// @desc    Reject payment and send email
// @route   PUT /api/finance/:id/reject
// @access  Private (Admin, Finance Manager)
exports.rejectPayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('user')
            .populate({
                path: 'reservation',
                populate: [
                    { path: 'residence' },
                    { path: 'vehicle' },
                    { path: 'tourGuide' }
                ]
            });

        if (!payment) {
            return res.status(404).json({ success: false, error: 'Payment record not found' });
        }

        payment.status = 'Rejected';
        await payment.save();

        // Automatically cancel the linked reservation when payment is rejected
        if (payment.reservation) {
            const Residence = require('../models/Residence');
            const Vehicle = require('../models/Vehicle');
            const Driver = require('../models/Driver');
            const TourGuide = require('../models/TourGuide');

            const reservation = await Reservation.findByIdAndUpdate(
                payment.reservation._id || payment.reservation,
                { status: 'Cancelled' },
                { new: true }
            );

            // Restore resource availability
            if (reservation?.residence) await Residence.findByIdAndUpdate(reservation.residence, { availability: true });
            if (reservation?.vehicle) await Vehicle.findByIdAndUpdate(reservation.vehicle, { status: 'Available' });
            if (reservation?.driver) await Driver.findByIdAndUpdate(reservation.driver, { status: 'Available' });
            if (reservation?.tourGuide) await TourGuide.findByIdAndUpdate(reservation.tourGuide, { availability: true });
        }

        const targetEmail = payment.user?.email;

        if (targetEmail && targetEmail !== 'N/A') {
            const date = new Date(payment.paymentDate || payment.createdAt).toLocaleDateString();
            const itemName = payment.reservation?.residence?.name || payment.reservation?.vehicle?.name || payment.reservation?.tourGuide?.name || payment.category;
            const userName = payment.user?.name || 'Customer';

            const emailMessage = `
                <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #eaeaea; border-radius: 10px;">
                    <div style="text-align: center; border-bottom: 2px solid #e74c3c; padding-bottom: 10px; margin-bottom: 20px;">
                        <h2 style="color: #e74c3c; margin: 0;">Payment Rejected</h2>
                        <p style="color: #666; margin: 5px 0 0 0;">Horizon Travel and Tourism</p>
                    </div>
                    <p>Dear <strong>${userName}</strong>,</p>
                    <p>We regret to inform you that your payment for <strong>${itemName}</strong> could not be processed and has been rejected by our administrative team.</p>

                    <table style="width: 100%; border-collapse: collapse; margin-top: 20px; background: #f9f9f9; border-radius: 8px; overflow: hidden;">
                        <tr>
                            <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #555;"><strong>Transaction ID:</strong></td>
                            <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #333;">${payment._id}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #555;"><strong>Date:</strong></td>
                            <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #333;">${date}</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #555;"><strong>Amount:</strong></td>
                            <td style="padding: 12px 15px; border-bottom: 1px solid #eaeaea; color: #e74c3c; font-weight: bold;">LKR ${Number(payment.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        </tr>
                    </table>
                    
                    <p style="margin-top: 20px;">If you believe this is an error, please reply directly to this email or contact support.</p>
                    <div style="margin-top: 20px; text-align: center; border-top: 1px solid #eaeaea; padding-top: 15px;">
                        <p style="margin: 0; color: #333;"><strong>The Horizon Tours Team</strong></p>
                    </div>
                </div>
            `;

            const sendEmail = require('../utils/sendEmail');
            
            try {
                await sendEmail({
                    email: targetEmail,
                    subject: 'Action Required: Payment Rejected',
                    message: 'Your payment was rejected.',
                    html: emailMessage
                });
            } catch (emailErr) {
                console.error('Error internally in sendEmail for rejection:', emailErr);
            }
        }

        res.status(200).json({ success: true, data: payment });
    } catch (err) {
        console.error('Error rejecting payment:', err);
        res.status(500).json({ success: false, error: 'Failed to reject payment.' });
    }
};
