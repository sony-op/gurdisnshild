// aegis-db/src/lib.rs
// Secure local DB abstraction for Aegis Security Suite
// Provides APIs for scan logs, threat history, and quarantine metadata
// Uses rusqlite for relational storage and sled for key-value storage

use rusqlite::{params, Connection, Result};
use sled::Db;
use std::path::Path;

pub struct AegisDb {
    pub sqlite: Connection,
    pub sled: Db,
}

#[derive(Debug, serde::Serialize)]
pub struct ScanLog {
    pub id: i64,
    pub file_path: String,
    pub scan_time: String,
    pub is_malicious: i32,
    pub reason: Option<String>,
}

#[derive(Debug, serde::Serialize)]
pub struct QuarantineItem {
    pub id: i64,
    pub file_path: String,
    pub encrypted_path: String,
    pub quarantined_time: String,
}

impl AegisDb {
    pub fn new<P: AsRef<Path>>(sqlite_path: P, sled_path: P) -> Result<Self> {
        let sqlite = Connection::open(sqlite_path)?;
        let sled = sled::open(sled_path).expect("Failed to open sled DB");
        Ok(Self { sqlite, sled })
    }

    pub fn init_schema(&self) -> Result<()> {
        self.sqlite.execute(
            "CREATE TABLE IF NOT EXISTS scan_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                file_path TEXT NOT NULL,
                scan_time TEXT NOT NULL,
                is_malicious INTEGER,
                reason TEXT
            )",
            [],
        )?;
        self.sqlite.execute(
            "CREATE TABLE IF NOT EXISTS quarantine (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                file_path TEXT NOT NULL,
                encrypted_path TEXT NOT NULL,
                quarantined_time TEXT NOT NULL
            )",
            [],
        )?;
        Ok(())
    }

    pub fn log_scan(&self, file_path: &str, scan_time: &str, is_malicious: bool, reason: Option<&str>) -> Result<()> {
        self.sqlite.execute(
            "INSERT INTO scan_logs (file_path, scan_time, is_malicious, reason) VALUES (?1, ?2, ?3, ?4)",
            params![file_path, scan_time, is_malicious as i32, reason],
        )?;
        Ok(())
    }

    pub fn get_scan_logs(&self) -> Result<Vec<ScanLog>> {
        let mut stmt = self.sqlite.prepare(
            "SELECT id, file_path, scan_time, is_malicious, reason FROM scan_logs ORDER BY id DESC",
        )?;
        let rows = stmt.query_map([], |row| {
            Ok(ScanLog {
                id: row.get(0)?,
                file_path: row.get(1)?,
                scan_time: row.get(2)?,
                is_malicious: row.get(3)?,
                reason: row.get(4)?,
            })
        })?;
        rows.collect()
    }

    pub fn get_quarantine(&self) -> Result<Vec<QuarantineItem>> {
        let mut stmt = self.sqlite.prepare(
            "SELECT id, file_path, encrypted_path, quarantined_time FROM quarantine ORDER BY id DESC",
        )?;
        let rows = stmt.query_map([], |row| {
            Ok(QuarantineItem {
                id: row.get(0)?,
                file_path: row.get(1)?,
                encrypted_path: row.get(2)?,
                quarantined_time: row.get(3)?,
            })
        })?;
        rows.collect()
    }

    pub fn add_quarantine(&self, file_path: &str, encrypted_path: &str, quarantined_time: &str) -> Result<()> {
        self.sqlite.execute(
            "INSERT INTO quarantine (file_path, encrypted_path, quarantined_time) VALUES (?1, ?2, ?3)",
            params![file_path, encrypted_path, quarantined_time],
        )?;
        Ok(())
    }

    pub fn remove_quarantine_by_path(&self, file_path: &str) -> Result<()> {
        self.sqlite.execute("DELETE FROM quarantine WHERE file_path = ?1", params![file_path])?;
        Ok(())
    }

    pub fn get_quarantine_encrypted_path(&self, file_path: &str) -> Result<Option<String>> {
        let mut stmt = self.sqlite.prepare("SELECT encrypted_path FROM quarantine WHERE file_path = ?1")?;
        let mut rows = stmt.query(params![file_path])?;
        if let Some(row) = rows.next()? {
            Ok(Some(row.get(0)?))
        } else {
            Ok(None)
        }
    }
}
