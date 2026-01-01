# 🖥️ Testing on Same System - Quick Guide

## The Problem

You used `YOUR_IP` as a placeholder - you need to replace it with an actual IP address!

## ✅ Solution: Use 127.0.0.1 (Localhost)

Since you're testing on the **same system**, use `127.0.0.1` (localhost).

---

## 📋 Step-by-Step Instructions

### Step 1: Start Full Node (Terminal 1)

```powershell
cd D:\waku\backend
npm run full
```

**Wait for it to show:**
```
✅ NODE STARTED (acting as anchor)
📡 COPY THIS MULTIADDR:

/ip4/192.168.1.100/tcp/60000/p2p/12D3KooWBW2JCutA92jX6pYv5mHuz6ymCFd5yEASAzyudLKQw2ue
```

**Copy the peer ID part:** `12D3KooWBW2JCutA92jX6pYv5mHuz6ymCFd5yEASAzyudLKQw2ue`

---

### Step 2: Start Light Node (Terminal 2 - Same PC)

**Open a NEW terminal window** (keep Terminal 1 running)

```powershell
cd D:\waku\backend
$env:BOOTSTRAP_MULTIADDR="/ip4/127.0.0.1/tcp/60000/p2p/12D3KooWBW2JCutA92jX6pYv5mHuz6ymCFd5yEASAzyudLKQw2ue"
npm run light
```

**Important:** 
- Replace `12D3KooWBW2JCutA92jX6pYv5mHuz6ymCFd5yEASAzyudLKQw2ue` with the **actual peer ID** from Terminal 1
- Use `127.0.0.1` (not `YOUR_IP`) since both are on same machine
- Use port `60000` (or whatever port full.js shows)

---

## 🔍 How to Get the Correct Multiaddr

### Option A: From full.js Output

Look at Terminal 1 output - it should show something like:
```
/ip4/192.168.1.100/tcp/60000/p2p/12D3KooWBW2JCutA92jX6pYv5mHuz6ymCFd5yEASAzyudLKQw2ue
```

**For same system, change it to:**
```
/ip4/127.0.0.1/tcp/60000/p2p/12D3KooWBW2JCutA92jX6pYv5mHuz6ymCFd5yEASAzyudLKQw2ue
```

Just replace the IP part with `127.0.0.1`, keep the port and peer ID the same!

---

### Option B: If full.js Shows Empty Multiaddr

If full.js doesn't show a multiaddr, wait a few seconds, or:

1. Look for the **peer ID** in the output
2. Use: `/ip4/127.0.0.1/tcp/60000/p2p/PEER_ID`
3. Replace `PEER_ID` with the actual peer ID from full.js

---

## ✅ Expected Output

**Terminal 1 (full.js):**
```
✅ NODE STARTED (acting as anchor)
📡 COPY THIS MULTIADDR:
/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...
⏳ Waiting for light node to connect...
🤝 Peer connected
📤 SENT: Hello from PC @ ...
📩 RECEIVED: Hello from LIGHT @ ...
```

**Terminal 2 (light.js):**
```
✅ LIGHT NODE STARTED
🤝 Connected to PC node
📤 SENT: Hello from LIGHT @ ...
📩 RECEIVED: Hello from PC @ ...
```

---

## 🚨 Common Mistakes

❌ **Wrong:** `$env:BOOTSTRAP_MULTIADDR="/ip4/YOUR_IP/tcp/60000/p2p/..."`  
✅ **Right:** `$env:BOOTSTRAP_MULTIADDR="/ip4/127.0.0.1/tcp/60000/p2p/12D3KooW..."`

❌ **Wrong:** Using network IP (192.168.x.x) on same system  
✅ **Right:** Use `127.0.0.1` for same system

❌ **Wrong:** Using placeholder peer ID  
✅ **Right:** Copy actual peer ID from full.js output

---

## 💡 Quick Copy-Paste Template

1. Run `npm run full` in Terminal 1
2. Copy the peer ID (the long string after `/p2p/`)
3. In Terminal 2, run:
```powershell
$env:BOOTSTRAP_MULTIADDR="/ip4/127.0.0.1/tcp/60000/p2p/PASTE_PEER_ID_HERE"
npm run light
```

Replace `PASTE_PEER_ID_HERE` with the actual peer ID!

