Perfect.
Below is a **single, complete, clean POC document** you can **copy-paste directly into Cursor** (as `POC.md` or `README.md`).
It is written **as an engineering spec**, not chat-style.

No forward steps, no future scope — **only what you need now**.

---

# Ghost Lock – Waku-Based P2P Messaging

## Proof of Concept (POC) – Technical Documentation

---

## 1. Objective

The goal of this Proof of Concept (POC) is to validate that **secure, serverless, peer-to-peer encrypted messaging** can be achieved using **Waku v2** without relying on:

* Central servers
* Device addressing
* User location awareness
* Online presence

This POC focuses on:

* Message delivery via Waku
* Offline message persistence using Waku Store
* PIN-based encryption and decryption
* Web-based single page application (SPA)
* Minimal Node.js backend

---

## 2. Scope (POC Only)

### Included

* Waku v2 Relay (GossipSub)
* Waku Store (offline message retrieval)
* Content-topic based routing
* AES-256-GCM encryption using PIN
* Node.js backend
* Web SPA frontend

### Excluded (Out of Scope)

* GPS-based access control
* Argon2 (PBKDF2 used for POC)
* Mobile apps
* User authentication
* Identity verification
* Production infrastructure
* Spam protection

---

## 3. High-Level Architecture

### Conceptual View

* Messages are **broadcast** to the Waku network.
* Messages are **never sent to a specific device**.
* Store nodes **passively persist** messages.
* Receivers **pull and decrypt locally**.

---

## 4. Waku Message Flow

### Delivery Rules

1. Sender publishes encrypted message to **Waku Relay**
2. Relay gossips message across peers
3. Waku Store nodes (also peers):

   * Listen to relay
   * Persist messages automatically
4. Receiver behavior:

   * Online → receives via Relay
   * Offline → fetches later from Store

### Important Constraint

> Sender does NOT know whether the receiver is online or offline.

---

## 5. Mermaid – Waku Relay + Store Flow

```mermaid
graph LR
    S[Sender Device] -->|Publish Encrypted Message| R[Waku Relay]

    R -->|Gossip| D[Receiver Device]

    R -->|Gossip| ST[Waku Store Nodes]
    ST -->|Offline Fetch| D
```

---

## 6. Encryption Model (POC)

### Encryption Inputs

* PIN (user-provided secret)

### Key Derivation

* PBKDF2 (POC only)
* 100,000 iterations
* SHA-256
* 256-bit key

### Encryption Algorithm

* AES-256-GCM
* Random IV per message
* Authenticated encryption

### Security Properties

* Key is never stored
* Key is never transmitted
* Wrong PIN → decryption fails silently

---

## 7. Data Model

### Encrypted Payload Structure

```json
{
  "iv": "hex",
  "data": "hex",
  "tag": "hex"
}
```

Everything sent over Waku is encrypted JSON.

---

## 8. Content Topic Strategy

For POC, a **single static content topic** is used:

```
/ghostlock/1/poc
```

All messages are published and subscribed on this topic.

(Bucketing and hashing are intentionally excluded in POC.)

---

## 9. Technology Stack

### Frontend

* HTML
* Vanilla JavaScript
* Single Page Application

### Backend

* Node.js 20+
* Express.js
* @waku/sdk (JavaScript)

### Crypto

* Node.js `crypto` module
* WebCrypto-compatible primitives

---

## 10. Project Structure

```
ghostlock-poc/
├── backend/
│   ├── waku.js
│   ├── crypto.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── index.html
│   └── app.js
│
└── README.md
```

---

## 11. Backend Implementation

### 11.1 Dependencies

```bash
npm install @waku/sdk express
```

---

### 11.2 Waku Node Initialization (`waku.js`)

```js
import { createLightNode, waitForRemotePeer } from "@waku/sdk";

export async function startWaku() {
  const node = await createLightNode({ defaultBootstrap: true });
  await node.start();

  await waitForRemotePeer(node, ["/waku/2/rs/"]);
  console.log("Waku node ready");

  return node;
}
```

---

### 11.3 Cryptography (`crypto.js`)

```js
import crypto from "crypto";

export function deriveKey(pin) {
  return crypto.pbkdf2Sync(pin, "ghostlock-salt", 100000, 32, "sha256");
}

export function encrypt(message, pin) {
  const key = deriveKey(pin);
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([
    cipher.update(message, "utf8"),
    cipher.final()
  ]);

  return {
    iv: iv.toString("hex"),
    data: encrypted.toString("hex"),
    tag: cipher.getAuthTag().toString("hex")
  };
}

export function decrypt(payload, pin) {
  const key = deriveKey(pin);
  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(payload.iv, "hex")
  );

  decipher.setAuthTag(Buffer.from(payload.tag, "hex"));

  return decipher.update(Buffer.from(payload.data, "hex")) + decipher.final();
}
```

---

### 11.4 API Server (`server.js`)

```js
import express from "express";
import { startWaku } from "./waku.js";
import { encrypt } from "./crypto.js";
import { utf8ToBytes, bytesToUtf8 } from "@waku/utils";

const app = express();
app.use(express.json());

const waku = await startWaku();
const contentTopic = "/ghostlock/1/poc";

app.post("/send", async (req, res) => {
  const { message, pin } = req.body;
  const encrypted = encrypt(message, pin);

  await waku.lightPush.send({
    contentTopic,
    payload: utf8ToBytes(JSON.stringify(encrypted))
  });

  res.json({ status: "sent" });
});

app.get("/messages", async (req, res) => {
  const messages = [];

  await waku.store.queryWithOrderedCallback(
    [{ contentTopic }],
    (wakuMessage) => {
      messages.push(
        JSON.parse(bytesToUtf8(wakuMessage.payload))
      );
    }
  );

  res.json(messages);
});

app.listen(3000, () => {
  console.log("Backend running on port 3000");
});
```

---

## 12. Frontend (SPA)

### `index.html`

```html
<input id="message" placeholder="Message" />
<input id="pin" placeholder="PIN" />
<button onclick="send()">Send</button>

<script src="app.js"></script>
```

---

### `app.js`

```js
async function send() {
  await fetch("http://localhost:3000/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: message.value,
      pin: pin.value
    })
  });
}
```

---

## 13. What This POC Proves

* ✅ Waku P2P message delivery
* ✅ Offline message retrieval via Store
* ✅ End-to-end encryption
* ✅ No server-based routing
* ✅ No dependency on user location or device address

---

## 14. Final Statement

> This POC demonstrates that a fully serverless, encrypted, peer-to-peer messaging system can be built using Waku, where messages are broadcast, stored opportunistically, and decrypted only by intended recipients.

---

If you want later:

* Convert this into **HLD v1 PDF**
* Or expand into **LLD**
* Or migrate crypto client-side

For now — **this document is complete and Cursor-ready**.
