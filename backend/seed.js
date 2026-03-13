const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const QRCode = require('qrcode');
require('dotenv').config();

const User = require('./models/User');
const InventoryItem = require('./models/InventoryItem');
const ActivityLog = require('./models/ActivityLog');
const Notification = require('./models/Notification');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await InventoryItem.deleteMany({});
    await ActivityLog.deleteMany({});
    await Notification.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@college.edu',
      password: 'admin123',
      role: 'admin',
    });

    const staff = await User.create({
      name: 'Staff Member',
      email: 'staff@college.edu',
      password: 'staff123',
      role: 'staff',
    });

    console.log('Users created');

    // Create inventory items
    const itemsData = [
      { name: 'Digital Oscilloscope', description: 'Tektronix TBS1052B 50MHz 2-channel oscilloscope for electronics lab', category: 'Lab Equipment', quantity: 12, minStockLevel: 5, location: 'Electronics Lab - Room 201', condition: 'Good' },
      { name: 'Arduino Uno R3', description: 'Microcontroller board for embedded systems projects', category: 'Electronics', quantity: 45, minStockLevel: 10, location: 'IoT Lab - Room 305', condition: 'New' },
      { name: 'Introduction to Algorithms (CLRS)', description: '4th Edition - Thomas H. Cormen', category: 'Books', quantity: 30, minStockLevel: 8, location: 'Central Library - Shelf CS-4', condition: 'Good' },
      { name: 'Raspberry Pi 4 Model B', description: '4GB RAM variant for computing projects', category: 'Electronics', quantity: 3, minStockLevel: 5, location: 'IoT Lab - Room 305', condition: 'Good' },
      { name: 'Lab Work Bench', description: 'Anti-static ESD workbench with adjustable height', category: 'Furniture', quantity: 20, minStockLevel: 5, location: 'Electronics Lab - Room 201', condition: 'Good' },
      { name: 'Soldering Station', description: 'Hakko FX-888D digital soldering station', category: 'Lab Equipment', quantity: 0, minStockLevel: 3, location: 'Electronics Lab - Room 201', condition: 'Fair' },
      { name: 'Computer Networks (Tanenbaum)', description: '6th Edition - Andrew S. Tanenbaum', category: 'Books', quantity: 25, minStockLevel: 8, location: 'Central Library - Shelf CS-2', condition: 'Good' },
      { name: 'Digital Multimeter', description: 'Fluke 117 true-RMS digital multimeter', category: 'Lab Equipment', quantity: 35, minStockLevel: 10, location: 'Electronics Lab - Room 201', condition: 'New' },
      { name: 'Breadboard Kit', description: '830 tie-point breadboard with jumper wire kit', category: 'Electronics', quantity: 60, minStockLevel: 15, location: 'IoT Lab - Room 305', condition: 'New' },
      { name: 'Safety Goggles', description: 'Anti-splash chemical safety goggles', category: 'Lab Equipment', quantity: 2, minStockLevel: 10, location: 'Chemistry Lab - Room 102', condition: 'Fair' },
      { name: 'Printer Paper A4', description: '75 GSM copier paper ream (500 sheets)', category: 'Stationery', quantity: 50, minStockLevel: 20, location: 'Admin Office - Store Room', condition: 'New' },
      { name: 'Basketball', description: 'Official size 7 Spalding basketball', category: 'Sports', quantity: 8, minStockLevel: 3, location: 'Sports Room - Gym', condition: 'Good' },
      { name: 'Microscope', description: 'Binocular compound microscope 40X-2000X', category: 'Lab Equipment', quantity: 15, minStockLevel: 5, location: 'Biology Lab - Room 110', condition: 'Good' },
      { name: 'USB-C Hub', description: '7-in-1 USB-C adapter with HDMI, USB 3.0, SD card', category: 'Electronics', quantity: 4, minStockLevel: 5, location: 'Computer Lab - Room 401', condition: 'New' },
      { name: 'Whiteboard Markers', description: 'Expo dry erase markers - assorted colors (pack of 12)', category: 'Stationery', quantity: 100, minStockLevel: 30, location: 'Admin Office - Store Room', condition: 'New' },
    ];

    const items = [];
    for (const data of itemsData) {
      const item = new InventoryItem({
        ...data,
        addedBy: Math.random() > 0.5 ? admin._id : staff._id,
      });
      const saved = await item.save();

      // Generate QR code
      const qrData = JSON.stringify({ id: saved._id, name: saved.name, category: saved.category, location: saved.location });
      saved.qrCode = await QRCode.toDataURL(qrData);
      await saved.save();
      items.push(saved);
    }
    console.log(`${items.length} inventory items created`);

    // Create activity logs
    const logs = [];
    for (const item of items) {
      logs.push({
        user: item.addedBy,
        action: 'ITEM_ADDED',
        itemName: item.name,
        details: `Added "${item.name}" (Qty: ${item.quantity}) to ${item.category}`,
        createdAt: item.createdAt,
      });
    }
    logs.push({ user: admin._id, action: 'USER_SIGNUP', details: 'Admin account created' });
    logs.push({ user: staff._id, action: 'USER_SIGNUP', details: 'Staff account created' });

    await ActivityLog.insertMany(logs);
    console.log('Activity logs created');

    // Create low-stock notifications
    const lowStockItems = items.filter((i) => i.quantity <= i.minStockLevel);
    for (const item of lowStockItems) {
      await Notification.create({
        message: `Low stock alert: "${item.name}" has only ${item.quantity} units left (minimum: ${item.minStockLevel})`,
        type: 'low_stock',
        item: item._id,
      });
    }
    console.log(`${lowStockItems.length} low-stock notifications created`);

    console.log('\n--- Seed Complete ---');
    console.log('Admin login:  admin@college.edu / admin123');
    console.log('Staff login:  staff@college.edu / staff123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
