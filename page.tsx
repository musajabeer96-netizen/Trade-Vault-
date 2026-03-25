"use client";

import { useState, useEffect } from "react";

function LandingPage({ onEnter }: { onEnter: () => void }) {
  const features = [
    { icon: "📊", title: "Trade Journal", desc: "Log & track all your trades" },
    { icon: "📋", title: "Trading Rules", desc: "Set & follow your rules" },
    { icon: "💡", title: "Strategies", desc: "Build your trading strategies" },
    { icon: "🤖", title: "AI Reports", desc: "Get detailed performance analysis" },
    { icon: "📈", title: "Live Charts", desc: "Real-time TradingView charts" },
    { icon: "📰", title: "News & Events", desc: "Stay updated with market news" },
    { icon: "🧮", title: "Lot Calculator", desc: "Calculate position sizes" },
    { icon: "🧘", title: "Meditation", desc: "Focus before trading" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📊</span>
          <span className="text-xl font-bold text-white">Trading Journal</span>
        </div>
      </header>

      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
        <div className="text-7xl mb-6 animate-bounce">📈</div>
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
          Master Your <span className="text-blue-400">Trading</span>
        </h1>
        <p className="text-xl text-blue-200 mb-8 max-w-xl">
          Track trades, analyze performance, and improve your strategy with powerful tools designed for traders.
        </p>
        
        <button
          onClick={onEnter}
          className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xl font-semibold px-12 py-4 rounded-full transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center gap-2"
        >
          Start Trading Now
          <span>→</span>
        </button>

        <p className="text-sm text-slate-400 mt-4">Free to use • No sign up required</p>
      </div>

      {/* Features Grid */}
      <div className="px-4 pb-16">
        <h2 className="text-2xl font-bold text-white text-center mb-8">Everything You Need</h2>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((feature, i) => (
            <div 
              key={i}
              className="bg-slate-800/50 hover:bg-slate-700/50 p-5 rounded-xl transition-all duration-300 hover:transform hover:scale-105 cursor-pointer"
              onClick={onEnter}
            >
              <div className="text-3xl mb-2">{feature.icon}</div>
              <div className="text-white font-semibold text-sm">{feature.title}</div>
              <div className="text-slate-400 text-xs mt-1">{feature.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-slate-500 text-sm">
        <p>© 2024 Trading Journal • Built for Traders</p>
      </footer>
    </div>
  );
}

function loadFromStorage<T>(key: string, initialValue: T): T {
  if (typeof window === "undefined") return initialValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : initialValue;
  } catch {
    return initialValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.error("Failed to save to localStorage");
  }
}
import { Sidebar } from "@/components/Sidebar";
import { TradeTable } from "@/components/TradeTable";
import { WeeklyCalendar } from "@/components/WeeklyCalendar";
import { MeditationTab } from "@/components/MeditationTab";
import { LotSizeCalculator } from "@/components/LotSizeCalculator";
import { LiveCharts } from "@/components/LiveCharts";
import { AIReport } from "@/components/AIReport";
import { NewsTab } from "@/components/NewsTab";
import { ImportExportTab } from "@/components/ImportExportTab";
import { MultiChart } from "@/components/MultiChart";

export type Trade = {
  id: number;
  date: string;
  pair: string;
  type: string;
  pnl: string;
  session: string;
  profit: boolean;
  strategyId?: number;
  entryTime?: string;
  exitTime?: string;
  rrCaptured?: number;
  accountId?: number;
  notes?: string;
  mood?: "great" | "good" | "neutral" | "bad" | "terrible";
  preTradeMood?: string;
  postTradeMood?: string;
};

export type TradingAccount = {
  id: number;
  name: string;
  balance: number;
  startingBalance: number;
};

export type TradingRule = {
  id: number;
  text: string;
};

export type Strategy = {
  id: number;
  title: string;
  description: string;
  color: string;
  images: string[];
  confluences: string[];
};

const initialTrades: Trade[] = [
  { id: 1, date: "01/21", pair: "EUR/USD", type: "Long", pnl: "+$500", session: "New York", profit: true },
  { id: 2, date: "01/22", pair: "GBP/USD", type: "Short", pnl: "-$300", session: "London", profit: false },
  { id: 3, date: "01/23", pair: "EUR/USD", type: "Long", pnl: "+$800", session: "Tokyo", profit: true },
];

const initialRules: TradingRule[] = [
  { id: 1, text: "Never risk more than 2% per trade" },
  { id: 2, text: "Wait for confirmation before entry" },
  { id: 3, text: "Stick to the daily loss limit" },
  { id: 4, text: "No trading during news events" },
  { id: 5, text: "Follow your trading plan strictly" },
];

const initialStrategies: Strategy[] = [
  { id: 1, title: "SMC - Smart Money Concepts", description: "Trade with institutional flow", color: "blue", images: [], confluences: [] },
  { id: 2, title: "Breakout Trading", description: "Trade key levels breaking", color: "green", images: [], confluences: [] },
  { id: 3, title: "Scalping (5-15 min)", description: "Quick small gains", color: "amber", images: [], confluences: [] },
  { id: 4, title: "Trend Following", description: "Follow the trend", color: "purple", images: [], confluences: [] },
];

const initialAccounts: TradingAccount[] = [
  { id: 1, name: "Main Account", balance: 15000, startingBalance: 10000 },
];

const colorClasses: Record<string, { bg: string; border: string; text: string; lightBg: string }> = {
  blue: { bg: "bg-blue-600", border: "border-blue-200", text: "text-blue-900", lightBg: "bg-blue-50" },
  green: { bg: "bg-green-600", border: "border-green-200", text: "text-green-900", lightBg: "bg-green-50" },
  amber: { bg: "bg-amber-600", border: "border-amber-200", text: "text-amber-900", lightBg: "bg-amber-50" },
  purple: { bg: "bg-purple-600", border: "border-purple-200", text: "text-purple-900", lightBg: "bg-purple-50" },
};

export default function Home() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState("journal");
  const [trades, setTrades] = useState<Trade[]>(() => loadFromStorage("trades", initialTrades));
  const [nextId, setNextId] = useState<number>(() => loadFromStorage("nextId", 4));
  
  const [rules, setRules] = useState<TradingRule[]>(() => loadFromStorage("rules", initialRules));
  const [nextRuleId, setNextRuleId] = useState<number>(() => loadFromStorage("nextRuleId", 6));
  const [newRule, setNewRule] = useState("");
  const [editingRuleId, setEditingRuleId] = useState<number | null>(null);
  const [editRuleText, setEditRuleText] = useState("");
  
  const [strategies, setStrategies] = useState<Strategy[]>(() => loadFromStorage("strategies", initialStrategies));
  const [nextStrategyId, setNextStrategyId] = useState<number>(() => loadFromStorage("nextStrategyId", 5));
  const [newStrategyTitle, setNewStrategyTitle] = useState("");
  const [newStrategyDesc, setNewStrategyDesc] = useState("");
  const [newStrategyColor, setNewStrategyColor] = useState("blue");
  const [editingStrategyId, setEditingStrategyId] = useState<number | null>(null);
  const [editStrategyTitle, setEditStrategyTitle] = useState("");
  const [editStrategyDesc, setEditStrategyDesc] = useState("");
  
  const [expandedStrategy, setExpandedStrategy] = useState<number | null>(null);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newConfluence, setNewConfluence] = useState("");

  const [accounts, setAccounts] = useState<TradingAccount[]>(() => loadFromStorage("accounts", initialAccounts));
  const [nextAccountId, setNextAccountId] = useState<number>(() => loadFromStorage("nextAccountId", 2));
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(1);

  const [darkMode, setDarkMode] = useState(() => loadFromStorage("darkMode", false));

  useEffect(() => { saveToStorage("trades", trades); }, [trades]);
  useEffect(() => { saveToStorage("nextId", nextId); }, [nextId]);
  useEffect(() => { saveToStorage("rules", rules); }, [rules]);
  useEffect(() => { saveToStorage("nextRuleId", nextRuleId); }, [nextRuleId]);
  useEffect(() => { saveToStorage("strategies", strategies); }, [strategies]);
  useEffect(() => { saveToStorage("nextStrategyId", nextStrategyId); }, [nextStrategyId]);
  useEffect(() => { saveToStorage("accounts", accounts); }, [accounts]);
  useEffect(() => { saveToStorage("nextAccountId", nextAccountId); }, [nextAccountId]);
  useEffect(() => { saveToStorage("darkMode", darkMode); }, [darkMode]);

  const addTrade = (trade: Omit<Trade, "id">) => {
    setTrades([...trades, { ...trade, id: nextId }]);
    setNextId(nextId + 1);
  };

  const deleteTrade = (id: number) => {
    setTrades(trades.filter((t) => t.id !== id));
  };

  const updateAccountBalance = (accountId: number, newBalance: number) => {
    setAccounts(accounts.map(a => a.id === accountId ? { ...a, balance: newBalance } : a));
  };

  const addAccount = (name: string, balance: number) => {
    setAccounts([...accounts, { id: nextAccountId, name, balance, startingBalance: balance }]);
    setNextAccountId(nextAccountId + 1);
  };

  const deleteAccount = (id: number) => {
    setAccounts(accounts.filter(a => a.id !== id));
    if (selectedAccountId === id) setSelectedAccountId(accounts[0]?.id || null);
  };

  const addRule = () => {
    if (newRule.trim()) {
      setRules([...rules, { id: nextRuleId, text: newRule.trim() }]);
      setNextRuleId(nextRuleId + 1);
      setNewRule("");
    }
  };

  const deleteRule = (id: number) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  const startEditRule = (rule: TradingRule) => {
    setEditingRuleId(rule.id);
    setEditRuleText(rule.text);
  };

  const saveEditRule = () => {
    if (editRuleText.trim() && editingRuleId !== null) {
      setRules(rules.map((r) => r.id === editingRuleId ? { ...r, text: editRuleText.trim() } : r));
      setEditingRuleId(null);
      setEditRuleText("");
    }
  };

  const addStrategy = () => {
    if (newStrategyTitle.trim()) {
      setStrategies([...strategies, { id: nextStrategyId, title: newStrategyTitle.trim(), description: newStrategyDesc.trim(), color: newStrategyColor, images: [], confluences: [] }]);
      setNextStrategyId(nextStrategyId + 1);
      setNewStrategyTitle("");
      setNewStrategyDesc("");
    }
  };

  const deleteStrategy = (id: number) => {
    setStrategies(strategies.filter((s) => s.id !== id));
  };

  const startEditStrategy = (strategy: Strategy) => {
    setEditingStrategyId(strategy.id);
    setEditStrategyTitle(strategy.title);
    setEditStrategyDesc(strategy.description);
  };

  const saveEditStrategy = () => {
    if (editStrategyTitle.trim() && editingStrategyId !== null) {
      setStrategies(strategies.map((s) => s.id === editingStrategyId ? { ...s, title: editStrategyTitle.trim(), description: editStrategyDesc.trim() } : s));
      setEditingStrategyId(null);
      setEditStrategyTitle("");
      setEditStrategyDesc("");
    }
  };

  const addImageToStrategy = (strategyId: number) => {
    if (newImageUrl.trim()) {
      setStrategies(strategies.map(s => s.id === strategyId ? { ...s, images: [...s.images, newImageUrl.trim()] } : s));
      setNewImageUrl("");
    }
  };

  const removeImageFromStrategy = (strategyId: number, index: number) => {
    setStrategies(strategies.map(s => s.id === strategyId ? { ...s, images: s.images.filter((_, i) => i !== index) } : s));
  };

  const addConfluenceToStrategy = (strategyId: number) => {
    if (newConfluence.trim()) {
      setStrategies(strategies.map(s => s.id === strategyId ? { ...s, confluences: [...s.confluences, newConfluence.trim()] } : s));
      setNewConfluence("");
    }
  };

  const removeConfluenceFromStrategy = (strategyId: number, index: number) => {
    setStrategies(strategies.map(s => s.id === strategyId ? { ...s, confluences: s.confluences.filter((_, i) => i !== index) } : s));
  };

  const renderContent = () => {
    switch (activeTab) {
      case "journal":
        return (
          <>
            <TradeTable trades={trades} onAddTrade={addTrade} onDeleteTrade={deleteTrade} strategies={strategies} />
            <WeeklyCalendar trades={trades} />
          </>
        );
      case "meditation":
        return <MeditationTab />;
      case "rules":
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">📋 Trading Rules</h2>
            
            <div className="flex gap-2 mb-6">
              <input
                type="text"
                placeholder="Add a new rule..."
                value={newRule}
                onChange={(e) => setNewRule(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addRule()}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={addRule}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
              >
                Add
              </button>
            </div>

            <ul className="space-y-3">
              {rules.length === 0 ? (
                <li className="text-gray-500 text-center py-4">No rules yet. Add your first rule above.</li>
              ) : (
                rules.map((rule) => (
                  <li key={rule.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg group">
                    {editingRuleId === rule.id ? (
                      <>
                        <input
                          type="text"
                          value={editRuleText}
                          onChange={(e) => setEditRuleText(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveEditRule()}
                          className="flex-1 px-3 py-1 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                          autoFocus
                        />
                        <button onClick={saveEditRule} className="text-green-600 hover:text-green-800 text-sm font-medium">Save</button>
                        <button onClick={() => setEditingRuleId(null)} className="text-gray-500 hover:text-gray-700 text-sm">Cancel</button>
                      </>
                    ) : (
                      <>
                        <span className="text-red-500">•</span>
                        <span className="flex-1 text-gray-700">{rule.text}</span>
                        <button onClick={() => startEditRule(rule)} className="text-blue-500 hover:text-blue-700 text-sm opacity-0 group-hover:opacity-100 transition-opacity">Edit</button>
                        <button onClick={() => deleteRule(rule.id)} className="text-red-500 hover:text-red-700 text-sm opacity-0 group-hover:opacity-100 transition-opacity">Delete</button>
                      </>
                    )}
                  </li>
                ))
              )}
            </ul>
          </div>
        );
      case "strategies":
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">💡 Strategies</h2>
            
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-3 gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Strategy name..."
                  value={newStrategyTitle}
                  onChange={(e) => setNewStrategyTitle(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  placeholder="Description..."
                  value={newStrategyDesc}
                  onChange={(e) => setNewStrategyDesc(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
                <select
                  value={newStrategyColor}
                  onChange={(e) => setNewStrategyColor(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                >
                  <option value="blue">Blue</option>
                  <option value="green">Green</option>
                  <option value="amber">Amber</option>
                  <option value="purple">Purple</option>
                </select>
              </div>
              <button
                onClick={addStrategy}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
              >
                Add Strategy
              </button>
            </div>

            <div className="grid gap-4">
              {strategies.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No strategies yet. Add your first strategy above.</p>
              ) : (
                strategies.map((strategy) => {
                  const colors = colorClasses[strategy.color];
                  const isExpanded = expandedStrategy === strategy.id;
                  return (
                    <div key={strategy.id} className={`p-4 ${colors.lightBg} rounded-lg border ${colors.border} group`}>
                      {editingStrategyId === strategy.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editStrategyTitle}
                            onChange={(e) => setEditStrategyTitle(e.target.value)}
                            className="w-full px-3 py-1 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                            placeholder="Strategy name"
                          />
                          <input
                            type="text"
                            value={editStrategyDesc}
                            onChange={(e) => setEditStrategyDesc(e.target.value)}
                            className="w-full px-3 py-1 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                            placeholder="Description"
                          />
                          <div className="flex gap-2">
                            <button onClick={saveEditStrategy} className="text-green-600 hover:text-green-800 text-sm font-medium">Save</button>
                            <button onClick={() => setEditingStrategyId(null)} className="text-gray-500 hover:text-gray-700 text-sm">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h3 className={`font-semibold ${colors.text}`}>{strategy.title}</h3>
                              <p className={`text-sm ${colors.text.replace("900", "800")}`}>{strategy.description}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => setExpandedStrategy(isExpanded ? null : strategy.id)}
                                className="text-blue-600 hover:text-blue-800 text-sm"
                              >
                                {isExpanded ? "Hide Details" : "View Details"}
                              </button>
                              <button onClick={() => startEditStrategy(strategy)} className="text-blue-600 hover:text-blue-800 text-sm opacity-0 group-hover:opacity-100 transition-opacity">Edit</button>
                              <button onClick={() => deleteStrategy(strategy.id)} className="text-red-600 hover:text-red-800 text-sm opacity-0 group-hover:opacity-100 transition-opacity">Delete</button>
                            </div>
                          </div>
                          
                          {isExpanded && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                              <div className="mb-4">
                                <h4 className={`font-medium ${colors.text} mb-2`}>📊 Chart Images</h4>
                                <div className="flex gap-2 mb-2">
                                  <input
                                    type="text"
                                    placeholder="Enter image URL..."
                                    value={newImageUrl}
                                    onChange={(e) => setNewImageUrl(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && addImageToStrategy(strategy.id)}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                                  />
                                  <button 
                                    onClick={() => addImageToStrategy(strategy.id)}
                                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg"
                                  >
                                    Add
                                  </button>
                                </div>
                                {strategy.images.length > 0 ? (
                                  <div className="grid grid-cols-3 gap-2">
                                    {strategy.images.map((img, idx) => (
                                      <div key={idx} className="relative group">
                                        <img src={img} alt={`Chart ${idx + 1}`} className="w-full h-24 object-cover rounded-lg" />
                                        <button 
                                          onClick={() => removeImageFromStrategy(strategy.id, idx)}
                                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100"
                                        >
                                          ×
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-sm text-gray-500">No images added yet</p>
                                )}
                              </div>
                              
                              <div>
                                <h4 className={`font-medium ${colors.text} mb-2`}>🔗 Confluences</h4>
                                <div className="flex gap-2 mb-2">
                                  <input
                                    type="text"
                                    placeholder="Add a confluence..."
                                    value={newConfluence}
                                    onChange={(e) => setNewConfluence(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && addConfluenceToStrategy(strategy.id)}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                                  />
                                  <button 
                                    onClick={() => addConfluenceToStrategy(strategy.id)}
                                    className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg"
                                  >
                                    Add
                                  </button>
                                </div>
                                {strategy.confluences.length > 0 ? (
                                  <ul className="space-y-1">
                                    {strategy.confluences.map((conf, idx) => (
                                      <li key={idx} className="flex items-center justify-between bg-white/50 px-3 py-2 rounded">
                                        <span className={`text-sm ${colors.text.replace("900", "800")}`}>• {conf}</span>
                                        <button 
                                          onClick={() => removeConfluenceFromStrategy(strategy.id, idx)}
                                          className="text-red-500 hover:text-red-700 text-xs"
                                        >
                                          ×
                                        </button>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-sm text-gray-500">No confluences added yet</p>
                                )}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            </div>
          );
      case "aiReport":
        return <AIReport trades={trades} rules={rules} strategies={strategies} accounts={accounts} selectedAccountId={selectedAccountId} onUpdateAccountBalance={updateAccountBalance} />;
      case "news":
        return <NewsTab />;
      case "lotSize":
        return <LotSizeCalculator />;
      case "charts":
        return <LiveCharts rules={rules} strategies={strategies} />;
      case "multiChart":
        return <MultiChart rules={rules} strategies={strategies} />;
      case "importExport":
        return (
          <ImportExportTab
            trades={trades}
            rules={rules}
            strategies={strategies}
            accounts={accounts}
            onImport={(data) => {
              setTrades(data.trades);
              setRules(data.rules);
              setStrategies(data.strategies);
              setAccounts(data.accounts);
              setNextId(data.nextTradeId);
              setNextRuleId(data.nextRuleId);
              setNextStrategyId(data.nextStrategyId);
              setNextAccountId(data.nextAccountId);
            }}
          />
        );
      default:
        return null;
    }
  };

  if (showLanding) {
    return <LandingPage onEnter={() => setShowLanding(false)} />;
  }

  return (
    <div className={`flex min-h-screen ${darkMode ? "bg-gray-900" : "bg-gray-50"}`}>
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-auto">
        {activeTab !== "charts" && (
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${darkMode ? "bg-gray-700 text-yellow-400 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
            >
              {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>
        )}
        {renderContent()}
      </main>
    </div>
  );
}