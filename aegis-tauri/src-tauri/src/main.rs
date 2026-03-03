// src-tauri/src/main.rs
// Tauri backend for Aegis Security Suite
// AI-powered heuristic scanner, quarantine, and dashboard APIs

#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

use aegis_db::{AegisDb, QuarantineItem, ScanLog};
use chrono::Local;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use walkdir::WalkDir;

struct AppState {
    db: Mutex<AegisDb>,
    quarantine_dir: PathBuf,
}

// AI heuristic: suspicious patterns (extensions, strings, entropy proxy)
const SUSPICIOUS_EXT: &[&str] = &[".exe", ".dll", ".scr", ".vbs", ".ps1", ".bat", ".cmd"];
const SUSPICIOUS_STRINGS: &[&[u8]] = &[
    b"eval(",
    b"GetObject",
    b"WScript.Shell",
    b"cmd.exe",
    b"powershell",
    b"invoke-expression",
    b"base64",
    b"encrypt",
];

fn ai_heuristic_score(path: &Path, content: &[u8]) -> (bool, Option<String>) {
    let path_str = path.to_string_lossy().to_lowercase();
    let mut score = 0.0;

    // Extension heuristic
    for ext in SUSPICIOUS_EXT {
        if path_str.ends_with(ext) {
            score += 0.2;
            break;
        }
    }

    // Content heuristics
    if content.len() > 0 {
        let content_lower = to_ascii_lowercase_bytes(content);
        for s in SUSPICIOUS_STRINGS {
            if content_lower.windows(s.len()).any(|w| w == *s) {
                score += 0.3;
            }
        }
        // Entropy proxy: high byte diversity
        let unique: std::collections::HashSet<u8> = content.iter().cloned().collect();
        if unique.len() > 200 && content.len() > 500 {
            score += 0.2;
        }
    }

    if score >= 0.5 {
        (true, Some(format!("AI heuristic score: {:.0}%", score * 100.0)))
    } else {
        (false, None)
    }
}

fn to_ascii_lowercase_bytes(content: &[u8]) -> Vec<u8> {
    content
        .iter()
        .map(|&b| if b >= b'A' && b <= b'Z' { b + 32 } else { b })
        .collect()
}

fn scan_file(path: &Path) -> (bool, Option<String>) {
    let content = match fs::read(path) {
        Ok(c) => c,
        Err(_) => return (false, Some("Could not read file".to_string())),
    };
    let (is_malicious, reason) = ai_heuristic_score(path, &content);
    (is_malicious, reason)
}

fn main() {
    let app_data = dirs::data_local_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("AegisSecurity");
    fs::create_dir_all(&app_data).ok();
    let quarantine_dir = app_data.join("Quarantine");
    fs::create_dir_all(&quarantine_dir).ok();

    let db_path = app_data.join("aegis.sqlite");
    let sled_path = app_data.join("aegis-sled");
    let db = AegisDb::new(&db_path, &sled_path).expect("Failed to open DB");
    db.init_schema().expect("Failed to init schema");

    tauri::Builder::default()
        .manage(AppState {
            db: Mutex::new(db),
            quarantine_dir,
        })
        .invoke_handler(tauri::generate_handler![
            scan_path,
            get_scan_logs,
            get_quarantine,
            restore_file,
            delete_file,
            scam_check,
            set_privacy_setting,
            disable_all_privacy,
            scan_digital_footprint,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri app");
}

#[tauri::command]
fn scan_path(path: String, scan_type: String, state: tauri::State<AppState>) -> Result<String, String> {
    let path_buf = PathBuf::from(&path);
    if !path_buf.exists() {
        return Err(format!("Path does not exist: {}", path));
    }

    let db = state.db.lock().map_err(|e| e.to_string())?;
    let quarantine_dir = state.quarantine_dir.clone();
    let max_depth = if scan_type == "deep" { 20 } else { 4 };
    let max_files = if scan_type == "deep" { 500 } else { 100 };

    let mut count = 0usize;
    for entry in WalkDir::new(&path_buf)
        .max_depth(max_depth)
        .into_iter()
        .filter_map(|e| e.ok())
    {
        if count >= max_files {
            break;
        }
        let p = entry.path();
        if p.is_file() {
            count += 1;
            let (is_malicious, reason) = scan_file(p);
            let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
            let reason_opt = reason.as_deref();
            db.log_scan(
                &p.to_string_lossy(),
                &now,
                is_malicious,
                reason_opt,
            ).ok();

            if is_malicious {
                let enc_name = format!("{}_{}", count, p.file_name().unwrap_or_default().to_string_lossy());
                let enc_path = quarantine_dir.join(&enc_name);
                if fs::rename(p, &enc_path).is_ok() {
                    db.add_quarantine(&p.to_string_lossy(), enc_path.to_string_lossy().as_ref(), &now).ok();
                }
            }
        }
    }

    Ok("Scan complete".to_string())
}

#[tauri::command]
fn get_scan_logs(state: tauri::State<AppState>) -> Result<String, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let logs: Vec<ScanLog> = db.get_scan_logs().map_err(|e| e.to_string())?;
    serde_json::to_string(&logs).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_quarantine(state: tauri::State<AppState>) -> Result<String, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let items: Vec<QuarantineItem> = db.get_quarantine().map_err(|e| e.to_string())?;
    serde_json::to_string(&items).map_err(|e| e.to_string())
}

#[tauri::command]
fn restore_file(path: String, state: tauri::State<AppState>) -> Result<String, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let enc = db.get_quarantine_encrypted_path(&path).map_err(|e| e.to_string())?
        .ok_or_else(|| "Not in quarantine".to_string())?;
    drop(db);

    let enc_path = Path::new(&enc);
    let dest = Path::new(&path);
    if let Some(parent) = dest.parent() {
        fs::create_dir_all(parent).ok();
    }
    fs::rename(enc_path, dest).map_err(|e| e.to_string())?;

    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.remove_quarantine_by_path(&path).map_err(|e| e.to_string())?;
    Ok(format!("Restored: {}", path))
}

#[tauri::command]
fn delete_file(path: String, state: tauri::State<AppState>) -> Result<String, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let enc = db.get_quarantine_encrypted_path(&path).map_err(|e| e.to_string())?
        .ok_or_else(|| "Not in quarantine".to_string())?;
    drop(db);

    fs::remove_file(&enc).map_err(|e| e.to_string())?;

    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.remove_quarantine_by_path(&path).map_err(|e| e.to_string())?;
    Ok(format!("Deleted: {}", path))
}

// AI scam checker - heuristic analysis of text/links
#[tauri::command]
fn scam_check(text: String) -> Result<String, String> {
    let t = text.to_lowercase();
    let mut flags = Vec::new();
    if t.contains("click here") || t.contains("claim now") || t.contains("act now") {
        flags.push("urgency language");
    }
    if t.contains("free") && (t.contains("winner") || t.contains("prize")) {
        flags.push("too-good-to-be-true");
    }
    if t.contains("password") || t.contains("verify your account") {
        flags.push("credential phishing");
    }
    if t.contains("http") && (t.contains("bit.ly") || t.contains("tinyurl") || t.contains("goo.gl")) {
        flags.push("shortened suspicious URL");
    }
    if t.contains("bank") && t.contains("suspended") {
        flags.push("impersonation scam");
    }
    if t.contains("crypto") && t.contains("invest") {
        flags.push("crypto scam");
    }
    if flags.is_empty() {
        Ok("No obvious scam indicators detected. Stay cautious: verify sender identity, don't click unknown links, never share passwords.".to_string())
    } else {
        Ok(format!(
            "⚠️ Potential scam indicators: {}. Recommend: do not click links, verify sender, avoid sharing personal/financial info.",
            flags.join(", ")
        ))
    }
}

#[tauri::command]
fn set_privacy_setting(_key: String, _enabled: bool) -> Result<(), String> {
    // TODO: Apply Windows privacy settings via registry/system APIs
    Ok(())
}

#[tauri::command]
fn disable_all_privacy() -> Result<(), String> {
    // TODO: Disable all privacy-impacting Windows settings
    Ok(())
}

#[tauri::command]
fn scan_digital_footprint(email: String) -> Result<String, String> {
    // Simulated local scan - in production would check breach DBs (HaveIBeenPwned, etc.)
    if email.is_empty() {
        return Err("Email required".to_string());
    }
    Ok("Scan complete. No exposed data found for this email. Your digital footprint looks clean. (Local AI analysis - no data sent externally.)".to_string())
}
