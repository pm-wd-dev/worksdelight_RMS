"use client";

import { useEffect, useRef, useState } from "react";
import { loadModels, getFaceDescriptor, detectFace, drawFaceBox } from "@/lib/face";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { Department } from "@/lib/types";

export default function RegisterEmployee() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "capturing" | "success" | "error">("loading");
  const [message, setMessage] = useState("Loading models...");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    supabase.from("departments").select("*").order("name").then(({ data }) => {
      if (data) setDepartments(data as Department[]);
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        await loadModels();
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
        });
        if (videoRef.current && !cancelled) {
          videoRef.current.srcObject = stream;
        }
        if (!cancelled) {
          setStatus("ready");
          setMessage("Fill in details and capture face to register.");
        }
      } catch (err) {
        if (!cancelled) {
          setStatus("error");
          setMessage("Error: " + (err as Error).message);
        }
      }
    }
    init();
    return () => { cancelled = true; };
  }, []);

  // Real-time face detection overlay
  useEffect(() => {
    if (status === "loading") return;

    intervalRef.current = setInterval(async () => {
      if (!videoRef.current) return;
      const det = await detectFace(videoRef.current);
      drawFaceBox(canvasRef.current, det, "#2BB965");
    }, 300);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [status]);

  const handleRegister = async () => {
    if (!name.trim()) {
      setMessage("Please enter employee name.");
      return;
    }
    if (!videoRef.current) return;

    setStatus("capturing");
    setMessage("Capturing face... hold still.");

    try {
      const descriptor = await getFaceDescriptor(videoRef.current);
      if (!descriptor) {
        setMessage("No face detected. Please look at the camera and try again.");
        setStatus("ready");
        return;
      }

      const { data: empData, error } = await supabase.from("employees").insert({
        name: name.trim(),
        email: email.trim() || null,
        department: department.trim() || departmentId || null,
        face_descriptor: Array.from(descriptor),
      }).select().single();

      if (error) {
        setMessage("Error saving: " + error.message);
        setStatus("error");
        return;
      }

      // Auto-create employee_details row
      if (empData) {
        await supabase.from("employee_details").insert({
          employee_id: empData.id,
        });

        // Auto-create leave balances for current year
        const { data: leaveTypes } = await supabase.from("leave_types").select("id, default_days_per_year");
        if (leaveTypes) {
          const year = new Date().getFullYear();
          const balances = leaveTypes.map((lt: { id: string; default_days_per_year: number }) => ({
            employee_id: empData.id,
            leave_type_id: lt.id,
            year,
            total_days: lt.default_days_per_year,
            used_days: 0,
            carried_forward_days: 0,
          }));
          await supabase.from("leave_balances").insert(balances);
        }
      }

      setStatus("success");
      setMessage(`${name} registered successfully!`);
      showToast(`${name} registered successfully!`, "success");
      setName("");
      setEmail("");
      setDepartment("");
      setDepartmentId("");
      setEmployeeCode("");

      setTimeout(() => {
        setStatus("ready");
        setMessage("Fill in details and capture face to register.");
      }, 3000);
    } catch (err) {
      setMessage("Error: " + (err as Error).message);
      setStatus("error");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Camera */}
      <Card glass className="overflow-hidden">
        <div className="relative aspect-video bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
          <div className="absolute top-3 right-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm">
              <div
                className={`w-2 h-2 rounded-full ${
                  status === "ready" ? "bg-[#2BB965] animate-pulse" : status === "success" ? "bg-[#2BB965]" : "bg-gray-400"
                }`}
              />
              <span className="text-xs text-white/80 font-medium">
                {status === "loading" ? "Loading..." : status === "capturing" ? "Capturing..." : "Camera Ready"}
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Form */}
      <Card glass className="p-6">
        <h2 className="text-lg font-semibold text-black mb-6">Employee Details</h2>
        <div className="space-y-4">
          <Input
            id="reg-name"
            label="Name *"
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            id="reg-email"
            label="Email"
            type="email"
            placeholder="john@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="reg-code"
            label="Employee Code"
            placeholder="EMP001"
            value={employeeCode}
            onChange={(e) => setEmployeeCode(e.target.value)}
          />
          <Select
            id="reg-department"
            label="Department"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
          >
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </Select>
          {departments.length === 0 && (
            <Input
              id="reg-department-text"
              label="Department (text)"
              placeholder="Engineering"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          )}

          <div className="pt-2">
            {status === "success" ? (
              <Badge variant="success">{message}</Badge>
            ) : status === "error" ? (
              <Badge variant="danger">{message}</Badge>
            ) : (
              <p className="text-sm text-[#666]">{message}</p>
            )}
          </div>

          <Button
            onClick={handleRegister}
            disabled={status === "capturing" || status === "loading"}
            className="w-full"
          >
            {status === "capturing" ? "Capturing..." : "Capture Face & Register"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
