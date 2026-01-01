# 🌐 Testing on Different Systems - Complete Guide

## ✅ For Different Systems: Use Network IP (192.x.x.x)

When testing on **different machines** (PC + Laptop), you **MUST** use the **network IP address** (like `192.168.1.100`), **NOT** `127.0.0.1` (localhost).

---

## 📋 Step-by-Step Instructions

### Step 1: Find Your Network IP Address

**On PC (First Machine):**

**Windows:**
```powershell
ipconfig
```

Look for:
```
IPv4 Address. . . . . . . . . . . : 192.168.1.100
```

**Linux/Mac:**
```bash
ifconfig
# or
ip addr
```

Look for `inet` address like `192.168.1.100`

---

### Step 2: Start PC Node

**On PC:**
```powershell
cd D:\waku\backend
npm run full
```

**Look for output:**
```
✅ NODE STARTED (acting as anchor)
📡 COPY THIS MULTIADDR:

/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...
```

**If it shows `127.0.0.1` instead:**
- The node might not have detected network IP
- You can manually construct: `/ip4/YOUR_NETWORK_IP/tcp/60000/p2p/PEER_ID`
- Replace `YOUR_NETWORK_IP` with the IP from `ipconfig`
- Replace `PEER_ID` with the peer ID shown in the output

---

### Step 3: Start Laptop Node

**On Laptop:**
```powershell
cd path\to\waku\backend
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
npm run light
```

**Important:**
- Replace `192.168.1.100` with **PC's actual network IP** (from `ipconfig`)
- Replace `12D3KooW...` with **PC's actual peer ID** (from full.js output)
- Use the **EXACT** multiaddr format

---

## 🔍 How to Get Network IP

### Windows:
```powershell
ipconfig | findstr IPv4
```

Output:
```
IPv4 Address. . . . . . . . . . . : 192.168.1.100
```

### Linux/Mac:
```bash
ifconfig | grep "inet "
```

Output:
```
inet 192.168.1.100  netmask 255.255.255.0
```

---

## ✅ Success Indicators

**PC Terminal:**
```
✅ NODE STARTED (acting as anchor)
📡 COPY THIS MULTIADDR:
/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...
⏳ Waiting for light node to connect...
🤝 Peer connected
📤 SENT: Hello from PC @ ...
📩 RECEIVED: Hello from LIGHT @ ...
```

**Laptop Terminal:**
```
✅ LIGHT NODE STARTED
🔌 Attempting to connect to: /ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...
🤝 Connected to PC node
📤 SENT: Hello from LIGHT @ ...
📩 RECEIVED: Hello from PC @ ...
```

---

## 🚨 Common Mistakes

❌ **Wrong:** Using `127.0.0.1` (localhost)  
✅ **Right:** Use network IP like `192.168.1.100`

❌ **Wrong:** Using placeholder `YOUR_IP`  
✅ **Right:** Use actual IP from `ipconfig`

❌ **Wrong:** Using different network (PC on WiFi, Laptop on Ethernet)  
✅ **Right:** Both machines must be on same network

---

## 🔧 Troubleshooting

### "Connection refused" or "NoValidAddressesError"
- Check firewall allows connections on port 60000
- Verify both machines are on same network
- Make sure you're using network IP (192.x.x.x), not 127.0.0.1

### "Can't find network IP"
- Run `ipconfig` (Windows) or `ifconfig` (Linux/Mac)
- Look for IPv4 address starting with `192.`, `10.`, or `172.`
- Use that IP in the multiaddr

### "Peer ID not found"
- Copy the EXACT peer ID from full.js output
- It's the long string after `/p2p/`
- Don't use placeholders like `QmPC...`

---

## 📝 Quick Reference

| Item | Value | Example |
|------|-------|---------|
| **Network IP** | From `ipconfig` | `192.168.1.100` |
| **Port** | Usually `60000` | `60000` |
| **Peer ID** | From full.js output | `12D3KooW...` |
| **Full Multiaddr** | `/ip4/IP/tcp/PORT/p2p/PEER_ID` | `/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...` |

---

## 💡 Remember

- **Same system:** Use `127.0.0.1` (but terminal scripts won't work - use Express server)
- **Different systems:** Use network IP like `192.168.1.100` (terminal scripts work!)



$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
npm run light