# 🧪 Testing Options - Same System vs Different Systems

## Option 1: Same System (Quick Test) ✅

**You CAN run both `full.js` and `light.js` on the SAME PC!**

### How to do it:

**Terminal 1 (PC node):**
```powershell
cd D:\waku\backend
npm run full
```

**Terminal 2 (Laptop node - same PC):**
```powershell
cd D:\waku\backend
# Copy the multiaddr from Terminal 1
$env:BOOTSTRAP_MULTIADDR="/ip4/127.0.0.1/tcp/60000/p2p/12D3KooW..."
npm run light
```

**Note:** Use `127.0.0.1` (localhost) instead of your actual IP when both are on same machine.

---

## Option 2: Different Systems (Real P2P) 🌐

**For REAL peer-to-peer testing across machines:**

### PC (First Machine):
```powershell
cd D:\waku\backend
npm run full
```

**Copy the multiaddr** (it will show your actual IP like `/ip4/192.168.1.100/tcp/60000/p2p/...`)

### Laptop (Second Machine):
```powershell
cd path\to\waku\backend
# Use the ACTUAL IP from PC (not 127.0.0.1)
$env:BOOTSTRAP_MULTIADDR="/ip4/192.168.1.100/tcp/60000/p2p/12D3KooW..."
npm run light
```

**Note:** Use the **actual network IP** (like `192.168.1.100`) when testing across machines.

---

## 🔍 How to Know Which to Use

| Scenario | Use |
|----------|-----|
| **Quick test** - Just want to see if code works | Same system (Option 1) |
| **Real P2P** - Testing actual network communication | Different systems (Option 2) |
| **Development** - Fixing bugs quickly | Same system (Option 1) |
| **Production test** - Final validation | Different systems (Option 2) |

---

## 📝 Important Notes

### Same System:
- ✅ Faster to test
- ✅ No network issues
- ✅ Good for development
- ⚠️ Uses `127.0.0.1` (localhost)
- ⚠️ Not "real" P2P (both on same machine)

### Different Systems:
- ✅ Real P2P network test
- ✅ Tests actual network communication
- ✅ Validates firewall/NAT
- ⚠️ Need both machines on same network
- ⚠️ Need to know IP addresses
- ⚠️ Firewall might block connections

---

## 🚀 Recommended Approach

1. **Start with same system** - Test that code works
2. **Then test on different systems** - Validate real P2P

Both work! Choose based on what you want to test.

