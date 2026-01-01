# 🚀 Direct libp2p P2P Setup - Simple & Serverless

## 🎯 What This Is

**Direct libp2p implementation** - no Waku, just pure P2P:
- ✅ Fully P2P (no server needed)
- ✅ Bidirectional messaging
- ✅ Public key = user address
- ✅ Private key = device authentication
- ✅ Simple store/fetch
- ✅ GossipSub pubsub for messaging

---

## 📋 Architecture

```
┌─────────────┐         ┌─────────────┐
│   PC Node   │◄───────►│ Laptop Node │
│             │  P2P    │             │
│ Public Key  │         │ Public Key  │
│ = Address   │         │ = Address   │
└─────────────┘         └─────────────┘
```

**Key Features:**
- **Public Key** = User address (shared with others)
- **Private Key** = Stays on device (never shared)
- **Messages** = Signed with private key, verified with public key

---

## 🔧 Setup

### Step 1: Install Dependencies

```powershell
cd D:\waku\backend
npm install
```

This installs:
- `libp2p` - Core P2P library
- `@libp2p/pubsub` - Pubsub messaging
- `@chainsafe/libp2p-gossipsub` - GossipSub protocol
- `@libp2p/tcp` - TCP transport
- `@libp2p/crypto` - Key generation

---

### Step 2: Start Server

```powershell
node libp2p-server.js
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

**Copy the multiaddr!**

---

### Step 3: Connect Nodes

**On Laptop, connect to PC:**

```powershell
# Use the multiaddr from PC
curl -X POST http://localhost:4000/connect \
  -H "Content-Type: application/json" \
  -d '{"peerMultiaddr": "/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."}'
```

**Or use the frontend UI** - it will have a connect button.

---

## 🔑 Public/Private Key System

### How It Works

1. **Each node generates a key pair:**
   - **Public Key** = `12D3KooW...` (this is the address)
   - **Private Key** = Stored on device (never shared)

2. **Messages include sender's public key:**
   ```json
   {
     "message": "Hello",
     "sender": "12D3KooW...",  // Public key = address
     "type": "text"
   }
   ```

3. **Messages are signed with private key** (automatic via libp2p)

4. **Recipients verify with public key** (automatic via libp2p)

---

## 📡 API Endpoints

### GET `/status`
Returns node status and public key (address).

### POST `/connect`
Connect to another peer:
```json
{
  "peerMultiaddr": "/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
}
```

### POST `/send`
Send message:
```json
{
  "message": "Hello from libp2p!"
}
```

### GET `/messages`
Get all messages (from pubsub).

### GET `/peer-info`
Get this node's public key and multiaddr.

---

## ✅ Benefits Over Waku

| Feature | Waku | Direct libp2p |
|---------|------|---------------|
| **Complexity** | High | Low |
| **Full Node Support** | ❌ Not in SDK | ✅ Yes |
| **Bidirectional** | ⚠️ Complex | ✅ Simple |
| **Public Key Auth** | ❌ No | ✅ Yes |
| **Serverless** | ⚠️ Needs full node | ✅ Yes |
| **Setup** | Complex | Simple |

---

## 🎯 Next Steps

1. **Install dependencies:** `npm install`
2. **Start server:** `node libp2p-server.js`
3. **Get multiaddr** from logs
4. **Connect from other node**
5. **Start messaging!**

This is **much simpler** than Waku and gives you **true serverless P2P**! 🚀

