"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { loadModels, getFaceDescriptor, detectFace, drawFaceBox } from "@/lib/face";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";

const STEPS = ["Welcome", "Personal Details", "Face Registration", "Complete"] as const;
type Step = (typeof STEPS)[number];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile } = useAuth();

  // ── Step state ──
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const [animating, setAnimating] = useState(false);

  // ── Form state ──
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");

  // ── Face state ──
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectionLoopRef = useRef<number | null>(null);
  const [modelsReady, setModelsReady] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [descriptor, setDescriptor] = useState<Float32Array | null>(null);
  const [cameraError, setCameraError] = useState("");

  // ── Completion state ──
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Pre-fill name from profile
  useEffect(() => {
    if (profile?.full_name) {
      setName(profile.full_name);
    } else if (user?.user_metadata?.full_name) {
      setName(user.user_metadata.full_name);
    }
  }, [profile, user]);

  // ── Step navigation ──
  const goTo = useCallback(
    (step: number) => {
      if (animating || step === currentStep) return;
      setDirection(step > currentStep ? "forward" : "backward");
      setAnimating(true);
      setTimeout(() => {
        setCurrentStep(step);
        setAnimating(false);
      }, 200);
    },
    [animating, currentStep]
  );

  const next = useCallback(() => {
    if (currentStep < STEPS.length - 1) goTo(currentStep + 1);
  }, [currentStep, goTo]);

  const back = useCallback(() => {
    if (currentStep > 0) goTo(currentStep - 1);
  }, [currentStep, goTo]);

  // ── Camera + Face Detection ──
  const startCamera = useCallback(async () => {
    setCameraError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraReady(true);
      }
    } catch {
      setCameraError("Unable to access camera. Please allow camera permissions and try again.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (detectionLoopRef.current) {
      cancelAnimationFrame(detectionLoopRef.current);
      detectionLoopRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
    setFaceDetected(false);
  }, []);

  // Load models & start camera when entering face step
  useEffect(() => {
    if (currentStep === 2) {
      let cancelled = false;
      (async () => {
        await loadModels();
        if (!cancelled) {
          setModelsReady(true);
          await startCamera();
        }
      })();
      return () => {
        cancelled = true;
        stopCamera();
      };
    }
  }, [currentStep, startCamera, stopCamera]);

  // Real-time face detection loop
  useEffect(() => {
    if (currentStep !== 2 || !cameraReady || !modelsReady) return;

    let running = true;

    const loop = async () => {
      if (!running || !videoRef.current) return;
      const detection = await detectFace(videoRef.current);
      setFaceDetected(!!detection);
      drawFaceBox(
        canvasRef.current,
        detection,
        detection ? "#2BB965" : "#E5E7EB",
        videoRef.current.videoWidth || 640,
        videoRef.current.videoHeight || 480
      );
      if (running) {
        detectionLoopRef.current = requestAnimationFrame(loop);
      }
    };

    detectionLoopRef.current = requestAnimationFrame(loop);

    return () => {
      running = false;
      if (detectionLoopRef.current) {
        cancelAnimationFrame(detectionLoopRef.current);
        detectionLoopRef.current = null;
      }
    };
  }, [currentStep, cameraReady, modelsReady]);

  const captureFace = useCallback(async () => {
    if (!videoRef.current || capturing) return;
    setCapturing(true);
    setError("");

    try {
      // Take multiple samples and average for better accuracy
      const descriptors: Float32Array[] = [];
      for (let i = 0; i < 3; i++) {
        const desc = await getFaceDescriptor(videoRef.current);
        if (desc) descriptors.push(desc);
        if (i < 2) await new Promise((r) => setTimeout(r, 300));
      }

      if (descriptors.length === 0) {
        setError("No face detected. Please ensure your face is clearly visible and try again.");
        setCapturing(false);
        return;
      }

      // Average the descriptors
      const avg = new Float32Array(128);
      for (const desc of descriptors) {
        for (let j = 0; j < 128; j++) {
          avg[j] += desc[j];
        }
      }
      for (let j = 0; j < 128; j++) {
        avg[j] /= descriptors.length;
      }

      setDescriptor(avg);
      stopCamera();
    } catch {
      setError("Failed to capture face. Please try again.");
    } finally {
      setCapturing(false);
    }
  }, [capturing, stopCamera]);

  // ── Final submission ──
  const handleComplete = useCallback(async () => {
    if (!user || !descriptor) return;
    setSubmitting(true);
    setError("");

    try {
      // Update user metadata with phone & designation
      const { error: metaError } = await supabase.auth.updateUser({
        data: { phone, designation },
      });
      if (metaError) throw metaError;

      // Insert employee record (only base schema fields)
      const { error: insertError } = await supabase.from("employees").insert({
        name,
        email: user.email,
        face_descriptor: Array.from(descriptor),
        department,
      });
      if (insertError) throw insertError;

      // Move to completion step
      next();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }, [user, descriptor, phone, designation, name, department, next]);

  // ── Validation helpers ──
  const isStep1Valid = name.trim() !== "" && department.trim() !== "";
  const isStep2Valid = descriptor !== null;

  // ── Step indicator ──
  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-3 mb-8">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-3">
          <div className="flex flex-col items-center gap-1.5">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                i < currentStep
                  ? "bg-[#2BB965] text-white"
                  : i === currentStep
                    ? "bg-[#2BB965] text-white shadow-lg shadow-[#2BB965]/30"
                    : "bg-[#F9F9F9] text-[#999] border border-[#E5E7EB]"
              }`}
            >
              {i < currentStep ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                i + 1
              )}
            </div>
            <span
              className={`text-xs font-medium hidden sm:block ${
                i <= currentStep ? "text-[#2BB965]" : "text-[#999]"
              }`}
            >
              {label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`w-12 h-0.5 rounded-full transition-all duration-300 -mt-5 sm:-mt-3 ${
                i < currentStep ? "bg-[#2BB965]" : "bg-[#E5E7EB]"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );

  // ── Logo ──
  const Logo = () => (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-xl bg-[#2BB965] flex items-center justify-center text-white font-bold text-xs">
        WD
      </div>
      <span className="text-lg font-bold text-black">
        <span className="text-[#2BB965]">Works</span>Delight
      </span>
    </div>
  );

  // ── Render Steps ──
  const renderWelcome = () => (
    <div className="text-center space-y-6 py-8">
      <div className="w-20 h-20 rounded-2xl bg-[#2BB965]/10 flex items-center justify-center mx-auto">
        <svg className="w-10 h-10 text-[#2BB965]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 11c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
          />
        </svg>
      </div>
      <div>
        <h2 className="text-2xl font-bold text-black">Welcome to WorksDelight</h2>
        <p className="text-[#666] mt-3 max-w-md mx-auto leading-relaxed">
          We are glad to have you on board. Let us get you set up in just a few quick steps.
          We will collect some basic information and register your face for secure,
          contactless attendance.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto pt-4">
        {[
          { icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z", label: "Your Details" },
          {
            icon: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
            label: "Face Setup",
          },
          { icon: "M5 13l4 4L19 7", label: "All Done" },
        ].map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#F9F9F9]">
            <svg className="w-6 h-6 text-[#2BB965]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={item.icon} />
            </svg>
            <span className="text-sm font-medium text-[#666]">{item.label}</span>
          </div>
        ))}
      </div>
      <Button size="lg" onClick={next} className="mt-6 min-w-[200px]">
        Get Started
      </Button>
    </div>
  );

  const renderPersonalDetails = () => (
    <div className="space-y-6 py-4">
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold text-black">Personal Details</h2>
        <p className="text-sm text-[#666] mt-1">Tell us a bit about yourself</p>
      </div>
      <div className="max-w-md mx-auto space-y-4">
        <Input
          id="name"
          label="Full Name"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          id="phone"
          label="Phone Number"
          placeholder="Enter your phone number"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <Input
          id="designation"
          label="Designation"
          placeholder="e.g. Software Engineer"
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
        />
        <Input
          id="department"
          label="Department"
          placeholder="e.g. Engineering"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        />
      </div>
      <div className="flex items-center justify-between max-w-md mx-auto pt-2">
        <Button variant="ghost" onClick={back}>
          Back
        </Button>
        <Button onClick={next} disabled={!isStep1Valid}>
          Continue
        </Button>
      </div>
    </div>
  );

  const renderFaceRegistration = () => (
    <div className="space-y-6 py-4">
      <div className="text-center mb-2">
        <h2 className="text-xl font-bold text-black">Face Registration</h2>
        <p className="text-sm text-[#666] mt-1">
          Position your face in the frame for secure attendance verification
        </p>
      </div>

      {descriptor ? (
        /* ── Face captured successfully ── */
        <div className="text-center space-y-4">
          <div className="w-24 h-24 rounded-full bg-[#2BB965]/10 flex items-center justify-center mx-auto">
            <svg className="w-12 h-12 text-[#2BB965]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-semibold text-black">Face Registered Successfully</p>
            <p className="text-sm text-[#666] mt-1">
              Your facial data has been captured and will be used for attendance verification.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setDescriptor(null);
                setError("");
                startCamera();
              }}
            >
              Retake
            </Button>
            <Button onClick={handleComplete} disabled={submitting}>
              {submitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Saving...
                </span>
              ) : (
                "Complete Setup"
              )}
            </Button>
          </div>
        </div>
      ) : (
        /* ── Camera view ── */
        <div className="max-w-md mx-auto space-y-4">
          <div
            className={`relative rounded-2xl overflow-hidden border-2 transition-colors duration-300 ${
              faceDetected ? "border-[#2BB965]" : "border-[#E5E7EB]"
            }`}
          >
            <video
              ref={videoRef}
              className="w-full aspect-[4/3] object-cover bg-black"
              playsInline
              muted
              style={{ transform: "scaleX(-1)" }}
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full"
              style={{ transform: "scaleX(-1)" }}
            />

            {/* Camera loading overlay */}
            {!cameraReady && !cameraError && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-3">
                <svg className="animate-spin w-8 h-8 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <p className="text-white text-sm font-medium">
                  {modelsReady ? "Starting camera..." : "Loading face detection models..."}
                </p>
              </div>
            )}

            {/* Face detection badge */}
            {cameraReady && (
              <div className="absolute top-3 left-3">
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-sm transition-all duration-300 ${
                    faceDetected
                      ? "bg-[#2BB965]/90 text-white"
                      : "bg-black/50 text-white/80"
                  }`}
                >
                  <div
                    className={`w-2 h-2 rounded-full ${
                      faceDetected ? "bg-white animate-pulse" : "bg-white/50"
                    }`}
                  />
                  {faceDetected ? "Face Detected" : "No Face Detected"}
                </div>
              </div>
            )}
          </div>

          {cameraError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 text-center">
              {cameraError}
            </div>
          )}

          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={back}>
              Back
            </Button>
            <Button
              onClick={captureFace}
              disabled={!faceDetected || capturing}
            >
              {capturing ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Capturing...
                </span>
              ) : (
                "Capture Face"
              )}
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div className="max-w-md mx-auto p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 text-center">
          {error}
        </div>
      )}
    </div>
  );

  const renderComplete = () => (
    <div className="text-center space-y-6 py-8">
      <div className="w-20 h-20 rounded-full bg-[#2BB965]/10 flex items-center justify-center mx-auto">
        <svg className="w-10 h-10 text-[#2BB965]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <div>
        <h2 className="text-2xl font-bold text-black">You are All Set!</h2>
        <p className="text-[#666] mt-3 max-w-md mx-auto leading-relaxed">
          Your profile has been created and your face has been registered. You can now
          use face recognition for quick and contactless attendance check-in.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
        <Button size="lg" onClick={() => router.push("/home")} className="min-w-[200px]">
          Go to Dashboard
        </Button>
      </div>
    </div>
  );

  const stepRenderers = [renderWelcome, renderPersonalDetails, renderFaceRegistration, renderComplete];

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-8 px-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="flex justify-center mb-8">
          <Logo />
        </div>

        <StepIndicator />

        <Card glass className="p-8">
          {/* Step content with fade transition */}
          <div
            className={`transition-all duration-200 ease-in-out ${
              animating
                ? direction === "forward"
                  ? "opacity-0 translate-x-4"
                  : "opacity-0 -translate-x-4"
                : "opacity-100 translate-x-0"
            }`}
          >
            {stepRenderers[currentStep]()}
          </div>
        </Card>

        {/* Footer note */}
        <p className="text-center text-xs text-[#999] mt-6">
          Your data is encrypted and stored securely. By continuing, you agree to our privacy policy.
        </p>
      </div>
    </div>
  );
}
