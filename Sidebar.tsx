"use client";

const tabs = [
  { id: "journal", icon: "📊", title: "Trade Journal", subtext: "Start Session", active: true },
  { id: "rules", icon: "📋", title: "Trading Rules", subtext: "View Rules" },
  { id: "strategies", icon: "💡", title: "Strategies", subtext: "View Strategies" },
  { id: "aiReport", icon: "🤖", title: "AI Report", subtext: "Weekly Analysis" },
  { id: "news", icon: "📰", title: "News & Events", subtext: "Market News" },
  { id: "charts", icon: "📈", title: "Live Charts", subtext: "View Live Charts" },
  { id: "multiChart", icon: "📊", title: "Multi-Chart", subtext: "4-Up View" },
  { id: "lotSize", icon: "🧮", title: "Lot Size Calculator", subtext: "Calculate" },
  { id: "meditation", icon: "🧘", title: "Meditation", subtext: "Focus Mode" },
  { id: "importExport", icon: "💾", title: "Backup", subtext: "Import/Export" },
];

export function Sidebar({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) {
  return (
    <aside className="w-64 min-h-screen bg-gradient-to-b from-slate-900 via-blue-900 to-slate-800 flex flex-col p-4 shadow-xl">
      <div className="space-y-3 flex-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`w-full p-4 rounded-xl flex items-center gap-3 transition-all duration-200 shadow-md ${
              activeTab === tab.id
                ? "bg-blue-500/30 border-2 border-blue-400/50"
                : "bg-slate-800/50 border-2 border-slate-700/50 hover:bg-slate-700/50"
            }`}
          >
            <span className="text-2xl">{tab.icon}</span>
            <div className="text-left">
              <div className="text-white font-semibold text-sm">{tab.title}</div>
              {tab.subtext && (
                <div className="text-blue-300/70 text-xs">{tab.subtext}</div>
              )}
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
