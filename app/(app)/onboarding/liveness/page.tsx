"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Check, Loader2 } from "lucide-react";

import { OnboardingFrame } from "@/components/onboarding-frame";
import { Button } from "@/components/ui/button";
import {
  getKycStatus,
  messageFromError,
  submitLiveness,
  type KycLivenessResult,
} from "@/lib/api";
import { qk } from "@/lib/query-keys";

function downscaleToJpeg(source: CanvasImageSource, width: number, height: number): string {
  const maxDim = 960;
  const scale = Math.min(1, maxDim / Math.max(width, height));
  const targetW = Math.max(1, Math.round(width * scale));
  const targetH = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  canvas.getContext("2d")?.drawImage(source, 0, 0, targetW, targetH);
  return canvas.toDataURL("image/jpeg", 0.88);
}

export default function OnboardingLivenessPage() {
  const queryClient = useQueryClient();
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoFromCamera, setPhotoFromCamera] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [result, setResult] = useState<KycLivenessResult | null>(null);
  const [apiError, setApiError] = useState("");

  const status = useQuery({ queryKey: qk.kycStatus, queryFn: getKycStatus });
  const approved = status.data?.kyc_status === "approved";
  const livenessVerified =
    !rechecking && Boolean(result?.ok || status.data?.liveness_verified);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraReady(false);
  }, []);

  const verify = useMutation({
    mutationFn: submitLiveness,
    onMutate: () => {
      setApiError("");
    },
    onSuccess: (data) => {
      setResult(data);
      setRechecking(false);
      queryClient.setQueryData(qk.kycStatus, data.status);
      queryClient.invalidateQueries({ queryKey: qk.me });
    },
    onError: (error) => {
      setApiError(messageFromError(error, "Could not complete Dojah liveness verification."));
    },
  });

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is unavailable. Upload a selfie photo instead.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraError("");
      setCameraReady(true);
    } catch {
      setCameraError("Camera access is unavailable. Allow camera access or upload a photo.");
    }
  }, []);

  useEffect(() => {
    if (!approved || livenessVerified || photo || streamRef.current) return;
    let cancelled = false;
    const init = async () => {
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraError("");
        setCameraReady(true);
      } catch {
        // User can start manually or upload a photo.
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, [approved, livenessVerified, photo]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  function takeShot() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const size = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;
    const crop = document.createElement("canvas");
    const target = Math.min(960, size);
    crop.width = target;
    crop.height = target;
    crop.getContext("2d")?.drawImage(video, sx, sy, size, size, 0, 0, target, target);
    const dataUrl = crop.toDataURL("image/jpeg", 0.88);
    setPhoto(dataUrl);
    setPhotoFromCamera(true);
    setResult(null);
    stopCamera();
    verify.mutate(dataUrl);
  }

  function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setApiError("Please choose an image file (JPEG or PNG).");
      return;
    }
    setCameraError("");
    setApiError("");
    setResult(null);
    stopCamera();

    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const dataUrl = downscaleToJpeg(img, img.naturalWidth, img.naturalHeight);
      URL.revokeObjectURL(objectUrl);
      setPhoto(dataUrl);
      setPhotoFromCamera(false);
      verify.mutate(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setApiError("Could not read that image file. Try a JPEG or PNG photo.");
    };
    img.src = objectUrl;
  }

  function retake() {
    setPhoto(null);
    setResult(null);
    setApiError("");
    setRechecking(true);
    void startCamera();
  }

  const failedMessage = apiError || (result && !result.ok ? result.reason : "") || "";

  const ringClass = verify.isPending
    ? "border-[#38a6f3]"
    : livenessVerified
      ? "border-emerald-500"
      : failedMessage
        ? "border-rose-500"
        : "border-[#b57b5b]";

  return (
    <OnboardingFrame currentStep={3} previousHref="/onboarding/kyc">
      <div className="flex min-h-[500px] flex-col">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-[#182230] sm:text-[30px]">
            Biometric Liveness Verification
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#667085] sm:text-[15px]">
            Ensure you are in good lighting. Look directly into the camera frame.
          </p>
        </div>

        {status.isPending ? (
          <div className="mt-7 aspect-[16/9] animate-pulse rounded-[20px] bg-[#f4f6f8]" aria-busy="true" />
        ) : status.isError ? (
          <div role="alert" className="mt-7 rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
            <p className="font-medium">We could not confirm your identity status.</p>
            <Button variant="outline" className="mt-3 h-9 bg-white" onClick={() => status.refetch()}>
              Try again
            </Button>
          </div>
        ) : !approved ? (
          <div className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <p className="font-semibold text-amber-950">Verify your identity first</p>
            <p className="mt-1 text-sm text-amber-900">
              Complete identity verification before taking your biometric liveness shot.
            </p>
            <Link
              href="/onboarding/kyc"
              className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#38a6f3] px-4 text-sm font-medium text-white hover:bg-[#2795e2]"
            >
              Back to identity verification
            </Link>
          </div>
        ) : (
          <>
            <div className="relative mt-7 aspect-[16/9] min-h-[250px] w-full overflow-hidden rounded-[20px] bg-[#f3f5f7]">
              {photo ? (
                <Image
                  src={photo}
                  alt="Selfie captured for biometric liveness"
                  fill
                  unoptimized
                  className={`object-cover ${photoFromCamera ? "-scale-x-100" : ""}`}
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`size-full -scale-x-100 object-cover transition-opacity duration-300 ${
                      cameraReady ? "opacity-100" : "opacity-0"
                    }`}
                    aria-label="Live camera preview"
                  />
                  {!cameraReady ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                      <Camera className="size-8 text-[#98a2b3]" aria-hidden="true" />
                      <p className="mt-2 max-w-xs text-xs text-[#667085]">
                        {cameraError || "Camera preview will appear inside the circle."}
                      </p>
                    </div>
                  ) : null}
                </>
              )}

              {/* Light frosted backdrop with crisp circular spotlight cutout matching Figma */}
              <div
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                aria-hidden="true"
              >
                <div
                  className={`relative aspect-square h-[82%] max-h-[260px] overflow-hidden rounded-full border-[3px] shadow-[0_0_0_999px_rgba(255,255,255,0.78)] transition-colors duration-300 ${ringClass}`}
                >
                  {verify.isPending ? (
                    <div className="animate-ps-scan absolute inset-x-0 top-1/2 h-14 -translate-y-1/2 bg-gradient-to-b from-transparent via-[#38a6f3]/35 to-transparent" />
                  ) : null}
                </div>
              </div>

              {livenessVerified ? (
                <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm">
                  <Check className="size-3.5" aria-hidden="true" />
                  Verified{result?.probability != null ? ` · ${result.probability}%` : ""}
                </span>
              ) : null}
            </div>

            <p className="mt-4 text-center text-sm font-medium text-[#182230]">
              {verify.isPending
                ? "Verifying your selfie with Dojah…"
                : livenessVerified
                  ? "Biometric liveness verified"
                  : "Position your face inside the oval"}
            </p>

            {failedMessage ? (
              <p role="alert" className="mt-2 text-center text-sm text-rose-600">
                {failedMessage}
              </p>
            ) : null}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="user"
              className="sr-only"
              aria-label="Upload selfie photo"
              onChange={handleFileUpload}
            />

            <div className="mt-6 space-y-3">
              {livenessVerified ? (
                <>
                  <Link
                    href="/dashboard"
                    className="flex h-12 w-full items-center justify-center rounded-xl bg-[#38a6f3] text-[15px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#2795e2] active:scale-[0.99]"
                  >
                    Continue to dashboard
                  </Link>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={retake}
                      className="text-xs font-medium text-[#667085] hover:text-[#182230]"
                    >
                      Retake photo
                    </button>
                  </div>
                </>
              ) : photo ? (
                <>
                  <Button
                    type="button"
                    className="h-12 w-full rounded-xl bg-[#38a6f3] text-[15px] font-medium text-white hover:bg-[#2795e2]"
                    disabled={verify.isPending}
                    onClick={retake}
                  >
                    {verify.isPending ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                        Verifying…
                      </>
                    ) : (
                      "Retake shot"
                    )}
                  </Button>
                  <div className="flex items-center justify-center gap-4 text-xs">
                    <button
                      type="button"
                      disabled={verify.isPending}
                      onClick={() => verify.mutate(photo)}
                      className="font-medium text-[#38a6f3] hover:underline disabled:opacity-50"
                    >
                      Retry verification
                    </button>
                    <button
                      type="button"
                      disabled={verify.isPending}
                      onClick={() => fileInputRef.current?.click()}
                      className="font-medium text-[#667085] hover:text-[#182230] disabled:opacity-50"
                    >
                      Upload another photo
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    className="h-12 w-full rounded-xl bg-[#38a6f3] text-[15px] font-medium text-white hover:bg-[#2795e2]"
                    disabled={verify.isPending}
                    onClick={cameraReady ? takeShot : () => void startCamera()}
                  >
                    {cameraReady ? "Take shot" : "Start camera"}
                  </Button>
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-medium text-[#667085] hover:text-[#38a6f3]"
                    >
                      Or upload a selfie photo
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </OnboardingFrame>
  );
}
