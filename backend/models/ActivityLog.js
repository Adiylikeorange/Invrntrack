const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    enum: ['ITEM_ADDED', 'ITEM_UPDATED', 'ITEM_DELETED', 'STOCK_UPDATED', 'USER_LOGIN', 'USER_SIGNUP'],
    required: true,
  },
  itemName: {
    type: String,
    default: '',
  },
  details: {
    type: String,
    default: '',
  },
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
