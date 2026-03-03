import { useState, useEffect } from "react";
import {
  Shield,
  ShieldCheck,
  Search,
  Zap,
  AlertTriangle,
  FileWarning,
  Trash2,
  RotateCcw,
  Globe,
  Cpu,
  Lock,
  Bug,
  Activity,
} from "lucide-react";
import { invoke } from "@tauri-apps/api/tauri";

interface ScanLog {
  id: number;
  file_path: string;
  scan_time: string;
  is_malicious: number;
  reason: string | null;
}

interface QuarantineItem {
  id: number;
  file_path: string;
  quarantined_time: string;
}

interface ProtectionState {
  web: boolean;
  malware: boolean;
  ransomware: boolean;
  exploit: boolean;
}

export default function Dashboard() {
  const [protection, setProtection] = useState<ProtectionState>({
    web: true,
    malware: true,
    ransomware: true,
    exploit: true,
  });
  const [protectionScore] = useState(98);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanType, setScanType] = useState<"quick" | "deep" | null>(null);
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  const [quarantine, setQuarantine] = useState<QuarantineItem[]>([]);
  const [threatsStopped, setThreatsStopped] = useState(0);
  const [lastScan, setLastScan] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const [logsRes, quarantineRes] = await Promise.all([
        invoke<string>("get_scan_logs"),
        invoke<string>("get_quarantine"),
      ]);
      const logs = JSON.parse(logsRes || "[]") as ScanLog[];
      const quar = JSON.parse(quarantineRes || "[]") as QuarantineItem[];
      setScanLogs(logs);
      setQuarantine(quar);
      setThreatsStopped(logs.filter((l) => l.is_malicious === 1).length);
    } catch {
      setScanLogs([]);
      setQuarantine([]);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const runScan = async (type: "quick" | "deep") => {
    setScanning(true);
    setScanType(type);
    setScanProgress(0);
    const steps = type === "quick" ? 20 : 60;
    const step = 100 / steps;
    for (let i = 0; i < steps; i++) {
      await new Promise((r) => setTimeout(r, 150));
      setScanProgress(Math.min(100, (i + 1) * step));
    }
    try {
      const path = type === "quick" ? "C:\\Users" : "C:\\";
      await invoke("scan_path", { path, scanType: type });
      setLastScan(new Date().toLocaleString());
    } catch {}
    setScanning(false);
    setScanType(null);
    setScanProgress(100);
    fetchData();
  };

  const restoreFile = async (path: string) => {
    try {
      await invoke("restore_file", { path });
      fetchData();
    } catch {}
  };

  const deleteFile = async (path: string) => {
    try {
      await invoke("delete_file", { path });
      fetchData();
    } catch {}
  };

  const allProtected = Object.values(protection).every(Boolean);

  return (
    <div className="min-h-screen bg-aegis-dark text-gray-100">
      {/* Header */}
      <header className="border-b border-aegis-border bg-aegis-darker/80 backdrop-blur">
        <div className="flex items-center justify-between px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-aegis-teal to-emerald-600">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Aegis Security Suite
              </h1>
              <p className="text-xs text-gray-400">
                AI-Powered • Privacy-First • Real-Time Protection
              </p>
            </div>
          </div>
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
              allProtected ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400"
            }`}
          >
            {allProtected ? (
              <ShieldCheck className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
            <span className="font-medium">
              {allProtected ? "All Systems Protected" : "Some protection off"}
            </span>
          </div>
        </div>
      </header>

      <main className="p-8 max-w-7xl mx-auto">
        {/* Protection Score & Status */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 rounded-2xl bg-aegis-card border border-aegis-border p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-aegis-teal" />
              Protection Status
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  key: "web",
                  label: "Web Protection",
                  icon: Globe,
                  desc: "Blocks malicious sites",
                },
                {
                  key: "malware",
                  label: "Malware & PUP",
                  icon: Bug,
                  desc: "Detects threats",
                },
                {
                  key: "ransomware",
                  label: "Ransomware",
                  icon: Lock,
                  desc: "Guards your files",
                },
                {
                  key: "exploit",
                  label: "Exploit Protection",
                  icon: Cpu,
                  desc: "Blocks exploits",
                },
              ].map(({ key, label, icon: Icon, desc }) => (
                <div
                  key={key}
                  className="flex items-center justify-between p-4 rounded-xl bg-aegis-darker/50 border border-aegis-border"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-aegis-teal" />
                    <div>
                      <p className="font-medium">{label}</p>
                      <p className="text-xs text-gray-500">{desc}</p>
                    </div>
                  </div>
                  <button
                    onClick={() =>
                      setProtection((p) => ({
                        ...p,
                        [key]: !p[key as keyof ProtectionState],
                      }))
                    }
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      protection[key as keyof ProtectionState]
                        ? "bg-aegis-teal"
                        : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                        protection[key as keyof ProtectionState]
                          ? "left-7"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-aegis-card border border-aegis-border p-6 flex flex-col justify-between">
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
              <Shield className="w-5 h-5 text-aegis-teal" />
              Protection Score
            </h2>
            <div className="flex-1 flex items-center justify-center">
              <div className="relative">
                <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#30363d"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#00c9a7"
                    strokeWidth="8"
                    strokeDasharray={`${protectionScore * 2.83} 283`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-aegis-teal">
                  {protectionScore}
                </span>
              </div>
            </div>
            <p className="text-sm text-gray-400 text-center">
              AI Trusted Advisor • {threatsStopped} threats stopped (30d)
            </p>
          </div>
        </section>

        {/* Scan Controls */}
        <section className="rounded-2xl bg-aegis-card border border-aegis-border p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Search className="w-5 h-5 text-aegis-teal" />
            Scan
          </h2>
          <div className="flex flex-wrap gap-4 items-center">
            <button
              onClick={() => runScan("quick")}
              disabled={scanning}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-aegis-teal hover:bg-aegis-teal/90 text-aegis-dark font-semibold disabled:opacity-50 transition"
            >
              <Zap className="w-5 h-5" />
              Quick Scan
            </button>
            <button
              onClick={() => runScan("deep")}
              disabled={scanning}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-aegis-darker border border-aegis-border hover:border-aegis-teal hover:bg-aegis-card text-gray-200 font-medium disabled:opacity-50 transition"
            >
              <Search className="w-5 h-5" />
              Deep Scan
            </button>
            {scanning && (
              <div className="flex-1 min-w-[200px]">
                <div className="h-2 bg-aegis-darker rounded-full overflow-hidden">
                  <div
                    className="h-full bg-aegis-teal transition-all duration-300"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {scanType === "quick" ? "Quick" : "Deep"} scan in progress...
                </p>
              </div>
            )}
            {lastScan && !scanning && (
              <p className="text-sm text-gray-500">Last scan: {lastScan}</p>
            )}
          </div>
        </section>

        {/* Quarantine & Scan Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-aegis-card border border-aegis-border p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <FileWarning className="w-5 h-5 text-amber-500" />
              Quarantine ({quarantine.length})
            </h2>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {quarantine.length === 0 ? (
                <p className="text-gray-500 text-sm py-4">No quarantined files</p>
              ) : (
                quarantine.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-aegis-darker/50 border border-aegis-border"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm truncate" title={q.file_path}>
                        {q.file_path.split(/[/\\]/).pop()}
                      </p>
                      <p className="text-xs text-gray-500">{q.quarantined_time}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => restoreFile(q.file_path)}
                        className="p-2 rounded-lg hover:bg-aegis-teal/20 text-aegis-teal"
                        title="Restore"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteFile(q.file_path)}
                        className="p-2 rounded-lg hover:bg-red-500/20 text-red-400"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-aegis-card border border-aegis-border p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-aegis-teal" />
              Scan History
            </h2>
            <div className="max-h-64 overflow-y-auto space-y-2">
              {scanLogs.length === 0 ? (
                <p className="text-gray-500 text-sm py-4">No scan history</p>
              ) : (
                scanLogs
                  .slice(-10)
                  .reverse()
                  .map((log) => (
                    <div
                      key={log.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border ${
                        log.is_malicious
                          ? "bg-red-500/10 border-red-500/30"
                          : "bg-aegis-darker/50 border-aegis-border"
                      }`}
                    >
                      {log.is_malicious ? (
                        <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                      ) : (
                        <ShieldCheck className="w-5 h-5 text-aegis-teal flex-shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm truncate" title={log.file_path}>
                          {log.file_path.split(/[/\\]/).pop()}
                        </p>
                        <p className="text-xs text-gray-500">
                          {log.scan_time}
                          {log.reason && ` • ${log.reason}`}
                        </p>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
