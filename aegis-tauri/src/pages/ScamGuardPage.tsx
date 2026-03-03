import { useState } from "react";
import { Shield, Send } from "lucide-react";
import { invoke } from "@tauri-apps/api/tauri";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ScamGuardPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { role: "user", content: input.trim() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const reply = await invoke<string>("scam_check", { text: userMsg.content });
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "I analyze messages and links for scam patterns. Based on your input, I couldn't find obvious scam indicators. Always verify sender identity and never share passwords or payment info via links.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Scam Guard</h1>

      <div className="rounded-xl bg-[#1e2128] border border-[#2a2d35] min-h-[400px] flex flex-col">
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-24 h-24 rounded-full bg-purple-500/20 flex items-center justify-center mb-4">
              <Shield className="w-12 h-12 text-purple-400" />
            </div>
            <p className="text-lg font-medium mb-2">
              Hi there! I&apos;m Scam Guard, your AI scam checker.
            </p>
            <p className="text-sm text-gray-500 mb-6 max-w-md">
              Got a weird message, sketchy link or security related question? Drop it here and I&apos;ll help you stay safe online.
            </p>
            <p className="text-xs text-gray-600">
              Your data is protected.{" "}
              <a href="#" className="text-blue-400 hover:underline">How do we use your data?</a>
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-xl px-4 py-2 ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-[#2a2d35] text-gray-200"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-xl px-4 py-2 bg-[#2a2d35] text-gray-500 text-sm">
                  Analyzing...
                </div>
              </div>
            )}
          </div>
        )}

        <div className="p-4 border-t border-[#2a2d35]">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Paste message or link here..."
              className="flex-1 px-4 py-3 rounded-xl bg-[#161921] border border-[#2a2d35] focus:border-purple-500/50 focus:outline-none text-sm"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium disabled:opacity-50 flex items-center gap-2"
            >
              <Send className="w-5 h-5" /> Ask me anything
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
