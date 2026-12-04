const { MongoClient } = require("mongodb");

let client;
let db;

async function connectDB() {
    client = new MongoClient(process.env.MONGO_URI);

    await client.connect();

    db = client.db(process.env.DB_NAME);

    await db.collection("users").createIndex(
        { email: 1 },
        { unique: true }
    );

    await db.collection("notes").createIndex({
        ownerId: 1
    });

    console.log("MongoDB connected");

    return db;
}

function getDB() {
    return db;
}

module.exports = {
    connectDB,
    getDB
};