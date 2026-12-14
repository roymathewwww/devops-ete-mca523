const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const APP_VERSION = process.env.APP_VERSION || '1.0.0';
const DB_HOST = process.env.DB_HOST || 'localhost';

let votes = { cats: 0, dogs: 0 };

app.use(express.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.send(`<!DOCTYPE html>
<html>
<head>
  <title>Cats vs Dogs</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', sans-serif; }
    body { background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460); min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #fff; }
    h1 { font-size: 3rem; margin-bottom: 0.5rem; text-align: center; }
    .subtitle { color: #94a3b8; margin-bottom: 2rem; }
    .cards { display: flex; gap: 2rem; }
    .card { background: rgba(255,255,255,0.08); border-radius: 20px; padding: 2rem; text-align: center; width: 220px; border: 1px solid rgba(255,255,255,0.1); transition: transform 0.2s; }
    .card:hover { transform: scale(1.05); }
    .card .emoji { font-size: 5rem; }
    .card h2 { font-size: 1.5rem; margin: 1rem 0; }
    .card .count { font-size: 2rem; font-weight: bold; color: #60a5fa; margin-bottom: 1rem; }
    button { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; border: none; padding: 0.8rem 2rem; border-radius: 50px; font-size: 1rem; cursor: pointer; width: 100%; font-weight: 600; }
    button:hover { opacity: 0.9; }
    .info { margin-top: 2rem; color: #64748b; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>🐾 Cats vs Dogs</h1>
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
  <p class="info">Version: ${APP_VERSION} | DB: ${DB_HOST}</p>
  <script>
    async function vote(animal) {
      const r = await fetch('/vote', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({animal}) });
      const data = await r.json();
      document.getElementById('cats').textContent = data.cats;
      document.getElementById('dogs').textContent = data.dogs;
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

app.get('/health', (req, res) => res.json({ status: 'healthy', version: APP_VERSION, votes }));
app.get('/metrics', (req, res) => {
  res.set('Content-Type', 'text/plain');
  res.send(`# HELP cats_votes Total votes for cats\n# TYPE cats_votes counter\ncats_votes ${votes.cats}\n# HELP dogs_votes Total votes for dogs\n# TYPE dogs_votes counter\ndogs_votes ${votes.dogs}\n# HELP app_up Application up status\n# TYPE app_up gauge\napp_up 1\n`);
});

app.listen(PORT, () => console.log(`Cats vs Dogs v${APP_VERSION} running on port ${PORT}`));
