import { createLightNode, waitForRemotePeer, Protocols } from "@waku/sdk";

/**
 * Creates a LIGHT Waku node that bootstraps to a full node
 * 
 * Use this on Laptop (the client node)
 * 
 * @param {string} bootstrapMultiaddr - The multiaddr of the full node to bootstrap to
 *   Format: /ip4/192.168.1.100/tcp/60000/p2p/QmPeerId
 *   Get this from the PC's full node logs
 */
export async function startWakuLight(bootstrapMultiaddr = null) {
  console.log("💡 Creating LIGHT Waku node...");
  
  const bootstrapConfig = {
    defaultBootstrap: true, // Also use public bootstrap
  };
  
  // If bootstrap multiaddr provided, add it to bootstrap list
  if (bootstrapMultiaddr) {
    console.log(`🔗 Bootstrapping to full node: ${bootstrapMultiaddr}`);
    bootstrapConfig.bootstrapPeers = [bootstrapMultiaddr];
  } else {
    console.log("⚠️ No bootstrap multiaddr provided - will only use public bootstrap nodes");
    console.log("💡 For faster connection, provide the PC's full node multiaddr");
  }
  
  const node = await createLightNode(bootstrapConfig);
  
  await node.start();
  console.log("✅ Light Waku node started, connecting to peers...");
  
  // If we have a bootstrap multiaddr, try to connect directly
  if (bootstrapMultiaddr) {
    try {
      console.log("🔌 Attempting direct connection to full node...");
      await node.libp2p.dial(bootstrapMultiaddr);
      console.log("✅ Successfully connected to full node!");
    } catch (error) {
      console.warn(`⚠️ Could not directly connect to full node: ${error.message}`);
      console.warn("⚠️ Will rely on bootstrap discovery instead");
    }
  }
  
  // Wait for Light Push peers
  try {
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Timeout")), 30000)
    );
    
    await Promise.race([
      waitForRemotePeer(node, [Protocols.LightPush]),
      timeoutPromise
    ]);
    
    console.log("✅ Light node ready - connected to Light Push peers");
  } catch (error) {
    console.warn("⚠️ Warning: Could not connect to Light Push peers within timeout");
    console.warn("⚠️ Node will continue - peers may connect later");
  }
  
  // Wait for Store peers
  try {
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error("Timeout")), 30000)
    );
    
    await Promise.race([
      waitForRemotePeer(node, [Protocols.Store]),
      timeoutPromise
    ]);
    
    console.log("✅ Light node ready - connected to Store peers");
  } catch (error) {
    console.warn("⚠️ Warning: Could not connect to Store peers within timeout");
    console.warn("⚠️ You won't be able to retrieve messages until Store peers connect");
  }
  
  // Start periodic peer checking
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
      // Ignore errors
    }
  }, 30000);
  
  return node;
}

