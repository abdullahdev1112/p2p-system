# 🔌 Manual Peer Connection - Alternative Solution

If your Waku SDK doesn't support full nodes, use this manual connection method.

---

## The Problem

- Waku SDK only has `createLightNode` (no `createNode`)
- Two light nodes can't discover each other
- Need manual connection

---

## Solution: Manual Peer Dialing

**Connect nodes directly using IP addresses and peer IDs.**

---

## Step 1: Get Peer Info from Both Nodes

### On PC:
```powershell
cd D:\waku\backend
node server.js
```

Look for peer ID in logs (or add logging to get it).

### On Laptop:
```powershell
cd path\to\waku\backend
node server.js
```

Get peer ID from logs.

---

## Step 2: Modify waku.js to Support Manual Dialing

Update `backend/waku.js`:

```javascript
import { createLightNode, waitForRemotePeer, Protocols } from "@waku/sdk";

export async function startWaku(manualPeerMultiaddr = null) {
  const node = await createLightNode({ 
    defaultBootstrap: true,
  });
  
  await node.start();
  console.log("Waku node started, connecting to peers...");
  
  // If manual peer provided, dial it directly
  if (manualPeerMultiaddr) {
    try {
      console.log(`🔌 Manually connecting to: ${manualPeerMultiaddr}`);
      await node.libp2p.dial(manualPeerMultiaddr);
      console.log("✅ Successfully connected to manual peer!");
    } catch (error) {
      console.warn(`⚠️ Could not connect to manual peer: ${error.message}`);
    }
  }
  
  // ... rest of the code
}
```

---

## Step 3: Start Nodes with Manual Connection

### PC:
```powershell
$env:MANUAL_PEER="/ip4/192.168.1.101/tcp/60000/p2p/QmLaptopPeerId"
node server.js
```

### Laptop:
```powershell
$env:MANUAL_PEER="/ip4/192.168.1.100/tcp/60000/p2p/QmPCPeerId"
node server.js
```

---

## Alternative: Use Environment Variables

Update `server.js`:

```javascript
const MANUAL_PEER = process.env.MANUAL_PEER || null;

startWaku(MANUAL_PEER).then(node => {
  // ...
});
```

---

## Getting Peer Multiaddr

You need:
1. **IP Address**: `192.168.1.100` (from `ipconfig`)
2. **Port**: Usually `60000` (libp2p default) or check logs
3. **Peer ID**: From node logs or `node.libp2p.peerId.toString()`

Format: `/ip4/192.168.1.100/tcp/60000/p2p/QmPeerId`

---

## Quick Test

1. Start PC node → Note peer ID
2. Start Laptop node → Note peer ID  
3. Restart both with `MANUAL_PEER` env var
4. Should connect in seconds!

---

This is a workaround if full nodes aren't supported. The proper solution is using a full node, but this works too! 🚀

