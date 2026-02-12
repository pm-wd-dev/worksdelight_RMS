"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Tabs from "@/components/ui/Tabs";
import ManualCheckIn from "./ManualCheckIn";
import MyAttendanceLog from "./MyAttendanceLog";

const FaceScanner = dynamic(() => import("./FaceScanner"), {
  ssr: false,
  loading: () => (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
        <div className="aspect-video bg-[#F3F4F6] animate-pulse" />
      </div>
      <p className="text-center text-sm text-[#666]">Loading face scanner...</p>
    </div>
  ),
});

const tabs = [
  { id: "face", label: "Face Scan" },
  { id: "manual", label: "Manual Check-In" },
  { id: "log", label: "My Log" },
];

export default function AttendanceTabs() {
  const [activeTab, setActiveTab] = useState("face");

  return (
    <div className="space-y-6">
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
      <div>
        {activeTab === "face" && <FaceScanner />}
        {activeTab === "manual" && <ManualCheckIn />}
        {activeTab === "log" && <MyAttendanceLog />}
      </div>
    </div>
  );
}
