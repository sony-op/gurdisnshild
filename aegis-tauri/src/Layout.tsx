import { Shield, LayoutDashboard, Fingerprint, Lock, Wrench, MessageCircle, User, Settings } from "lucide-react";

type Page = "dashboard" | "identity" | "privacy" | "tools" | "scamguard" | "subscription" | "settings";

interface LayoutProps {
  page: Page;
  onPage: (p: Page) => void;
  children: React.ReactNode;
}

const navItems: { id: Page; icon: typeof Shield; label: string; badge?: string }[] = [
  { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { id: "identity", icon: Fingerprint, label: "Identity Protection" },
  { id: "privacy", icon: Lock, label: "Privacy Controls" },
  { id: "tools", icon: Wrench, label: "Tools", badge: "Preview" },
  { id: "scamguard", icon: MessageCircle, label: "Scam Guard" },
];

export default function Layout({ page, onPage, children }: LayoutProps) {
  return (
    <div className="flex min-h-screen bg-[#0f1216] text-gray-100">
      {/* Sidebar */}
      <aside className="w-16 flex flex-col bg-[#1a1d24] border-r border-[#2a2d35] py-4">
        {navItems.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onPage(id)}
            className={`flex flex-col items-center py-3 px-2 mx-2 rounded-lg transition-colors ${
              page === id ? "bg-[#2d3139] text-blue-400" : "text-gray-500 hover:text-gray-300 hover:bg-[#252830]"
            }`}
            title={label}
          >
            <Icon className="w-6 h-6" />
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={() => onPage("subscription")}
          className={`flex flex-col items-center py-3 px-2 mx-2 rounded-lg transition-colors ${
            page === "subscription" ? "bg-[#2d3139] text-blue-400" : "text-gray-500 hover:text-gray-300"
          }`}
          title="My subscription"
        >
          <User className="w-6 h-6" />
        </button>
        <button
          onClick={() => onPage("settings")}
          className={`flex flex-col items-center py-3 px-2 mx-2 rounded-lg transition-colors ${
            page === "settings" ? "bg-[#2d3139] text-blue-400" : "text-gray-500 hover:text-gray-300"
          }`}
          title="Settings"
        >
          <Settings className="w-6 h-6" />
        </button>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-4 bg-[#161921] border-b border-[#2a2d35]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold">Aegis Security</h1>
              <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-700/50 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" /> Free
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-4 py-2 rounded-lg bg-amber-500/90 hover:bg-amber-500 text-gray-900 font-medium text-sm">
              Buy now
            </button>
            <button className="p-2 rounded-lg hover:bg-[#2d3139] text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </button>
            <button className="p-2 rounded-lg hover:bg-[#2d3139] text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
