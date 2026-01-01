# 🚀 nwaku Full Node Setup - True Serverless P2P

## 🎯 Objective: Serverless P2P (No Express Server)

**Problem:** Express server = not serverless, not true P2P  
**Solution:** Use **nwaku** (native Waku full node) + JavaScript light nodes

---

## 📋 Architecture

```
┌─────────────────┐         ┌─────────────────┐
│   PC Machine    │         │  Laptop Machine  │
│                 │         │                  │
│  ┌───────────┐  │         │  ┌───────────┐  │
│  │  nwaku    │  │◄────────┤  │ JS Light  │  │
│  │ (Full)    │  │  P2P    │  │  Node     │  │
│  └───────────┘  │         │  └───────────┘  │
│                 │         │                  │
│  Listens on     │         │  Dials PC       │
│  TCP:60000      │         │  (no server!)   │
└─────────────────┘         └─────────────────┘
```

**Result:** ✅ True P2P, ✅ Serverless, ✅ No Express needed

---

## 🔧 Step 1: Install nwaku on PC

### Windows (Using Pre-built Binary)

1. **Download nwaku:**
   - Go to: https://github.com/waku-org/nwaku/releases
   - Download latest Windows binary (`.exe` or `.zip`)

2. **Or use Chocolatey (if installed):**
   ```powershell
   choco install nwaku
   ```

3. **Or build from source:**
   ```powershell
   # Requires Nim compiler
   git clone https://github.com/waku-org/nwaku.git
   cd nwaku
   make nwaku
   ```

---

## 🚀 Step 2: Run nwaku on PC (Full Node)

**On PC:**
```powershell
# Navigate to nwaku directory
cd path\to\nwaku

# Run nwaku as full node
.\wakunode2.exe --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true --filter=true --lightpush=true
```

**You'll see:**
```
INFO  wakunode2  Listening on /ip4/0.0.0.0/tcp/60000
INFO  wakunode2  Peer ID: 12D3KooW...
INFO  wakunode2  Multiaddr: /ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...
```

**Copy the multiaddr** (the `/ip4/192.168.1.100/tcp/60000/p2p/...` line)

---

## 💻 Step 3: Update JavaScript Light Node

**On Laptop (or PC for testing):**

Edit `backend/server.js`:
```javascript
// Set this to nwaku's multiaddr
const MANUAL_PEER_MULTIADDR = "/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...";
const NODE_TYPE = 'light';
```

**Or use environment variable:**
```powershell
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
npm start
```

---

## ✅ Step 4: Test True P2P

**PC:** nwaku running (full node)  
**Laptop:** `npm start` (light node connects to nwaku)

**Result:**
- ✅ True P2P connection
- ✅ No Express server needed for P2P
- ✅ Messages go directly through Waku network
- ✅ Serverless architecture

---

## 🎯 Benefits

| Feature | Express Server | nwaku + Light Node |
|---------|---------------|-------------------|
| **Serverless** | ❌ No (needs server) | ✅ Yes (P2P only) |
| **True P2P** | ❌ No (through server) | ✅ Yes (direct) |
| **No Backend** | ❌ Needs Express | ✅ Just nwaku |
| **Direct Connection** | ❌ No | ✅ Yes |

---

## 📝 Complete Setup Example

### PC (Full Node):
```powershell
# Terminal 1: Run nwaku
cd C:\nwaku
.\wakunode2.exe --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true

# Output shows:
# Multiaddr: /ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...
```

### Laptop (Light Node):
```powershell
# Terminal 1: Run Express (just for UI)
cd C:\company\p2p\p2p-system-with-waku\backend
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
npm start

# Terminal 2: Or use terminal scripts (no Express!)
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
npm run light
```

---

## 🔍 How It Works

1. **nwaku (PC):** Full node listening on TCP port 60000
2. **JS Light Node (Laptop):** Dials nwaku's multiaddr
3. **Connection:** Direct P2P via libp2p
4. **Messaging:** Through Waku protocols (Relay, Store, LightPush)
5. **No Express:** Messages go directly through Waku network

---

## 🎉 Result

✅ **True serverless P2P**  
✅ **No Express server needed for messaging**  
✅ **Direct peer-to-peer connection**  
✅ **Meets your core objective!**

---

## 💡 Alternative: Pure Terminal (No Express at All)

You can even skip Express entirely:

**PC:**
```powershell
# Just nwaku - no Express
.\wakunode2.exe --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true
```

**Laptop:**
```powershell
# Just terminal script - no Express
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
npm run light
```

**Result:** 100% serverless, 100% P2P, no Express at all!

---

## 📚 Next Steps

1. **Download nwaku** from GitHub releases
2. **Run nwaku on PC** with relay/store enabled
3. **Get the multiaddr** from nwaku output
4. **Update your JS light node** with that multiaddr
5. **Test P2P messaging** - true serverless!

This gives you **true serverless P2P** without Express servers! 🎯

