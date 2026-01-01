# 🧪 Testing Recommendations

## ❌ Problem: Light Nodes Can't Accept Inbound Connections

**The issue:** Light nodes (`createLightNode`) **cannot listen on TCP** - they can only dial out, not accept inbound connections.

This means:
- ❌ **Terminal scripts (`full.js` + `light.js`) won't work on same machine**
- ✅ **Terminal scripts WILL work on different machines** (real P2P)
- ✅ **Express server works on same machine** (uses different approach)

---

## ✅ Solution: Two Testing Approaches

### Option 1: Same Machine Testing (Quick Development)

**Use Express Server:**

```powershell
# Terminal 1
cd D:\waku\backend
npm start
```

Then open `http://localhost:4000` in **two browser tabs** - you can test messaging between tabs!

**Why this works:**
- Express server handles the connection differently
- Both browser tabs connect to the same server
- Good for quick development and testing

---

### Option 2: Different Machines (Real P2P)

**Use Terminal Scripts:**

**PC (First Machine):**
```powershell
cd D:\waku\backend
npm run full
```

**Copy the multiaddr** (will show network IP like `192.168.1.100`)

**Laptop (Second Machine):**
```powershell
cd path\to\waku\backend
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
npm run light
```

**Why this works:**
- Light nodes can dial out to other machines
- Real peer-to-peer network communication
- Tests actual P2P functionality

---

## 📋 Recommended Testing Flow

### Step 1: Quick Development (Same Machine)
```powershell
npm start
```
- Open two browser tabs
- Test messaging quickly
- Good for development

### Step 2: Real P2P Testing (Different Machines)
```powershell
# PC
npm run full

# Laptop  
$env:BOOTSTRAP_MULTIADDR="..." npm run light
```
- Test actual peer-to-peer
- Validate network communication
- Final proof of concept

---

## 🎯 Summary

| Testing Type | Method | Works? |
|--------------|--------|--------|
| **Same Machine** | Terminal scripts | ❌ No (light nodes limitation) |
| **Same Machine** | Express server | ✅ Yes (browser tabs) |
| **Different Machines** | Terminal scripts | ✅ Yes (real P2P) |
| **Different Machines** | Express server | ✅ Yes (real P2P) |

---

## 💡 Recommendation

1. **Start with Express server** (`npm start`) on same machine for quick testing
2. **Then use terminal scripts** on different machines for real P2P validation

Both approaches work - choose based on what you want to test!

