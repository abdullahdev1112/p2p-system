# 🎯 nwaku Installation Options (No Docker)

## ✅ Option 1: Download Pre-built Binary (IF AVAILABLE)

### Check GitHub Releases

1. **Go to:** https://github.com/waku-org/nwaku/releases
2. **Look for:** Windows binary (`.exe` or `.zip`)
3. **Download and extract**
4. **Run directly** - no building needed!

**Note:** Not all releases have Windows binaries. Check the latest release.

---

## ✅ Option 2: Use WSL (Windows Subsystem for Linux)

**If you have WSL installed:**

```bash
# In WSL terminal
cd /mnt/c/logos-messaging-nim-0.28.0
make wakunode2
```

**Note:** nwaku docs say to avoid `/mnt/` - copy project to WSL filesystem:
```bash
cp -r /mnt/c/logos-messaging-nim-0.28.0 ~/nwaku
cd ~/nwaku
make wakunode2
```

---

## ✅ Option 3: Install MSYS2 (Get Make for Windows)

**Step 1: Download MSYS2**
- https://www.msys2.org/
- Install it

**Step 2: Open MSYS2 terminal**
```bash
# Update packages
pacman -Syu

# Install make and build tools
pacman -S make git mingw-w64-x86_64-toolchain

# Build nwaku
cd /c/logos-messaging-nim-0.28.0
make wakunode2
```

**Output:** `build/wakunode2.exe`

---

## ✅ Option 4: Build with Nim Directly (Try Without Make)

**You already have Nim installed! Try this:**

```powershell
cd C:\logos-messaging-nim-0.28.0

# First, update git submodules (required)
git submodule update --init --recursive

# Then try building with Nim
# Note: This may not work - the Makefile does complex setup
nim c -d:release -o:build\wakunode2.exe apps\wakunode2\wakunode2.nim
```

**Warning:** This might fail because the build system is complex. But worth trying!

---

## ✅ Option 5: Use Pre-built Binary from CI/CD

**Check GitHub Actions:**
1. Go to: https://github.com/waku-org/nwaku/actions
2. Look for latest successful build
3. Download artifacts (if Windows build available)

---

## 🎯 Recommended Order

1. **Check GitHub releases** for Windows `.exe` → Download if available
2. **If no binary:** Use WSL (if you have it)
3. **If no WSL:** Install MSYS2 and build
4. **Last resort:** Try building with Nim directly (may not work)

---

## 💡 Quick Check: Do You Have WSL?

```powershell
wsl --list
```

**If WSL is installed:** Use Option 2 (WSL) - it's easier than MSYS2!

---

## 📋 Summary

| Option | Speed | Difficulty |
|--------|-------|------------|
| **Pre-built .exe** | ⚡ Instant | ✅ Easy |
| **WSL** | 🐢 10-30 min | ⚠️ Medium |
| **MSYS2** | 🐢 10-30 min | ⚠️ Medium |
| **Nim Direct** | ❓ Unknown | ⚠️ May fail |

**Best:** Check GitHub releases first for pre-built binary!

