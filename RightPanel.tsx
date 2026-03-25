"use client";

import { useState } from "react";

export function RightPanel() {
  const [quickView, setQuickView] = useState("both");
  const [showRules, setShowRules] = useState(true);
  const [showStrategies, setShowStrategies] = useState(true);

  return (
    <aside className="w-72 min-h-screen bg-white border-l border-gray-200 p-4 flex flex-col gap-6">
      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span>👁️</span> Quick View
        </h3>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="radio"
              name="quickView"
              checked={quickView === "rules"}
              onChange={() => setQuickView("rules")}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700">Show Trading Rules</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="radio"
              name="quickView"
              checked={quickView === "strategies"}
              onChange={() => setQuickView("strategies")}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700">Show Strategies</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="radio"
              name="quickView"
              checked={quickView === "both"}
              onChange={() => setQuickView("both")}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700">Show Both</span>
          </label>
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span>🔧</span> Analysis Tools
        </h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={showRules}
              onChange={(e) => setShowRules(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">Show Trading Rules</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={showStrategies}
              onChange={(e) => setShowStrategies(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <span className="text-sm text-gray-700">Show Strategies</span>
          </label>
        </div>
        <p className="text-xs text-gray-500 mt-4 leading-relaxed">
          Choose from the quick view options above to display your trading rules or strategies while journaling.
        </p>
      </div>

      {(showRules || showStrategies) && (
        <div className="flex-1 overflow-auto">
          {showRules && (
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-4">
              <h4 className="text-sm font-semibold text-blue-900 mb-2">📋 Trading Rules</h4>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• Never risk more than 2% per trade</li>
                <li>• Wait for confirmation before entry</li>
                <li>• Stick to the daily loss limit</li>
                <li>• No trading during news events</li>
              </ul>
            </div>
          )}
          {showStrategies && (
            <div className="bg-amber-50 rounded-xl p-4 border border-amber-200">
              <h4 className="text-sm font-semibold text-amber-900 mb-2">💡 Strategies</h4>
              <ul className="text-xs text-amber-800 space-y-1">
                <li>• SMC - Smart Money Concepts</li>
                <li>• Breakout Trading</li>
                <li>• Scalping (5-15 min)</li>
                <li>• Trend Following</li>
              </ul>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
