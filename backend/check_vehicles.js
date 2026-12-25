const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const Vehicle = require('./models/Vehicle');

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        const vehicles = await Vehicle.find();
        console.log(`Found ${vehicles.length} vehicles.`);
        vehicles.forEach(v => {
            console.log(`ID: ${v._id} | Type: ${v.type} | Model: ${v.model} | Status: ${v.status} | Price: ${v.pricePerDay}`);
        });
        mongoose.connection.close();
    })
    .catch(err => console.error(err));
