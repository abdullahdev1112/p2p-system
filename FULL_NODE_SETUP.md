# 🚀 Full Node Setup - Fix Peer Discovery

## The Problem

**Two light nodes cannot discover each other** because:
- ❌ Light nodes don't listen (can't accept inbound connections)
- ❌ Light nodes can't act as relay/store
- ❌ No shared bootstrap peer

## The Solution

**Make PC a FULL node, Laptop a LIGHT node that bootstraps to PC**

---

## Setup Instructions

### Step 1: PC (Full Node - Anchor)

**On PC terminal:**

```powershell
cd D:\waku\backend
$env:NODE_TYPE="full"
node server.js
```

**What you'll see:**
```
🚀 Creating FULL Waku node (Relay + Store)...
✅ Full Waku node started
📡 Full node listening on:
   /ip4/192.168.1.100/tcp/60000/ws
   /ip4/127.0.0.1/tcp/60000/ws

🔗 Bootstrap multiaddr for other nodes:
   /ip4/192.168.1.100/tcp/60000/p2p/QmYourPeerId

💡 Copy this and use it in waku-light.js on the laptop!
```

**IMPORTANT:** Copy the bootstrap multiaddr (the `/ip4/.../p2p/...` line)

---

### Step 2: Laptop (Light Node - Client)

**On Laptop terminal:**

```powershell
cd path\to\waku\backend
$env:NODE_TYPE="light"
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/QmYourPeerId"
node server.js
```

**Replace:**
- `192.168.1.100` with your PC's IP address
- `QmYourPeerId` with the actual peer ID from PC's logs

**What you'll see:**
```
💡 Creating LIGHT Waku node...
🔗 Bootstrapping to full node: /ip4/192.168.1.100/tcp/60000/p2p/QmYourPeerId
🔌 Attempting direct connection to full node...
✅ Successfully connected to full node!
✅ Light node ready - connected to Light Push peers
✅ Light node ready - connected to Store peers
```

---

## Quick Start Scripts

### PC (Full Node)

Create `start-full.ps1`:
```powershell
$env:NODE_TYPE="full"
node server.js
```

### Laptop (Light Node)

Create `start-light.ps1`:
```powershell
# Replace with your PC's multiaddr
$env:NODE_TYPE="light"
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/QmYourPeerId"
node server.js
```

---

## How It Works

```
┌─────────────────────────────────────────┐
│              PC (Full Node)              │
│  - Relay: ON (can gossip messages)       │
│  - Store: ON (can store messages)       │
│  - Listens: ON (accepts connections)     │
│  - Multiaddr: /ip4/192.168.1.100/...    │
└─────────────────┬───────────────────────┘
                  │
                  │ Bootstrap connection
                  │
┌─────────────────▼───────────────────────┐
│          Laptop (Light Node)            │
│  - Light Push: ON (can send)            │
│  - Store Query: ON (can retrieve)       │
│  - Listens: OFF (client only)           │
└─────────────────────────────────────────┘
```

1. **PC starts** → Full node listens on TCP
2. **Laptop starts** → Light node dials PC's multiaddr
3. **Connection established** → In seconds, not minutes!
4. **Messages work** → Light Push + Store protocols active

---

## Troubleshooting

### Problem: "Could not directly connect to full node"

**Causes:**
- Wrong IP address
- Firewall blocking TCP port
- PC's full node not started yet

**Solutions:**
1. Verify PC's IP: `ipconfig` on PC
2. Check firewall: Allow Node.js through Windows Firewall
3. Verify full node is running: Check PC terminal for "Full node listening on"
4. Try ping: `ping 192.168.1.100` from laptop

### Problem: "Still showing 0 peers"

**Causes:**
- Bootstrap multiaddr incorrect
- Network connectivity issue

**Solutions:**
1. Double-check multiaddr format
2. Ensure both machines on same network
3. Check PC terminal - should show "X peer(s) connected"

### Problem: "Port already in use"

**Causes:**
- Another process using the port
- Previous node still running

**Solutions:**
1. Kill previous node: `Ctrl+C`
2. Wait 5 seconds
3. Restart node

---

## Expected Timeline

| Time | What Should Happen |
|------|-------------------|
| 0-5s | PC: Full node starts, shows multiaddr |
| 5-10s | Laptop: Light node starts, dials PC |
| 10-15s | Connection established |
| 15-20s | Protocols ready (Light Push + Store) |
| 20s+ | **Messages work immediately!** |

**Total: ~20 seconds** (vs 1-5 minutes with two light nodes)

---

## Verification

### Check PC (Full Node):
```
📊 Full node: 1 peer(s) connected
   - Connected to: QmLightNodePeerId...
```

### Check Laptop (Light Node):
```
✅ Light Push peers: 1 connected
✅ Store peers: 1 connected
```

### Test Messages:
1. Send from Laptop → Should see "Message sent successfully"
2. Load on PC → Should see message
3. Send from PC → Should see "Message sent successfully"
4. Load on Laptop → Should see message

---

## Key Differences

| Feature | Full Node (PC) | Light Node (Laptop) |
|---------|---------------|---------------------|
| **Relay** | ✅ Yes | ❌ No |
| **Store** | ✅ Yes | ❌ No |
| **Listens** | ✅ Yes | ❌ No |
| **Light Push** | ✅ Yes | ✅ Yes |
| **Store Query** | ✅ Yes | ✅ Yes |
| **Can Bootstrap** | ✅ Yes | ❌ No |

---

## Next Steps

1. ✅ Start PC as full node
2. ✅ Copy bootstrap multiaddr
3. ✅ Start laptop as light node with bootstrap
4. ✅ Verify connection (should be instant)
5. ✅ Test messaging

**This WILL work!** 🎉

