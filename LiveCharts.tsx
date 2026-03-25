"use client";

import { useState, useEffect, useRef } from "react";
import type { TradingRule, Strategy } from "@/app/page";

interface LiveChartsProps {
  rules: TradingRule[];
  strategies: Strategy[];
}

export function LiveCharts({ rules, strategies }: LiveChartsProps) {
  const [showPanel, setShowPanel] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [expandedStrategy, setExpandedStrategy] = useState<number | null>(null);
  const [confluenceStates, setConfluenceStates] = useState<Record<string, "none" | "x" | "tick">>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const toggleConfluence = (strategyId: number, confluenceIndex: number) => {
    const key = `${strategyId}-${confluenceIndex}`;
    setConfluenceStates((prev) => ({
      ...prev,
      [key]: prev[key] === "none" ? "x" : prev[key] === "x" ? "tick" : "none",
    }));
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    container.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;
    script.onload = () => {
      const TradingView = (window as any).TradingView;
      if (TradingView) {
        new TradingView.widget({
          container_id: "tv-chart-container",
          symbol: "FX:EURUSD",
          interval: "60",
          timezone: "Etc/UTC",
          theme: "dark",
          style: "1",
          locale: "en",
          toolbar_bg: "#1f1f1f",
          enable_publishing: false,
          allow_symbol_change: true,
          hide_side_toolbar: false,
          width: "100%",
          height: "100%",
        });
      }
    };
    container.appendChild(script);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!wrapperRef.current) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await wrapperRef.current.requestFullscreen();
    }
  };

  const colorMap: Record<string, string> = {
    blue: "bg-blue-600",
    green: "bg-green-600",
    amber: "bg-amber-600",
    purple: "bg-purple-600",
  };

  const lightColorMap: Record<string, string> = {
    blue: "bg-blue-50",
    green: "bg-green-50",
    amber: "bg-amber-50",
    purple: "bg-purple-50",
  };

  return (
    <div ref={wrapperRef} className="flex h-[calc(100vh-80px)] bg-gray-900">
      <div className="flex-1 min-h-0 relative">
        <button
          onClick={toggleFullscreen}
          className="absolute top-2 left-2 z-10 px-2 py-1 text-xs font-medium rounded bg-gray-700 text-white hover:bg-gray-600"
        >
          {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
        </button>
        {!showPanel && (
          <button
            onClick={() => setShowPanel(true)}
            className="absolute top-2 left-24 z-10 px-2 py-1 text-xs font-medium rounded bg-gray-700 text-white hover:bg-gray-600"
          >
            Show Panel
          </button>
        )}
        <div id="tv-chart-container" ref={containerRef} className="w-full h-full" />
      </div>
      {showPanel && (
        <div className="w-72 bg-gray-800 border-l border-gray-700 overflow-y-auto flex-shrink-0">
          <div className="p-2 border-b border-gray-700 flex justify-between items-center">
            <button
              onClick={() => setShowPanel(false)}
              className="px-2 py-1 text-xs font-medium rounded bg-gray-600 text-white hover:bg-gray-500"
            >
              ✕
            </button>
          </div>
          {strategies.length > 0 && (
            <div className="border-b border-gray-700">
              <div className="p-3 pb-1">
                <h3 className="text-sm font-semibold text-white">💡 Strategies</h3>
              </div>
              <div className="px-3 pb-3 space-y-1">
                {strategies.map((strategy) => (
                  <div key={strategy.id}>
                    {expandedStrategy === strategy.id ? (
                      <div className={`p-3 rounded-lg ${lightColorMap[strategy.color] || "bg-gray-100"}`}>
                        <div className="flex justify-between items-start mb-2">
                          <div className={`w-3 h-3 rounded-full ${colorMap[strategy.color] || "bg-gray-500"}`} />
                          <button
                            onClick={() => setExpandedStrategy(null)}
                            className="text-xs text-gray-500 hover:text-gray-700"
                          >
                            ✕
                          </button>
                        </div>
                        <div className="font-medium text-sm text-gray-900">{strategy.title}</div>
                        <div className="text-xs text-gray-600 mt-1">{strategy.description}</div>
                        {strategy.confluences.length > 0 && (
                          <div className="mt-2">
                            <div className="text-xs font-medium text-gray-700 mb-1">Confluences:</div>
                            <div className="flex flex-wrap gap-1">
                              {strategy.confluences.map((c, i) => {
                                const key = `${strategy.id}-${i}`;
                                const state = confluenceStates[key] || "none";
                                return (
                                  <button
                                    key={i}
                                    onClick={() => toggleConfluence(strategy.id, i)}
                                    className={`text-xs px-2 py-0.5 rounded border transition-colors flex items-center gap-1 ${
                                      state === "tick"
                                        ? "bg-green-500 border-green-600 text-white"
                                        : state === "x"
                                        ? "bg-red-500 border-red-600 text-white"
                                        : "bg-white/70 border-gray-300 text-gray-700"
                                    }`}
                                  >
                                    {state === "tick" ? "✓" : state === "x" ? "✕" : ""} {c}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => setExpandedStrategy(strategy.id)}
                        className="w-full flex items-center gap-2 p-2 rounded hover:bg-gray-700 text-left"
                      >
                        <div className={`w-2 h-2 rounded-full ${colorMap[strategy.color] || "bg-gray-500"}`} />
                        <span className="text-sm text-gray-200 flex-1">{strategy.title}</span>
                        <span className="text-xs text-gray-500">View</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          {rules.length > 0 && (
            <div className="p-3">
              <h3 className="text-sm font-semibold text-white mb-2">📋 Rules</h3>
              <div className="space-y-1">
                {rules.map((rule) => (
                  <div key={rule.id} className="text-xs text-gray-300 p-2 bg-gray-700/50 rounded">
                    {rule.text}
                  </div>
                ))}
              </div>
            </div>
          )}
          {rules.length === 0 && strategies.length === 0 && (
            <div className="p-4 text-center text-gray-500 text-sm">
              No rules or strategies added yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
