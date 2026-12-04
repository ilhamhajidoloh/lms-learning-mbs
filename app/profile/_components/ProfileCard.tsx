import React from "react";
import {
  Pencil,
  Check,
  X,
  Calendar,
  AtSign,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { tx } from "../../lib/theme";
import { Avatar } from "../../components/Avatar";
import { formatThaiDate } from "../../lib/date";

export interface RoleMeta {
  label: string;
  gradient: string;
  icon: React.ReactNode;
  desc: string;
}

interface ProfileCardProps {
  meta: RoleMeta;
  displayName: string;
  currentUsername: string;
  editingName: boolean;
  setEditingName: (v: boolean) => void;
  nameInput: string;
  setNameInput: (v: string) => void;
  handleSaveName: () => void;
  createdAt?: number | null;
  studentLevel?: string | null;
}

export default function ProfileCard({
  meta,
  displayName,
  currentUsername,
  editingName,
  setEditingName,
  nameInput,
  setNameInput,
  handleSaveName,
  createdAt,
  studentLevel,
}: ProfileCardProps) {
  const memberDateText = createdAt ? formatThaiDate(createdAt) : "มกราคม 2026";

  return (
    <div
      className="rounded-3xl border shadow-sm overflow-hidden animate-fadeIn"
      style={{
        backgroundColor: tx.surface,
        borderColor: tx.borderS,
      }}
    >
      {/* ── TOP DECORATIVE BANNER ──────────────────────────────── */}
      <div
        className="h-32 sm:h-36 w-full relative overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(244, 63, 94, 0.25), transparent), linear-gradient(135deg, #111827 0%, #1e1b4b 50%, #0f172a 100%)",
        }}
      >
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-60 h-60 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-12 -mb-12 w-52 h-52 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

        {/* Platform tag */}
        <div className="absolute top-4 right-4 z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white/90 bg-white/10 backdrop-blur-md border border-white/10 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>Math by Seng LMS</span>
          </span>
        </div>
      </div>

      {/* ── MAIN PROFILE CONTENT ───────────────────────────────── */}
      <div className="px-6 sm:px-8 pb-7 pt-0">
        
        {/* Row 1: Avatar + Action buttons aligned on header line */}
        <div className="flex items-end justify-between -mt-12 sm:-mt-14 mb-4">
          {/* Avatar with matched squircle border */}
          <div className="relative group shrink-0">
            <div
              className="p-1 rounded-3xl shadow-xl ring-4 ring-white dark:ring-slate-900"
              style={{ backgroundColor: tx.surface }}
            >
              <Avatar name={displayName} size="xl" gradient={meta.gradient} />
            </div>
            {/* Online indicator */}
            <span
              className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-emerald-500 ring-4 ring-white dark:ring-slate-900 flex items-center justify-center shadow-md"
              title="ออนไลน์"
            >
              <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            </span>
          </div>

          {/* Quick status pill on right */}
          <div className="hidden sm:flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              <span>บัญชีพร้อมใช้งาน</span>
            </span>
          </div>
        </div>

        {/* Row 2: User Name, Handle & Edit Controls */}
        <div className="space-y-1.5 mb-6">
          {editingName ? (
            <div className="flex items-center gap-2 max-w-md pt-1">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                autoFocus
                placeholder="ชื่อที่ต้องการแสดง"
                className="flex-1 px-3.5 py-1.5 rounded-xl border text-lg sm:text-xl font-bold focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                style={{
                  backgroundColor: tx.elevated,
                  borderColor: tx.border,
                  color: tx.primary,
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSaveName();
                  if (e.key === "Escape") {
                    setEditingName(false);
                    setNameInput(displayName);
                  }
                }}
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="p-2 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-all active:scale-95 cursor-pointer shadow-sm"
                title="บันทึกชื่อ"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingName(false);
                  setNameInput(displayName);
                }}
                className="p-2 rounded-xl hover:bg-slate-500/10 transition-all active:scale-95 cursor-pointer"
                style={{ color: tx.muted }}
                title="ยกเลิก"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <h1
                className="text-2xl sm:text-3xl font-black tracking-tight"
                style={{ color: tx.primary }}
              >
                {displayName}
              </h1>
              <button
                type="button"
                onClick={() => {
                  setEditingName(true);
                  setNameInput(displayName);
                }}
                className="p-1.5 rounded-xl border text-slate-400 hover:text-rose-500 hover:border-rose-500/30 hover:bg-rose-500/5 transition-all active:scale-95 cursor-pointer"
                style={{ borderColor: tx.borderS }}
                title="แก้ไขชื่อแสดงผล"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Username handle */}
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold px-2 py-0.5 rounded-lg"
              style={{ backgroundColor: tx.elevated, color: tx.muted }}
            >
              <AtSign className="h-3.5 w-3.5 text-slate-400" />
              <span>{currentUsername || "—"}</span>
            </span>
          </div>
        </div>

        {/* Row 3: Orderly Structured Metadata Grid */}
        <div
          className="pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          style={{ borderTop: `1px solid ${tx.borderS}` }}
        >
          {/* Card 1: Role */}
          <div
            className="p-3 rounded-2xl border flex items-center gap-3 transition-colors"
            style={{
              backgroundColor: tx.elevated,
              borderColor: tx.borderS,
            }}
          >
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm bg-gradient-to-r ${meta.gradient}`}
            >
              {meta.icon}
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                บทบาทในระบบ
              </p>
              <p className="text-xs font-bold truncate" style={{ color: tx.primary }}>
                {meta.label} <span className="font-normal opacity-75">({meta.desc.split(" ")[0]})</span>
              </p>
            </div>
          </div>

          {/* Card 2: Joined Date */}
          <div
            className="p-3 rounded-2xl border flex items-center gap-3 transition-colors"
            style={{
              backgroundColor: tx.elevated,
              borderColor: tx.borderS,
            }}
          >
            <div className="h-9 w-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center shrink-0">
              <Calendar className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                สมาชิกตั้งแต่
              </p>
              <p className="text-xs font-bold truncate" style={{ color: tx.primary }}>
                {memberDateText}
              </p>
            </div>
          </div>

          {/* Card 3: Grade Level (if student) OR Account Status */}
          {studentLevel ? (
            <div
              className="p-3 rounded-2xl border flex items-center gap-3 transition-colors"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
              }}
            >
              <div className="h-9 w-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <GraduationCap className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                  ระดับชั้นเรียน
                </p>
                <p className="text-xs font-bold truncate" style={{ color: tx.primary }}>
                  {studentLevel}
                </p>
              </div>
            </div>
          ) : (
            <div
              className="p-3 rounded-2xl border flex items-center gap-3 transition-colors"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
              }}
            >
              <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                  สถานะการยืนยัน
                </p>
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 truncate">
                  ยืนยันตัวตนเรียบร้อย
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
