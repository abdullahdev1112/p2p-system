/**
 * TERMINAL-ONLY LIGHT NODE
 * 
 * Run this on Laptop: 
 *   $env:BOOTSTRAP_MULTIADDR="/ip4/PC_IP/tcp/PORT/p2p/PEER_ID"
 *   node light.js
 * 
 * This is a pure Waku proof - no Express, no browser, just terminal
 * Based on imp.md terminal-only approach
 */

import './polyfill.js';
import { createLightNode, waitForRemotePeer } from "@waku/sdk";
import { multiaddr } from "@multiformats/multiaddr";

const BOOTSTRAP = process.env.BOOTSTRAP_MULTIADDR;
const CONTENT_TOPIC = "/poc/1/chat/plain";

if (!BOOTSTRAP) {
  console.error("❌ ERROR: BOOTSTRAP_MULTIADDR is required");
  console.error("💡 Set it like: $env:BOOTSTRAP_MULTIADDR=\"/ip4/192.168.1.100/tcp/60000/p2p/QmPeerId\"");
  console.error("💡 Get the multiaddr from PC's full.js output (the line after 'COPY THIS MULTIADDR:')");
  console.error("💡 IMPORTANT: Replace 'QmPC...' with the ACTUAL peer ID from full.js!");
  process.exit(1);
}

// Validate multiaddr format
if (BOOTSTRAP.includes("...") || BOOTSTRAP.includes("QmPC")) {
  console.error("❌ ERROR: Invalid multiaddr - you used a placeholder!");
  console.error("💡 The multiaddr you set contains 'QmPC...' which is a placeholder");
  console.error("💡 You MUST copy the ACTUAL multiaddr from full.js output");
  console.error("💡 It should look like: /ip4/192.168.1.100/tcp/60000/p2p/12D3KooW...");
  console.error("💡 Current value:", BOOTSTRAP);
  process.exit(1);
}

async function start() {
  const waku = await createLightNode({
    defaultBootstrap: false
  });

  await waku.start();
  console.log("\n✅ LIGHT NODE STARTED");

  // Try to dial the bootstrap node
  try {
    console.log(`🔌 Attempting to connect to: ${BOOTSTRAP}`);
    await waku.libp2p.dial(multiaddr(BOOTSTRAP));
    console.log("🤝 Connected to PC node");
  } catch (error) {
    console.error(`❌ Connection failed: ${error.message}`);
    console.error("\n💡 Troubleshooting:");
    console.error("   1. Make sure full.js is running on the other terminal");
    console.error("   2. Check the multiaddr is correct (copy from full.js output)");
    console.error("   3. For same system, use 127.0.0.1 (not network IP)");
    console.error("   4. Light nodes may not accept inbound connections");
    console.error("   5. Try waiting a few seconds and try again");
    console.error("\n⚠️ Note: Light nodes can't accept inbound connections easily");
    console.error("💡 For same-system testing, both nodes being light nodes may not work");
    console.error("💡 Consider testing on different systems for real P2P");
    throw error;
  }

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
      console.warn("⚠️ Relay not available - will use store query for receiving");
    }
  } catch (error) {
    console.warn("⚠️ Relay subscribe failed:", error.message);
    console.warn("⚠️ Will use store query for receiving messages");
  }

  // SEND every 10s
  const encoder = waku.createEncoder({ contentTopic: CONTENT_TOPIC });
  setInterval(async () => {
    try {
      const text = "Hello from LIGHT @ " + new Date().toISOString();
      await waku.lightPush.send(encoder, {
        payload: new TextEncoder().encode(text)
      });
      console.log("📤 SENT:", text);
    } catch (error) {
      console.error("❌ Send failed:", error.message);
    }
  }, 10000);

  // STORE + FETCH (history) after 15 seconds
  setTimeout(async () => {
    try {
      console.log("\n🔍 FETCHING STORED MESSAGES...");
      const messages = [];
      const decoder = waku.createDecoder(CONTENT_TOPIC);
      
      await waku.store.queryWithOrderedCallback(
        [{ contentTopic: CONTENT_TOPIC }],
        (msg) => messages.push(msg)
      );

      console.log(`📦 FETCHED ${messages.length} MESSAGE(S):`);
      messages.forEach(m => {
        const text = new TextDecoder().decode(m.payload);
        console.log("📜", text);
      });
    } catch (error) {
      console.warn("⚠️ Store query failed:", error.message);
      console.warn("⚠️ Make sure store peers are available");
    }
  }, 15000);

  console.log("\n👂 Listening + sending...\n");
}

start().catch(error => {
  console.error("❌ Error:", error);
  process.exit(1);
});
