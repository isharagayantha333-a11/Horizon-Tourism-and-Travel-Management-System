const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const cleanDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB...');

        const collection = mongoose.connection.collection('tourguides');

        // Check existing indexes
        const indexes = await collection.indexes();
        console.log('Current Indexes:', indexes.map(i => i.name));

        if (indexes.find(i => i.name === 'email_1')) {
            console.log('Dropping unique email index...');
            await collection.dropIndex('email_1');
            console.log('Index dropped successfully.');
        }

        // Check for documents with null/missing email
        const guidesWithoutEmail = await collection.find({ $or: [{ email: null }, { email: { $exists: false } }] }).toArray();
        console.log(`Found ${guidesWithoutEmail.length} guides without email.`);

        if (guidesWithoutEmail.length > 0) {
            console.log('Updating guides with temporary emails...');
            for (let i = 0; i < guidesWithoutEmail.length; i++) {
                const tempEmail = `guide${Date.now()}${i}@example.com`;
                await collection.updateOne(
                    { _id: guidesWithoutEmail[i]._id },
                    { $set: { email: tempEmail, phone: '0000000000' } }
                );
            }
            console.log('Temporary updates complete.');
        }

        console.log('Database cleanup finished.');
        process.exit(0);
    } catch (err) {
        console.error('Cleanup failed:', err);
        process.exit(1);
    }
};

cleanDB();
