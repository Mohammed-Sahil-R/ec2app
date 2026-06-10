# EC2 Dashboard

A lightweight Node.js dashboard with live system metrics, API explorer, and request logs.

## Quick start (EC2)

### 1. Transfer files to your EC2 instance

```bash
scp -i your-key.pem -r ./dashboard ec2-user@YOUR_EC2_IP:/home/ec2-user/
```

Or clone / copy the folder however you prefer.

### 2. SSH into EC2 and install Node.js (if needed)

```bash
# Amazon Linux 2
sudo yum update -y
sudo yum install -y nodejs npm

# Ubuntu
sudo apt update && sudo apt install -y nodejs npm
```

### 3. Install dependencies and run

```bash
cd dashboard
npm install
node server.js
```

The server starts on **port 3000** by default.  
Visit `http://YOUR_EC2_IP:3000` in your browser.

### 4. Open port 3000 in your Security Group

In the AWS Console → EC2 → Security Groups:
- Add an **Inbound Rule**: Type = Custom TCP, Port = 3000, Source = your IP (or 0.0.0.0/0 for public)

---

## Run with PM2 (recommended for production)

```bash
npm install -g pm2
pm2 start server.js --name dashboard
pm2 save
pm2 startup   # auto-start on reboot
```

---

## Change the port

```bash
PORT=8080 node server.js
```

Or set `PORT` in a `.env` file or your PM2 config.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/health | Health check |
| GET | /api/stats | System metrics (CPU, memory, uptime, network) |
| GET | /api/logs | Last 20 API requests |
| GET | /api/demo/data | Sample JSON response |
| GET | /api/demo/error | Simulated 500 error |

---

## Project structure

```
dashboard/
├── server.js          ← Express server + API routes
├── public/
│   └── index.html     ← Frontend dashboard UI
├── package.json
└── README.md
```
