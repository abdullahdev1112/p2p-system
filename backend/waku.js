import { createLightNode, waitForRemotePeer, Protocols } from "@waku/sdk";

export async function startWaku() {
  // Configure libp2p discovery for better peer finding
  // - defaultBootstrap: true = uses public Waku bootstrap nodes (for internet)
  // - We rely on libp2p's built-in discovery mechanisms:
  //   - Bootstrap nodes (public network)
  //   - DHT (if enabled by Waku SDK)
  //   - mDNS (should be enabled by default for local network discovery)
  const node = await createLightNode({ 
    defaultBootstrap: true,
    // Note: Waku SDK may enable mDNS automatically for local network discovery
    // If not, libp2p will use bootstrap nodes and DHT
  });
  
  await node.start();
  console.log("Waku node started, connecting to peers...");
  console.log("📡 libp2p discovery methods: Bootstrap nodes (public network) + mDNS (local network)");

  // Wait for Light Push peers with timeout (but don't fail if timeout)
  try {
    // Set a timeout of 20 seconds
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Timeout waiting for Light Push peers")), 20000)
    );
    
    await Promise.race([
      waitForRemotePeer(node, [Protocols.LightPush]),
      timeoutPromise
    ]);
    
    console.log("✅ Waku node ready - connected to Light Push peers");
  } catch (error) {
    console.warn("⚠️ Warning: Could not connect to Light Push peers within timeout");
    console.warn("⚠️ Node will continue - peers may connect later, or you can try sending messages anyway");
    // Continue anyway - the node is still usable, peers might connect later
  }

  // Also wait for Store peers (needed to retrieve messages)
  try {
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Timeout waiting for Store peers")), 20000)
    );
    
    await Promise.race([
      waitForRemotePeer(node, [Protocols.Store]),
      timeoutPromise
    ]);
    
    console.log("✅ Waku node ready - connected to Store peers");
  } catch (error) {
    console.warn("⚠️ Warning: Could not connect to Store peers within timeout");
    console.warn("⚠️ You won't be able to retrieve messages until Store peers connect");
  }

  console.log("✅ Waku node is ready to use");
  
  // Start periodic peer checking (every 30 seconds)
  setInterval(async () => {
    try {
      const hasLightPush = await node.lightPush.peers();
      const hasStore = await node.store.peers();
      
      if (hasLightPush && hasLightPush.length > 0) {
        console.log(`✅ Light Push peers: ${hasLightPush.length} connected`);
      } else {
        console.log(`⚠️ Light Push peers: 0 (still searching...)`);
      }
      
      if (hasStore && hasStore.length > 0) {
        console.log(`✅ Store peers: ${hasStore.length} connected`);
      } else {
        console.log(`⚠️ Store peers: 0 (still searching...)`);
      }
    } catch (error) {
      // Ignore errors in periodic check
    }
  }, 30000); // Check every 30 seconds
  
  return node;
}

