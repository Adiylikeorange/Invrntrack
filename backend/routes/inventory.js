const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const InventoryItem = require('../models/InventoryItem');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Helper: check low stock and create notification
async function checkLowStock(item) {
  if (item.quantity <= item.minStockLevel) {
    await Notification.create({
      message: `Low stock alert: "${item.name}" has only ${item.quantity} units left (minimum: ${item.minStockLevel})`,
      type: 'low_stock',
      item: item._id,
    });
  }
}

// GET /api/inventory – list all items with search & filter
router.get('/', protect, async (req, res) => {
  try {
    const { search, category, availability, sort, page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    if (category && category !== 'All') {
      query.category = category;
    }
    if (availability === 'in-stock') {
      query.quantity = { $gt: 0 };
    } else if (availability === 'out-of-stock') {
      query.quantity = 0;
    } else if (availability === 'low-stock') {
      query.$expr = { $lte: ['$quantity', '$minStockLevel'] };
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'name') sortOption = { name: 1 };
    if (sort === 'quantity') sortOption = { quantity: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await InventoryItem.countDocuments(query);
    const items = await InventoryItem.find(query)
      .populate('addedBy', 'name')
      .sort(sortOption)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      items,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/inventory/:id – single item
router.get('/:id', protect, async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id).populate('addedBy', 'name');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/inventory – create item
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    const { name, description, category, quantity, minStockLevel, location, condition } = req.body;

    const item = new InventoryItem({
      name,
      description,
      category,
      quantity: parseInt(quantity) || 0,
      minStockLevel: parseInt(minStockLevel) || 5,
      location,
      condition: condition || 'Good',
      image: req.file ? `/uploads/${req.file.filename}` : '',
      addedBy: req.user._id,
    });

    const saved = await item.save();

    // Generate QR code
    const qrData = JSON.stringify({
      id: saved._id,
      name: saved.name,
      category: saved.category,
      location: saved.location,
    });
    const qrCode = await QRCode.toDataURL(qrData);
    saved.qrCode = qrCode;
    await saved.save();

    await checkLowStock(saved);

    await ActivityLog.create({
      user: req.user._id,
      action: 'ITEM_ADDED',
      itemName: saved.name,
      details: `Added "${saved.name}" (Qty: ${saved.quantity}) to ${saved.category}`,
    });

    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/inventory/:id – update item
router.put('/:id', protect, upload.single('image'), async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const { name, description, category, quantity, minStockLevel, location, condition } = req.body;

    const oldQty = item.quantity;
    item.name = name || item.name;
    item.description = description !== undefined ? description : item.description;
    item.category = category || item.category;
    item.quantity = quantity !== undefined ? parseInt(quantity) : item.quantity;
    item.minStockLevel = minStockLevel !== undefined ? parseInt(minStockLevel) : item.minStockLevel;
    item.location = location !== undefined ? location : item.location;
    item.condition = condition || item.condition;

    if (req.file) {
      item.image = `/uploads/${req.file.filename}`;
    }

    // Regenerate QR code
    const qrData = JSON.stringify({
      id: item._id,
      name: item.name,
      category: item.category,
      location: item.location,
    });
    item.qrCode = await QRCode.toDataURL(qrData);

    const updated = await item.save();
    await checkLowStock(updated);

    const changes = [];
    if (oldQty !== updated.quantity) changes.push(`quantity: ${oldQty} → ${updated.quantity}`);
    if (name) changes.push(`name updated`);

    await ActivityLog.create({
      user: req.user._id,
      action: oldQty !== updated.quantity ? 'STOCK_UPDATED' : 'ITEM_UPDATED',
      itemName: updated.name,
      details: `Updated "${updated.name}"${changes.length ? ': ' + changes.join(', ') : ''}`,
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/inventory/:id – delete item
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await InventoryItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    await ActivityLog.create({
      user: req.user._id,
      action: 'ITEM_DELETED',
      itemName: item.name,
      details: `Deleted "${item.name}" from ${item.category}`,
    });

    await InventoryItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
