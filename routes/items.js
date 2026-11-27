const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');

// Image upload (optional, images only, max 2MB)
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', 'public', 'uploads'),
    filename: (req, file, cb) =>
      cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname))
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    file.mimetype.startsWith('image/') ? cb(null, true) : cb(new Error('Only image files are allowed'))
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/items?search=&category=&location=&type=&status=&sort=newest|oldest
router.get('/', async (req, res, next) => {
  try {
    const { search, category, location, type, status, sort } = req.query;
    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }
    if (category) filter.category = new RegExp('^' + escapeRegex(category) + '$', 'i');
    if (location) filter.location = new RegExp(escapeRegex(location), 'i');
    if (type) filter.type = type;
    if (status) filter.status = status;

    // CUSTOM FEATURE: date sorting
    const sortOrder = sort === 'oldest' ? 1 : -1;
    const items = await Item.find(filter).sort({ date: sortOrder }).populate('postedBy', 'name');
    res.json(items);
  } catch (e) { next(e); }
});

// GET /api/items/mine
router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json(await Item.find({ postedBy: req.user._id }).sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('postedBy', 'name');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (e) { next(e); }
});

// POST /api/items  (multipart/form-data or JSON)
router.post('/', protect, upload.single('image'), async (req, res, next) => {
  try {
    const { title, category, description, location, date, type } = req.body;
    if (!title || !category || !description || !location || !date || !type)
      return res.status(400).json({ message: 'All fields except image are required' });
    if (!['lost', 'found'].includes(type))
      return res.status(400).json({ message: 'Type must be lost or found' });
    if (isNaN(Date.parse(date))) return res.status(400).json({ message: 'Invalid date' });

    const item = await Item.create({
      title, category, description, location, date, type,
      imageUrl: req.file ? '/uploads/' + req.file.filename : '',
      postedBy: req.user._id
    });
    res.status(201).json(item);
  } catch (e) { next(e); }
});

// PUT /api/items/:id  (owner or admin; admin can change status)
router.put('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    const isOwner = item.postedBy.equals(req.user._id);
    if (!isOwner && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not allowed to edit this item' });

    const fields = ['title', 'category', 'description', 'location', 'date', 'type', 'status'];
    fields.forEach((f) => { if (req.body[f] !== undefined) item[f] = req.body[f]; });
    await item.save();
    res.json(item);
  } catch (e) { next(e); }
});

// DELETE /api/items/:id
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (!item.postedBy.equals(req.user._id) && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not allowed to delete this item' });
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
