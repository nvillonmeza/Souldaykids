import { MongoClient } from 'mongodb';
import bcrypt from 'bcrypt';

const MONGODB_URI = 'mongodb://mongodb:27017/soulday-kids';
const USERS = [
  { email: 'admin@souldaykids.com', password: 'SoulDayKids2026?' },
  { email: 'nvillonmeza@gmail.com', password: 'SoulDayKids2026?' }
];

async function run() {
  const client = new MongoClient(MONGODB_URI);
  try {
    await client.connect();
    const db = client.db('soulday-kids');
    const collection = db.collection('users');

    for (const user of USERS) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      const result = await collection.updateOne(
        { email: user.email },
        { 
          $set: { 
            email: user.email,
            password: hashedPassword,
            _strategy: 'local',
            createdAt: new Date(),
            updatedAt: new Date(),
          } 
        },
        { upsert: true }
      );
      console.log(`User ${user.email} updated.`);
    }

    console.log(`User ${EMAIL} created/updated successfully.`);
    console.log(`New Result:`, result);
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

run();
