"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { loadModels, detectFace, getMultiFrameDescriptor, matchFace, drawFaceBox } from "@/lib/face";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import ScanOverlay from "./ScanOverlay";
import CheckInCard from "./CheckInCard";

type ScanStatus = "idle" | "detecting" | "scanning" | "recognized" | "unknown";

export default function FaceScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [modelsReady, setModelsReady] = useState(false);
  const [scanStatus, setScanStatus] = useState<ScanStatus>("idle");
  const scanStatusRef = useRef<ScanStatus>("idle");
  const [message, setMessage] = useState("Loading face recognition models...");
  const [employee, setEmployee] = useState<{ id: string; name: string } | null>(null);
  const [checkInTime, setCheckInTime] = useState<Date | null>(null);
  const [elapsed, setElapsed] = useState("");
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanKey, setScanKey] = useState(0);

  const faceStableCountRef = useRef(0);
  const isProcessingRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scanCompletedRef = useRef(false);

  // Keep scanStatusRef in sync
  useEffect(() => {
    scanStatusRef.current = scanStatus;
  }, [scanStatus]);

  // Init models + camera
  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        await loadModels();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setModelsReady(true);
        setMessage("Position your face in the camera");
      } catch (err) {
        if (!cancelled) {
          setMessage("Error: " + (err as Error).message);
        }
      }
    }
    init();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  // Elapsed timer
  useEffect(() => {
    if (!checkInTime) return;
    const interval = setInterval(() => {
      const diff = Date.now() - checkInTime.getTime();
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setElapsed(
        `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
      );
    }, 1000);
    return () => clearInterval(interval);
  }, [checkInTime]);

  const handleCheckIn = useCallback(async (emp: { id: string; name: string }) => {
    setEmployee(emp);
    setIsCheckedIn(true);
    setCheckInTime(new Date());
    setScanStatus("recognized");
    setMessage(`Welcome, ${emp.name}! You're checked in.`);

    await supabase.from("attendance").insert({
      employee_id: emp.id,
      check_in_time: new Date().toISOString(),
    });

    try {
      await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "check_in",
          name: emp.name,
          time: new Date().toLocaleTimeString(),
        }),
      });
    } catch { /* non-critical */ }
  }, []);

  const handleCheckOut = async () => {
    if (!employee) return;
    const now = new Date();
    const hours = checkInTime ? (now.getTime() - checkInTime.getTime()) / 3600000 : 0;

    const { data } = await supabase
      .from("attendance")
      .select("id")
      .eq("employee_id", employee.id)
      .is("check_out_time", null)
      .order("check_in_time", { ascending: false })
      .limit(1);

    if (data && data.length > 0) {
      await supabase
        .from("attendance")
        .update({
          check_out_time: now.toISOString(),
          total_hours: Math.round(hours * 100) / 100,
        })
        .eq("id", data[0].id);
    }

    try {
      await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "check_out",
          name: employee.name,
          time: now.toLocaleTimeString(),
          hours: hours.toFixed(2),
        }),
      });
    } catch { /* non-critical */ }

    setMessage(`Goodbye, ${employee.name}! Total: ${hours.toFixed(2)} hours`);
    setScanStatus("recognized");
    setIsCheckedIn(false);
    setEmployee(null);
    setCheckInTime(null);
    setElapsed("");
    scanCompletedRef.current = true;
    isProcessingRef.current = true;
    drawFaceBox(canvasRef.current, null);
  };

  const resetScanner = useCallback(() => {
    scanCompletedRef.current = false;
    isProcessingRef.current = false;
    faceStableCountRef.current = 0;
    setScanStatus("idle");
    setMessage("Position your face in the camera");
    setScanProgress(0);
    drawFaceBox(canvasRef.current, null);
    setScanKey((k) => k + 1);
  }, []);

  // Perform the full recognition scan
  const performScan = useCallback(async () => {
    if (!videoRef.current) return;
    isProcessingRef.current = true;
    setScanStatus("scanning");
    setMessage("Scanning face...");

    const FRAMES = 5;
    const descriptor = await getMultiFrameDescriptor(
      videoRef.current,
      FRAMES,
      150,
      (frame, total) => setScanProgress((frame / total) * 100)
    );
    if (!descriptor) {
      setMessage("Could not capture face. Try again.");
      setScanStatus("idle");
      faceStableCountRef.current = 0;
      isProcessingRef.current = false;
      setScanProgress(0);
      return;
    }

    const { data: employees } = await supabase
      .from("employees")
      .select("id, name, face_descriptor");

    if (!employees || employees.length === 0) {
      setMessage("No employees registered yet. Register a face first.");
      setScanStatus("idle");
      faceStableCountRef.current = 0;
      isProcessingRef.current = false;
      setScanProgress(0);
      return;
    }

    const storedDescriptors = employees.map(
      (e: { id: string; name: string; face_descriptor: number[] }) => ({
        employee_id: e.id,
        name: e.name,
        descriptor: e.face_descriptor,
      })
    );

    const match = matchFace(descriptor, storedDescriptors);
    setScanProgress(0);

    if (match) {
      scanCompletedRef.current = true;
      drawFaceBox(canvasRef.current, null);

      const { data: openRecord } = await supabase
        .from("attendance")
        .select("id, check_in_time")
        .eq("employee_id", match.employee_id)
        .is("check_out_time", null)
        .limit(1);

      if (openRecord && openRecord.length > 0) {
        setEmployee({ id: match.employee_id, name: match.name });
        setIsCheckedIn(true);
        setCheckInTime(new Date(openRecord[0].check_in_time));
        setScanStatus("recognized");
        setMessage(`Welcome back, ${match.name}! Already checked in.`);
      } else {
        await handleCheckIn({ id: match.employee_id, name: match.name });
      }
    } else {
      setScanStatus("unknown");
      setMessage("Face not recognized. Please register first.");
      setTimeout(() => {
        setScanStatus("idle");
        setMessage("Position your face in the camera");
        faceStableCountRef.current = 0;
        isProcessingRef.current = false;
      }, 3000);
      return;
    }
    isProcessingRef.current = false;
  }, [handleCheckIn]);

  // Single setInterval detection loop at ~3.3fps (300ms)
  useEffect(() => {
    if (!modelsReady || isCheckedIn || scanCompletedRef.current) return;

    const STABLE_THRESHOLD = 5; // ~1.5s at 300ms interval

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || isProcessingRef.current || scanCompletedRef.current) return;

      const detection = await detectFace(videoRef.current);

      // Determine box color based on current status
      const status = scanStatusRef.current;
      let color = "#2BB965";
      if (status === "scanning") color = "#eab308";
      else if (status === "recognized") color = "#22c55e";
      else if (status === "unknown") color = "#ef4444";

      drawFaceBox(canvasRef.current, detection, color);

      if (detection && !isProcessingRef.current) {
        faceStableCountRef.current++;
        if (faceStableCountRef.current === 1) {
          setScanStatus("detecting");
          setMessage("Face detected — hold still...");
        }
        if (faceStableCountRef.current >= STABLE_THRESHOLD) {
          performScan();
        }
      } else if (!detection && !isProcessingRef.current) {
        faceStableCountRef.current = 0;
        if (scanStatusRef.current === "detecting") {
          setScanStatus("idle");
          setMessage("Position your face in the camera");
        }
      }
    }, 300);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [modelsReady, isCheckedIn, performScan, scanKey]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Camera feed */}
      <Card glass className="overflow-hidden">
        <div className="relative aspect-video bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full"
          />
          <ScanOverlay status={scanStatus} progress={scanProgress} />
        </div>
      </Card>

      {/* Message */}
      <div className="text-center space-y-3">
        <p
          className={`text-lg font-medium ${
            scanStatus === "recognized"
              ? "text-[#2BB965]"
              : scanStatus === "unknown"
              ? "text-red-500"
              : scanStatus === "scanning"
              ? "text-amber-500"
              : "text-[#666]"
          }`}
        >
          {message}
        </p>
        {scanStatus === "recognized" && !isCheckedIn && (
          <button
            onClick={resetScanner}
            className="px-6 py-2 bg-[#2BB965] hover:bg-[#1E8F4E] text-white font-medium rounded-xl transition-colors"
          >
            Scan Again
          </button>
        )}
      </div>

      {/* Check-in card */}
      {isCheckedIn && employee && (
        <CheckInCard
          employeeName={employee.name}
          elapsed={elapsed}
          onCheckOut={handleCheckOut}
        />
      )}
    </div>
  );
}
