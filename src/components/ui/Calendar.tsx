"use client";

import { useState } from "react";

interface CalendarProps {
  year?: number;
  month?: number;
  renderDay?: (date: Date, isCurrentMonth: boolean) => React.ReactNode;
  onMonthChange?: (year: number, month: number) => void;
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function Calendar({ year: initialYear, month: initialMonth, renderDay, onMonthChange }: CalendarProps) {
  const now = new Date();
  const [year, setYear] = useState(initialYear ?? now.getFullYear());
  const [month, setMonth] = useState(initialMonth ?? now.getMonth());

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Adjust to Monday-start week (0=Mon, 6=Sun)
  let startDow = firstDay.getDay() - 1;
  if (startDow < 0) startDow = 6;

  const days: (Date | null)[] = [];
  for (let i = 0; i < startDow; i++) {
    days.push(null);
  }
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(new Date(year, month, d));
  }

  const navigate = (dir: number) => {
    let newMonth = month + dir;
    let newYear = year;
    if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    } else if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    }
    setMonth(newMonth);
    setYear(newYear);
    onMonthChange?.(newYear, newMonth);
  };

  const monthName = firstDay.toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 text-[#666] hover:text-black hover:bg-[#F9F9F9] rounded-xl transition-all"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h3 className="text-sm font-semibold text-black">{monthName}</h3>
        <button
          onClick={() => navigate(1)}
          className="p-2 text-[#666] hover:text-black hover:bg-[#F9F9F9] rounded-xl transition-all"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-[#999] py-2">
            {d}
          </div>
        ))}
        {days.map((date, i) => (
          <div key={i} className="min-h-[40px] flex items-center justify-center">
            {date ? (
              renderDay ? (
                renderDay(date, true)
              ) : (
                <span className="text-sm text-black">{date.getDate()}</span>
              )
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
