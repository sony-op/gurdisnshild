// aegis-core/src/network.rs

// Network Sniffer and Dynamic Blocker for Aegis Security Suite
// Phase 3: Packet capture (pcap) and Windows Filtering Platform (WFP) integration
// SECURITY: All packet analysis is performed locally. No network data leaves the host.
// No packets, headers, or metadata are sent externally. All analysis and blocking is local.
// The sniffer runs in a dedicated thread, isolated from the main process.
// WFP blocking is performed only on the local host, never on remote endpoints.
// All code is written to minimize privilege and avoid persistent hooks unless required.

use std::sync::mpsc::Sender;
use std::thread;
use std::net::IpAddr;
use pcap::{Capture, Device, Packet};

#[derive(Debug, Clone)]
pub struct NetEvent {
    pub src_ip: IpAddr,
    pub dst_ip: IpAddr,
    pub src_port: u16,
    pub dst_port: u16,
    pub protocol: String,
    pub payload_len: usize,
}

/// Starts a background thread to sniff packets on the given interface.
/// SECURITY: Only local analysis, no packet forwarding or exfiltration. No persistent storage of raw packets.
pub fn start_packet_sniffer(interface_name: &str, tx: Sender<NetEvent>) {
    let iface = Device::list()
        .expect("Failed to list devices")
        .into_iter()
        .find(|d| d.name == interface_name)
        .expect("Interface not found");
    thread::spawn(move || {
        let mut cap = Capture::from_device(iface)
            .unwrap()
            .promisc(true)
            .immediate_mode(true)
            .open()
            .unwrap();
        while let Ok(packet) = cap.next() {
            if let Some(event) = parse_packet(&packet) {
                let _ = tx.send(event);
            }
        }
    });
}

fn parse_packet(packet: &Packet) -> Option<NetEvent> {
    // TODO: Parse Ethernet/IP/TCP/UDP headers for real implementation
    // SECURITY: Only parses headers in-memory, never writes to disk or sends externally.
    // Placeholder: return dummy event
    Some(NetEvent {
        src_ip: "127.0.0.1".parse().unwrap(),
        dst_ip: "127.0.0.1".parse().unwrap(),
        src_port: 0,
        dst_port: 0,
        protocol: "TCP".to_string(),
        payload_len: packet.data.len(),
    })
}

/// Dynamically block an IP address using Windows Filtering Platform (WFP)
/// SECURITY: Only blocks locally, never sends block lists externally. No persistent block lists are stored.
pub fn block_ip_wfp(_ip: IpAddr) {
    // TODO: Call into WFP via FFI or use a Rust crate (if available)
    // For now, this is a stub for future implementation.
    // SECURITY: Only blocks on the local host, never modifies remote state.
}
