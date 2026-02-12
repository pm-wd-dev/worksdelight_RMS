"use client";

import { useState } from "react";
import Tabs from "@/components/ui/Tabs";
import FaceScanner from "./FaceScanner";
import ManualCheckIn from "./ManualCheckIn";
import MyAttendanceLog from "./MyAttendanceLog";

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
