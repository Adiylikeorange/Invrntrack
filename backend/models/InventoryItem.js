const mongoose = require('mongoose');

const inventoryItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Lab Equipment', 'Books', 'Electronics', 'Furniture', 'Stationery', 'Sports', 'Other'],
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  minStockLevel: {
    type: Number,
    default: 5,
    min: 0,
  },
  location: {
    type: String,
    default: '',
  },
  condition: {
    type: String,
    enum: ['New', 'Good', 'Fair', 'Poor'],
    default: 'Good',
  },
  image: {
    type: String,
    default: '',
  },
  qrCode: {
    type: String,
    default: '',
  },
  addedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

inventoryItemSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('InventoryItem', inventoryItemSchema);
