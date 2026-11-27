const mongoose = require('mongoose');
module.exports = mongoose.model('Item', new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  imageUrl: { type: String, default: '' },
  status: { type: String, enum: ['open', 'claimed', 'returned'], default: 'open' },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true }));
