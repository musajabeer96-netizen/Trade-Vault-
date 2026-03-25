"use client";

import { useState, useMemo } from "react";
import type { Trade } from "@/app/page";

interface WeeklyCalendarProps {
  trades: Trade[];
}

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function WeeklyCalendar({ trades }: WeeklyCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const monthData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    const days: { date: Date; dateStr: string; pnl: number | null; profit: boolean | null; tradeCount: number; isCurrentMonth: boolean }[] = [];
    
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const date = new Date(year, month - 1, prevMonthLastDay - i);
      const dateStr = `${String(date.getMonth() + 1).padStart(2, "0")}/${String(date.getDate()).padStart(2, "0")}`;
      const dayTrades = trades.filter(t => t.date === dateStr);
      const pnl = dayTrades.length > 0 
        ? dayTrades.reduce((sum, t) => sum + parseFloat(t.pnl.replace(/[+$]/g, "")), 0)
        : null;
      days.push({
        date,
        dateStr,
        pnl,
        profit: pnl !== null ? pnl >= 0 : null,
        tradeCount: dayTrades.length,
        isCurrentMonth: false,
      });
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateStr = `${String(month + 1).padStart(2, "0")}/${String(i).padStart(2, "0")}`;
      const dayTrades = trades.filter(t => t.date === dateStr);
      const pnl = dayTrades.length > 0 
        ? dayTrades.reduce((sum, t) => sum + parseFloat(t.pnl.replace(/[+$]/g, "")), 0)
        : null;
      days.push({
        date,
        dateStr,
        pnl,
        profit: pnl !== null ? pnl >= 0 : null,
        tradeCount: dayTrades.length,
        isCurrentMonth: true,
      });
    }
    
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      const date = new Date(year, month + 1, i);
      const dateStr = `${String(date.getMonth() + 1).padStart(2, "0")}/${String(date.getDate()).padStart(2, "0")}`;
      const dayTrades = trades.filter(t => t.date === dateStr);
      const pnl = dayTrades.length > 0 
        ? dayTrades.reduce((sum, t) => sum + parseFloat(t.pnl.replace(/[+$]/g, "")), 0)
        : null;
      days.push({
        date,
        dateStr,
        pnl,
        profit: pnl !== null ? pnl >= 0 : null,
        tradeCount: dayTrades.length,
        isCurrentMonth: false,
      });
    }
    
    return days;
  }, [trades, currentDate]);

  const totalMonthPnl = monthData.reduce((sum, d) => sum + (d.pnl || 0), 0);
  const selectedDayTrades = selectedDay ? trades.filter(t => t.date === selectedDay) : [];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-6">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <button
          onClick={prevMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xl">📅</span>
          <h2 className="text-lg font-semibold text-gray-800">
            {months[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
        </div>
        <button
          onClick={nextMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 border-b border-gray-100">
        {dayNames.map((day) => (
          <div key={day} className="p-3 text-center text-xs font-semibold text-gray-500 uppercase">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {monthData.map((day, i) => (
          <div 
            key={i}
            onClick={() => day.isCurrentMonth && setSelectedDay(selectedDay === day.dateStr ? null : day.dateStr)}
            className={`min-h-20 p-2 border-b border-r border-gray-100 transition-colors cursor-pointer ${
              day.isCurrentMonth 
                ? (selectedDay === day.dateStr ? "bg-blue-50" : "hover:bg-gray-50")
                : "bg-gray-50"
            } ${!day.isCurrentMonth ? "opacity-40" : ""}`}
          >
            <div className={`text-sm font-medium mb-1 ${day.isCurrentMonth ? "text-gray-700" : "text-gray-400"}`}>
              {day.date.getDate()}
            </div>
            {day.pnl !== null && (
              <div className={`text-xs font-semibold ${day.profit ? "text-green-600" : "text-red-600"}`}>
                {day.pnl >= 0 ? "+" : ""}${day.pnl.toFixed(0)}
              </div>
            )}
            {day.tradeCount > 0 && (
              <div className="text-xs text-gray-400">{day.tradeCount}</div>
            )}
          </div>
        ))}
      </div>

      {selectedDay && selectedDayTrades.length > 0 && (
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">
            Trades on {selectedDay}
          </h3>
          <div className="space-y-2">
            {selectedDayTrades.map((trade) => (
              <div key={trade.id} className="flex items-center justify-between bg-white p-2 rounded-lg border border-gray-200">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600">{trade.pair}</span>
                  <span className="text-xs text-gray-400">{trade.type}</span>
                  <span className="text-xs text-gray-400">{trade.session}</span>
                </div>
                <span className={`text-sm font-semibold ${trade.profit ? "text-green-600" : "text-red-600"}`}>
                  {trade.pnl}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-gray-100 flex justify-between items-center">
        <div className="text-sm text-gray-600">
          <span className="font-medium">Monthly Total:</span>{" "}
          <span className={totalMonthPnl >= 0 ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
            {totalMonthPnl >= 0 ? "+" : ""}${totalMonthPnl.toFixed(0)}
          </span>
        </div>
        <div className="text-sm text-gray-500">
          {trades.length} trade{trades.length !== 1 ? "s" : ""} logged
        </div>
      </div>
    </div>
  );
}