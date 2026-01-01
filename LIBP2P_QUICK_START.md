# 🚀 Direct libp2p P2P - Quick Start

## ✅ What You Get

- **Direct P2P messaging** (no Waku complexity)
- **Public key = user address** (simple identity)
- **Private key = device auth** (stays on device)
- **Bidirectional messaging** (send/receive)
- **Blob support** (images, files)
- **Serverless** (true P2P)

---

## 📦 Installation

```powershell
cd D:\waku\backend
npm install
```

---

## 🎯 Start Server

```powershell
npm run libp2p
```

**You'll see:**
```
🔑 Generated Peer Identity:
   Public Key (Address): 12D3KooW...
✅ libp2p node started
📡 Listening on:
   /ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...
👂 Subscribed to topic: /p2p-chat/1.0.0
✅ libp2p ready!
Backend running on port 4000
```

**Copy the multiaddr!** (e.g., `/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...`)

---

## 🔗 Connect Two Nodes

### On PC (Node 1):
```powershell
npm run libp2p
# Copy the multiaddr from output
```

### On Laptop (Node 2):
```powershell
npm run libp2p
# Then connect to PC using the multiaddr
```

**Connect via API:**
```powershell
# From laptop, connect to PC
curl -X POST http://localhost:4000/connect `
  -H "Content-Type: application/json" `
  -d '{\"peerMultiaddr\": \"/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...\"}'
```

**Or use the frontend UI** - open `http://localhost:4000` and use the connect button.

---

## 📨 Send Messages

**Via Frontend:**
1. Open `http://localhost:4000`
2. Type message and click "Send"
3. Messages appear in real-time!

**Via API:**
```powershell
curl -X POST http://localhost:4000/send `
  -H "Content-Type: application/json" `
  -d '{\"message\": \"Hello from libp2p!\"}'
```

---

## 🔑 Public Key System

- **Public Key** = Your address (share with others)
- **Private Key** = Stays on device (never shared)
- **Messages** = Include sender's public key
- **Authentication** = Automatic via libp2p

---

## 📡 API Endpoints

- `GET /status` - Check node status
- `GET /peer-info` - Get your public key & multiaddr
- `POST /connect` - Connect to another peer
- `POST /send` - Send message
- `GET /messages` - Get all messages

---

## ✅ Benefits Over Waku

| Feature | Waku | Direct libp2p |
|---------|------|---------------|
| Complexity | High | Low |
| Full Node | ❌ Not in SDK | ✅ Yes |
| Setup | Complex | Simple |
| Public Key Auth | ❌ No | ✅ Yes |
| Serverless | ⚠️ Needs full node | ✅ Yes |

---

## 🎯 Next Steps

1. Start both nodes (PC + Laptop)
2. Get multiaddrs from logs
3. Connect nodes via `/connect` endpoint
4. Start messaging!

**This is much simpler than Waku!** 🚀

