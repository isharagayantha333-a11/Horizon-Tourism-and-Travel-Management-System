/**
 * Migration Script: Local MongoDB → Atlas
 * Copies ALL collections and documents from local DB to Atlas
 */
const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');
dotenv.config();

const LOCAL_URI = 'mongodb://localhost:27017';
const ATLAS_URI = process.env.MONGO_URI;

// We'll auto-detect the local DB name
const SKIP_DBS = ['admin', 'config', 'local'];

async function migrate() {
    console.log('🚀 Starting MongoDB migration: Local → Atlas\n');

    const localClient = new MongoClient(LOCAL_URI);
    const atlasClient = new MongoClient(ATLAS_URI);

    try {
        await localClient.connect();
        console.log('✅ Connected to Local MongoDB');

        await atlasClient.connect();
        console.log('✅ Connected to Atlas MongoDB\n');

        // List all local databases
        const adminDb = localClient.db().admin();
        const { databases } = await adminDb.listDatabases();

        const appDbs = databases.filter(db => !SKIP_DBS.includes(db.name));
        console.log('📦 Found local databases:', appDbs.map(d => d.name));

        for (const dbInfo of appDbs) {
            const dbName = dbInfo.name;
            console.log(`\n─────────────────────────────────`);
            console.log(`📂 Migrating database: ${dbName}`);
            console.log(`─────────────────────────────────`);

            const localDb = localClient.db(dbName);
            const atlasDb = atlasClient.db(dbName);

            // Get all collections
            const collections = await localDb.listCollections().toArray();

            if (collections.length === 0) {
                console.log('   ⚠️  No collections found, skipping.');
                continue;
            }

            for (const colInfo of collections) {
                const colName = colInfo.name;
                const localCol = localDb.collection(colName);
                const atlasCol = atlasDb.collection(colName);

                const documents = await localCol.find({}).toArray();
                const count = documents.length;

                if (count === 0) {
                    console.log(`   📋 ${colName}: 0 documents, skipping.`);
                    continue;
                }

                // Drop existing data in Atlas for this collection (fresh import)
                await atlasCol.deleteMany({});

                // Insert all documents
                const result = await atlasCol.insertMany(documents, { ordered: false });
                console.log(`   ✅ ${colName}: ${result.insertedCount}/${count} documents migrated`);
            }
        }

        console.log('\n🎉 Migration completed successfully!');
        console.log('All local data has been copied to Atlas.');

    } catch (err) {
        console.error('\n❌ Migration error:', err.message);
        if (err.message.includes('ECONNREFUSED') && err.message.includes('27017')) {
            console.error('💡 Make sure MongoDB is running locally (check MongoDB Compass is connected)');
        }
    } finally {
        await localClient.close();
        await atlasClient.close();
        console.log('\nConnections closed.');
        process.exit(0);
    }
}

migrate();
