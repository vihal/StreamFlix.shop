# Internet Access Setup Guide

## ⚠️ Important Security Warning

Making your application accessible from the internet exposes your server to potential security risks. Only proceed if you understand the implications and have taken appropriate security measures.

## 📋 What You Need to Do

To make your app accessible from anywhere in the world, you need to complete these steps:

### Step 1: Open Firewall on Your PC ✅ (NEEDS PASSWORD)

Run this command and enter your password:

```bash
sudo ufw allow 3000/tcp
sudo ufw enable
```

This allows incoming connections on port 3000.

### Step 2: Configure Router Port Forwarding 🔧 (MANUAL)

You need to access your router's admin panel:

1. **Find your router's IP** (usually 192.168.1.1 or 192.168.0.1)
2. **Login to router** (check router label for password)
3. **Find Port Forwarding section** (usually under Advanced/NAT/Port Forwarding)
4. **Add new rule:**
   - External Port: 3000
   - Internal IP: 192.168.1.6 (your PC's local IP)
   - Internal Port: 3000
   - Protocol: TCP
   - Name: StreamFlix

### Step 3: Find Your Public IP 🌐

Your public IP is what people from outside will use:

```bash
curl ifconfig.me
```

Or visit: https://whatismyipaddress.com/

**Example**: If your public IP is `203.0.113.45`, your app URL would be:
```
http://203.0.113.45:3000
```

### Step 4: Dynamic DNS (Optional but Recommended) 📡

Public IPs change frequently. Use a DDNS service for a permanent URL:

**Recommended Free Services:**
- **No-IP**: https://www.noip.com/
- **DuckDNS**: https://www.duckdns.org/
- **Dynu**: https://www.dynu.com/

After setup, you'll get a URL like:
```
http://yourname.ddns.net:3000
```

### Step 5: Security Recommendations 🔒

1. **Change default admin password immediately**
2. **Use strong passwords for all users**
3. **Consider adding HTTPS** (use Caddy or nginx as reverse proxy)
4. **Limit who you share the URL with**
5. **Monitor server logs regularly**
6. **Keep your system updated**

## 🚀 Quick Setup for Production Mode

For mobile access, use production mode (both frontend and backend on port 3000):

```bash
cd /home/xavier/Desktop/Netflix

# Build frontend
npm run build

# Start server
npm start
```

Then access at:
- **Local**: http://localhost:3000
- **Local Network**: http://192.168.1.6:3000
- **Internet** (after port forwarding): http://YOUR_PUBLIC_IP:3000

## 🐛 Troubleshooting

### Mobile Can't Connect on Local Network

1. **Check firewall**: Run `sudo ufw status`
2. **Verify both devices on same WiFi**
3. **Try IP directly**: http://192.168.1.6:3000
4. **Restart router if needed**

### Internet Access Not Working

1. **Verify port forwarding** in router settings
2. **Check public IP**: Sometimes ISP uses CGNAT (no public IP)
3. **Test port**: Use https://www.yougetsignal.com/tools/open-ports/
4. **Check firewall**: `sudo ufw status`

### Production Build Errors

If build fails:
```bash
sudo npm install -g npm@latest
npm install
npm run build
```

## 📝 Summary

- ✅ File size limit increased to 5GB
- 🔧 Firewall needs to be opened (needs your password)
- 🌐 Port forwarding must be configured on your router (manual step)
- 🔒 Security considerations documented above

---

**Need Help?** Let me know which step you're stuck on!
