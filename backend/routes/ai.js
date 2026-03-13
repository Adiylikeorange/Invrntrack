const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const InventoryItem = require('../models/InventoryItem');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');

// Initialize Gemini with fallback models
const MODELS = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.0-flash-lite', 'gemini-2.0-flash'];

function getGenAI() {
    return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

async function generateWithFallback(prompt, chatOptions) {
    const genAI = getGenAI();
    for (const modelName of MODELS) {
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            if (chatOptions) {
                const chat = model.startChat(chatOptions);
                const result = await chat.sendMessage(prompt);
                return result.response.text();
            } else {
                const result = await model.generateContent(prompt);
                return result.response.text();
            }
        } catch (err) {
            if (err.message?.includes('429') && modelName !== MODELS[MODELS.length - 1]) {
                console.log(`Model ${modelName} rate limited, trying next...`);
                continue;
            }
            throw err;
        }
    }
}

// Build inventory context string for the AI
async function getInventoryContext() {
    const items = await InventoryItem.find().populate('addedBy', 'name').lean();
    const recentLogs = await ActivityLog.find()
        .sort({ createdAt: -1 })
        .limit(20)
        .populate('user', 'name')
        .lean();
    const notifications = await Notification.find({ read: false })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

    const totalItems = items.length;
    const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
    const outOfStock = items.filter((i) => i.quantity === 0);
    const lowStock = items.filter((i) => i.quantity > 0 && i.quantity <= i.minStockLevel);
    const inStock = items.filter((i) => i.quantity > i.minStockLevel);

    // Category breakdown
    const categories = {};
    items.forEach((i) => {
        if (!categories[i.category]) categories[i.category] = { count: 0, totalQty: 0, items: [] };
        categories[i.category].count++;
        categories[i.category].totalQty += i.quantity;
        categories[i.category].items.push({ name: i.name, qty: i.quantity, min: i.minStockLevel, condition: i.condition, location: i.location });
    });

    return `
=== INVENTORY DATABASE (Live Data) ===

Summary:
- Total unique items: ${totalItems}
- Total units in stock: ${totalQuantity}
- In stock (healthy): ${inStock.length} items
- Low stock (at or below minimum): ${lowStock.length} items
- Out of stock: ${outOfStock.length} items

Category Breakdown:
${Object.entries(categories).map(([cat, data]) => `  ${cat}: ${data.count} items, ${data.totalQty} total units
${data.items.map((i) => `    - ${i.name}: ${i.qty} units (min: ${i.min}, condition: ${i.condition}, location: ${i.location})`).join('\n')}`).join('\n')}

Low Stock Alerts:
${lowStock.map((i) => `  ⚠️ "${i.name}" — ${i.quantity} units remaining (minimum: ${i.minStockLevel}) at ${i.location}`).join('\n') || '  None'}

Out of Stock:
${outOfStock.map((i) => `  🚫 "${i.name}" — 0 units at ${i.location}`).join('\n') || '  None'}

Unread Notifications:
${notifications.map((n) => `  - ${n.message}`).join('\n') || '  None'}

Recent Activity (last 20):
${recentLogs.map((l) => `  [${l.action}] ${l.details} — by ${l.user?.name || 'Unknown'} at ${new Date(l.createdAt).toLocaleDateString()}`).join('\n') || '  None'}
`.trim();
}

const SYSTEM_PROMPT = `You are InvenTrack AI, an intelligent assistant for a college inventory management system. You have access to real-time inventory data provided in each message.

Your capabilities:
1. Answer questions about inventory items, stock levels, categories, and locations
2. Provide restock recommendations with specific quantities
3. Analyze trends and identify issues (low stock, out of stock patterns)
4. Suggest optimizations for inventory management
5. Help with item categorization and organization

Guidelines:
- Be concise and actionable — use bullet points and tables when helpful
- Reference specific item names, quantities, and locations from the data
- When recommending restocks, suggest quantities based on minimum stock levels
- Use emoji sparingly for visual clarity (✅, ⚠️, 🚫, 📦, 📊)
- If asked about something outside inventory management, politely redirect
- Format responses in markdown for readability`;

// POST /api/ai/chat
router.post('/chat', protect, async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: 'GEMINI_API_KEY not configured. Add it to your .env file.' });
        }

        const { message, history = [] } = req.body;
        if (!message) {
            return res.status(400).json({ message: 'Message is required' });
        }

        const context = await getInventoryContext();

        // Build chat history for multi-turn conversation
        const chatHistory = history.map((msg) => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }],
        }));

        const chatOptions = {
            history: [
                { role: 'user', parts: [{ text: `System instructions: ${SYSTEM_PROMPT}` }] },
                { role: 'model', parts: [{ text: 'Understood! I\'m InvenTrack AI, ready to help you manage your inventory. I\'ll analyze your real-time data and provide actionable insights. What would you like to know?' }] },
                ...chatHistory,
            ],
        };

        const prompt = `Here is the current inventory data:\n\n${context}\n\nUser question: ${message}`;
        const response = await generateWithFallback(prompt, chatOptions);

        res.json({ response });
    } catch (error) {
        console.error('AI Chat Error:', error.message);
        res.status(500).json({ message: 'AI service error: ' + error.message });
    }
});

// GET /api/ai/insights
router.get('/insights', protect, async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: 'GEMINI_API_KEY not configured' });
        }

        const context = await getInventoryContext();

        const prompt = `${SYSTEM_PROMPT}

Analyze this inventory data and provide a brief dashboard summary (max 150 words). Include:
1. Overall health status (healthy/needs attention/critical)
2. Top 2-3 urgent actions needed (if any)
3. One optimization tip

Format as a concise paragraph with emoji indicators. Do NOT use headers or bullet points — keep it as a flowing summary suitable for a small dashboard card.

${context}`;

        const insights = await generateWithFallback(prompt);

        res.json({ insights });
    } catch (error) {
        console.error('AI Insights Error:', error.message);
        res.status(500).json({ message: 'AI service error: ' + error.message });
    }
});

// GET /api/ai/stock-advisor
router.get('/stock-advisor', protect, async (req, res) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: 'GEMINI_API_KEY not configured' });
        }

        const context = await getInventoryContext();

        const prompt = `${SYSTEM_PROMPT}

You are analyzing inventory data to provide a comprehensive stock advisory report. Respond ONLY with valid JSON (no markdown fences, no extra text). Use this exact structure:

{
  "overallStatus": "healthy" | "needs_attention" | "critical",
  "statusMessage": "One sentence summary of overall inventory health",
  "restockRecommendations": [
    {
      "itemName": "string",
      "currentQty": number,
      "minRequired": number,
      "suggestedOrder": number,
      "priority": "urgent" | "soon" | "monitor",
      "reason": "Brief reason"
    }
  ],
  "savingTips": [
    {
      "title": "Short title",
      "description": "Actionable advice on how to save or conserve this stock",
      "impact": "high" | "medium" | "low",
      "category": "conservation" | "optimization" | "cost_saving" | "prevention"
    }
  ],
  "overstockedItems": [
    {
      "itemName": "string",
      "currentQty": number,
      "minRequired": number,
      "suggestion": "What to do with excess stock"
    }
  ],
  "utilizationScore": number (0-100, how well stock is being utilized),
  "monthlySummary": "2-3 sentence analysis of usage patterns and forecast"
}

Fill in real data from the inventory. For restockRecommendations, include ALL items that are at or below minimum stock. For savingTips, provide 3-5 practical tips based on the actual data. For overstockedItems, include items where currentQty is more than 3x the minRequired. The suggestedOrder should bring stock to 1.5x the minimum level.

Inventory Data:
${context}`;

        const text = await generateWithFallback(prompt);
        // Strip markdown code fences if present
        const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const advisory = JSON.parse(clean);

        res.json(advisory);
    } catch (error) {
        console.error('Stock Advisor Error:', error.message);
        res.status(500).json({ message: 'AI service error: ' + error.message });
    }
});

module.exports = router;
