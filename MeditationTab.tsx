"use client";

import { useState, useEffect } from "react";

const presetTimes = [1, 3, 5, 10, 15, 20, 30];

export function MeditationTab() {
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [totalMinutesMeditated, setTotalMinutesMeditated] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && (minutes > 0 || seconds > 0)) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds - 1);
        } else if (minutes > 0) {
          setMinutes(minutes - 1);
          setSeconds(59);
        } else {
          setIsRunning(false);
          setTotalMinutesMeditated(prev => prev + parseInt((document.getElementById('selected-time')?.textContent || "5").replace(' min', '')));
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, minutes, seconds]);

  const startTimer = () => {
    setIsRunning(true);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setMinutes(5);
    setSeconds(0);
  };

  const formatTime = () => {
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-6">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="relative h-64 overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80" 
              alt="Meditation" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            <div className="absolute bottom-4 left-4 text-white">
              <h2 className="text-2xl font-bold">Find Your Inner Peace</h2>
              <p className="text-sm opacity-90">Clear your mind before trading</p>
            </div>
          </div>

          <div className="p-8">
            <div className="text-center mb-8">
              <div className="text-6xl font-bold text-gray-800 mb-4">{formatTime()}</div>
              <p className="text-gray-500">Focus on your breath. Let go of distractions.</p>
            </div>

            {!isRunning && minutes === 5 && seconds === 0 && (
              <div className="flex justify-center gap-2 mb-6">
                {presetTimes.map((time) => (
                  <button
                    key={time}
                    onClick={() => { setMinutes(time); setSeconds(0); }}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      minutes === time 
                        ? "bg-blue-600 text-white" 
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {time} min
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-center gap-4">
              {!isRunning ? (
                <button
                  onClick={startTimer}
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-full transition-colors"
                >
                  Start Meditation
                </button>
              ) : (
                <button
                  onClick={resetTimer}
                  className="px-8 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-full transition-colors"
                >
                  Stop
                </button>
              )}
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 text-center">
                <div className="text-2xl mb-1">🧠</div>
                <div className="text-sm text-purple-600 font-medium">Focus</div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center">
                <div className="text-2xl mb-1">🌊</div>
                <div className="text-sm text-blue-600 font-medium">Calm</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 text-center">
                <div className="text-2xl mb-1">⚡</div>
                <div className="text-sm text-green-600 font-medium">Energy</div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 text-gray-500 text-sm">
              <span>Total time meditated:</span>
              <span className="font-semibold text-gray-700">{totalMinutesMeditated} minutes</span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <img 
              src="https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=150&q=80" 
              alt="Breathing" 
              className="w-16 h-16 rounded-lg object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-800">Deep Breathing</h3>
              <p className="text-sm text-gray-500">Inhale for 4s, hold 4s, exhale 4s</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4">
            <img 
              src="https://images.unsplash.com/photo-1518611012118-696072aa579a?w=150&q=80" 
              alt="Mindfulness" 
              className="w-16 h-16 rounded-lg object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-800">Mindfulness</h3>
              <p className="text-sm text-gray-500">Stay present, observe thoughts</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}