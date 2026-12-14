// Minimal ops-team notification receiver: logs every Alertmanager webhook notification.
const http = require('http');

http.createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    try {
      const payload = JSON.parse(body);
      for (const a of payload.alerts) {
        console.log(
          `[${new Date().toISOString()}] NOTIFY ops-team | ${a.status.toUpperCase()} | ` +
          `${a.labels.alertname} | severity=${a.labels.severity} | ${a.annotations.summary}`
        );
      }
    } catch (e) {
      console.log('Unparseable notification:', body);
    }
    res.end('ok');
  });
}).listen(5001, () => console.log('ops-team webhook receiver listening on :5001'));
