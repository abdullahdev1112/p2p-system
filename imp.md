Perfect. Below is **ONE clean terminal-only PoC** that gives you **ALL of this together**:

✅ Bidirectional messaging
✅ Store + Fetch (history)
❌ No encryption
❌ No browser / no Express / no localhost
✅ Pure Waku proof

You can **hand this directly to your Cursor**.

---

# ✅ TERMINAL-ONLY WAKU PoC

**Bidirectional + Store + Fetch (NO UI, NO encryption)**

---

## 🔹 TOPOLOGY (MANDATORY)

| Machine    | Role                                            |
| ---------- | ----------------------------------------------- |
| **PC**     | **FULL NODE** (Relay + Store + LightPush)       |
| **Laptop** | **LIGHT NODE** (Send + Receive + Fetch history) |

---

## 🖥️ PC — FULL NODE (SEND + RECEIVE + STORE)

### `full.js`

```js
import { createNode, waitForRemotePeer } from "@waku/sdk";

const CONTENT_TOPIC = "/poc/1/chat/plain";

async function start() {
  const waku = await createNode({
    defaultBootstrap: false,
    libp2p: {
      addresses: { listen: ["/ip4/0.0.0.0/tcp/0"] }
    },
    waku: {
      relay: true,
      store: true,
      filter: true,
      lightPush: true
    }
  });

  await waku.start();

  console.log("\n✅ FULL NODE STARTED");
  console.log("📡 COPY THIS MULTIADDR:\n");
  waku.libp2p.getMultiaddrs().forEach(a => console.log(a.toString()));

  await waitForRemotePeer(waku);
  console.log("\n🤝 Peer connected");

  // RECEIVE
  const decoder = waku.createDecoder(CONTENT_TOPIC);
  await waku.relay.subscribe([decoder], (msg) => {
    const text = new TextDecoder().decode(msg.payload);
    console.log("📩 RECEIVED:", text);
  });

  // SEND every 10s
  const encoder = waku.createEncoder({ contentTopic: CONTENT_TOPIC });
  setInterval(async () => {
    const text = "Hello from FULL @ " + new Date().toISOString();
    await waku.relay.send(encoder, {
      payload: new TextEncoder().encode(text)
    });
    console.log("📤 SENT:", text);
  }, 10000);

  console.log("\n👂 Listening + sending...\n");
}

start();
```

---

## 💻 LAPTOP — LIGHT NODE (SEND + RECEIVE + FETCH HISTORY)

### `light.js`

```js
import { createLightNode } from "@waku/sdk";
import { multiaddr } from "@multiformats/multiaddr";

const BOOTSTRAP = process.env.BOOTSTRAP_MULTIADDR;
const CONTENT_TOPIC = "/poc/1/chat/plain";

if (!BOOTSTRAP) {
  throw new Error("Set BOOTSTRAP_MULTIADDR");
}

async function start() {
  const waku = await createLightNode({
    defaultBootstrap: false
  });

  await waku.start();
  console.log("\n✅ LIGHT NODE STARTED");

  await waku.libp2p.dial(multiaddr(BOOTSTRAP));
  console.log("🤝 Connected to FULL node");

  // RECEIVE
  const decoder = waku.createDecoder(CONTENT_TOPIC);
  await waku.relay.subscribe([decoder], (msg) => {
    const text = new TextDecoder().decode(msg.payload);
    console.log("📩 RECEIVED:", text);
  });

  // SEND every 10s
  const encoder = waku.createEncoder({ contentTopic: CONTENT_TOPIC });
  setInterval(async () => {
    const text = "Hello from LIGHT @ " + new Date().toISOString();
    await waku.lightPush.send(encoder, {
      payload: new TextEncoder().encode(text)
    });
    console.log("📤 SENT:", text);
  }, 10000);

  // STORE + FETCH (history)
  setTimeout(async () => {
    console.log("\n🔍 FETCHING STORED MESSAGES...");
    const messages = [];
    await waku.store.queryWithOrderedCallback(
      [decoder],
      (msg) => messages.push(msg),
      { pageSize: 20 }
    );

    console.log(`📦 FETCHED ${messages.length} MESSAGE(S):`);
    messages.forEach(m =>
      console.log(
        "📜",
        new TextDecoder().decode(m.payload)
      )
    );
  }, 15000);
}

start();
```

---

## ▶️ HOW TO RUN (EXACT)

### 1️⃣ PC

```bash
node full.js
```

Copy **ONE multiaddr**.

---

### 2️⃣ Laptop

```bash
set BOOTSTRAP_MULTIADDR=/ip4/PC_IP/tcp/PORT/p2p/PEER_ID
node light.js
```

---

## ✅ WHAT PROVES SUCCESS (NO ARGUMENT)

You MUST see:

### On BOTH terminals

```
📤 SENT: Hello from ...
📩 RECEIVED: Hello from ...
```

### On Laptop (history proof)

```
📦 FETCHED X MESSAGE(S)
📜 Hello from FULL ...
📜 Hello from LIGHT ...
```

➡️ **This proves:**

* Bidirectional messaging ✅
* Relay works ✅
* LightPush works ✅
* Store works ✅
* Fetch works ✅

---

## 🧠 ONE-LINE PoC STATEMENT (FOR DOCS / CURSOR)

> “We validated bidirectional Waku messaging with store-and-fetch using terminal-only full and light nodes, without encryption or UI.”

---

.
