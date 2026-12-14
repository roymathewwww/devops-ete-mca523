const http = require('http');

function request(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const opts = { hostname: 'localhost', port: 3000, path, method, headers: { 'Content-Type': 'application/json' } };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('Running tests...');
  let passed = 0, failed = 0;

  async function test(name, fn) {
    try { await fn(); console.log(`  PASS ${name}`); passed++; }
    catch (e) { console.log(`  FAIL ${name}: ${e.message}`); failed++; }
  }

  await test('GET / returns 200', async () => {
    const r = await request('/');
    if (r.status !== 200) throw new Error(`Expected 200, got ${r.status}`);
  });

  await test('GET /health returns healthy', async () => {
    const r = await request('/health');
    const data = JSON.parse(r.body);
    if (data.status !== 'healthy') throw new Error('Not healthy');
  });

  await test('POST /vote for cats works', async () => {
    const r = await request('/vote', 'POST', { animal: 'cats' });
    const data = JSON.parse(r.body);
    if (typeof data.cats !== 'number') throw new Error('No cats count');
  });

  await test('POST /vote for dogs works', async () => {
    const r = await request('/vote', 'POST', { animal: 'dogs' });
    const data = JSON.parse(r.body);
    if (typeof data.dogs !== 'number') throw new Error('No dogs count');
  });

  await test('GET /metrics returns prometheus format', async () => {
    const r = await request('/metrics');
    if (!r.body.includes('cats_votes')) throw new Error('No metrics');
  });

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch(e => { console.error(e); process.exit(1); });
