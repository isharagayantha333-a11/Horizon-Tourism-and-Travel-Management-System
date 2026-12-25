const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');
dotenv.config();

async function checkDbs() {
    const client = new MongoClient(process.env.MONGO_URI);
    try {
        await client.connect();
        console.log('Connected to Atlas');
        
        const dbsToCheck = ['horizon_tourism', 'tourismAndTravelManagementdb', 'test'];
        
        for (const dbName of dbsToCheck) {
            const db = client.db(dbName);
            const collections = await db.listCollections().toArray();
            console.log(`\nDatabase: ${dbName}`);
            
            if (collections.length === 0) {
                console.log(' - No collections found');
                continue;
            }

            for (const col of collections) {
                const count = await db.collection(col.name).countDocuments();
                console.log(` - ${col.name}: ${count} docs`);
                
                if (col.name === 'residences' && count > 0) {
                    const sample = await db.collection(col.name).findOne();
                    console.log(`   Sample residence: ${sample.name}`);
                }
            }
        }
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await client.close();
    }
}

checkDbs();
