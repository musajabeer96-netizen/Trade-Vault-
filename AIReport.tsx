"use client";

import { useState, useMemo, useRef } from "react";
import type { Trade, TradingRule, Strategy, TradingAccount } from "@/app/page";

interface AIReportProps {
  trades: Trade[];
  rules: TradingRule[];
  strategies: Strategy[];
  accounts: TradingAccount[];
  selectedAccountId: number | null;
  onUpdateAccountBalance: (id: number, balance: number) => void;
}

type TimePeriod = "weekly" | "monthly" | "yearly";

type RangeData = {
  start: Date;
  end: Date;
  label: string;
};

export function AIReport({ trades, rules, strategies, accounts, selectedAccountId, onUpdateAccountBalance }: AIReportProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("weekly");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [monthlyGoal, setMonthlyGoal] = useState(2000);
  const [growthMonths, setGrowthMonths] = useState(12);
  const [showGrowthProjection, setShowGrowthProjection] = useState(false);
  const [showWeeklyReview, setShowWeeklyReview] = useState(false);
  const csvRef = useRef<HTMLAnchorElement>(null);

  const currentAccount = accounts.find(a => a.id === selectedAccountId) || accounts[0];
  const accountTrades = trades.filter(t => !selectedAccountId || t.accountId === selectedAccountId || !t.accountId);

  const ranges = useMemo(() => {
    const result: RangeData[] = [];
    const today = new Date();
    const currentYear = today.getFullYear();

    if (selectedPeriod === "weekly") {
      for (let i = 0; i < 12; i++) {
        const end = new Date(today);
        end.setDate(today.getDate() - (i * 7) - (today.getDay() === 0 ? 7 : today.getDay()) + 6);
        const start = new Date(end);
        start.setDate(end.getDate() - 6);
        const startMonth = start.toLocaleString("default", { month: "short" });
        const endMonth = end.toLocaleString("default", { month: "short" });
        const label = startMonth === endMonth
          ? `${startMonth} ${start.getDate()} - ${end.getDate()}, ${end.getFullYear()}`
          : `${startMonth} ${start.getDate()} - ${endMonth} ${end.getDate()}, ${end.getFullYear()}`;
        result.push({ start, end, label });
      }
    } else if (selectedPeriod === "monthly") {
      for (let i = 0; i < 12; i++) {
        const date = new Date(currentYear, today.getMonth() - i, 1);
        const start = new Date(date.getFullYear(), date.getMonth(), 1);
        const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        const label = start.toLocaleString("default", { month: "long", year: "numeric" });
        result.push({ start, end, label });
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const year = currentYear - i;
        const start = new Date(year, 0, 1);
        const end = new Date(year, 11, 31);
        result.push({ start, end, label: `${year}` });
      }
    }
    return result;
  }, [selectedPeriod]);

  const periodData = useMemo(() => {
    const range = ranges[selectedIndex];
    const currentYear = new Date().getFullYear();

    const filteredTrades = accountTrades.filter((t) => {
      const parts = t.date.split("/");
      if (parts.length !== 2) return false;
      const [month, day] = parts.map(Number);
      if (isNaN(month) || isNaN(day)) return false;
      const tradeDate = new Date(currentYear, month - 1, day);
      return tradeDate >= range.start && tradeDate <= range.end;
    });

    if (filteredTrades.length === 0) return null;

    const wins = filteredTrades.filter((t) => t.profit);
    const losses = filteredTrades.filter((t) => !t.profit);
    const breakeven = filteredTrades.filter((t) => t.pnl.replace(/[+$]/g, "") === "0" || t.pnl === "$0");
    const winRate = (wins.length / filteredTrades.length) * 100;

    const totalPnl = filteredTrades.reduce((sum, t) => sum + parseFloat(t.pnl.replace(/[+$]/g, "")), 0);
    const avgWin = wins.length > 0 ? wins.reduce((s, t) => s + parseFloat(t.pnl.replace(/[+$]/g, "")), 0) / wins.length : 0;
    const avgLoss = losses.length > 0 ? losses.reduce((s, t) => s + Math.abs(parseFloat(t.pnl.replace(/[+$]/g, ""))), 0) / losses.length : 0;
    const rrRatio = avgLoss > 0 ? avgWin / avgLoss : 0;
    const expectancy = (winRate / 100) * avgWin - ((100 - winRate) / 100) * avgLoss;

    const sessionStats: Record<string, { trades: number; pnl: number; wins: number }> = {};
    filteredTrades.forEach((t) => {
      if (!sessionStats[t.session]) sessionStats[t.session] = { trades: 0, pnl: 0, wins: 0 };
      sessionStats[t.session].trades++;
      sessionStats[t.session].pnl += parseFloat(t.pnl.replace(/[+$]/g, ""));
      if (t.profit) sessionStats[t.session].wins++;
    });

    const pairStats: Record<string, { trades: number; pnl: number; wins: number }> = {};
    filteredTrades.forEach((t) => {
      if (!pairStats[t.pair]) pairStats[t.pair] = { trades: 0, pnl: 0, wins: 0 };
      pairStats[t.pair].trades++;
      pairStats[t.pair].pnl += parseFloat(t.pnl.replace(/[+$]/g, ""));
      if (t.profit) pairStats[t.pair].wins++;
    });

    const typeStats: Record<string, { trades: number; pnl: number; wins: number }> = {};
    filteredTrades.forEach((t) => {
      const type = t.type || "Unknown";
      if (!typeStats[type]) typeStats[type] = { trades: 0, pnl: 0, wins: 0 };
      typeStats[type].trades++;
      typeStats[type].pnl += parseFloat(t.pnl.replace(/[+$]/g, ""));
      if (t.profit) typeStats[type].wins++;
    });

    const strategyStats: Record<string, { trades: number; pnl: number; wins: number }> = {};
    filteredTrades.forEach((t) => {
      const stratId = t.strategyId;
      const stratName = stratId ? strategies.find((s) => s.id === stratId)?.title || "Unknown" : "No Strategy";
      if (!strategyStats[stratName]) strategyStats[stratName] = { trades: 0, pnl: 0, wins: 0 };
      strategyStats[stratName].trades++;
      strategyStats[stratName].pnl += parseFloat(t.pnl.replace(/[+$]/g, ""));
      if (t.profit) strategyStats[stratName].wins++;
    });

    const hourStats: Record<string, { trades: number; pnl: number; wins: number }> = {};
    filteredTrades.forEach((t) => {
      if (!t.entryTime) return;
      const hour = t.entryTime.split(":")[0] + ":00";
      if (!hourStats[hour]) hourStats[hour] = { trades: 0, pnl: 0, wins: 0 };
      hourStats[hour].trades++;
      hourStats[hour].pnl += parseFloat(t.pnl.replace(/[+$]/g, ""));
      if (t.profit) hourStats[hour].wins++;
    });

    const rrTiers: Record<string, { trades: number; pnl: number; wins: number }> = {
      "< 0.5R": { trades: 0, pnl: 0, wins: 0 },
      "0.5-1R": { trades: 0, pnl: 0, wins: 0 },
      "1-2R": { trades: 0, pnl: 0, wins: 0 },
      "2-3R": { trades: 0, pnl: 0, wins: 0 },
      "> 3R": { trades: 0, pnl: 0, wins: 0 },
    };
    filteredTrades.forEach((t) => {
      const rr = t.rrCaptured || 0;
      let tier = "";
      if (rr < 0.5) tier = "< 0.5R";
      else if (rr < 1) tier = "0.5-1R";
      else if (rr < 2) tier = "1-2R";
      else if (rr < 3) tier = "2-3R";
      else tier = "> 3R";
      rrTiers[tier].trades++;
      rrTiers[tier].pnl += parseFloat(t.pnl.replace(/[+$]/g, ""));
      if (t.profit) rrTiers[tier].wins++;
    });

    const dayStats: Record<string, { trades: number; pnl: number; wins: number }> = {};
    filteredTrades.forEach((t) => {
      const parts = t.date.split("/");
      if (parts.length !== 2) return;
      const [month, day] = parts.map(Number);
      if (isNaN(month) || isNaN(day)) return;
      const tradeDate = new Date(currentYear, month - 1, day);
      const dayName = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][tradeDate.getDay()];
      if (!dayStats[dayName]) dayStats[dayName] = { trades: 0, pnl: 0, wins: 0 };
      dayStats[dayName].trades++;
      dayStats[dayName].pnl += parseFloat(t.pnl.replace(/[+$]/g, ""));
      if (t.profit) dayStats[dayName].wins++;
    });

    let maxConsecutiveWins = 0;
    let maxConsecutiveLosses = 0;
    let currentStreak = 0;
    let currentStreakType: "win" | "loss" | null = null;
    filteredTrades.forEach((t) => {
      if (t.profit) {
        if (currentStreakType === "win") currentStreak++;
        else { currentStreak = 1; currentStreakType = "win"; }
        maxConsecutiveWins = Math.max(maxConsecutiveWins, currentStreak);
      } else {
        if (currentStreakType === "loss") currentStreak++;
        else { currentStreak = 1; currentStreakType = "loss"; }
        maxConsecutiveLosses = Math.max(maxConsecutiveLosses, currentStreak);
      }
    });

    let emotionalTrades = 0;
    let streak = 0;
    filteredTrades.forEach((t) => {
      if (!t.profit) streak++;
      else streak = 0;
      if (streak >= 3) emotionalTrades++;
    });

    const pnlValues = filteredTrades.map((t) => parseFloat(t.pnl.replace(/[+$]/g, "")));
    const pnlDistribution = { small: 0, medium: 0, large: 0 };
    pnlValues.forEach((p) => {
      if (Math.abs(p) < 100) pnlDistribution.small++;
      else if (Math.abs(p) < 500) pnlDistribution.medium++;
      else pnlDistribution.large++;
    });

    const cumulativePnl: number[] = [];
    let running = 0;
    filteredTrades.forEach((t) => {
      running += parseFloat(t.pnl.replace(/[+$]/g, ""));
      cumulativePnl.push(running);
    });
    const peak = cumulativePnl.reduce((p, v) => Math.max(p, v), -Infinity);
    const drawdown = peak > 0 ? peak - Math.min(...cumulativePnl) : 0;
    const profitFactor = avgLoss > 0 ? (avgWin * wins.length) / (avgLoss * losses.length) : wins.length > 0 ? 999 : 0;

    const qualityScore = Math.min(100,
      (winRate * 0.25) +
      (Math.min(rrRatio, 3) * 15) +
      (profitFactor >= 1.5 ? 25 : profitFactor >= 1 ? 15 : 5) +
      (maxConsecutiveLosses <= 2 ? 15 : maxConsecutiveLosses <= 4 ? 10 : 0) +
      (emotionalTrades === 0 ? 20 : Math.max(0, 20 - emotionalTrades * 5))
    );

    const benchmarkReturn = selectedPeriod === "yearly" ? 1000 : selectedPeriod === "monthly" ? 100 : 25;
    const benchmarkDiff = totalPnl - benchmarkReturn;

    let monthlyPnl = 0;
    if (selectedPeriod === "monthly") {
      const monthTrades = accountTrades.filter((t) => {
        const parts = t.date.split("/");
        if (parts.length !== 2) return false;
        const [month] = parts.map(Number);
        return month === range.start.getMonth() + 1;
      });
      monthlyPnl = monthTrades.reduce((s, t) => s + parseFloat(t.pnl.replace(/[+$]/g, "")), 0);
    }

    const monthPnl: Record<string, number> = {};
    accountTrades.forEach((t) => {
      const parts = t.date.split("/");
      if (parts.length !== 2) return;
      const [month] = parts.map(Number);
      if (isNaN(month)) return;
      const key = `${currentYear}-${month}`;
      monthPnl[key] = (monthPnl[key] || 0) + parseFloat(t.pnl.replace(/[+$]/g, ""));
    });

    return {
      totalTrades: filteredTrades.length,
      wins: wins.length,
      losses: losses.length,
      breakeven: breakeven.length,
      winRate,
      totalPnl,
      avgWin,
      avgLoss,
      rrRatio,
      expectancy,
      profitFactor,
      sessionStats,
      pairStats,
      typeStats,
      strategyStats,
      hourStats,
      rrTiers,
      dayStats,
      maxConsecutiveWins,
      maxConsecutiveLosses,
      emotionalTrades,
      pnlDistribution,
      drawdown,
      qualityScore,
      benchmarkDiff,
      monthlyPnl,
      monthPnl,
      moodStats: {
        great: filteredTrades.filter(t => t.mood === "great").length,
        good: filteredTrades.filter(t => t.mood === "good").length,
        neutral: filteredTrades.filter(t => t.mood === "neutral").length,
        bad: filteredTrades.filter(t => t.mood === "bad").length,
        terrible: filteredTrades.filter(t => t.mood === "terrible").length,
      },
      weeklyReview: generateWeeklyReviewText(filteredTrades, wins, losses, totalPnl, winRate, avgWin, avgLoss),
    };
  }, [trades, ranges, selectedIndex, strategies, selectedPeriod, accountTrades]);

  const generateWeeklyReviewText = (filteredTrades: Trade[], wins: Trade[], losses: Trade[], totalPnl: number, winRate: number, avgWin: number, avgLoss: number) => {
    const lines: string[] = [];
    const period = selectedPeriod === "weekly" ? "This week" : selectedPeriod === "monthly" ? "This month" : "This year";
    
    lines.push(`## ${period} Trading Performance Review`);
    lines.push("");
    
    lines.push(`**Overall Results:**`);
    lines.push(`- Total P/L: ${totalPnl >= 0 ? "+" : ""}$${totalPnl.toFixed(0)}`);
    lines.push(`- Win Rate: ${winRate.toFixed(1)}% (${wins.length} wins, ${losses.length} losses)`);
    lines.push(`- Average Win: $${avgWin.toFixed(0)} | Average Loss: $${avgLoss.toFixed(0)}`);
    lines.push("");

    if (totalPnl > 0) {
      lines.push(`**Positive Highlights:**`);
      if (winRate >= 60) lines.push(`- Excellent win rate of ${winRate.toFixed(1)}%`);
      if (wins.length > losses.length) lines.push("- More winning trades than losing trades");
      if (wins.length > 0) {
        const bestWin = Math.max(...wins.map(t => parseFloat(t.pnl.replace(/[+$]/g, ""))));
        lines.push(`- Best single trade: +$${bestWin.toFixed(0)}`);
      }
    } else {
      lines.push(`**Areas for Improvement:**`);
      if (winRate < 50) lines.push("- Focus on entry timing and setup confirmation");
      if (avgWin < Math.abs(avgLoss)) lines.push("- Consider letting winners run longer to improve R:R");
      lines.push("- Review losing trades for common mistakes");
    }
    lines.push("");

    lines.push(`**Key Takeaways:**`);
    const tradesWithNotes = filteredTrades.filter(t => t.notes);
    if (tradesWithNotes.length > 0) {
      lines.push(`- ${tradesWithNotes.length} trades had notes for review`);
    } else {
      lines.push("- Add notes to trades for better future analysis");
    }
    lines.push("- Stick to your trading plan and rules");
    lines.push("- Maintain discipline regardless of outcome");

    return lines.join("\n");
  };

  const generateInsights = (data: NonNullable<typeof periodData>) => {
    const insights: string[] = [];

    if (data.winRate >= 60) insights.push(`Excellent win rate of ${data.winRate.toFixed(1)}%`);
    else if (data.winRate < 40) insights.push(`Win rate of ${data.winRate.toFixed(1)}% needs improvement`);

    if (data.rrRatio >= 2) insights.push(`Outstanding R:R ratio of ${data.rrRatio.toFixed(2)}`);
    else if (data.rrRatio < 1) insights.push(`R:R below 1 - losses exceed wins`);

    if (data.totalPnl > 0) insights.push(`Profitable period! +$${data.totalPnl.toFixed(0)}`);
    else insights.push(`Loss of $${Math.abs(data.totalPnl).toFixed(0)}`);

    const bestSession = Object.entries(data.sessionStats).sort((a, b) => b[1].pnl - a[1].pnl)[0];
    if (bestSession && bestSession[1].pnl > 0) insights.push(`${bestSession[0]} session best ($${bestSession[1].pnl.toFixed(0)})`);

    const bestPair = Object.entries(data.pairStats).sort((a, b) => b[1].pnl - a[1].pnl)[0];
    if (bestPair && bestPair[1].pnl > 0) insights.push(`${bestPair[0]} most profitable pair`);

    const bestStrat = Object.entries(data.strategyStats).sort((a, b) => b[1].pnl - a[1].pnl)[0];
    if (bestStrat && bestStrat[1].pnl > 0) insights.push(`${bestStrat[0]} strategy performed best`);

    if (data.maxConsecutiveLosses >= 3) insights.push(`${data.maxConsecutiveLosses} losses in a row - avoid revenge trading`);
    if (data.emotionalTrades > 0) insights.push(`${data.emotionalTrades} trades taken after 3+ consecutive losses`);

    if (data.qualityScore >= 80) insights.push(`Trade quality score: ${data.qualityScore.toFixed(0)}/100 - Excellent`);
    else if (data.qualityScore >= 60) insights.push(`Trade quality score: ${data.qualityScore.toFixed(0)}/100 - Good`);
    else insights.push(`Trade quality score: ${data.qualityScore.toFixed(0)}/100 - Needs work`);

    if (data.benchmarkDiff > 0) insights.push(`Beat benchmark by $${data.benchmarkDiff.toFixed(0)}`);
    else insights.push(`Underperformed benchmark by $${Math.abs(data.benchmarkDiff).toFixed(0)}`);

    return insights;
  };

  const exportCSV = () => {
    if (!periodData) return;
    const headers = ["Date", "Pair", "Type", "P/L", "Session", "Strategy", "R:R", "Notes"];
    const rows = accountTrades.map((t) => [
      t.date,
      t.pair,
      t.type,
      t.pnl,
      t.session,
      t.strategyId ? strategies.find((s) => s.id === t.strategyId)?.title || "" : "",
      t.rrCaptured?.toString() || "",
      t.notes || "",
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    if (csvRef.current) {
      csvRef.current.href = url;
      csvRef.current.download = `trading-report-${selectedPeriod}-${selectedIndex}.csv`;
      csvRef.current.click();
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <span className="text-2xl">🤖</span> AI Trading Analysis
          </h2>
          <button onClick={exportCSV} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg">
            Export CSV
          </button>
          <a ref={csvRef} className="hidden" />
        </div>

        <div className="flex items-center gap-2 mb-4">
          {(["weekly", "monthly", "yearly"] as TimePeriod[]).map((p) => (
            <button
              key={p}
              onClick={() => { setSelectedPeriod(p); setSelectedIndex(0); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${selectedPeriod === p ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
          <div className="flex-1" />
          <select
            value={selectedAccountId || 0}
            onChange={(e) => {}}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setSelectedIndex(Math.max(0, selectedIndex - 1))}
            disabled={selectedIndex === 0}
            className="px-3 py-2 hover:bg-gray-100 rounded-lg disabled:opacity-50 text-sm font-medium"
          >
            ← Previous
          </button>
          <select
            value={selectedIndex}
            onChange={(e) => setSelectedIndex(Number(e.target.value))}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          >
            {ranges.map((r, i) => <option key={i} value={i}>{r.label}</option>)}
          </select>
          <button
            onClick={() => setSelectedIndex(Math.min(ranges.length - 1, selectedIndex + 1))}
            disabled={selectedIndex === ranges.length - 1}
            className="px-3 py-2 hover:bg-gray-100 rounded-lg disabled:opacity-50 text-sm font-medium"
          >
            Next →
          </button>
        </div>

        {!periodData ? (
          <div className="text-center py-12 text-gray-500">
            <div className="text-4xl mb-4">📊</div>
            <p>No trades recorded for this period.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{periodData.totalTrades}</div>
                <div className="text-sm text-blue-600">Trades</div>
              </div>
              <div className={`rounded-lg p-4 text-center ${periodData.totalPnl >= 0 ? "bg-green-50" : "bg-red-50"}`}>
                <div className={`text-2xl font-bold ${periodData.totalPnl >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {periodData.totalPnl >= 0 ? "+" : ""}${periodData.totalPnl.toFixed(0)}
                </div>
                <div className={`text-sm ${periodData.totalPnl >= 0 ? "text-green-600" : "text-red-600"}`}>P/L</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{periodData.winRate.toFixed(1)}%</div>
                <div className="text-sm text-purple-600">Win Rate</div>
              </div>
              <div className="bg-amber-50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-amber-600">{periodData.qualityScore.toFixed(0)}</div>
                <div className="text-sm text-amber-600">Quality Score</div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">📈 Performance</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">Wins:</span><span className="font-medium text-green-600">{periodData.wins}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Losses:</span><span className="font-medium text-red-600">{periodData.losses}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Breakeven:</span><span className="font-medium text-gray-600">{periodData.breakeven}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Avg Win:</span><span className="font-medium text-green-600">+${periodData.avgWin.toFixed(0)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Avg Loss:</span><span className="font-medium text-red-600">-${periodData.avgLoss.toFixed(0)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">R:R Ratio:</span><span className="font-medium">{periodData.rrRatio.toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Profit Factor:</span><span className={`font-medium ${periodData.profitFactor >= 1 ? "text-green-600" : "text-red-600"}`}>{periodData.profitFactor.toFixed(2)}</span></div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">💱 Pairs</h3>
                <div className="space-y-2 text-sm">
                  {Object.entries(periodData.pairStats).sort((a, b) => b[1].pnl - a[1].pnl).slice(0, 5).map(([pair, s]) => (
                    <div key={pair} className="flex justify-between">
                      <span className="text-gray-600">{pair}:</span>
                      <span className={`font-medium ${s.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>{s.pnl >= 0 ? "+" : ""}${s.pnl.toFixed(0)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">📊 Sessions with Win Rate</h3>
                <div className="space-y-2 text-sm">
                  {Object.entries(periodData.sessionStats).map(([s, stats]) => {
                    const winRate = stats.trades > 0 ? (stats.wins / stats.trades) * 100 : 0;
                    return (
                      <div key={s} className="flex justify-between items-center">
                        <div>
                          <span className="text-gray-600">{s}:</span>
                          <span className={`ml-2 font-medium ${stats.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>{stats.pnl >= 0 ? "+" : ""}${stats.pnl.toFixed(0)}</span>
                        </div>
                        <div className="text-xs text-gray-500">
                          <span className={winRate >= 50 ? "text-green-600" : "text-red-600"}>{winRate.toFixed(0)}%</span> WR
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">🎯 Strategy Performance</h3>
                <div className="space-y-2 text-sm">
                  {Object.entries(periodData.strategyStats).sort((a, b) => b[1].pnl - a[1].pnl).map(([strat, s]) => (
                    <div key={strat} className="flex justify-between">
                      <span className="text-gray-600">{strat}:</span>
                      <span className={`font-medium ${s.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>{s.pnl >= 0 ? "+" : ""}${s.pnl.toFixed(0)} ({s.wins}/{s.trades})</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">📈 P/L Distribution</h3>
                <div className="flex items-end gap-2 h-24">
                  {Object.entries(periodData.pnlDistribution).map(([tier, count]) => (
                    <div key={tier} className="flex-1 flex flex-col items-center">
                      <div className="w-full bg-blue-500 rounded-t" style={{ height: `${(count / periodData.totalTrades) * 100}%` }} />
                      <div className="text-xs text-gray-500 mt-1">{tier}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">⚡ R:R Tiers</h3>
                <div className="space-y-2 text-sm">
                  {Object.entries(periodData.rrTiers).map(([tier, s]) => (
                    <div key={tier} className="flex justify-between">
                      <span className="text-gray-600">{tier}:</span>
                      <span className={`font-medium ${s.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>{s.pnl >= 0 ? "+" : ""}${s.pnl.toFixed(0)} ({s.trades} trades)</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">🛡️ Risk Metrics</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-600">Max Drawdown:</span><span className="font-medium text-red-600">-${periodData.drawdown.toFixed(0)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Max Wins Streak:</span><span className="font-medium text-green-600">{periodData.maxConsecutiveWins}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Max Losses Streak:</span><span className="font-medium text-red-600">{periodData.maxConsecutiveLosses}</span></div>
                  <div className="flex justify-between"><span className="text-gray-600">Emotional Trades:</span><span className="font-medium text-red-600">{periodData.emotionalTrades}</span></div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">📅 Day of Week</h3>
                <div className="grid grid-cols-7 gap-1 text-center text-sm">
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((day) => {
                    const stats = periodData.dayStats[day];
                    return (
                      <div key={day} className="p-2 rounded bg-white border border-gray-200">
                        <div className="text-xs text-gray-500">{day.slice(0, 3)}</div>
                        <div className={`font-semibold ${stats?.pnl && stats.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>
                          {stats ? `${stats.pnl >= 0 ? "+" : ""}$${stats.pnl.toFixed(0)}` : "-"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold text-gray-800 mb-3">🎯 Monthly Goal</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Goal:</span>
                    <span className="font-medium">${monthlyGoal}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Current:</span>
                    <span className={`font-medium ${periodData.monthlyPnl >= 0 ? "text-green-600" : "text-red-600"}`}>
                      ${periodData.monthlyPnl.toFixed(0)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full ${periodData.monthlyPnl >= monthlyGoal ? "bg-green-600" : "bg-blue-600"}`}
                      style={{ width: `${Math.min(100, (periodData.monthlyPnl / monthlyGoal) * 100)}%` }}
                    />
                  </div>
                  <div className="text-sm text-center text-gray-500">
                    {Math.min(100, Math.round((periodData.monthlyPnl / monthlyGoal) * 100))}% of goal
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">📈 Monthly Trend</h3>
              <div className="flex items-end gap-1 h-20">
                {Object.entries(periodData.monthPnl)
                  .sort((a, b) => a[0].localeCompare(b[0]))
                  .slice(-12)
                  .map(([month, pnl]) => (
                    <div key={month} className="flex-1 flex flex-col items-center">
                      <div
                        className={`w-full rounded-t ${pnl >= 0 ? "bg-green-500" : "bg-red-500"}`}
                        style={{ height: `${Math.min(100, Math.abs(pnl) / 500)}%` }}
                      />
                      <div className="text-xs text-gray-500 mt-1">{month.slice(5)}</div>
                    </div>
                  ))}
              </div>
            </div>

            {periodData.moodStats && (periodData.moodStats.great + periodData.moodStats.good + periodData.moodStats.neutral + periodData.moodStats.bad + periodData.moodStats.terrible) > 0 && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-800 mb-3">🧠 Trading Psychology</h3>
                <div className="grid grid-cols-5 gap-2 text-center">
                  <div className="p-2 rounded bg-green-100">
                    <div className="text-xl">😄</div>
                    <div className="text-lg font-bold text-green-600">{periodData.moodStats.great}</div>
                    <div className="text-xs text-gray-500">Great</div>
                  </div>
                  <div className="p-2 rounded bg-green-50">
                    <div className="text-xl">🙂</div>
                    <div className="text-lg font-bold text-green-500">{periodData.moodStats.good}</div>
                    <div className="text-xs text-gray-500">Good</div>
                  </div>
                  <div className="p-2 rounded bg-gray-100">
                    <div className="text-xl">😐</div>
                    <div className="text-lg font-bold text-gray-600">{periodData.moodStats.neutral}</div>
                    <div className="text-xs text-gray-500">Neutral</div>
                  </div>
                  <div className="p-2 rounded bg-red-50">
                    <div className="text-xl">😔</div>
                    <div className="text-lg font-bold text-red-500">{periodData.moodStats.bad}</div>
                    <div className="text-xs text-gray-500">Bad</div>
                  </div>
                  <div className="p-2 rounded bg-red-100">
                    <div className="text-xl">😩</div>
                    <div className="text-lg font-bold text-red-600">{periodData.moodStats.terrible}</div>
                    <div className="text-xs text-gray-500">Terrible</div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800">📝 Weekly Review</h3>
                <button
                  onClick={() => setShowWeeklyReview(!showWeeklyReview)}
                  className="text-blue-600 text-sm hover:underline"
                >
                  {showWeeklyReview ? "Hide" : "Show"}
                </button>
              </div>
              {showWeeklyReview && periodData.weeklyReview && (
                <pre className="text-sm text-gray-700 whitespace-pre-wrap bg-white p-4 rounded-lg border border-gray-200">
                  {periodData.weeklyReview}
                </pre>
              )}
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-800 mb-4">🧠 AI Insights</h3>
              <ul className="space-y-3">
                {generateInsights(periodData).map((insight, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-500 mt-1">•</span>
                    <span className="text-gray-700">{insight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 mb-2">📊 Benchmark Comparison</h3>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Your Return:</span>
                <span className={`font-medium ${periodData.totalPnl >= 0 ? "text-green-600" : "text-red-600"}`}>
                  ${periodData.totalPnl.toFixed(0)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Benchmark:</span>
                <span className="font-medium">$25</span>
              </div>
              <div className="flex justify-between text-sm border-t border-gray-200 pt-2">
                <span className="text-gray-600">Difference:</span>
                <span className={`font-medium ${periodData.benchmarkDiff >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {periodData.benchmarkDiff >= 0 ? "+" : ""}${periodData.benchmarkDiff.toFixed(0)}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-800">📈 Account Growth Projection</h3>
                <button
                  onClick={() => setShowGrowthProjection(!showGrowthProjection)}
                  className="text-blue-600 text-sm hover:underline"
                >
                  {showGrowthProjection ? "Hide" : "Show"}
                </button>
              </div>
              {showGrowthProjection && periodData && (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-gray-600">Current Balance</div>
                      <div className="font-semibold text-green-600">${currentAccount?.balance.toFixed(0)}</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Starting Balance</div>
                      <div className="font-semibold">${currentAccount?.startingBalance.toFixed(0)}</div>
                    </div>
                    <div>
                      <div className="text-gray-600">Total Return</div>
                      <div className={`font-semibold ${(currentAccount?.balance || 0) >= (currentAccount?.startingBalance || 0) ? "text-green-600" : "text-red-600"}`}>
                        {((currentAccount?.balance || 0) - (currentAccount?.startingBalance || 0)) >= 0 ? "+" : ""}${((currentAccount?.balance || 0) - (currentAccount?.startingBalance || 0)).toFixed(0)}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-2">Projected growth ({growthMonths} months):</div>
                    <div className="flex items-end gap-1 h-24">
                      {Array.from({ length: growthMonths }).map((_, i) => {
                        const monthlyReturn = periodData.totalPnl / Math.max(1, selectedPeriod === "yearly" ? 12 : selectedPeriod === "monthly" ? 1 : 0.25);
                        const projected = (currentAccount?.balance || 0) + (monthlyReturn * (i + 1));
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center">
                            <div className={`w-full rounded-t ${projected >= (currentAccount?.startingBalance || 0) ? "bg-green-500" : "bg-red-500"}`} style={{ height: `${Math.min(100, Math.max(10, ((projected - (currentAccount?.startingBalance || 0)) / (currentAccount?.startingBalance || 1)) * 50 + 50))}%` }} />
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Now</span>
                      <span>+{growthMonths} months</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
