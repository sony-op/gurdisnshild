import { useState, useEffect } from "react";
import {
  Shield,
  ShieldCheck,
  Zap,
  AlertTriangle,
  Clock,
  Globe,
  Target,
  FileWarning,
  RotateCcw,
  Trash2,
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

export default function DashboardPage() {
  const [criticalBanner, setCriticalBanner] = useState(true);
  const [realTimeProtection, setRealTimeProtection] = useState(true);
  const [vpnEnabled, setVpnEnabled] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState<ScanLog[]>([]);
  const [quarantine, setQuarantine] = useState<QuarantineItem[]>([]);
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
      if (logs.length > 0) {
        setLastScan(logs[0].scan_time);
      }
    } catch {
      setScanLogs([]);
      setQuarantine([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const runScan = async () => {
    setScanning(true);
    setScanProgress(0);
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 100));
      setScanProgress(((i + 1) / 30) * 100);
    }
    try {
      await invoke("scan_path", { path: "C:\\Users", scanType: "quick" });
      setLastScan(new Date().toLocaleString());
    } catch {}
    setScanning(false);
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

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Critical banner */}
      {criticalBanner && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-[#2a2d35] border border-amber-500/30">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-500" />
            <span>Trusted Advisor found some critical issues. Let&apos;s fix them and keep your device safe.</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCriticalBanner(false)}
              className="px-4 py-2 rounded-lg bg-[#1a1d24] hover:bg-[#252830] text-gray-300"
            >
              Maybe later
            </button>
            <button
              onClick={() => setCriticalBanner(false)}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
            >
              Fix now
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-4">
          {/* Scanner */}
          <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-400" />
                <h2 className="font-semibold">Scanner</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={runScan}
                  disabled={scanning}
                  className="px-4 py-2 rounded-lg border border-blue-500 text-blue-400 hover:bg-blue-500/10 disabled:opacity-50"
                >
                  Scan
                </button>
                <button className="p-1 rounded hover:bg-[#2d3139] text-gray-500">⋮</button>
              </div>
            </div>
            <p className="text-sm text-gray-500">
              Last scan: {lastScan || "Never"} {scanning && `(${Math.round(scanProgress)}%)`}
            </p>
            {scanning && (
              <div className="mt-2 h-1.5 bg-[#2a2d35] rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${scanProgress}%` }}
                />
              </div>
            )}
          </div>

          {/* Detection History */}
          <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-400" />
                <h2 className="font-semibold">Detection History</h2>
              </div>
              <button className="p-1 rounded hover:bg-[#2d3139] text-gray-500">⋮</button>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {scanLogs.slice(0, 5).map((l) => (
                <div
                  key={l.id}
                  className={`flex items-center gap-2 text-sm py-1 ${
                    l.is_malicious ? "text-red-400" : "text-gray-400"
                  }`}
                >
                  {l.is_malicious ? (
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 flex-shrink-0 text-green-500" />
                  )}
                  <span className="truncate">{l.file_path.split(/[/\\]/).pop()}</span>
                </div>
              ))}
              {scanLogs.length === 0 && (
                <p className="text-sm text-gray-500">No detections</p>
              )}
            </div>
          </div>

          {/* Real-Time Protection */}
          <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-400" />
                  <h2 className="font-semibold">Real-Time Protection</h2>
                </div>
                <p className={`text-sm mt-1 ${realTimeProtection ? "text-green-500" : "text-red-500"}`}>
                  {realTimeProtection ? "Active" : "Inactive"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRealTimeProtection(!realTimeProtection)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    realTimeProtection ? "bg-blue-500" : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                      realTimeProtection ? "left-7" : "left-1"
                    }`}
                  />
                </button>
                <button className="p-1 rounded hover:bg-[#2d3139] text-gray-500">⋮</button>
              </div>
            </div>
          </div>

          {/* VPN */}
          <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Globe className="w-5 h-5 text-blue-400" />
                  <h2 className="font-semibold">Aegis VPN</h2>
                </div>
                <p className="text-sm mt-1">
                  Your online activity is{" "}
                  <span className={vpnEnabled ? "text-green-500" : "text-red-500"}>
                    {vpnEnabled ? "Private" : "Potentially exposed"}
                  </span>
                </p>
                <p className="text-xs text-gray-500 mt-1">Private IP: Not connected</p>
                <button className="mt-2 text-sm text-blue-400 hover:underline">Change</button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setVpnEnabled(!vpnEnabled)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    vpnEnabled ? "bg-blue-500" : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                      vpnEnabled ? "left-7" : "left-1"
                    }`}
                  />
                </button>
                <button className="p-1 rounded hover:bg-[#2d3139] text-gray-500">⋮</button>
              </div>
            </div>
          </div>
        </div>

        {/* Right column - Trusted Advisor & Plans */}
        <div className="space-y-4">
          <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-6">
            <h2 className="font-semibold mb-4">Trusted Advisor</h2>
            <div className="flex flex-col items-center py-4">
              <div className="relative mb-4">
                <div className="w-24 h-24 rounded-full border-4 border-amber-500/50 flex items-center justify-center">
                  <AlertTriangle className="w-12 h-12 text-amber-500" />
                </div>
              </div>
              <p className="text-sm text-gray-400 text-center mb-2">
                Your trial has ended and your protection has changed.
              </p>
              <a href="#" className="text-sm text-blue-400 hover:underline">Review changes</a>
            </div>
          </div>

          <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-6">
            <h2 className="font-semibold mb-4">Stay ahead of every threat</h2>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-400 flex-shrink-0" />
                Protect your devices 24/7
              </li>
              <li className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-400 flex-shrink-0" />
                Browse privately
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-400 flex-shrink-0" />
                Secure your identity
              </li>
            </ul>
            <a href="#" className="inline-block mt-4 text-sm text-blue-400 hover:underline">
              See protection plans
            </a>
          </div>

          {/* Quarantine */}
          <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-4">
            <h2 className="font-semibold mb-2 flex items-center gap-2">
              <FileWarning className="w-5 h-5 text-amber-500" />
              Quarantine ({quarantine.length})
            </h2>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {quarantine.map((q) => (
                <div key={q.id} className="flex items-center justify-between py-1 text-sm">
                  <span className="truncate text-gray-400">{q.file_path.split(/[/\\]/).pop()}</span>
                  <div className="flex gap-1">
                    <button onClick={() => restoreFile(q.file_path)} className="p-1 text-blue-400 hover:bg-blue-500/20 rounded">
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteFile(q.file_path)} className="p-1 text-red-400 hover:bg-red-500/20 rounded">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {quarantine.length === 0 && <p className="text-sm text-gray-500">No quarantined files</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
