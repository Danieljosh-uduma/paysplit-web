"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, Check, RotateCcw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { OnboardingFrame } from "@/components/onboarding-frame";
import { Button } from "@/components/ui/button";
import { getKycStatus } from "@/lib/api";
import { qk } from "@/lib/query-keys";

const KYC_STEPS = ["Identity Verification", "Biometrics Liveness"];

export default function OnboardingLivenessPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const status = useQuery({ queryKey: qk.kycStatus, queryFn: getKycStatus });
  const approved = status.data?.kyc_status === "approved";

  const startCamera = useCallback(async () => {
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
      setCameraError("Camera access is unavailable. Check your browser permission or continue without a photo.");
    }
  }, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  function takePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    const size = Math.min(video.videoWidth, video.videoHeight);
    const x = (video.videoWidth - size) / 2;
    const y = (video.videoHeight - size) / 2;
    canvas.width = size;
    canvas.height = size;
    canvas.getContext("2d")?.drawImage(video, x, y, size, size, 0, 0, size, size);
    setPhoto(canvas.toDataURL("image/jpeg", 0.88));
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraReady(false);
  }

  function retakePhoto() {
    setPhoto(null);
  }

  return (
    <OnboardingFrame currentStep={2} steps={KYC_STEPS} previousHref="/onboarding/kyc">
      <div className="flex min-h-[500px] flex-col">
        <div>
          <p className="text-sm font-medium text-[#329fe8]">Step 2 of 2</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Biometric Liveness Verification</h1>
          <p className="mt-2 text-base leading-relaxed text-[#475467]">Ensure you are in good lighting. Look directly into the camera frame.</p>
        </div>

        {status.isPending ? <div className="mt-8 aspect-[16/7] animate-pulse rounded-2xl bg-[#f1f3f5]" aria-busy="true" /> : status.isError ? <p role="alert" className="mt-6 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">We could not confirm your identity status. Return to identity verification and try again.</p> : !approved ? (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <p className="font-semibold text-amber-950">Verify your BVN first</p>
            <p className="mt-1 text-sm text-amber-900">A selfie does not replace identity verification. Complete the BVN check before continuing.</p>
            <Link href="/onboarding/kyc" className="mt-4 inline-flex h-10 items-center rounded-lg bg-[#329fe8] px-4 text-sm font-medium text-white">Back to identity verification</Link>
          </div>
        ) : (
          <>
            <div className="relative mt-7 aspect-[16/7] min-h-[230px] overflow-hidden rounded-2xl bg-[#eef1f3]">
              {photo ? <Image src={photo} alt="Selfie captured on this device" fill unoptimized className="object-cover" /> : (
                <>
                  <video ref={videoRef} autoPlay muted playsInline className="size-full object-cover" aria-label="Live camera preview" />
                  {!cameraReady ? <div className="absolute inset-0 flex items-center justify-center bg-[#f5f6f7] px-5 text-center text-sm text-[#667085]">{cameraError || "Your camera preview will appear here."}</div> : null}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><div className="size-[min(58vw,240px)] rounded-full border-[5px] border-[#ce6254] shadow-[0_0_0_999px_rgba(255,255,255,0.16)] sm:size-[250px]" /></div>
                </>
              )}
              {photo ? <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white"><Check className="size-3.5" />Captured</span> : null}
            </div>

            <p className="mt-3 text-center text-sm text-[#344054]">{photo ? "Photo captured on this device" : "Position your face inside the oval"}</p>
            <div className="mt-auto pt-5">
              {photo ? <div className="grid gap-3 sm:grid-cols-[auto_1fr]"><Button type="button" variant="outline" className="h-12" onClick={retakePhoto}><RotateCcw className="mr-2 size-4" />Retake photo</Button><Link href="/dashboard" className="flex h-12 items-center justify-center rounded-xl bg-[#329fe8] text-base font-medium text-white hover:bg-[#258bcf]">Continue to dashboard</Link></div> : <Button type="button" className="h-12 w-full bg-[#329fe8] text-base hover:bg-[#258bcf]" onClick={cameraReady ? takePhoto : () => void startCamera()}><Camera className="mr-2 size-5" />{cameraReady ? "Take shot" : cameraError ? "Try camera again" : "Start camera"}</Button>}
            </div>

            <p className="mt-4 rounded-xl bg-[#f7f9fb] p-3 text-xs leading-relaxed text-[#667085]">Your BVN was verified by Paystack. This camera preview is optional, stays in this browser, and is not uploaded. PaySplit does not currently perform a liveness check.</p>
          </>
        )}
      </div>
    </OnboardingFrame>
  );
}
