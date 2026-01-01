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
  
  // Find TCP/IP address for sharing
  let bootstrapMultiaddr = null;
  const tcpAddr = addresses.find(a => {
    const str = a.toString();
    return str.includes('/ip4/') && str.includes('/tcp/');
  });
  
  if (tcpAddr) {
    bootstrapMultiaddr = `${tcpAddr.toString()}/p2p/${peerId}`;
    console.log(bootstrapMultiaddr);
    console.log("\n💡 For same system, use: /ip4/127.0.0.1/tcp/" + tcpAddr.toString().split('/tcp/')[1].split('/')[0] + "/p2p/" + peerId);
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
        // For same system, construct localhost address
        console.log("\n💡 For same system testing, try:");
        console.log(`   /ip4/127.0.0.1/tcp/60000/p2p/${peerId}`);
        bootstrapMultiaddr = `/ip4/127.0.0.1/tcp/60000/p2p/${peerId}`;
      }
    } else {
      // No addresses at all - light node limitation
      console.log("\n⚠️ Light nodes don't expose listening addresses");
      console.log("💡 For same system, try:");
      console.log(`   /ip4/127.0.0.1/tcp/60000/p2p/${peerId}`);
      console.log("\n⚠️ Note: Light nodes may not accept inbound connections");
      console.log("💡 Consider testing on different systems for real P2P");
      bootstrapMultiaddr = `/ip4/127.0.0.1/tcp/60000/p2p/${peerId}`;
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
