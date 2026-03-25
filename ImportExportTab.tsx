"use client";

import { useRef, useState } from "react";
import type { Trade, TradingRule, Strategy, TradingAccount } from "@/app/page";

interface ImportExportTabProps {
  trades: Trade[];
  rules: TradingRule[];
  strategies: Strategy[];
  accounts: TradingAccount[];
  onImport: (data: { trades: Trade[]; rules: TradingRule[]; strategies: Strategy[]; accounts: TradingAccount[]; nextTradeId: number; nextRuleId: number; nextStrategyId: number; nextAccountId: number }) => void;
}

export function ImportExportTab({ trades, rules, strategies, accounts, onImport }: ImportExportTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

  const exportJSON = () => {
    const data = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      trades,
      rules,
      strategies,
      accounts,
      nextTradeId: Math.max(0, ...trades.map(t => t.id)) + 1,
      nextRuleId: Math.max(0, ...rules.map(r => r.id)) + 1,
      nextStrategyId: Math.max(0, ...strategies.map(s => s.id)) + 1,
      nextAccountId: Math.max(0, ...accounts.map(a => a.id)) + 1,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trading-journal-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportTradesCSV = () => {
    const headers = ["Date", "Pair", "Type", "P/L", "Session", "Profit", "Strategy", "Entry Time", "Exit Time", "R:R", "Notes", "Mood"];
    const rows = trades.map(t => [
      t.date,
      t.pair,
      t.type,
      t.pnl,
      t.session,
      t.profit ? "Yes" : "No",
      t.strategyId || "",
      t.entryTime || "",
      t.exitTime || "",
      t.rrCaptured || "",
      t.notes || "",
      t.mood || "",
    ]);
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trades-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        if (!data.trades || !data.rules || !data.strategies) {
          throw new Error("Invalid backup file format");
        }

        onImport({
          trades: data.trades || [],
          rules: data.rules || [],
          strategies: data.strategies || [],
          accounts: data.accounts || [],
          nextTradeId: data.nextTradeId || 1,
          nextRuleId: data.nextRuleId || 1,
          nextStrategyId: data.nextStrategyId || 1,
          nextAccountId: data.nextAccountId || 1,
        });

        setImportStatus("success");
        setStatusMessage("Data imported successfully!");
        setTimeout(() => setImportStatus("idle"), 3000);
      } catch (err) {
        setImportStatus("error");
        setStatusMessage("Failed to import: Invalid file format");
        setTimeout(() => setImportStatus("idle"), 3000);
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Import / Export Data</h2>

      {importStatus !== "idle" && (
        <div className={`mb-4 p-3 rounded ${importStatus === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
          {statusMessage}
        </div>
      )}

      <div className="space-y-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h3 className="font-semibold mb-3">Export</h3>
          <div className="flex gap-3">
            <button
              onClick={exportJSON}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Export JSON (Full Backup)
            </button>
            <button
              onClick={exportTradesCSV}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
            >
              Export Trades (CSV)
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            JSON: All data (trades, rules, strategies, accounts) • CSV: Trades only for spreadsheet analysis
          </p>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h3 className="font-semibold mb-3">Import</h3>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-purple-600 file:text-white hover:file:bg-purple-700"
          />
          <p className="text-sm text-gray-500 mt-2">
            Import from a previously exported JSON backup file. This will replace all current data.
          </p>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h3 className="font-semibold mb-2">Data Summary</h3>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{trades.length}</div>
              <div className="text-sm text-gray-500">Trades</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{rules.length}</div>
              <div className="text-sm text-gray-500">Rules</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{strategies.length}</div>
              <div className="text-sm text-gray-500">Strategies</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-amber-600">{accounts.length}</div>
              <div className="text-sm text-gray-500">Accounts</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
