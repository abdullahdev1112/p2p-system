import { createLightNode, waitForRemotePeer, Protocols } from "@waku/sdk";
import { multiaddr } from "@multiformats/multiaddr";

/**
 * Creates a LIGHT Waku node that manually connects to a full node
 * 
 * EXACT implementation from imp.md
 * 
 * @param {string} manualPeerMultiaddr - The multiaddr of the full node to connect to
 *   Format: /ip4/192.168.1.100/tcp/60000/p2p/QmPeerId
 *   Get this from the full node's logs (BOOTSTRAP: line)
 */
export async function startWakuLight(manualPeerMultiaddr = null) {
  // EXACT pattern from imp.md - BOOTSTRAP_MULTIADDR is REQUIRED for connection
  // But allow starting without it for initial setup (to get full node's multiaddr first)
  if (!manualPeerMultiaddr) {
    console.warn("⚠️ WARNING: BOOTSTRAP_MULTIADDR not provided");
    console.warn("⚠️ Light node will start but cannot connect to full node");
    console.warn("💡 Set MANUAL_PEER_MULTIADDR in server.js or BOOTSTRAP_MULTIADDR env var");
    console.warn("💡 Get the multiaddr from full node's 'BOOTSTRAP:' log line");
    // Don't throw - allow node to start, just won't be able to connect
  }

  const node = await createLightNode({
    defaultBootstrap: false // EXACT from imp.md - must be false
  });

  await node.start();
  console.log("✅ Light node started");

  // Manually dial the full node (EXACT from imp.md) - only if multiaddr provided
  if (manualPeerMultiaddr) {
    try {
      await node.libp2p.dial(multiaddr(manualPeerMultiaddr));
      console.log("CONNECTED TO FULL NODE");

      // Verify connection (EXACT from imp.md success condition)
      const connections = node.libp2p.getConnections();
      console.log(`libp2p connections: ${connections.length}`);

      if (connections.length === 0) {
        throw new Error("Failed to connect - libp2p connections: 0");
      }
    } catch (error) {
      console.error(`❌ Failed to connect to full node: ${error.message}`);
      console.error(`❌ Check: 1) Full node running? 2) IP address correct? 3) Firewall?`);
      throw error; // Re-throw so user knows connection failed
    }
  } else {
    console.warn("⚠️ Light node started but NOT connected (no BOOTSTRAP_MULTIADDR)");
    console.warn("⚠️ Set MANUAL_PEER_MULTIADDR in server.js to connect");
  }

  // Wait a moment for protocols to initialize
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Verify protocols are available
  try {
    await waitForRemotePeer(node, [Protocols.LightPush], { timeout: 5000 });
    console.log("✅ Light Push protocol ready");
  } catch (e) {
    console.warn("⚠️ Light Push protocol not ready yet");
  }

  try {
    await waitForRemotePeer(node, [Protocols.Store], { timeout: 5000 });
    console.log("✅ Store protocol ready");
  } catch (e) {
    console.warn("⚠️ Store protocol not ready yet");
  }

  return node;
}
