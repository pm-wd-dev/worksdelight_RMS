"use client";

interface ScanOverlayProps {
  status: "idle" | "detecting" | "scanning" | "recognized" | "unknown";
  progress: number; // 0-100
}

export default function ScanOverlay({ status, progress }: ScanOverlayProps) {
  const showScanLine = status === "detecting" || status === "scanning";

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Scan line animation */}
      {showScanLine && (
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#2BB965] to-transparent opacity-60 animate-scan-line" />
        </div>
      )}

      {/* Progress bar during multi-frame capture */}
      {status === "scanning" && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Status indicator */}
      <div className="absolute top-3 right-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm">
          <div
            className={`w-2 h-2 rounded-full ${
              status === "idle"
                ? "bg-gray-400"
                : status === "detecting"
                ? "bg-[#2BB965] animate-pulse"
                : status === "scanning"
                ? "bg-amber-400 animate-pulse"
                : status === "recognized"
                ? "bg-[#2BB965]"
                : "bg-red-400"
            }`}
          />
          <span className="text-xs text-white/80 font-medium">
            {status === "idle"
              ? "Waiting"
              : status === "detecting"
              ? "Face Detected"
              : status === "scanning"
              ? "Scanning..."
              : status === "recognized"
              ? "Recognized"
              : "Unknown"}
          </span>
        </div>
      </div>
    </div>
  );
}
