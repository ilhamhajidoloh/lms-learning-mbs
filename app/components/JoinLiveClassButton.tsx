"use client";

import React, { useState } from "react";
import { Video, Loader2, Radio } from "lucide-react";
import { generateJitsiUrl } from "@/lib/jitsi";
import { apiFetch } from "@/lib/api";

interface JoinLiveClassButtonProps {
  liveClassId: string;
  roomName: string;
  displayName: string;
  isActive?: boolean;
  isModerator?: boolean;
  size?: "sm" | "md" | "lg";
  /** "ledger" is the flat teacher-console look; default keeps the student styling. */
  variant?: "default" | "ledger";
  className?: string;
  children?: React.ReactNode;
}

export function JoinLiveClassButton({
  liveClassId,
  roomName,
  displayName,
  isActive = false,
  isModerator = false,
  size = "md",
  variant = "default",
  className = "",
  children,
}: JoinLiveClassButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);

    try {
      // 1. Record participant attendance
      await apiFetch(`/api/live-classes/${liveClassId}/join`, {
        method: "POST",
      });
    } catch (err) {
      console.warn("Failed to log attendance:", err);
    } finally {
      // 2. Generate direct Jitsi URL with auto-filled display name, role & bypassed prejoin
      const jitsiUrl = generateJitsiUrl(roomName, displayName || "ผู้เรียน", isModerator);

      // 3. Open in new tab/window for 100% native camera/audio experience
      window.open(jitsiUrl, "_blank");
      setLoading(false);
    }
  };

  const sizeClasses = {
    sm: "px-3.5 py-1.5 text-xs rounded-xl gap-1.5",
    md: "px-5 py-2.5 text-xs rounded-xl gap-2",
    lg: "px-7 py-3.5 text-sm rounded-2xl gap-2 font-black shadow-lg shadow-red-500/30 animate-pulseGlow",
  }[size];

  if (variant === "ledger") {
    return (
      <button
        type="button"
        onClick={handleJoin}
        disabled={loading}
        className={`num inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 px-3.5 text-sm disabled:opacity-50 ${className}`}
        style={{
          backgroundColor: isActive ? "var(--lg-accent)" : "var(--lg-surface)",
          color: isActive ? "var(--lg-on-accent)" : "var(--lg-ink-2)",
          border: `1px solid ${isActive ? "var(--lg-accent)" : "var(--lg-line)"}`,
          borderRadius: 4,
        }}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {children || (isActive ? "เข้าห้องเรียน" : "เข้าห้อง")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleJoin}
      disabled={loading}
      className={`font-bold transition-all active:scale-95 flex items-center justify-center cursor-pointer text-white ${
        isActive
          ? "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-md shadow-red-500/20"
          : "bg-indigo-600 hover:bg-indigo-500 shadow-md"
      } ${sizeClasses} ${className}`}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Video className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} />
      )}
      {children || (isActive ? (
        <span className="inline-flex items-center gap-1.5">
          เข้าห้องเรียนทันที
          <Radio className="h-3.5 w-3.5 animate-pulse" />
        </span>
      ) : "เข้าสู่ห้องเรียน")}
    </button>
  );
}

export default JoinLiveClassButton;

