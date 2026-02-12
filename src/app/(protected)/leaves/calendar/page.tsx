"use client";

import LeaveCalendar from "@/components/leaves/LeaveCalendar";

export default function LeaveCalendarPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-black">Leave Calendar</h2>
        <p className="text-sm text-[#666]">View leaves and holidays on a calendar</p>
      </div>
      <LeaveCalendar />
    </div>
  );
}
