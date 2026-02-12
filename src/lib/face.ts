"use client";

import * as faceapi from "face-api.js";

let modelsLoaded = false;

// Singleton detect options — created once at module scope
const DETECT_OPTIONS = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 });

export async function loadModels() {
  if (modelsLoaded) return;
  await Promise.all([
    faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
    faceapi.nets.ssdMobilenetv1.loadFromUri("/models"),
    faceapi.nets.faceLandmark68Net.loadFromUri("/models"),
    faceapi.nets.faceRecognitionNet.loadFromUri("/models"),
  ]);
  modelsLoaded = true;

  // Warm-up dummy detection to eliminate first-use lag
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 120;
    await faceapi.detectSingleFace(canvas, DETECT_OPTIONS);
  } catch {
    // warm-up failure is non-critical
  }
}

// Fast face detection using TinyFaceDetector (for real-time overlay)
export async function detectFace(
  input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement
): Promise<faceapi.FaceDetection | null> {
  const detection = await faceapi.detectSingleFace(input, DETECT_OPTIONS);
  return detection ?? null;
}

// Full descriptor extraction (for recognition) — uses TinyFaceDetector for speed
export async function getFaceDescriptor(
  input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement
): Promise<Float32Array | null> {
  const detection = await faceapi
    .detectSingleFace(input, DETECT_OPTIONS)
    .withFaceLandmarks()
    .withFaceDescriptor();
  return detection ? detection.descriptor : null;
}

// Multi-frame capture: averages multiple descriptors for better accuracy
export async function getMultiFrameDescriptor(
  video: HTMLVideoElement,
  frames = 5,
  delayMs = 200,
  onProgress?: (frame: number, total: number) => void
): Promise<Float32Array | null> {
  const descriptors: Float32Array[] = [];

  for (let i = 0; i < frames; i++) {
    const descriptor = await getFaceDescriptor(video);
    if (descriptor) {
      descriptors.push(descriptor);
    }
    onProgress?.(i + 1, frames);
    if (i < frames - 1) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  if (descriptors.length === 0) return null;

  // Average all descriptors
  const avg = new Float32Array(128);
  for (const desc of descriptors) {
    for (let i = 0; i < 128; i++) {
      avg[i] += desc[i];
    }
  }
  for (let i = 0; i < 128; i++) {
    avg[i] /= descriptors.length;
  }

  return avg;
}

export function matchFace(
  descriptor: Float32Array,
  storedDescriptors: { employee_id: string; name: string; descriptor: number[] }[],
  threshold = 0.5
): { employee_id: string; name: string; distance: number } | null {
  let bestMatch: { employee_id: string; name: string; distance: number } | null = null;

  for (const stored of storedDescriptors) {
    const storedDesc = new Float32Array(stored.descriptor);
    const distance = faceapi.euclideanDistance(descriptor, storedDesc);
    if (distance < threshold && (!bestMatch || distance < bestMatch.distance)) {
      bestMatch = {
        employee_id: stored.employee_id,
        name: stored.name,
        distance,
      };
    }
  }

  return bestMatch;
}

// Draw a styled bounding box on canvas — null-safe
export function drawFaceBox(
  canvas: HTMLCanvasElement | null,
  detection: faceapi.FaceDetection | null,
  color: string = "#2BB965",
  videoWidth: number = 640,
  videoHeight: number = 480
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Scale canvas to match actual display
  canvas.width = videoWidth;
  canvas.height = videoHeight;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!detection) return;

  const { x, y, width, height } = detection.box;
  const cornerLen = Math.min(width, height) * 0.2;
  const lineWidth = 3;

  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";

  // Top-left corner
  ctx.beginPath();
  ctx.moveTo(x, y + cornerLen);
  ctx.lineTo(x, y);
  ctx.lineTo(x + cornerLen, y);
  ctx.stroke();

  // Top-right corner
  ctx.beginPath();
  ctx.moveTo(x + width - cornerLen, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width, y + cornerLen);
  ctx.stroke();

  // Bottom-left corner
  ctx.beginPath();
  ctx.moveTo(x, y + height - cornerLen);
  ctx.lineTo(x, y + height);
  ctx.lineTo(x + cornerLen, y + height);
  ctx.stroke();

  // Bottom-right corner
  ctx.beginPath();
  ctx.moveTo(x + width - cornerLen, y + height);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x + width, y + height - cornerLen);
  ctx.stroke();

  // Semi-transparent fill
  ctx.fillStyle = color + "10";
  ctx.fillRect(x, y, width, height);
}
