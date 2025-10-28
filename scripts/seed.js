require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const MONGO = process.env.MONGO_URI;
if (!MONGO) {
  console.error('MONGO_URI not set in .env');
  process.exit(1);
}

async function connect() {
  await mongoose.connect(MONGO);
}

async function seed(remove = false) {
  await connect();
  try {
    if (remove) {
      const res = await User.deleteOne({ username: 'testuser' });
      console.log('Removed testuser:', res.deletedCount);
    } else {
      const exists = await User.findOne({ username: 'testuser' });
      if (exists) {
        console.log('testuser already exists');
      } else {
        const hashed = await bcrypt.hash('testpass', 10);
        const u = new User({ username: 'testuser', password: hashed });
        await u.save();
        console.log('Created testuser');
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

const remove = process.argv.includes('--remove');
seed(remove).catch(err => { console.error(err); process.exit(1); });
