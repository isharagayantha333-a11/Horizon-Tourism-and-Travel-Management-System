const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

// Load env vars
dotenv.config();

// Import routes
const auth = require('./routes/auth');
const residences = require('./routes/residences');
const reservations = require('./routes/reservations');
const transport = require('./routes/transport');
const tourguides = require('./routes/tourguides');
const finance = require('./routes/finance');
const feedback = require('./routes/feedback');
const inquiries = require('./routes/inquiries');
const users = require('./routes/users');
const drivers = require('./routes/drivers');
const chat = require('./routes/chat');          // ← added
const reels = require('./routes/reels');

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors({
    origin: ['http://localhost:3001', 'http://localhost:3000', 'http://127.0.0.1:3001', 'null', null],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Simple request logger
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Mount routers
app.use('/api/auth', auth);
app.use('/api/residences', residences);
app.use('/api/reservations', reservations);
app.use('/api/transport', transport);
app.use('/api/tourguides', tourguides);
app.use('/api/finance', finance);
app.use('/api/feedback', feedback);
app.use('/api/inquiries', inquiries);
app.use('/api/users', users);
app.use('/api/drivers', drivers);
app.use('/api/chat', chat);                    // ← added
app.use('/api/reels', reels);

// Static folders
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Connect to database
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        const dbName = mongoose.connection.name;
        console.log(`MongoDB Connected to database: ${dbName}`);
    })
    .catch(err => console.error('MongoDB connection error:', err));

// Basic route
app.get('/', (req, res) => {
    res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});