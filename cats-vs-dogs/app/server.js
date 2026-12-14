const express = require('express');
const os = require('os');
const client = require('prom-client');
const app = express();
const PORT = process.env.PORT || 3000;
const APP_VERSION = process.env.APP_VERSION || '2.1.0';
const DB_HOST = process.env.DB_HOST || 'localhost';
const ENVIRONMENT = process.env.ENVIRONMENT || 'development';
const LOG_LEVEL = process.env.LOG_LEVEL || 'info';

let votes = { cats: 0, dogs: 0 };

// Prometheus exporter: default Node.js process metrics (CPU, memory, event loop) + app metrics
client.collectDefaultMetrics();
const httpRequests = new client.Counter({
  name: 'http_requests_total', help: 'Total HTTP requests served', labelNames: ['method', 'route', 'status'],
});
new client.Gauge({ name: 'cats_votes', help: 'Total votes for cats', collect() { this.set(votes.cats); } });
new client.Gauge({ name: 'dogs_votes', help: 'Total votes for dogs', collect() { this.set(votes.dogs); } });
new client.Gauge({ name: 'app_up', help: 'Application up status', collect() { this.set(1); } });
new client.Gauge({ name: 'app_info', help: 'Application build info', labelNames: ['version'] }).set({ version: APP_VERSION }, 1);

app.use(express.json());
app.use((req, res, next) => {
  res.on('finish', () => {
    const route = ['/', '/vote', '/health', '/metrics'].includes(req.path) ? req.path : 'other';
    httpRequests.inc({ method: req.method, route, status: res.statusCode });
  });
  next();
});

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html>
<head>
  <title>Cats vs Dogs</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', sans-serif; }
    body { background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460); min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; }
    h1 { font-size: 3rem; margin-bottom: 0.5rem; text-align: center; }
    .badge { display: inline-block; background: #10b981; color: #fff; font-size: 1rem; padding: 0.3rem 0.9rem; border-radius: 999px; vertical-align: middle; margin-left: 0.6rem; }
    .subtitle { color: #94a3b8; margin-bottom: 2rem; }
    .cards { display: flex; gap: 2rem; }
    .card { background: rgba(255,255,255,0.08); border-radius: 20px; padding: 2rem; text-align: center; width: 220px; border: 1px solid rgba(255,255,255,0.1); }
    .card .emoji { font-size: 5rem; }
    .card h2 { font-size: 1.5rem; margin: 1rem 0; }
    .card .count { font-size: 2rem; font-weight: bold; color: #60a5fa; margin-bottom: 1rem; }
    button { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; border: none; padding: 0.8rem 2rem; border-radius: 50px; font-size: 1rem; cursor: pointer; width: 100%; font-weight: 600; }
    .total { margin-top: 1.5rem; font-size: 1.3rem; color: #fbbf24; font-weight: 600; }
    .info { margin-top: 2rem; color: #94a3b8; font-size: 1rem; text-align: center; line-height: 1.8; }
    .info b { color: #e2e8f0; }
  </style>
</head>
<body>
  <h1>🐾 Cats vs Dogs <span class="badge">v${APP_VERSION}</span></h1>
  <p class="subtitle">Cast your vote!</p>
  <div class="cards">
    <div class="card">
      <div class="emoji">🐱</div>
      <h2>Cats</h2>
      <div class="count" id="cats">${votes.cats}</div>
      <button onclick="vote('cats')">Vote Cats!</button>
    </div>
    <div class="card">
      <div class="emoji">🐶</div>
      <h2>Dogs</h2>
      <div class="count" id="dogs">${votes.dogs}</div>
      <button onclick="vote('dogs')">Vote Dogs!</button>
    </div>
  </div>
  <p class="total">Total votes: <span id="total">${votes.cats + votes.dogs}</span></p>
  <p class="info">Version: <b>${APP_VERSION}</b> &nbsp;|&nbsp; Served by pod: <b>${os.hostname()}</b><br>
  Environment: <b>${ENVIRONMENT}</b> &nbsp;|&nbsp; DB host: <b>${DB_HOST}</b> &nbsp;|&nbsp; Log level: <b>${LOG_LEVEL}</b></p>
  <script>
    async function vote(animal) {
      const r = await fetch('/vote', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({animal}) });
      const data = await r.json();
      document.getElementById('cats').textContent = data.cats;
      document.getElementById('dogs').textContent = data.dogs;
      document.getElementById('total').textContent = data.cats + data.dogs;
    }
  </script>
</body>
</html>`);
});

app.post('/vote', (req, res) => {
  const { animal } = req.body;
  if (animal === 'cats' || animal === 'dogs') votes[animal]++;
  res.json(votes);
});

app.get('/health', (req, res) => res.json({ status: 'healthy', version: APP_VERSION, pod: os.hostname(), votes }));

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.send(await client.register.metrics());
});

app.listen(PORT, () => console.log(`Cats vs Dogs v${APP_VERSION} running on port ${PORT}`));
