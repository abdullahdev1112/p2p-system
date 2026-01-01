# 🖥️ Terminal-Only Waku POC Guide

## What This Is

**Pure Waku proof-of-concept - NO Express, NO browser, NO UI**

Just terminal scripts that prove:
- ✅ Bidirectional messaging works
- ✅ Relay works
- ✅ LightPush works  
- ✅ Store works
- ✅ Fetch (history) works

---

## 🎯 Topology

| Machine | Role | Script |
|---------|------|--------|
| **PC** | **FULL NODE** (Relay + Store + LightPush) | `full.js` |
| **Laptop** | **LIGHT NODE** (Send + Receive + Fetch) | `light.js` |

---

## 🚀 Quick Start

### Step 1: Start PC (Full Node)

**On PC terminal:**
```powershell
cd D:\waku\backend
node full.js
```

**OR:**
```powershell
npm run full
```

**You'll see:**
```
✅ FULL NODE STARTED
📡 COPY THIS MULTIADDR:

/ip4/192.168.1.100/tcp/60000/p2p/QmPC...

🤝 Peer connected

👂 Listening + sending...
```

**Copy the multiaddr** (the `/ip4/.../p2p/...` line)

---

### Step 2: Start Laptop (Light Node)

**On Laptop terminal:**
```powershell
cd path\to\waku\backend
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/QmPC..."
node light.js
```

**OR:**
```powershell
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/QmPC..."
npm run light
```

**Replace with your actual PC multiaddr!**

---

## ✅ Success Indicators

### On BOTH Terminals (Every 10 seconds):

**PC (Full Node):**
```
📤 SENT: Hello from FULL @ 2024-01-01T12:00:00.000Z
📩 RECEIVED: Hello from LIGHT @ 2024-01-01T12:00:01.000Z
```

**Laptop (Light Node):**
```
📤 SENT: Hello from LIGHT @ 2024-01-01T12:00:01.000Z
📩 RECEIVED: Hello from FULL @ 2024-01-01T12:00:00.000Z
```

### On Laptop (After 15 seconds):

```
🔍 FETCHING STORED MESSAGES...
📦 FETCHED 2 MESSAGE(S):
📜 Hello from FULL @ 2024-01-01T12:00:00.000Z
📜 Hello from LIGHT @ 2024-01-01T12:00:01.000Z
```

---

## 🎉 What This Proves

✅ **Bidirectional messaging** - Both nodes send and receive  
✅ **Relay works** - Full node can relay messages  
✅ **LightPush works** - Light node can push to full node  
✅ **Store works** - Messages are stored  
✅ **Fetch works** - Can retrieve message history  

---

## 📝 Notes

- **No Express server** - Pure terminal scripts
- **No browser** - All output in terminal
- **No encryption** - Plain text messages (for POC)
- **Auto-send** - Messages sent every 10 seconds automatically
- **Auto-fetch** - History fetched after 15 seconds

---

## 🔄 Existing Server Code

**The existing Express server (`server.js`) still works!**

- Terminal scripts (`full.js`, `light.js`) = Pure Waku POC
- Express server (`server.js`) = Full application with UI

You can use both:
- **Terminal scripts** for quick testing/proof
- **Express server** for full application

---

## 🛠️ Troubleshooting

### Error: "BOOTSTRAP_MULTIADDR is required"
- Set the environment variable before running
- Copy the exact multiaddr from PC's output

### Error: "Failed to connect"
- Check PC's IP address is correct
- Check firewall allows connections
- Verify full node is running first

### No messages appearing
- Wait 10 seconds (auto-send interval)
- Check both terminals show "Peer connected"
- Verify same content topic (`/poc/1/chat/plain`)

---

## 📊 Comparison

| Feature | Terminal POC | Express Server |
|---------|--------------|----------------|
| **Setup** | Simple (2 files) | Full app |
| **Testing** | Quick proof | Full UI |
| **Output** | Terminal logs | Browser UI |
| **Use Case** | Validate Waku | Production app |

**Both work! Use terminal POC to prove Waku works, then use Express server for full app.**

