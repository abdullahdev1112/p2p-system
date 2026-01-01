# 🔨 Building nwaku on Windows - Quick Fix

## ❌ Problem: `make` not available on Windows

**Solution:** Use one of these methods:

---

## ✅ Method 1: Docker (FASTEST - No Build Needed!)

**If you have Docker:**

```powershell
docker run -it -p 60000:60000 wakuorg/nwaku --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true --filter=true --lightpush=true
```

**Done!** No building needed.

---

## ✅ Method 2: Install Make via MSYS2

**Step 1: Install MSYS2**
- Download: https://www.msys2.org/
- Install it

**Step 2: Open MSYS2 terminal and install make:**
```bash
pacman -Syu
pacman -S make
```

**Step 3: Build nwaku in MSYS2 terminal:**
```bash
cd /c/logos-messaging-nim-0.28.0
make wakunode2
```

---

## ✅ Method 3: Use WSL (Windows Subsystem for Linux)

**If you have WSL:**

```bash
# In WSL terminal
cd /mnt/c/logos-messaging-nim-0.28.0
make wakunode2
```

**Note:** nwaku README says to avoid `/mnt/` - copy project to WSL filesystem instead.

---

## ✅ Method 4: Build Directly with Nim (No Make)

**Try building directly:**

```powershell
cd C:\logos-messaging-nim-0.28.0

# First, update git submodules
git submodule update --init --recursive

# Then try building with Nim directly (if possible)
# This may not work - depends on build system
```

---

## 🎯 RECOMMENDED: Use Docker

**Easiest solution - no building needed:**

```powershell
docker run -it -p 60000:60000 wakuorg/nwaku --listen-address=0.0.0.0 --tcp-port=60000 --relay=true --store=true
```

**Do you have Docker?** If yes, use this. If no, install Docker Desktop or use MSYS2.

---

## 💡 Quick Decision

1. **Have Docker?** → Use Method 1 (Docker)
2. **Have WSL?** → Use Method 3 (WSL)
3. **Neither?** → Install MSYS2 (Method 2) or Docker

**Docker is fastest!** 🚀

