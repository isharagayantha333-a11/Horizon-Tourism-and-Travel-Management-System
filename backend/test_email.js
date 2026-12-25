require('dotenv').config();
const sendEmail = require('./utils/sendEmail');

const run = async () => {
    try {
        await sendEmail({
            email: process.env.SMTP_EMAIL, // Send it to themselves to test
            subject: 'Test Email From Horizon',
            message: 'If you see this, email is working!',
            html: '<p>If you see this, email is working!</p>'
        });
        console.log("Email test script finished.");
    } catch (e) {
        console.error("Test script failed", e);
    }
};

run();
