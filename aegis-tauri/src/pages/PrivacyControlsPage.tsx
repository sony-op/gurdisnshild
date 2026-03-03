import { useState } from "react";
import { invoke } from "@tauri-apps/api/tauri";

interface PrivacyItem {
  id: string;
  label: string;
  desc: string;
  enabled: boolean;
}

export default function PrivacyControlsPage() {
  const [items, setItems] = useState<PrivacyItem[]>([
    {
      id: "advertising_id",
      label: "Allow third-party apps to use your Advertising ID",
      desc: "Turn this off to limit personalized apps. Doing so protects your privacy and reduces the sharing of your data.",
      enabled: true,
    },
    {
      id: "start_content",
      label: "Allow third-party content on your Start menu",
      desc: "Turn this off to prevent distracting content from showing up on your Start menu.",
      enabled: false,
    },
    {
      id: "lock_content",
      label: "Allow third-party content on your lock screen",
      desc: "Turn this off to prevent distracting content from showing up on your lock screen.",
      enabled: false,
    },
    {
      id: "notification_ads",
      label: "Allow Windows to show you ads in notifications",
      desc: "Turn this off to prevent distracting content from showing up in Windows notifications.",
      enabled: true,
    },
    {
      id: "diagnostic_data",
      label: "Allow Microsoft to use Windows diagnostic data",
      desc: "Microsoft uses diagnostic data to personalize your Windows experience. You can turn this off for more privacy.",
      enabled: true,
    },
  ]);

  const toggle = async (id: string) => {
    setItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p))
    );
    try {
      const item = items.find((i) => i.id === id);
      await invoke("set_privacy_setting", {
        key: id,
        enabled: !item?.enabled,
      });
    } catch {}
  };

  const disableAll = async () => {
    setItems((prev) => prev.map((p) => ({ ...p, enabled: false })));
    try {
      await invoke("disable_all_privacy");
    } catch {}
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Privacy Controls</h1>
        <a href="#" className="text-sm text-blue-400 hover:underline">What is this?</a>
      </div>

      <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] p-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-medium">Disable all privacy-impacting features</h2>
            <p className="text-sm text-gray-500 mt-1">
              Turn off all Windows settings that may show ads, personalize content, or track your activity.
            </p>
          </div>
          <button
            onClick={disableAll}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
          >
            Disable all
          </button>
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
          Advertising and tracking
        </h3>
        {items.slice(0, 4).map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-4 rounded-xl bg-[#1e2128] border border-[#2a2d35]"
          >
            <div className="flex-1 pr-4">
              <p className="font-medium">{item.label}</p>
              <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
            </div>
            <button
              onClick={() => toggle(item.id)}
              className={`relative w-12 h-6 rounded-full flex-shrink-0 transition-colors ${
                item.enabled ? "bg-blue-500" : "bg-gray-600"
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  item.enabled ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
          Windows privacy
        </h3>
        {items.slice(4).map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-4 rounded-xl bg-[#1e2128] border border-[#2a2d35]"
          >
            <div className="flex-1 pr-4">
              <p className="font-medium">{item.label}</p>
              <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
            </div>
            <button
              onClick={() => toggle(item.id)}
              className={`relative w-12 h-6 rounded-full flex-shrink-0 transition-colors ${
                item.enabled ? "bg-blue-500" : "bg-gray-600"
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                  item.enabled ? "left-7" : "left-1"
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
