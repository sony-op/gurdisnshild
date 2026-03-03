<<<<<<< HEAD
# Aegis Security Suite

A full **Malwarebytes-style** AI-powered antivirus and endpoint security application with desktop app, browser extension, and modern dashboard.

![Aegis Security Suite](https://img.shields.io/badge/AI-Powered-00c9a7) ![Privacy First](https://img.shields.io/badge/Privacy-First-00c9a7) ![Platform](https://img.shields.io/badge/Platform-Windows-00c9a7)

## Features

### Desktop App (Tauri + React)
- **Malwarebytes-style dashboard** — Protection status, score, scan controls
- **AI heuristic scanner** — Local file analysis (suspicious extensions, content patterns, entropy)
- **Real-time protection toggles** — Web, Malware & PUP, Ransomware, Exploit
- **Quick & Deep scan** — Folder-based scanning with quarantine
- **Quarantine manager** — Restore or permanently delete threats
- **Scan history** — Full log of scanned files and detections

### Browser Extension (Manifest V3)
- **AI-powered web protection** — Blocks malware, phishing, cryptominers
- **Threat counter** — Tracks blocked requests
- **Privacy-first** — All analysis local, no cloud

### Tech Stack
- **Backend:** Rust (Tauri) — Heuristic AI, SQLite + Sled, file system
- **Frontend:** React + Vite + Tailwind — Malwarebytes-inspired dark UI
- **Extension:** Chrome Manifest V3 + `declarativeNetRequest`

---

## Quick Start

### Prerequisites
- **Node.js** 18+
- **Rust** (rustup)
- **Windows:** [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) with "Desktop development with C++"

### Run the Desktop App

```bash
cd aegis-tauri
npm install
npm run tauri dev
```

### Build for Production

```bash
cd aegis-tauri
npm run build
npm run tauri build
```

### Load the Browser Extension

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked** → select the `browser-extension` folder

---

## Project Structure

```
gurdisnshild/
├── aegis-tauri/          # Desktop app (Tauri + React)
│   ├── src/              # React UI (Dashboard)
│   ├── src-tauri/        # Rust backend (scanner, DB)
│   └── package.json
├── aegis-db/             # SQLite + Sled storage
├── browser-extension/    # Chrome extension
├── aegis-core/           # (Optional) Low-level scanner/fs_monitor
├── aegis-ai/             # (Optional) ONNX AI engine
└── web-portal/           # Landing page
```

---

## AI Heuristics (Desktop)

The scanner uses **local heuristic rules** (no cloud):

- **Extensions:** `.exe`, `.dll`, `.scr`, `.vbs`, `.ps1`, `.bat`, `.cmd`
- **Content:** `eval(`, `GetObject`, `WScript.Shell`, `cmd.exe`, `powershell`, `base64`, etc.
- **Entropy:** High byte diversity + size hints

Threats are quarantined to `%LocalAppData%\AegisSecurity\Quarantine\`.

---

## Security

- **100% local processing** — No telemetry, no cloud
- **Encrypted quarantine** — Files moved to isolated folder
- **Manifest V3 extension** — Uses `declarativeNetRequest` for blocking

---

## License

MIT
=======
# gurdisnshild
>>>>>>> 470e40c2470deb84dedd227d5dfa695a759bf974
