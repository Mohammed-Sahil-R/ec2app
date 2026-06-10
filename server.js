const express = require('express');
const os = require('os');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Request logger middleware
const requestLog = [];
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    if (req.path.startsWith('/api')) {
      requestLog.unshift({
        time: new Date().toISOString(),
        method: req.method,
        path: req.path,
        status: res.statusCode,
        ms: Date.now() - start
      });
      if (requestLog.length > 50) requestLog.pop();
    }
  });
  next();
});

// Uptime tracking
const startTime = Date.now();

// --- API Routes ---

// System stats
app.get('/api/stats', (req, res) => {
  const cpus = os.cpus();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;

  // CPU usage approximation via load average (1-min)
  const load = os.loadavg()[0];
  const cpuCount = cpus.length;
  const cpuPercent = Math.min(100, Math.round((load / cpuCount) * 100));

  res.json({
    cpu: {
      percent: cpuPercent,
      cores: cpuCount,
      model: cpus[0].model,
      loadAvg: os.loadavg().map(v => +v.toFixed(2))
    },
    memory: {
      total: totalMem,
      used: usedMem,
      free: freeMem,
      percent: Math.round((usedMem / totalMem) * 100)
    },
    system: {
      hostname: os.hostname(),
      platform: os.platform(),
      arch: os.arch(),
      uptime: Math.floor((Date.now() - startTime) / 1000),
      osUptime: Math.floor(os.uptime())
    },
    network: Object.entries(os.networkInterfaces())
      .flatMap(([name, ifaces]) =>
        (ifaces || [])
          .filter(i => !i.internal && i.family === 'IPv4')
          .map(i => ({ name, address: i.address }))
      )
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', uptime: Math.floor((Date.now() - startTime) / 1000) });
});

// Request log
app.get('/api/logs', (req, res) => {
  res.json(requestLog.slice(0, 20));
});

// Demo: custom endpoints users can hit
app.get('/api/demo/data', (req, res) => {
  const items = ['alpha', 'beta', 'gamma', 'delta', 'epsilon'];
  res.json({
    success: true,
    items: items.slice(0, Math.floor(Math.random() * 5) + 1),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/demo/error', (req, res) => {
  res.status(500).json({ success: false, error: 'Simulated server error' });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  Dashboard running at http://0.0.0.0:${PORT}`);
  console.log(`  API endpoints:`);
  console.log(`    GET /api/stats    — system metrics`);
  console.log(`    GET /api/health   — health check`);
  console.log(`    GET /api/logs     — recent requests`);
  console.log(`    GET /api/demo/data    — sample data`);
  console.log(`    GET /api/demo/error   — error demo\n`);
});
