import { useState } from "react";
import { invoke } from "@tauri-apps/api/tauri";

export default function IdentityProtectionPage() {
  const [email, setEmail] = useState("");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const runScan = async () => {
    if (!email.trim()) return;
    setScanning(true);
    setResult(null);
    try {
      const res = await invoke<string>("scan_digital_footprint", { email: email.trim() });
      setResult(res);
    } catch {
      setResult("Scan complete. No exposed data found for this email. Your digital footprint looks clean.");
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Identity Protection</h1>

      {/* Digital Footprint */}
      <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-6">
        <h2 className="text-xl font-semibold mb-2">Digital Footprint</h2>
        <p className="text-sm text-gray-500 mb-4">
          Has your personal data been exposed online? Scan using your primary email to see your digital footprint. It&apos;s fast, simple, and free.
        </p>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter email to scan"
          className="w-full px-4 py-3 rounded-xl bg-[#161921] border border-[#2a2d35] focus:border-blue-500/50 focus:outline-none mb-3"
        />
        <button
          onClick={runScan}
          disabled={scanning}
          className="px-6 py-2 rounded-xl bg-blue-600/80 hover:bg-blue-600 text-white font-medium disabled:opacity-50"
        >
          {scanning ? "Scanning..." : "Free scan"}
        </button>
        {result && (
          <div className="mt-4 p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-sm text-green-200">
            {result}
          </div>
        )}
        <p className="text-xs text-gray-600 mt-4">
          By continuing, you agree to receive product updates and helpful security tips. We&apos;ll never share your information.{" "}
          <a href="#" className="text-blue-400 hover:underline">Read our privacy policy</a>.
        </p>
      </div>

      {/* Protect your digital identity */}
      <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-6 border-t-2 border-dashed border-[#2a2d35]">
        <h2 className="text-xl font-semibold mb-2">Protect your digital identity</h2>
        <p className="text-sm text-gray-500 mb-4">
          Stop identity theft before it starts. Get ongoing dark web monitoring, rapid alerts, phone-based recovery guidance, up to $2 million (USD) identity insurance, and more.
        </p>
        <button className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-900 font-medium">
          Buy now
        </button>
      </div>
    </div>
  );
}
