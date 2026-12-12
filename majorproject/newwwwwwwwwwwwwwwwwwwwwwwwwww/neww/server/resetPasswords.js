// Resets the password of the demo accounts (or all users) to a fresh bcrypt hash.
// Usage (from the server folder):
//   node resetPasswords.js                -> resets admin, manager, employee demo users to "password123"
//   node resetPasswords.js --all          -> resets EVERY user to "password123"
//   node resetPasswords.js --all MyPass1  -> resets every user to "MyPass1"
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const args = process.argv.slice(2);
const all = args.includes('--all');
const newPassword = args.find(a => !a.startsWith('--')) || 'password123';

(async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/manpower_db';
  await mongoose.connect(uri);
  console.log('Connected to', uri.replace(/\/\/.*@/, '//<credentials>@'));

  const users = mongoose.connection.db.collection('users');
  const filter = all ? {} : { email: { $in: ['admin@manpower.com', 'manager@manpower.com', 'employee@manpower.com'] } };

  // Show what is currently stored, so you can see the broken records
  const before = await users.find(filter, { projection: { email: 1, password: 1 } }).toArray();
  before.forEach(u => {
    const p = u.password;
    const state = typeof p !== 'string' ? `INVALID (${p === undefined ? 'missing' : typeof p})`
      : p.startsWith('$2') ? 'hashed ok' : 'PLAIN TEXT';
    console.log(`  ${u.email.padEnd(28)} ${state}`);
  });

  const hash = await bcrypt.hash(newPassword, 10);
  const res = await users.updateMany(filter, { $set: { password: hash } });
  console.log(`Updated ${res.modifiedCount} user(s). New password: ${newPassword}`);
  await mongoose.disconnect();
})().catch(err => { console.error(err); process.exit(1); });
