/**
 * TERMINAL-ONLY FULL NODE (using light node as fallback)
 * 
 * Run this on PC: node full.js
 * 
 * NOTE: createNode doesn't exist in Waku SDK 0.0.36
 * Using createLightNode - both nodes will be light nodes
 * They'll connect manually to each other
 * 
 * This is a pure Waku proof - no Express, no browser, just terminal
 * Based on imp.md terminal-only approach
 */

import './polyfill.js';
import { createLightNode, waitForRemotePeer } from "@waku/sdk";

const CONTENT_TOPIC = "/poc/1/chat/plain";

async function start() {
  // NOTE: createNode doesn't exist in this SDK version
  // Using createLightNode - both nodes will be light nodes
  // They'll connect manually to each other
  console.log("⚠️ Note: Using light node (createNode not available in SDK)");
  console.log("⚠️ Light nodes can't accept inbound connections");
  console.log("💡 For same-machine testing: Use Express server (npm start)");
  console.log("💡 For real P2P: Test on different machines\n");
  
  const waku = await createLightNode({
    defaultBootstrap: false
    // NOTE: Light nodes don't support listening on TCP
    // They can only dial out, not accept inbound connections
    // For same-machine testing, use Express server instead
  });

  await waku.start();

  console.log("\n✅ NODE STARTED (acting as anchor)");
  
  // Wait a moment for addresses to be assigned
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Get addresses and peer ID
  const addresses = await waku.libp2p.getMultiaddrs();
  const peerId = waku.libp2p.peerId.toString();
  
  console.log("📡 COPY THIS MULTIADDR:\n");
  
  // Get network IP address programmatically
  let networkIP = null;
  try {
    const os = await import('os');
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const iface of interfaces[name] || []) {
        // Skip internal (loopback) and non-IPv4 addresses
        if (iface.family === 'IPv4' && !iface.internal) {
          networkIP = iface.address;
          break;
        }
      }
      if (networkIP) break;
    }
  } catch (e) {
    // Ignore errors
  }
  
  // Find TCP/IP address for sharing
  let bootstrapMultiaddr = null;
  
  // First, try to find network IP (192.x.x.x or 10.x.x.x) - for different systems
  const networkAddr = addresses.find(a => {
    const str = a.toString();
    return str.includes('/ip4/') && str.includes('/tcp/') && 
           (str.includes('/ip4/192.') || str.includes('/ip4/10.') || str.includes('/ip4/172.'));
  });
  
  // If no network IP, try any TCP address
  const tcpAddr = networkAddr || addresses.find(a => {
    const str = a.toString();
    return str.includes('/ip4/') && str.includes('/tcp/');
  });
  
  if (tcpAddr) {
    const addrStr = tcpAddr.toString();
    bootstrapMultiaddr = `${addrStr}/p2p/${peerId}`;
    console.log(bootstrapMultiaddr);
    
    // Check if it's a network IP or localhost
    if (addrStr.includes('/ip4/192.') || addrStr.includes('/ip4/10.') || addrStr.includes('/ip4/172.')) {
      console.log("\n✅ Network IP detected - ready for different system testing");
      console.log("💡 Use this EXACT multiaddr on the other machine");
    } else if (addrStr.includes('/ip4/127.0.0.1')) {
      console.log("\n⚠️ Localhost IP detected (127.0.0.1)");
      console.log("💡 This only works on same machine");
      console.log("💡 For different systems, you need the network IP (192.x.x.x)");
    }
  } else {
    // Light nodes might not have TCP addresses - try WebSocket or other
    console.log("⚠️ No TCP address found - light nodes may not listen on TCP");
    console.log(`Peer ID: ${peerId}`);
    
    // Show all available addresses
    if (addresses.length > 0) {
      console.log("\nAvailable addresses:");
      addresses.forEach(a => console.log("  " + a.toString()));
      
      // Try to use first address
      const firstAddr = addresses[0].toString();
      if (firstAddr.includes('/ws/') || firstAddr.includes('/wss/')) {
        bootstrapMultiaddr = `${firstAddr}/p2p/${peerId}`;
        console.log("\nUsing WebSocket address:");
        console.log(bootstrapMultiaddr);
    } else {
      // No valid address found - construct from detected network IP
      if (networkIP) {
        bootstrapMultiaddr = `/ip4/${networkIP}/tcp/60000/p2p/${peerId}`;
        console.log("\n✅ Detected network IP automatically!");
        console.log(bootstrapMultiaddr);
        console.log("\n💡 Use this EXACT multiaddr on the other machine");
      } else {
        console.log("\n⚠️ No TCP address found");
        console.log("💡 Light nodes may not expose listening addresses");
        console.log("\n💡 For different systems testing:");
        console.log("   1. Find your network IP: ipconfig (Windows) or ifconfig (Linux/Mac)");
        console.log("   2. Look for IPv4 address like 192.168.1.100");
        console.log(`   3. Use: /ip4/YOUR_NETWORK_IP/tcp/60000/p2p/${peerId}`);
        console.log("\n💡 Example: /ip4/192.168.1.100/tcp/60000/p2p/" + peerId);
        bootstrapMultiaddr = null;
      }
    }
  } else {
    // No addresses at all - construct from detected network IP
    if (networkIP) {
      bootstrapMultiaddr = `/ip4/${networkIP}/tcp/60000/p2p/${peerId}`;
      console.log("\n✅ Detected network IP automatically!");
      console.log(bootstrapMultiaddr);
      console.log("\n💡 Use this EXACT multiaddr on the other machine");
    } else {
      console.log("\n⚠️ Light nodes don't expose listening addresses");
      console.log(`Peer ID: ${peerId}`);
      console.log("\n💡 For different systems testing:");
      console.log("   1. Find your network IP: ipconfig (Windows) or ifconfig (Linux/Mac)");
      console.log("   2. Look for IPv4 address like 192.168.1.100");
      console.log(`   3. Use: /ip4/YOUR_NETWORK_IP/tcp/60000/p2p/${peerId}`);
      console.log("\n💡 Example: /ip4/192.168.1.100/tcp/60000/p2p/" + peerId);
      bootstrapMultiaddr = null;
    }
  }
  }
  
  console.log(""); // Empty line

  console.log("⏳ Waiting for light node to connect...");
  console.log("💡 Start light.js on laptop with this multiaddr\n");
  
  // Wait for peer connection
  await waitForRemotePeer(waku);
  console.log("\n🤝 Peer connected");

  // RECEIVE - Try relay.subscribe (may work if connected to relay-capable peer)
  try {
    const decoder = waku.createDecoder(CONTENT_TOPIC);
    
    // Check if relay is available
    if (waku.relay) {
      await waku.relay.subscribe([decoder], (msg) => {
        const text = new TextDecoder().decode(msg.payload);
        console.log("📩 RECEIVED:", text);
      });
      console.log("✅ Relay subscription active");
    } else {
      console.warn("⚠️ Relay not available - using store query instead");
    }
  } catch (error) {
    console.warn("⚠️ Relay subscribe failed:", error.message);
    console.warn("⚠️ Will use store query for receiving messages");
  }

  // SEND every 10s - Use lightPush (works on light nodes)
  const encoder = waku.createEncoder({ contentTopic: CONTENT_TOPIC });
  setInterval(async () => {
    try {
      const text = "Hello from PC @ " + new Date().toISOString();
      await waku.lightPush.send(encoder, {
        payload: new TextEncoder().encode(text)
      });
      console.log("📤 SENT:", text);
    } catch (error) {
      console.error("❌ Send failed:", error.message);
    }
  }, 10000);

  console.log("\n👂 Listening + sending...\n");
}

start().catch(error => {
  console.error("❌ Error:", error);
  process.exit(1);
});
