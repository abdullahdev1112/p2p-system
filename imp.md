Perfect — I’ll give you **ALL THREE**, **clean**, **copy-paste ready**, **Node.js**, and **only what is required**.

We will set up:

1️⃣ **PC = FULL Waku node (Relay + Store + LightPush + Bootstrap)**
2️⃣ **Laptop = LIGHT Waku node (explicitly dials PC)**
3️⃣ **How to MANUALLY DIAL peers**
4️⃣ **How to CONFIRM peers are connected**

No theory. No fluff.

---

# 1️⃣ PC — FULL WAKU NODE (ANCHOR NODE)

This node is **the heart**.
Everything else connects to this.

### Install

```bash
npm install @waku/sdk
```

---

### `fullNode.js` (PC)

```js
import { createNode } from "@waku/sdk";
import { multiaddr } from "@multiformats/multiaddr";

async function startFullNode() {
  const node = await createNode({
    defaultBootstrap: false, // IMPORTANT
    libp2p: {
      addresses: {
        listen: [
          "/ip4/0.0.0.0/tcp/0" // allow inbound connections
        ]
      }
    },
    waku: {
      relay: true,
      store: true,
      filter: true,
      lightPush: true
    }
  });

  await node.start();

  console.log("✅ FULL Waku node started");

  // Print multiaddrs (THIS IS WHAT YOU SHARE)
  const addrs = node.libp2p.getMultiaddrs();
  console.log("📡 Share this multiaddr with laptop:");
  addrs.forEach(a => console.log(a.toString()));

  return node;
}

startFullNode();
```

---

### 🚨 VERY IMPORTANT

When this runs, you’ll see something like:

```
/ip4/192.168.1.10/tcp/40123/p2p/16Uiu2H...
```

👉 **COPY THIS — THIS IS YOUR BOOTSTRAP ADDRESS**

---

# 2️⃣ LAPTOP — LIGHT NODE (CLIENT)

This node:

* ❌ cannot accept inbound
* ✅ dials PC directly

---

### `lightNode.js` (Laptop)

```js
import { createLightNode } from "@waku/sdk";
import { multiaddr } from "@multiformats/multiaddr";

const PC_MULTIADDR =
  "/ip4/192.168.1.10/tcp/40123/p2p/16Uiu2H..."; // <-- replace

async function startLightNode() {
  const node = await createLightNode({
    defaultBootstrap: false
  });

  await node.start();

  console.log("✅ Light node started");

  // MANUAL DIAL (CRITICAL)
  await node.libp2p.dial(multiaddr(PC_MULTIADDR));
  console.log("🤝 Connected to FULL node");

  return node;
}

startLightNode();
```

📌 This **bypasses mDNS, gossip delays, randomness**
📌 This will connect **IMMEDIATELY**

---

# 3️⃣ MANUALLY DIAL A PEER (ONE-LINE FIX)

You can do this **anytime**, anywhere:

```js
await wakuNode.libp2p.dial(
  multiaddr("/ip4/PC_IP/tcp/PORT/p2p/PEER_ID")
);
```

If this fails → **firewall / wrong address**

---

# 4️⃣ CONFIRM PEERS ARE CONNECTED (NO GUESSING)

### Check connected peers

```js
const peers = wakuNode.libp2p.getPeers();
console.log("Connected peers:", peers);
```

If empty → ❌ not connected
If peer IDs appear → ✅ discovery SUCCESS

---

### Check supported protocols

```js
for (const peer of peers) {
  const protocols = wakuNode.libp2p.getProtocols(peer);
  console.log(peer, protocols);
}
```

You should see:

```
/vac/waku/relay/2.0.0
/vac/waku/store/2.0.0
/vac/waku/lightpush/2.0.0
```

---

# 5️⃣ WHY THIS CONFIG FIXES YOUR ISSUE

| Problem you had     | Fixed by          |
| ------------------- | ----------------- |
| Two light nodes     | Full + Light      |
| mDNS unreliable     | Manual dial       |
| No store peers      | Store enabled     |
| No light push peers | LightPush enabled |
| Waiting minutes     | Immediate connect |

---

# ✅ FINAL LOCK-IN STATEMENT

> **Waku discovery becomes 100% reliable when ONE full node exists and light nodes manually dial it.**

---

If you want the **NEXT exact step**, say one of these:

* **NEXT: end-to-end message send & receive**
* **NEXT: store + retrieve messages**
* **NEXT: encryption + content topics**
* **NEXT: production-ready topology**

I won’t change topic unless you say so.
