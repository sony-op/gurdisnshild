// aegis-core/examples/network_sniff_and_block.rs
// Example: Network sniffer and dynamic IP blocker integration
// Run with: cargo run --example network_sniff_and_block

use aegis_core::network::{start_packet_sniffer, block_ip_wfp, NetEvent};
use std::sync::mpsc::channel;
use std::thread;

fn main() {
    let (tx, rx) = channel();
    // Replace with your actual network interface name (e.g., "Ethernet", "Wi-Fi")
    let interface = "Ethernet";
    start_packet_sniffer(interface, tx);

    // Example: Print packets and block IPs flagged as malicious
    for event in rx {
        println!("Packet: {:?}", event);
        // TODO: Integrate with AI/DB to decide if IP should be blocked
        // Example: block_ip_wfp(event.src_ip);
    }
}
