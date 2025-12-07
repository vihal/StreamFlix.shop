# StreamFlix Server Management Guide

A complete reference for managing your StreamFlix streaming server.

---

## 🚀 Quick Reference

| Action | Command |
|--------|---------|
| Check if running | `sudo systemctl status streamflix streamflix-tunnel` |
| View live logs | `sudo journalctl -u streamflix -f` |
| Restart everything | `sudo systemctl restart streamflix streamflix-tunnel` |
| Access site | https://streamflix.shop |

---

## 📋 Service Management

### Check Status
```bash
# Check both services (server + tunnel)
sudo systemctl status streamflix streamflix-tunnel

# Check only the streaming server
sudo systemctl status streamflix

# Check only the Cloudflare tunnel
sudo systemctl status streamflix-tunnel
```

### Start Services
```bash
# Start both services
sudo systemctl start streamflix streamflix-tunnel

# Start only streaming server
sudo systemctl start streamflix

# Start only tunnel
sudo systemctl start streamflix-tunnel
```

### Stop Services
```bash
# Stop both services (site goes offline)
sudo systemctl stop streamflix streamflix-tunnel

# Stop only streaming server
sudo systemctl stop streamflix

# Stop only tunnel (site goes offline but server keeps running locally)
sudo systemctl stop streamflix-tunnel
```

### Restart Services
```bash
# Restart both (use after code changes)
sudo systemctl restart streamflix streamflix-tunnel

# Restart only streaming server
sudo systemctl restart streamflix

# Restart only tunnel
sudo systemctl restart streamflix-tunnel
```

### Enable/Disable Auto-Start
```bash
# Enable auto-start on boot (already done)
sudo systemctl enable streamflix streamflix-tunnel

# Disable auto-start on boot
sudo systemctl disable streamflix streamflix-tunnel
```

---

## 📜 Viewing Logs

### Live Logs (real-time)
```bash
# View streaming server logs (live)
sudo journalctl -u streamflix -f

# View tunnel logs (live)
sudo journalctl -u streamflix-tunnel -f

# View both (live)
sudo journalctl -u streamflix -u streamflix-tunnel -f
```

### Recent Logs
```bash
# Last 100 lines of server logs
sudo journalctl -u streamflix -n 100

# Last 50 lines of tunnel logs
sudo journalctl -u streamflix-tunnel -n 50

# Logs from today only
sudo journalctl -u streamflix --since today

# Logs from last hour
sudo journalctl -u streamflix --since "1 hour ago"
```

### Error Logs Only
```bash
# Show only errors
sudo journalctl -u streamflix -p err

# Show errors and warnings
sudo journalctl -u streamflix -p warning
```

---

## 🔧 Code Updates & Deployment

### After Making Code Changes
```bash
# 1. Rebuild the frontend (if you changed frontend code)
cd /home/xavier/Desktop/Netflix
npm run build

# 2. Restart the server to apply changes
sudo systemctl restart streamflix
```

### Full Redeploy
```bash
cd /home/xavier/Desktop/Netflix

# Pull latest code (if using git)
git pull

# Install any new dependencies
npm install

# Build frontend
npm run build

# Restart services
sudo systemctl restart streamflix streamflix-tunnel
```

---

## 🌐 Domain & Tunnel Management

### Check DNS Propagation
```bash
# Check current nameservers
dig streamflix.shop NS +short

# Should show (when propagated):
# everton.ns.cloudflare.com.
# mallory.ns.cloudflare.com.

# Check from different DNS servers
dig streamflix.shop @8.8.8.8 NS +short    # Google
dig streamflix.shop @1.1.1.1 NS +short    # Cloudflare
```

### Tunnel Status
```bash
# List all tunnels
cloudflared tunnel list

# Show tunnel info
cloudflared tunnel info streamflix

# Show tunnel routes
cloudflared tunnel route dns show streamflix
```

---

## 🗄️ Database Management

### Backup Database
```bash
# Create backup
cp /home/xavier/Desktop/Netflix/server/database.sqlite \
   /home/xavier/Desktop/Netflix/server/database.sqlite.backup.$(date +%Y%m%d)
```

### Restore Database
```bash
# Stop server first
sudo systemctl stop streamflix

# Restore from backup
cp /home/xavier/Desktop/Netflix/server/database.sqlite.backup.YYYYMMDD \
   /home/xavier/Desktop/Netflix/server/database.sqlite

# Start server
sudo systemctl start streamflix
```

---

## 📁 File Locations

| Item | Location |
|------|----------|
| App Directory | `/home/xavier/Desktop/Netflix` |
| Server Code | `/home/xavier/Desktop/Netflix/server/` |
| Frontend Code | `/home/xavier/Desktop/Netflix/src/` |
| Built Frontend | `/home/xavier/Desktop/Netflix/dist/` |
| Database | `/home/xavier/Desktop/Netflix/server/database.sqlite` |
| Uploaded Videos | `/home/xavier/Desktop/Netflix/uploads/videos/` |
| Thumbnails | `/home/xavier/Desktop/Netflix/uploads/thumbnails/` |
| Tunnel Config | `~/.cloudflared/config.yml` |
| Tunnel Credentials | `~/.cloudflared/*.json` |
| Server Service | `/etc/systemd/system/streamflix.service` |
| Tunnel Service | `/etc/systemd/system/streamflix-tunnel.service` |

---

## 🚨 Troubleshooting

### Site Not Loading
```bash
# 1. Check if services are running
sudo systemctl status streamflix streamflix-tunnel

# 2. Check for errors in logs
sudo journalctl -u streamflix -n 50
sudo journalctl -u streamflix-tunnel -n 50

# 3. Restart services
sudo systemctl restart streamflix streamflix-tunnel

# 4. Check DNS (should show Cloudflare)
dig streamflix.shop NS +short
```

### Server Crashed
```bash
# It should auto-restart, but if not:
sudo systemctl restart streamflix
```

### Tunnel Not Connecting
```bash
# Check internet connection
ping -c 3 cloudflare.com

# Restart tunnel
sudo systemctl restart streamflix-tunnel

# View tunnel errors
sudo journalctl -u streamflix-tunnel -n 50
```

### Videos Not Playing
```bash
# Check if video files exist
ls -la /home/xavier/Desktop/Netflix/uploads/videos/

# Check server logs for errors
sudo journalctl -u streamflix -n 100 | grep -i error
```

### Out of Disk Space
```bash
# Check disk usage
df -h

# Check uploads folder size
du -sh /home/xavier/Desktop/Netflix/uploads/

# Delete old video files if needed (be careful!)
# ls /home/xavier/Desktop/Netflix/uploads/videos/
```

---

## 🔒 Security

### Change Admin Password
1. Go to https://streamflix.shop
2. Login as admin
3. Change password immediately!

### Default Credentials (CHANGE THESE!)
- Username: `admin`
- Password: `admin123`

---

## 📞 Access Points

| Service | URL |
|---------|-----|
| StreamFlix App | https://streamflix.shop |
| Local Access | http://localhost:3000 |
| Metrics | http://localhost:3000/metrics |
