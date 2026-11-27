const router = require('express').Router();
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

// GET /api/admin/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [users, items, lost, found, openItems, returned, claims, pending, byCategory] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'open' }),
      Item.countDocuments({ status: 'returned' }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'pending' }),
      Item.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }])
    ]);
    res.json({ users, items, lost, found, openItems, returned, claims, pendingClaims: pending, byCategory });
  } catch (e) { next(e); }
});

// GET /api/admin/claims - all claims
router.get('/claims', async (req, res, next) => {
  try {
    res.json(await Claim.find().sort({ createdAt: -1 })
      .populate('item', 'title type status').populate('claimant', 'name email'));
  } catch (e) { next(e); }
});

module.exports = router;
