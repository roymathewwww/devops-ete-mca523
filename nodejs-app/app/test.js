const http = require('http');

function req(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const opts = { hostname: 'localhost', port: 4000, path, method, headers: { 'Content-Type': 'application/json' } };
    const r = http.request(opts, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    });
    r.on('error', reject);
    if (body) r.write(JSON.stringify(body));
    r.end();
  });
}

async function runTests() {
  console.log('=== Running Tests ===');
  let pass = 0, fail = 0;
  async function test(name, fn) {
    try { await fn(); console.log(`  PASS ${name}`); pass++; }
    catch (e) { console.log(`  FAIL ${name}: ${e.message}`); fail++; }
  }

  await test('GET / returns 200', async () => {
    const r = await req('/'); if (r.status !== 200) throw new Error(`Got ${r.status}`);
  });
  await test('GET /health returns ok', async () => {
    const r = await req('/health');
    const d = JSON.parse(r.body); if (d.status !== 'ok') throw new Error('Not ok');
  });
  await test('GET /api/items returns array', async () => {
    const r = await req('/api/items');
    const d = JSON.parse(r.body); if (!Array.isArray(d)) throw new Error('Not array');
  });
  await test('POST /api/items creates item', async () => {
    const r = await req('/api/items', 'POST', { name: 'test-item' });
    if (r.status !== 201) throw new Error(`Got ${r.status}`);
    const d = JSON.parse(r.body); if (d.name !== 'test-item') throw new Error('Wrong name');
  });

  await test('GET /api/items/count returns a number', async () => {
    const r = await req('/api/items/count');
    const d = JSON.parse(r.body); if (typeof d.count !== 'number') throw new Error('No count');
  });

  console.log(`\n=== Results: ${pass} passed, ${fail} failed ===`);
  if (fail > 0) process.exit(1);
}

runTests().catch(e => { console.error(e); process.exit(1); });
