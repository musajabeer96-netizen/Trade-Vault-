"use client";

import { useState, useEffect, useRef } from "react";
import type { TradingRule, Strategy } from "@/app/page";

interface MultiChartProps {
  rules: TradingRule[];
  strategies: Strategy[];
}

const symbols = [
  { id: "EURUSD", label: "EUR/USD" },
  { id: "GBPUSD", label: "GBP/USD" },
  { id: "USDJPY", label: "USD/JPY" },
  { id: "XAUUSD", label: "XAU/USD" },
  { id: "AUDUSD", label: "AUD/USD" },
  { id: "USDCAD", label: "USD/CAD" },
  { id: "EURJPY", label: "EUR/JPY" },
  { id: "GBPJPY", label: "GBP/JPY" },
];

const timeframes = [
  { id: "1", label: "1m" },
  { id: "5", label: "5m" },
  { id: "15", label: "15m" },
  { id: "60", label: "1H" },
  { id: "240", label: "4H" },
  { id: "D", label: "1D" },
];

const chartLayouts = [
  { id: 2, label: "2 Charts", cols: "grid-cols-2" },
  { id: 3, label: "3 Charts", cols: "grid-cols-3" },
  { id: 4, label: "4 Charts", cols: "grid-cols-2" },
];

export function MultiChart({ rules, strategies }: MultiChartProps) {
  const [layout, setLayout] = useState(2);
  const [charts, setCharts] = useState<{ id: number; symbol: string; timeframe: string }[]>([
    { id: 1, symbol: "EURUSD", timeframe: "60" },
    { id: 2, symbol: "EURUSD", timeframe: "15" },
  ]);

  const handleLayoutChange = (newLayout: number) => {
    setLayout(newLayout);
    setCharts(Array.from({ length: newLayout }, (_, i) => ({
      id: i + 1,
      symbol: charts[i]?.symbol || "EURUSD",
      timeframe: charts[i]?.timeframe || (i === 0 ? "60" : "15"),
    })));
  };

  useEffect(() => {
    charts.forEach((chart) => {
      const container = document.getElementById(`multi-chart-${chart.id}`);
      if (!container || container.children.length > 0) return;

      const script = document.createElement("script");
      script.src = "https://s3.tradingview.com/tv.js";
      script.async = true;
      script.onload = () => {
        const TradingView = (window as any).TradingView;
        if (TradingView) {
          const symbol = chart.symbol === "XAUUSD" ? `TVC:${chart.symbol}` : `FX:${chart.symbol}`;
          new TradingView.widget({
            container_id: `multi-chart-${chart.id}`,
            symbol,
            interval: chart.timeframe,
            timezone: "Etc/UTC",
            theme: "dark",
            style: "1",
            locale: "en",
            toolbar_bg: "#1f1f1f",
            enable_publishing: false,
            allow_symbol_change: true,
            hide_side_toolbar: true,
            width: "100%",
            height: "100%",
          });
        }
      };
      container.appendChild(script);
    });
  }, [charts]);

  const updateChart = (id: number, key: "symbol" | "timeframe", value: string) => {
    setCharts(charts.map((c) => (c.id === id ? { ...c, [key]: value } : c)));
    const container = document.getElementById(`multi-chart-${id}`);
    if (container) container.innerHTML = "";
  };

  const colorMap: Record<string, string> = {
    blue: "bg-blue-100 text-blue-800",
    green: "bg-green-100 text-green-800",
    amber: "bg-amber-100 text-amber-800",
    purple: "bg-purple-100 text-purple-800",
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col bg-gray-900">
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-300">Layout:</span>
          <div className="flex gap-1">
            {chartLayouts.map((l) => (
              <button
                key={l.id}
                onClick={() => handleLayoutChange(l.id)}
                className={`px-3 py-1 text-xs font-medium rounded ${
                  layout === l.id ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="text-xs text-gray-500">
          Use TradingView&apos;s built-in tools to change symbols and timeframes
        </div>
      </div>

      <div className="flex-1 flex">
        <div className={`flex-1 grid ${layout === 4 ? "grid-cols-2 grid-rows-2" : layout === 3 ? "grid-cols-3" : "grid-cols-2"} gap-1 p-1`}>
          {charts.map((chart) => (
            <div key={chart.id} className="relative bg-gray-900 min-h-0">
              <div className="absolute top-1 left-1 z-10 flex gap-1">
                <select
                  value={chart.symbol}
                  onChange={(e) => updateChart(chart.id, "symbol", e.target.value)}
                  className="px-2 py-1 text-xs bg-gray-800 text-white border border-gray-700 rounded"
                >
                  {symbols.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
                <select
                  value={chart.timeframe}
                  onChange={(e) => updateChart(chart.id, "timeframe", e.target.value)}
                  className="px-2 py-1 text-xs bg-gray-800 text-white border border-gray-700 rounded"
                >
                  {timeframes.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div id={`multi-chart-${chart.id}`} className="w-full h-full" />
            </div>
          ))}
        </div>

        {(rules.length > 0 || strategies.length > 0) && (
          <div className="w-56 bg-gray-800 border-l border-gray-700 overflow-y-auto">
            {strategies.length > 0 && (
              <div className="p-3 border-b border-gray-700">
                <h3 className="text-xs font-semibold text-white mb-2">💡 Strategies</h3>
                <div className="space-y-2">
                  {strategies.slice(0, 4).map((strategy) => (
                    <div key={strategy.id} className={`p-2 rounded ${colorMap[strategy.color] || "bg-gray-100"}`}>
                      <div className="font-medium text-xs">{strategy.title}</div>
                      <div className="text-xs opacity-80">{strategy.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {rules.length > 0 && (
              <div className="p-3">
                <h3 className="text-xs font-semibold text-white mb-2">📋 Rules</h3>
                <div className="space-y-1">
                  {rules.slice(0, 5).map((rule) => (
                    <div key={rule.id} className="text-xs text-gray-300 p-1 bg-gray-700 rounded">
                      {rule.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
