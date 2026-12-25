const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    // Create reusable transporter object using the default SMTP transport
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASSWORD
        }
    });

    let fromEmail = process.env.FROM_EMAIL || process.env.SMTP_EMAIL;
    // If it already contains '<' and '>', assume it's fully formatted
    let fromString = fromEmail.includes('<') ? fromEmail : `${process.env.FROM_NAME || 'Horizon Tours'} <${fromEmail}>`;

    // Send mail with defined transport object
    const message = {
        from: fromString,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html // Allows sending HTML email body
    };

    try {
        const info = await transporter.sendMail(message);
        console.log('Message sent: %s', info.messageId);
        return { success: true, info };
    } catch (error) {
        console.error('Email sending failed:', error);
        // We don't throw here to avoid failing a booking just because the email failed
        return { success: false, error };
    }
};

module.exports = sendEmail;
