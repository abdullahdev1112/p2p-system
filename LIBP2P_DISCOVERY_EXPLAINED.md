# 🔍 libp2p Discovery in Waku - Explained

## The Key Insight

> **Waku does NOT discover peers. libp2p does.**

Waku runs on top of libp2p and inherits its discovery mechanisms.

---

## How It Works

```
┌─────────────────────────────────────────┐
│         Your Application                 │
│  (sends/receives messages via Waku)    │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│              Waku SDK                  │
│  (handles messaging protocols)         │
│  - Relay, Store, Filter, Light Push    │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│            libp2p                      │
│  (handles networking & discovery)      │
│  - Finds peers                         │
│  - Establishes connections             │
│  - Handles encryption                  │
└─────────────────┬───────────────────────┘
                  │
         ┌────────┴────────┐
         │                 │
    ┌────▼────┐      ┌─────▼─────┐
    │ Internet│      │Local Network│
    │ Peers   │      │  (mDNS)    │
    └─────────┘      └────────────┘
```

---

## Discovery Methods Used by libp2p

### 1. **Bootstrap Nodes** (Currently Active)
- **What**: Predefined public Waku nodes
- **When**: Always (if `defaultBootstrap: true`)
- **Purpose**: Entry point to public Waku network
- **Speed**: Fast (direct connection)
- **Limitation**: Only finds public network peers

### 2. **mDNS (Multicast DNS)** (Should be Active)
- **What**: Broadcasts on local network to find peers
- **When**: Automatically on local networks
- **Purpose**: Find peers on same WiFi/LAN
- **Speed**: Very fast (seconds, not minutes)
- **Perfect for**: PC + Laptop on same network

### 3. **DHT (Distributed Hash Table)** (If Enabled)
- **What**: Decentralized peer lookup system
- **When**: After connecting to bootstrap nodes
- **Purpose**: Find peers across internet
- **Speed**: Medium (1-3 minutes)
- **Limitation**: Requires bootstrap nodes first

---

## Current Configuration

```javascript
const node = await createLightNode({ 
  defaultBootstrap: true  // ✅ Enables bootstrap nodes
});
```

**What this means:**
- ✅ Connects to public Waku bootstrap nodes
- ✅ Can discover peers on public network
- ✅ Should enable mDNS automatically (libp2p default)
- ⚠️ May take 1-5 minutes to find peers through public network

---

## Why Your Nodes Aren't Finding Each Other

### Scenario: PC + Laptop on Same Network

**Expected behavior:**
1. Both nodes start
2. mDNS broadcasts on local network
3. Nodes discover each other in **seconds** (not minutes)
4. Messages work immediately

**Current behavior:**
1. Both nodes start
2. Connect to public bootstrap nodes
3. Try to find each other through public network
4. Takes **1-5 minutes** or never connects

**The problem:**
- mDNS might not be enabled
- Or nodes are prioritizing public network discovery over local

---

## Solutions

### Solution 1: Verify mDNS is Working

Check terminal logs for mDNS activity:
```
# Look for messages like:
mDNS: Broadcasting peer announcement
mDNS: Discovered peer on local network
```

### Solution 2: Wait for Public Network Discovery

If mDNS isn't working, nodes will find each other through:
1. Bootstrap nodes (public network)
2. DHT lookup
3. Takes 1-5 minutes

### Solution 3: Manual Peer Connection (Advanced)

If discovery fails, you can manually connect nodes:
```javascript
// Get peer info from one node
const peerInfo = await node.libp2p.peerStore.get(peerId);

// Connect to it from another node
await node.libp2p.dial(peerInfo);
```

---

## What Waku SDK Does vs libp2p

| Feature | Waku SDK | libp2p |
|---------|----------|--------|
| **Peer Discovery** | ❌ No | ✅ Yes |
| **Connection Management** | ❌ No | ✅ Yes |
| **Message Routing** | ✅ Yes | ❌ No |
| **Store/Relay Protocols** | ✅ Yes | ❌ No |
| **Encryption** | ❌ No | ✅ Yes |

---

## The Flow (Step by Step)

### When You Start a Node:

1. **Waku SDK** creates a light node
2. **libp2p** initializes networking stack
3. **libp2p** starts discovery:
   - Connects to bootstrap nodes
   - Enables mDNS (if on local network)
   - Starts DHT (if enabled)
4. **libp2p** finds peers
5. **libp2p** establishes connections
6. **Waku** protocols run on those connections
7. **Your app** can now send/receive messages

### When You Send a Message:

1. **Your app** calls `waku.lightPush.send()`
2. **Waku SDK** formats the message
3. **Waku SDK** finds Light Push peers (via libp2p)
4. **libp2p** routes message to peer
5. **Peer receives** message via libp2p
6. **Peer's Waku SDK** processes message
7. **Peer's app** can retrieve it

---

## Key Takeaways

1. **Waku = Messaging Logic**
   - What to send
   - How to format
   - Which protocols to use

2. **libp2p = Networking Brain**
   - Who are the peers?
   - How to find them?
   - How to connect?

3. **Discovery is libp2p's Job**
   - Waku just uses the connections libp2p provides
   - If libp2p can't find peers, Waku can't send messages

4. **For Local Networks:**
   - mDNS should work automatically
   - If not, wait for public network discovery (1-5 min)

---

## Next Steps

1. **Check if mDNS is working:**
   - Look for mDNS logs in terminal
   - Should see local peer discovery in seconds

2. **If mDNS not working:**
   - Wait 1-5 minutes for public network discovery
   - Check firewall (might block mDNS)
   - Verify both machines on same network

3. **Monitor peer connections:**
   - Use `/status` endpoint
   - Watch terminal logs every 30 seconds
   - Should see peer count increasing

---

## References

- [libp2p Discovery Documentation](https://docs.libp2p.io/concepts/discovery-routing/)
- [Waku Network Architecture](https://docs.waku.org/learn/concepts/)
- [mDNS for Local Discovery](https://docs.libp2p.io/concepts/discovery-routing/mdns/)

---

**Remember:** libp2p finds peers → Waku sends messages. If libp2p can't find peers, Waku can't work! 🔍

