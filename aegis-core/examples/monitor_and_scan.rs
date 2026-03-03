// aegis-core/examples/monitor_and_scan.rs
// Example: Real-time file monitoring and scanning integration
// Run with: cargo run --example monitor_and_scan

use aegis_core::fs_monitor::{monitor_directory, FsEvent, FsEventType};
use aegis_core::deep_scanner::{DeepScanner, ScanResult};
use std::sync::mpsc::channel;
use std::thread;
use std::path::PathBuf;

fn main() {
    let (fs_tx, fs_rx) = channel();
    let (scan_tx, scan_rx) = channel();
    let scanner = DeepScanner::new(4, scan_tx);

    // Monitor C:\Test (change as needed)
    let watch_path = PathBuf::from(r"C:\\Test");
    monitor_directory(watch_path, fs_tx);

    // Spawn thread to handle file events
    let scanner_clone = scanner.clone();
    thread::spawn(move || {
        for event in fs_rx {
            match event.event_type {
                FsEventType::Created | FsEventType::Modified => {
                    scanner_clone.scan_file(event.path);
                }
                _ => {}
            }
        }
    });

    // Print scan results
    for result in scan_rx {
        println!("Scan result: {:?}", result);
    }
}
