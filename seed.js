require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Item = require('./models/Item');
const Claim = require('./models/Claim');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Item.deleteMany(), Claim.deleteMany()]);

  const hash = await bcrypt.hash('password123', 10);
  const admin = await User.create({ name: 'Admin', email: 'admin@sai.edu', password: hash, role: 'admin' });
  const u1 = await User.create({ name: 'Ravi Kumar', email: 'ravi@sai.edu', password: hash });
  const u2 = await User.create({ name: 'Priya Singh', email: 'priya@sai.edu', password: hash });

  const d = (n) => new Date(Date.now() - n * 86400000);
  const rows = [
    ['Black Backpack', 'Bags', 'Black Wildcraft backpack with a laptop inside', 'Library', 1, 'lost', u1],
    ['Blue Water Bottle', 'Accessories', 'Milton steel bottle with a dent', 'Cafeteria', 2, 'found', u2],
    ['iPhone 13', 'Electronics', 'Blue iPhone with a cracked screen guard', 'Block A', 2, 'lost', u1],
    ['Student ID Card', 'Documents', 'ID card of a B.Tech 2nd-year student', 'Main Gate', 3, 'found', u2],
    ['Silver Wristwatch', 'Accessories', 'Fossil analog watch, leather strap', 'Sports Ground', 4, 'lost', u2],
    ['Calculator', 'Electronics', 'Casio fx-991EX scientific calculator', 'Block B', 5, 'found', u1],
    ['Room Keys', 'Keys', 'Three keys on a red keychain', 'Hostel 2', 5, 'found', u1],
    ['Grey Hoodie', 'Clothing', 'Grey hoodie, size M', 'Auditorium', 6, 'lost', u2],
    ['Wireless Earbuds', 'Electronics', 'White earbuds in a charging case', 'Library', 7, 'lost', u1],
    ['Notebook - Data Structures', 'Books', 'Blue spiral notebook with notes', 'Block A', 8, 'found', u2],
    ['Spectacles', 'Accessories', 'Black-framed glasses in a brown case', 'Cafeteria', 9, 'found', u1],
    ['Umbrella', 'Accessories', 'Large black umbrella', 'Bus Stop', 10, 'lost', u2]
  ];
  const items = await Item.insertMany(rows.map(([title, category, description, location, ago, type, u]) =>
    ({ title, category, description, location, date: d(ago), type, postedBy: u._id })));

  await Claim.create({ item: items[1]._id, claimant: u1._id, message: 'This is my bottle, it has my initials under the base.' });

  console.log(`Seeded ${items.length} items.\nAdmin: admin@sai.edu / password123\nUser:  ravi@sai.edu / password123`);
  process.exit(0);
})();
