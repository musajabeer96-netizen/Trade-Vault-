"use client";

import { useState } from "react";
import type { Trade, Strategy } from "@/app/page";

interface TradeTableProps {
  trades: Trade[];
  onAddTrade: (trade: Omit<Trade, "id">) => void;
  onDeleteTrade: (id: number) => void;
  strategies: Strategy[];
}

const sessions = ["New York", "London", "Tokyo", "Sydney"];

export function TradeTable({ trades, onAddTrade, onDeleteTrade, strategies }: TradeTableProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    date: "",
    pair: "",
    type: "",
    pnl: "",
    session: "New York",
    strategyId: "",
    entryTime: "",
    exitTime: "",
    rrCaptured: "",
    notes: "",
    mood: "" as "" | "great" | "good" | "neutral" | "bad" | "terrible",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pnlValue = parseFloat(formData.pnl);
    const profit = pnlValue >= 0;
    
    onAddTrade({
      date: formData.date,
      pair: formData.pair,
      type: formData.type,
      pnl: `${profit ? "+" : ""}$${Math.abs(pnlValue).toFixed(2)}`,
      session: formData.session,
      profit,
      strategyId: formData.strategyId ? parseInt(formData.strategyId) : undefined,
      entryTime: formData.entryTime || undefined,
      exitTime: formData.exitTime || undefined,
      rrCaptured: formData.rrCaptured ? parseFloat(formData.rrCaptured) : undefined,
      notes: formData.notes || undefined,
      mood: formData.mood as "great" | "good" | "neutral" | "bad" | "terrible" | undefined,
    });
    
    setFormData({ date: "", pair: "", type: "", pnl: "", session: "New York", strategyId: "", entryTime: "", exitTime: "", rrCaptured: "", notes: "", mood: "" });
    setShowForm(false);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex items-center gap-2">
        <span className="text-xl">📋</span>
        <h2 className="text-lg font-semibold text-gray-800">Trade Journal</h2>
      </div>
      
      {showForm && (
        <form onSubmit={handleSubmit} className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-11 gap-3">
            <input
              type="text"
              placeholder="Date (MM/DD)"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              required
            />
            <input
              type="text"
              placeholder="Pair (e.g. EUR/USD)"
              value={formData.pair}
              onChange={(e) => setFormData({ ...formData, pair: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              placeholder="Type (Long/Short)"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="Profit/Loss ($)"
              value={formData.pnl}
              onChange={(e) => setFormData({ ...formData, pnl: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              required
            />
            <select
              value={formData.session}
              onChange={(e) => setFormData({ ...formData, session: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            >
              {sessions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={formData.strategyId}
              onChange={(e) => setFormData({ ...formData, strategyId: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">Strategy</option>
              {strategies.map((s) => (
                <option key={s.id} value={s.id}>{s.title}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Entry (HH:MM)"
              value={formData.entryTime}
              onChange={(e) => setFormData({ ...formData, entryTime: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              placeholder="Exit (HH:MM)"
              value={formData.exitTime}
              onChange={(e) => setFormData({ ...formData, exitTime: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="R:R"
              value={formData.rrCaptured}
              onChange={(e) => setFormData({ ...formData, rrCaptured: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              placeholder="Notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 col-span-2"
            />
            <select
              value={formData.mood}
              onChange={(e) => setFormData({ ...formData, mood: e.target.value as any })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">Mood</option>
              <option value="great">😄 Great</option>
              <option value="good">🙂 Good</option>
              <option value="neutral">😐 Neutral</option>
              <option value="bad">😔 Bad</option>
              <option value="terrible">😩 Terrible</option>
            </select>
          </div>
          <div className="flex gap-2 mt-3">
            <button
              type="submit"
              className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-2 bg-gray-400 hover:bg-gray-500 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Pair</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Profit / Loss</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Session</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Strategy</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Time</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">R:R</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Notes</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {trades.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-8 text-center text-gray-500">
                  No trades yet. Click &quot;Add New Trade&quot; to log your first trade.
                </td>
              </tr>
            ) : (
              trades.map((trade) => {
                const strategy = strategies.find(s => s.id === trade.strategyId);
                let holdingTime = "";
                if (trade.entryTime && trade.exitTime) {
                  const [eH, eM] = trade.entryTime.split(":").map(Number);
                  const [xH, xM] = trade.exitTime.split(":").map(Number);
                  const mins = (xH * 60 + xM) - (eH * 60 + eM);
                  if (mins > 0) {
                    const hours = Math.floor(mins / 60);
                    const m = mins % 60;
                    holdingTime = hours > 0 ? `${hours}h ${m}m` : `${m}m`;
                  }
                }
                return (
                  <tr key={trade.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-700">{trade.date}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{trade.pair}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{trade.type}</td>
                    <td className={`px-4 py-3 text-sm font-semibold ${trade.profit ? "text-green-600" : "text-red-600"}`}>
                      {trade.pnl}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{trade.session}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{strategy?.title || "-"}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{holdingTime || "-"}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{trade.rrCaptured ? `${trade.rrCaptured.toFixed(1)}R` : "-"}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">{trade.notes || "-"}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => onDeleteTrade(trade.id)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm transition-colors"
        >
          {showForm ? "Cancel" : "+ Add New Trade"}
        </button>
      </div>
    </div>
  );
}
