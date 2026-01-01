import { createLightNode, waitForRemotePeer, Protocols } from "@waku/sdk";
import { multiaddr } from "@multiformats/multiaddr";

/**
 * Creates a LIGHT Waku node that can manually connect to another node
 * 
 * Use this on both PC and Laptop
 * 
 * @param {string} manualPeerMultiaddr - The multiaddr of the peer to connect to
 *   Format: /ip4/192.168.1.100/tcp/60000/p2p/QmPeerId
 *   Get this from the other node's logs
 */
export async function startWakuLight(manualPeerMultiaddr = null) {
  console.log("💡 Creating LIGHT Waku node...");
  
  const node = await createLightNode({ 
    defaultBootstrap: true, // Also use public bootstrap
  });
  
  await node.start();
  console.log("✅ Light Waku node started");
  
  // Get this node's peer ID and addresses for manual connection
  const peerId = node.libp2p.peerId.toString();
  const addresses = await node.libp2p.getMultiaddrs();
  
  console.log(`\n📋 This node's peer ID: ${peerId}`);
  console.log("📋 This node's addresses:");
  addresses.forEach(addr => {
    console.log(`   ${addr.toString()}`);
  });
  
  // Extract TCP/IP multiaddr for sharing
  const tcpAddr = addresses.find(addr => {
    const str = addr.toString();
    return str.includes('/ip4/') && str.includes('/tcp/');
  });
  
  if (tcpAddr) {
    const thisNodeMultiaddr = `${tcpAddr.toString()}/p2p/${peerId}`;
    console.log(`\n🔗 Share this multiaddr with the other node:`);
    console.log(`   ${thisNodeMultiaddr}\n`);
  }
  
  // If manual peer provided, dial it directly (CRITICAL FIX)
  if (manualPeerMultiaddr) {
    try {
      console.log(`🔌 Manually connecting to peer: ${manualPeerMultiaddr}`);
      
      const ma = multiaddr(manualPeerMultiaddr);
      await node.libp2p.dial(ma);
      console.log("✅ Successfully connected to peer via manual dial!");
      
      // Wait a moment for protocols to initialize
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Verify connection
      const connections = node.libp2p.getConnections();
      console.log(`📊 Total connections: ${connections.length}`);
      connections.forEach(conn => {
        console.log(`   - Connected to: ${conn.remotePeer.toString()}`);
      });
      
      // Check if protocols are available
      try {
        await waitForRemotePeer(node, [Protocols.LightPush], { timeout: 5000 });
        console.log(`   ✅ Light Push protocol ready`);
      } catch (e) {
        console.log(`   ⚠️ Light Push protocol not ready yet (may take a few seconds)`);
      }
      
      try {
        await waitForRemotePeer(node, [Protocols.Store], { timeout: 5000 });
        console.log(`   ✅ Store protocol ready`);
      } catch (e) {
        console.log(`   ⚠️ Store protocol not ready yet (may take a few seconds)`);
      }
    } catch (error) {
      console.error(`❌ Could not connect to peer: ${error.message}`);
      console.error(`❌ Check: 1) IP address correct? 2) Firewall allows? 3) Other node running?`);
      console.error(`❌ Multiaddr format: /ip4/192.168.1.100/tcp/60000/p2p/QmPeerId`);
    }
  } else {
    console.log("⚠️ No manual peer multiaddr configured");
    console.log("💡 Update MANUAL_PEER_MULTIADDR in server.js with the other node's multiaddr");
    console.log("💡 Get the multiaddr from the other node's terminal logs");
    console.log("💡 Format: /ip4/IP_ADDRESS/tcp/60000/p2p/QmPeerId");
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
  
  // Start periodic peer checking (using libp2p connections, not peers() method)
  setInterval(async () => {
    try {
      const connections = node.libp2p.getConnections();
      const peerIds = connections.map(c => c.remotePeer.toString());
      
      if (connections.length > 0) {
        console.log(`✅ Connected to ${connections.length} peer(s):`);
        peerIds.forEach(id => {
          console.log(`   - ${id.substring(0, 20)}...`);
        });
        
        // Check if we have Light Push and Store protocols available
        try {
          await waitForRemotePeer(node, [Protocols.LightPush], { timeout: 1000 });
          console.log(`   ✅ Light Push protocol available`);
        } catch (e) {
          console.log(`   ⚠️ Light Push protocol not available yet`);
        }
        
        try {
          await waitForRemotePeer(node, [Protocols.Store], { timeout: 1000 });
          console.log(`   ✅ Store protocol available`);
        } catch (e) {
          console.log(`   ⚠️ Store protocol not available yet`);
        }
      } else {
        console.log(`⚠️ No peers connected (0 connections)`);
        if (!manualPeerMultiaddr) {
          console.log(`💡 Set BOOTSTRAP_MULTIADDR env var to connect manually`);
        }
      }
    } catch (error) {
      // Ignore errors
    }
  }, 30000);
  
  return node;
}

