const express = require('express');
const mongoose = require('mongoose');
const { version: APP_VERSION } = require('./package.json');

const app = express();
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/devopsdb';

app.use(express.json());

// Items are stored in MongoDB; an in-memory list is used only if the database is unreachable (e.g. in CI).
const Item = mongoose.model('Item', new mongoose.Schema({ name: String, created: { type: Date, default: Date.now } }));
const memoryItems = [];
let dbConnected = false;

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
    dbConnected = true;
    console.log('Connected to MongoDB at', MONGO_URI);
  } catch (e) {
    console.log('MongoDB not available, using in-memory storage');
  }
}

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html>
<head>
  <title>DevOps Node.js App</title>
  <style>
    body { font-family: 'Segoe UI', sans-serif; max-width: 800px; margin: 2rem auto; padding: 1rem; background: #f0f4f8; }
    h1 { color: #1e40af; } h2 { color: #374151; }
    .card { background: white; border-radius: 12px; padding: 1.5rem; margin: 1rem 0; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .badge { background: #10b981; color: white; padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.85rem; }
    input { padding: 0.6rem; border: 1px solid #d1d5db; border-radius: 8px; width: 300px; }
    button { background: #3b82f6; color: white; border: none; padding: 0.6rem 1.5rem; border-radius: 8px; cursor: pointer; margin-left: 0.5rem; }
    #items { list-style: none; padding: 0; }
    #items li { padding: 0.5rem; border-bottom: 1px solid #e5e7eb; }
  </style>
</head>
<body>
  <h1>🚀 DevOps Node.js App <span class="badge">v${APP_VERSION}</span></h1>
  <div class="card">
    <h2>Item Manager <span class="badge" id="count">0 items</span></h2>
    <input id="item" placeholder="Enter item name..." />
    <button onclick="addItem()">Add Item</button>
    <ul id="items"></ul>
  </div>
  <div class="card">
    <h2>System Info</h2>
    <p><strong>MongoDB:</strong> ${MONGO_URI}</p>
    <p><strong>Database status:</strong> ${dbConnected ? 'connected' : 'in-memory fallback'}</p>
    <p><strong>Node Version:</strong> ${process.version}</p>
    <p><strong>Uptime:</strong> <span id="uptime"></span></p>
  </div>
  <script>
    async function load() {
      const r = await fetch('/api/items');
      const data = await r.json();
      document.getElementById('items').innerHTML = data.map(i => '<li>• ' + i.name + '</li>').join('');
      document.getElementById('count').textContent = data.length + ' item' + (data.length === 1 ? '' : 's');
    }
    async function addItem() {
      const name = document.getElementById('item').value;
      if (!name) return;
      await fetch('/api/items', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({name}) });
      document.getElementById('item').value = '';
      load();
    }
    async function getInfo() {
      const r = await fetch('/health');
      const d = await r.json();
      document.getElementById('uptime').textContent = d.uptime + 's';
    }
    load(); getInfo(); setInterval(getInfo, 5000);
  </script>
</body>
</html>`);
});

app.get('/api/items', async (req, res) => {
  res.json(dbConnected ? await Item.find().sort({ created: 1 }).lean() : memoryItems);
});

app.post('/api/items', async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  if (dbConnected) return res.status(201).json(await Item.create({ name }));
  const item = { _id: String(Date.now()), name, created: new Date() };
  memoryItems.push(item);
  res.status(201).json(item);
});

app.get('/api/items/count', async (req, res) => {
  res.json({ count: dbConnected ? await Item.countDocuments() : memoryItems.length });
});

app.get('/health', (req, res) => res.json({
  status: 'ok', uptime: Math.floor(process.uptime()), version: APP_VERSION, db: dbConnected ? 'connected' : 'in-memory',
}));

connectDB().then(() => {
  app.listen(PORT, () => console.log(`DevOps Node.js app v${APP_VERSION} running on port ${PORT}`));
});
