"use client";

import { useState, useMemo } from "react";

type Impact = "high" | "medium" | "low";

interface NewsItem {
  id: number;
  title: string;
  time: string;
  currency: string;
  impact: Impact;
  description: string;
}

export function NewsTab() {
  const [activeTab, setActiveTab] = useState<"upcoming" | "recent">("upcoming");
  const [filterImpact, setFilterImpact] = useState<Impact | "all">("all");

  const today = useMemo(() => {
    const date = new Date();
    const day = date.getDay();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return {
      full: `${monthNames[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`,
      day: dayNames[day],
      short: `${monthNames[date.getMonth()].slice(0, 3)} ${date.getDate()}`,
      date: date.getDate(),
      month: date.getMonth(),
      year: date.getFullYear(),
      hour: date.getHours(),
      dayOfWeek: day,
    };
  }, []);

  const upcomingEvents = useMemo((): NewsItem[] => {
    const dayOfYear = Math.floor((new Date().getTime() - new Date(today.year, 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const seed = dayOfYear;
    
    const baseEvents: { title: string; currency: string; impact: Impact }[] = [
      { title: "FOMC Meeting Minutes", currency: "USD", impact: "high" },
      { title: "ECB Interest Rate Decision", currency: "EUR", impact: "high" },
      { title: "US Non-Farm Payrolls", currency: "USD", impact: "high" },
      { title: "UK CPI (YoY)", currency: "GBP", impact: "high" },
      { title: "US Retail Sales (MoM)", currency: "USD", impact: "high" },
      { title: "Germany CPI (YoY)", currency: "EUR", impact: "high" },
      { title: "Australia Employment Change", currency: "AUD", impact: "medium" },
      { title: "Canada CPI (YoY)", currency: "CAD", impact: "medium" },
      { title: "Switzerland SNB Policy Rate", currency: "CHF", impact: "high" },
      { title: "Japan GDP (QoQ)", currency: "JPY", impact: "high" },
      { title: "US CPI (YoY)", currency: "USD", impact: "high" },
      { title: "UK Employment Change", currency: "GBP", impact: "medium" },
      { title: "China GDP (QoQ)", currency: "CNY", impact: "high" },
      { title: "Australia RBA Interest Rate", currency: "AUD", impact: "high" },
      { title: "Canada Retail Sales", currency: "CAD", impact: "medium" },
      { title: "US Building Permits", currency: "USD", impact: "low" },
      { title: "Germany ZEW Economic Sentiment", currency: "EUR", impact: "medium" },
      { title: "UK Retail Sales", currency: "GBP", impact: "medium" },
      { title: "US Initial Jobless Claims", currency: "USD", impact: "medium" },
      { title: "Japan Trade Balance", currency: "JPY", impact: "low" },
      { title: "France CPI (YoY)", currency: "EUR", impact: "medium" },
      { title: "Italy GDP (QoQ)", currency: "EUR", impact: "medium" },
      { title: "US Pending Home Sales", currency: "USD", impact: "low" },
      { title: "Australia Consumer Sentiment", currency: "AUD", impact: "low" },
      { title: "Canada GDP (MoM)", currency: "CAD", impact: "medium" },
    ];

    const times = ["06:00", "07:00", "07:45", "08:30", "09:00", "10:00", "12:00", "13:00", "14:00", "14:30"];
    
    const seededRandom = (n: number) => {
      const x = Math.sin(n * seed) * 10000;
      return x - Math.floor(x);
    };

    return baseEvents.map((event, i) => {
      const dayOffset = Math.floor(seededRandom(i) * 5);
      const timeIndex = Math.floor(seededRandom(i + 100) * times.length);
      
      return {
        id: i + 1,
        title: event.title,
        time: times[timeIndex],
        currency: event.currency,
        impact: event.impact,
        description: `${event.title} for ${event.currency} - ${event.impact} impact`,
      };
    }).slice(0, 20);
  }, [today.year, today.month, today.date, today.dayOfWeek]);

  const recentNews = useMemo(() => {
    const dayOfYear = Math.floor((new Date().getTime() - new Date(today.year, 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const seed = dayOfYear;
    
    const newsItems = [
      { title: "Fed signals potential rate cuts in 2024 as inflation cools", category: "Central Bank" },
      { title: "EUR strengthens on positive ECB economic outlook", category: "Currency" },
      { title: "Gold reaches new highs amid geopolitical tensions", category: "Commodities" },
      { title: "GBP volatile ahead of Bank of England decision", category: "Currency" },
      { title: "US Dollar weakens after positive jobs data", category: "Currency" },
      { title: "Oil prices surge on supply concerns", category: "Commodities" },
      { title: "Japanese Yen gains as BOJ signals policy shift", category: "Currency" },
      { title: "Australian Dollar rises on strong employment data", category: "Currency" },
      { title: "European stocks hit record highs", category: "Stocks" },
      { title: "Bitcoin breaks through key resistance levels", category: "Crypto" },
      { title: "US Treasury yields fall on inflation data", category: "Bonds" },
      { title: "Chinese manufacturing PMI improves", category: "Economy" },
      { title: "UK retail sales exceed expectations", category: "Economy" },
      { title: "Swiss Franc safe-haven demand increases", category: "Currency" },
      { title: "Canadian Dollar strengthens on commodity prices", category: "Currency" },
    ];

    const impacts: Impact[] = ["high", "medium", "low"];
    
    const seededRandom = (n: number) => {
      const x = Math.sin(n * seed) * 10000;
      return x - Math.floor(x);
    };

    return newsItems.map((n, i) => ({
      id: i + 1,
      title: n.title,
      time: seededRandom(i) < 0.2 ? "Just now" : seededRandom(i) < 0.5 ? `${Math.floor(seededRandom(i + 10) * 5) + 1} hours ago` : `${Math.floor(seededRandom(i + 20) * 3) + 1} days ago`,
      impact: impacts[Math.floor(seededRandom(i + 30) * 3)],
      category: n.category,
    }));
  }, [today.year]);

  const filteredUpcoming = filterImpact === "all" 
    ? upcomingEvents 
    : upcomingEvents.filter(n => n.impact === filterImpact);

  const filteredRecent = filterImpact === "all"
    ? recentNews
    : recentNews.filter(n => n.impact === filterImpact);

  const impactColors: Record<Impact, { bg: string; text: string; border: string }> = {
    high: { bg: "bg-red-100", text: "text-red-700", border: "border-red-200" },
    medium: { bg: "bg-amber-100", text: "text-amber-700", border: "border-amber-200" },
    low: { bg: "bg-green-100", text: "text-green-700", border: "border-green-200" },
  };

  const getDayName = (dayIndex: number) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[dayIndex];
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
            <span className="text-2xl">📰</span> Economic News & Events
          </h2>
          <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-lg">
            {today.full}
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab("upcoming")}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === "upcoming"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setActiveTab("recent")}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === "recent"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Recent News
            </button>
          </div>

          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => setFilterImpact("all")}
              className={`px-3 py-1 text-xs rounded-full ${
                filterImpact === "all" 
                  ? "bg-gray-800 text-white" 
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterImpact("high")}
              className={`px-3 py-1 text-xs rounded-full ${
                filterImpact === "high" 
                  ? "bg-red-600 text-white" 
                  : "bg-red-100 text-red-600"
              }`}
            >
              High
            </button>
            <button
              onClick={() => setFilterImpact("medium")}
              className={`px-3 py-1 text-xs rounded-full ${
                filterImpact === "medium" 
                  ? "bg-amber-600 text-white" 
                  : "bg-amber-100 text-amber-600"
              }`}
            >
              Medium
            </button>
            <button
              onClick={() => setFilterImpact("low")}
              className={`px-3 py-1 text-xs rounded-full ${
                filterImpact === "low" 
                  ? "bg-green-600 text-white" 
                  : "bg-green-100 text-green-600"
              }`}
            >
              Low
            </button>
          </div>
        </div>

        {activeTab === "upcoming" ? (
          <div className="space-y-3">
            {filteredUpcoming.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No events match this filter.</p>
            ) : (
              filteredUpcoming.map((event) => (
                <div
                  key={event.id}
                  className={`p-4 rounded-lg border ${impactColors[event.impact].border} ${impactColors[event.impact].bg}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 text-xs font-medium rounded uppercase ${impactColors[event.impact].text} bg-white`}>
                        {event.impact}
                      </span>
                      <span className="font-medium text-gray-800">{event.title}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      <span className="font-mono">{event.time}</span>
                      <span className="mx-2">|</span>
                      <span>{event.currency}</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600">{event.description}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRecent.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No news matches this filter.</p>
            ) : (
              filteredRecent.map((news) => (
                <div
                  key={news.id}
                  className={`p-4 rounded-lg border ${impactColors[news.impact].border} ${impactColors[news.impact].bg}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded uppercase ${impactColors[news.impact].text} bg-white`}>
                      {news.impact}
                    </span>
                    <span className="text-xs text-gray-500">{news.time}</span>
                  </div>
                  <h3 className="font-medium text-gray-800">{news.title}</h3>
                  <span className="text-xs text-gray-500 mt-1 inline-block">{news.category}</span>
                </div>
              ))
            )}
          </div>
        )}

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-800 mb-2">📅 This Week&apos;s Economic Calendar</h3>
          <div className="grid grid-cols-7 gap-2 text-center text-xs">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => {
              const isToday = i === today.dayOfWeek;
              const dayNum = today.date + (i - today.dayOfWeek);
              const hasEvents = upcomingEvents.some((_, idx) => idx % 7 === i);
              return (
                <div key={day} className={`py-2 rounded ${isToday ? "bg-blue-600 text-white" : "bg-white border"}`}>
                  <div className={isToday ? "text-white" : "text-gray-600"}>{day}</div>
                  <div className={isToday ? "text-white" : "text-gray-800 font-medium"}>{dayNum > 0 ? dayNum : dayNum + 31}</div>
                  {hasEvents && !isToday && <div className="w-1 h-1 bg-red-500 rounded-full mx-auto mt-1" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-700">
            <strong>Note:</strong> Events are dynamically generated based on current date. For live data, connect to ForexNewsAPI or MT5 economic calendar.
          </p>
        </div>
      </div>
    </div>
  );
}
