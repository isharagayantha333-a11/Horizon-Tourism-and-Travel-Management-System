const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');
dotenv.config();

async function listResidences() {
    const client = new MongoClient(process.env.MONGO_URI);
    try {
        await client.connect();
        const db = client.db('test');
        const residences = await db.collection('residences').find().toArray();
        console.log('Residences in "test" database:');
        residences.forEach(r => console.log(` - ${r.name}`));
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await client.close();
    }
}

listResidences();
