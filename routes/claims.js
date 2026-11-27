const router = require('express').Router();
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

// POST /api/claims  { itemId, message }
router.post('/', protect, async (req, res, next) => {
  try {
    const { itemId, message } = req.body;
    if (!itemId || !message) return res.status(400).json({ message: 'itemId and message are required' });
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (item.status !== 'open') return res.status(400).json({ message: 'Item is no longer open for claims' });
    if (item.postedBy.equals(req.user._id))
      return res.status(400).json({ message: 'You cannot claim your own item' });
    if (await Claim.findOne({ item: itemId, claimant: req.user._id }))
      return res.status(409).json({ message: 'You already submitted a claim for this item' });

    const claim = await Claim.create({ item: itemId, claimant: req.user._id, message });
    res.status(201).json(claim);
  } catch (e) { next(e); }
});

// GET /api/claims/mine - claims I submitted
router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json(await Claim.find({ claimant: req.user._id }).sort({ createdAt: -1 }).populate('item', 'title type status'));
  } catch (e) { next(e); }
});

// GET /api/claims/received - claims on items I posted
router.get('/received', protect, async (req, res, next) => {
  try {
    const myItems = await Item.find({ postedBy: req.user._id }).select('_id');
    const claims = await Claim.find({ item: { $in: myItems.map((i) => i._id) } })
      .sort({ createdAt: -1 })
      .populate('item', 'title type status')
      .populate('claimant', 'name email');
    res.json(claims);
  } catch (e) { next(e); }
});

// PUT /api/claims/:id  { status: 'approved' | 'rejected' }
router.put('/:id', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    const item = await Item.findById(claim.item);
    if (!item) return res.status(404).json({ message: 'Related item not found' });
    if (!item.postedBy.equals(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Only the item owner or admin can review claims' });

    claim.status = status;
    await claim.save();
    if (status === 'approved') {
      item.status = 'claimed';
      await item.save();
      // reject other pending claims on the same item
      await Claim.updateMany({ item: item._id, _id: { $ne: claim._id }, status: 'pending' }, { status: 'rejected' });
    }
    res.json(claim);
  } catch (e) { next(e); }
});

module.exports = router;
