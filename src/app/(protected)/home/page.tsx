"use client";

import GreetingBanner from "@/components/home/GreetingBanner";
import TodayStats from "@/components/home/TodayStats";
import SignInWidget from "@/components/home/SignInWidget";
import WhoIsIn from "@/components/home/WhoIsIn";
import TeamOnLeave from "@/components/home/TeamOnLeave";
import UpcomingHolidays from "@/components/home/UpcomingHolidays";
import QuickAccessLinks from "@/components/home/QuickAccessLinks";

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Row 1: Greeting */}
      <GreetingBanner />

      {/* Row 2: Stats */}
      <TodayStats />

      {/* Row 3: Main widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <SignInWidget />
        <WhoIsIn />
        <TeamOnLeave />
      </div>

      {/* Row 4: Secondary widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <UpcomingHolidays />
        <QuickAccessLinks />
      </div>
    </div>
  );
}
