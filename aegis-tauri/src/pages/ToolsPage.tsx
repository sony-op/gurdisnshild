import { Shield, Settings, Clock } from "lucide-react";

const tools = [
  {
    icon: Shield,
    title: "Windows Firewall Control",
    desc: "Filter network traffic to protect your device from unauthorized access and threats",
  },
  {
    icon: Settings,
    title: "System Tweaks",
    desc: "Collection of tools, privacy settings, and miscellaneous Windows customizations",
  },
  {
    icon: Clock,
    title: "Startup Applications",
    desc: "Applications and services which start with Windows and may impact performance",
  },
];

export default function ToolsPage() {
  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold">Tools</h1>
        <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-green-500/20 text-green-400">
          Preview
        </span>
      </div>

      <div className="flex items-center justify-between p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
        <p className="text-sm text-amber-200">
          This section contains experimental new features, use at your own risk. Please let us know your thoughts!
        </p>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-sm">
            Feedback
          </button>
          <button className="p-1 rounded hover:bg-amber-500/20 text-amber-200">×</button>
        </div>
      </div>

      <div className="space-y-4">
        {tools.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-5 hover:border-blue-500/30 transition-colors cursor-pointer"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-blue-500/20 text-blue-400 flex-shrink-0">
                <Icon className="w-8 h-8" />
              </div>
              <div>
                <h2 className="font-semibold text-lg mb-1">{title}</h2>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
