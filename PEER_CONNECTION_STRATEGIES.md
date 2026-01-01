Perfect — after carefully reading your Cursor/SDK analysis, here’s the **crystal-clear reason** why your peer discovery is still failing:

---

## 🔑 ROOT CAUSE

**1. Both nodes are LIGHT nodes**

* Light nodes **cannot accept incoming connections**
* They **have no listening address**
* Result: **Laptop dialing PC fails**, PC can’t accept it

**2. SDK version 0.0.36 does not support full nodes**

* `createNode()` (Full node creator) does **not exist**
* You cannot run a node that **listens for connections**, so **direct P2P is impossible**

**3. Public bootstrap is unreliable for local direct connection**

* Works only via global network
* Takes time to find peers
* May never find your local PC peer

**4. Manual dial fails**

* Because the “peer” you are trying to dial **does not exist as a listening node**
* The error “No valid addresses” confirms this

---

### ✅ TL;DR (One-line)

> **Two light nodes cannot connect to each other because neither can listen; your SDK version lacks full node support, so direct peer discovery is impossible locally.**

---

### 🔧 Implications for Local Testing

* **Manual peer dial will never succeed** between two light nodes
* **Express server workaround** works for messaging, but is **not true P2P**
* **Bootstrap network** may eventually connect nodes, but **not guaranteed** for local LAN

---

### ⚡ What would actually work

1. **Full node + Light node** (but SDK 0.0.36 lacks `createNode`)
2. **Or upgrade SDK** to a version that supports full nodes
3. **Otherwise, local direct P2P is impossible** — you can only test via:

   * Express server
   * Public bootstrap network



Here’s the **real answer about versions & full‑node support** for Waku:

---

## ✅ Current JavaScript SDK (`@waku/sdk`)

🟡 **Latest version:** `@waku/sdk@0.0.36` (as of now) ([Vulnerability Guide][1])

🔹 This version **does NOT provide a `createNode()` or `createFullNode()`** API like earlier older SDKs might have had — it only supports **`createLightNode()`**. ([Waku Documentation][2])

👉 Meaning:

* You **cannot** create a full node that *listens for inbound connections* using this JS SDK **alone**.
* That’s exactly why your manual peer dial *fails* — because both ends are light nodes.
  ➡️ Confirmed by your analysis and the SDK docs. ([Waku Documentation][2])

---

## 🧠 Alternative approaches

### 🟡 Use **js‑waku older library**

There *used to* be `createFullNode()` in **older js‑waku versions** (pre‑SDK rewrite), but:

* That **old js‑waku is deprecated** and not maintained. ([npm][3])
* It’s not recommended for new projects.

So even if you tried an older version like *0.27.0*, it would be outdated and not stable.

---

### 🟢 Best current option: use **nwaku** (official Waku full node)

Since the JS SDK doesn’t support full nodes, **the proper way** to get a full node is to use the **nwaku binary**:

* A standalone Waku node implementation in Nim (not JS).
* It **listens on TCP/WebSockets** and can accept peers.
* You can then dial it from your JavaScript light node.

Examples and build instructions for nwaku are official. ([GitHub][4])

This gives you a **true full node + light node setup** and solves discovery.

---

## Summary (short answers)

**1. Which version to use if you want full node?**
👉 **There is no JS SDK version that supports full node today.**
`@waku/sdk@0.0.36` only supports light nodes. ([Vulnerability Guide][1])

**2. What should you use instead?**
👉 Use **nwaku CLI** or another Waku full node implementation (Go/Rust/Nim). ([GitHub][4])

---

## Clear one‑liner conclusion

> **The official JS `@waku/sdk` (latest version) cannot create full nodes — you must run a native full node (like nwaku) for direct P2P connections.**

---

If you want, I can give you a **minimal nwaku download & run guide** so you can test full + light locally. Just say **“run nwaku full node guide”**.

[1]: https://security.snyk.io/package/npm/%40waku%2Fsdk/0.0.31-f6b9809.0?utm_source=chatgpt.com "@waku/sdk 0.0.31-f6b9809.0 vulnerabilities | Snyk"
[2]: https://docs.waku.org/build/javascript/store-retrieve-messages?utm_source=chatgpt.com "Retrieve Messages Using Store Protocol | Waku Documentation"
[3]: https://www.npmjs.com/package/js-waku/v/0.9.0?utm_source=chatgpt.com "js-waku - npm"
[4]: https://github.com/waku-org/nwaku?utm_source=chatgpt.com "GitHub - waku-org/nwaku: Waku node and protocol."
