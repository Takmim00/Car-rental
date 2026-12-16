import { Collection, Db, MongoClient, ServerApiVersion } from "mongodb";

const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
};

function getMongoUri(): string {
  if (process.env.MONGODB_URI) {
    return process.env.MONGODB_URI;
  }

  const user = process.env.DB_USER;
  const pass = process.env.DB_PASS;

  if (!user || !pass) {
    throw new Error(
      "Missing MongoDB credentials. Set MONGODB_URI or DB_USER and DB_PASS in environment variables."
    );
  }

  return `mongodb+srv://${user}:${pass}@cluster0.mq5jt.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;
}

function getClientPromise(): Promise<MongoClient> {
  if (!globalForMongo._mongoClientPromise) {
    const uri = getMongoUri();
    const client = new MongoClient(uri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });
    globalForMongo._mongoClientPromise = client.connect();
  }
  return globalForMongo._mongoClientPromise;
}

export async function getDatabase(): Promise<Db> {
  const client = await getClientPromise();
  return client.db("car-db");
}

export async function getCarsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("cars");
}

export async function getBookingsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("booking");
}

export async function getUsersCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("users");
}

export async function getCouponsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("coupons");
}

export async function getReviewsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("reviews");
}

export async function getNotificationsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("notifications");
}

export async function getDocumentsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("documents");
}

export async function getPaymentsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("payments");
}

export async function getDriverLocationsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("driverLocations");
}

export async function getAuditLogsCollection(): Promise<Collection> {
  const db = await getDatabase();
  return db.collection("auditLogs");
}
