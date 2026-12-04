import React from "react";
import {
  ShieldCheck,
  Users,
  School,
  GraduationCap,
  ArrowRight,
  UserPlus,
  Clock,
  Layers,
  Sparkles,
} from "lucide-react";
import { tx } from "../../lib/theme";

interface StatsOverviewProps {
  displayName: string;
  counts: {
    total: number;
    admin: number;
    teacher: number;
    student: number;
  };
  pendingRequestsCount?: number;
  onNavigateTab?: (tab: "overview" | "requests" | "users" | "levels") => void;
  onOpenCreateUser?: () => void;
}

export function StatsOverview({
  displayName,
  counts,
  pendingRequestsCount = 0,
  onNavigateTab,
  onOpenCreateUser,
}: StatsOverviewProps) {
  // Calculations for proportions
  const total = counts.total || 1;
  const adminPct = Math.round((counts.admin / total) * 100);
  const teacherPct = Math.round((counts.teacher / total) * 100);
  const studentPct = Math.max(0, 100 - adminPct - teacherPct);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* ── HERO BANNER ────────────────────────────────────────── */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:p-10 shadow-xl border"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(244, 63, 94, 0.25), transparent), linear-gradient(135deg, #180d1b 0%, #111827 50%, #0d1527 100%)",
          borderColor: "rgba(244, 63, 94, 0.2)",
        }}
      >
        {/* Subtle background glow element */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-rose-300 backdrop-blur-md border border-white/10">
              <Sparkles className="h-3.5 w-3.5 text-rose-400" />
              <span>Admin Console • แผงควบคุมระบบภาพรวม</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              ยินดีต้อนรับ, <span className="bg-gradient-to-r from-rose-400 via-pink-400 to-amber-300 bg-clip-text text-transparent">{displayName}</span>
            </h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              จัดการผู้ใช้งานในระบบ Math by Seng LMS ตรวจสอบคำขอสมัครสมาชิก และกำหนดระดับชั้นเรียนได้อย่างครบถ้วนในที่เดียว
            </p>
          </div>

          {/* Quick Action buttons on Hero */}
          <div className="flex flex-wrap items-center gap-3">
            {pendingRequestsCount > 0 && onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab("requests")}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold text-amber-950 bg-amber-400 hover:bg-amber-300 shadow-lg shadow-amber-500/20 transition-all duration-200 active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Clock className="h-4 w-4" />
                <span>มี {pendingRequestsCount} คำขอรออนุมัติ</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}

            {onOpenCreateUser && (
              <button
                type="button"
                onClick={onOpenCreateUser}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-500/25 transition-all duration-200 active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>เพิ่มผู้ใช้ใหม่</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── STATS CARDS GRID ───────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Users */}
        <div
          className="rounded-3xl p-5 sm:p-6 border relative overflow-hidden transition-all duration-200 card-hover-sm group"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
              ผู้ใช้งานทั้งหมด
            </span>
            <div className="h-11 w-11 rounded-2xl bg-slate-500/10 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-transform group-hover:scale-110">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black tracking-tight" style={{ color: tx.primary }}>
              {counts.total.toLocaleString()}
            </span>
            <span className="text-xs font-medium" style={{ color: tx.muted }}>
              บัญชี
            </span>
          </div>
          <p className="text-[11px] mt-2 font-medium" style={{ color: tx.muted }}>
            รวมบัญชีทุกระดับสิทธิ์ในระบบ
          </p>
        </div>

        {/* Admins */}
        <div
          className="rounded-3xl p-5 sm:p-6 border relative overflow-hidden transition-all duration-200 card-hover-sm group"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
              ผู้ดูแลระบบ (Admin)
            </span>
            <div className="h-11 w-11 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center transition-transform group-hover:scale-110">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black tracking-tight text-rose-500">
              {counts.admin.toLocaleString()}
            </span>
            <span className="text-xs font-medium" style={{ color: tx.muted }}>
              คน ({adminPct}%)
            </span>
          </div>
          <p className="text-[11px] mt-2 font-medium" style={{ color: tx.muted }}>
            สิทธิ์การจัดการระบบขั้นสูงสุด
          </p>
        </div>

        {/* Teachers */}
        <div
          className="rounded-3xl p-5 sm:p-6 border relative overflow-hidden transition-all duration-200 card-hover-sm group"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              ครูผู้สอน (Teacher)
            </span>
            <div className="h-11 w-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center transition-transform group-hover:scale-110">
              <School className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black tracking-tight text-emerald-600 dark:text-emerald-400">
              {counts.teacher.toLocaleString()}
            </span>
            <span className="text-xs font-medium" style={{ color: tx.muted }}>
              คน ({teacherPct}%)
            </span>
          </div>
          <p className="text-[11px] mt-2 font-medium" style={{ color: tx.muted }}>
            ผู้ดูแลบทเรียนและห้องเรียนสด
          </p>
        </div>

        {/* Students */}
        <div
          className="rounded-3xl p-5 sm:p-6 border relative overflow-hidden transition-all duration-200 card-hover-sm group"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              นักเรียน (Student)
            </span>
            <div className="h-11 w-11 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center transition-transform group-hover:scale-110">
              <GraduationCap className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black tracking-tight text-purple-600 dark:text-purple-400">
              {counts.student.toLocaleString()}
            </span>
            <span className="text-xs font-medium" style={{ color: tx.muted }}>
              คน ({studentPct}%)
            </span>
          </div>
          <p className="text-[11px] mt-2 font-medium" style={{ color: tx.muted }}>
            ผู้เรียนที่ลงทะเบียนในระบบ
          </p>
        </div>
      </div>

      {/* ── RATIO DISTRIBUTION & SHORTCUT CARDS ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* User Distribution Bar Card */}
        <div
          className="lg:col-span-2 rounded-3xl p-6 sm:p-7 border"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base" style={{ color: tx.primary }}>
                สัดส่วนผู้ใช้งานในระบบ
              </h3>
              <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
                การกระจายตัวของบทบาทผู้ใช้ทั้งหมด
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-500/10" style={{ color: tx.secondary }}>
              100% ครบถ้วน
            </span>
          </div>

          {/* Segmented Multi-Bar */}
          <div className="w-full h-4 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex my-5 p-0.5 gap-0.5">
            <div
              style={{ width: `${Math.max(adminPct, counts.admin > 0 ? 3 : 0)}%` }}
              className="h-full bg-rose-500 rounded-l-full transition-all duration-500"
              title={`Admin: ${counts.admin} คน (${adminPct}%)`}
            />
            <div
              style={{ width: `${Math.max(teacherPct, counts.teacher > 0 ? 3 : 0)}%` }}
              className="h-full bg-emerald-500 transition-all duration-500"
              title={`Teacher: ${counts.teacher} คน (${teacherPct}%)`}
            />
            <div
              style={{ width: `${Math.max(studentPct, counts.student > 0 ? 3 : 0)}%` }}
              className="h-full bg-purple-500 rounded-r-full transition-all duration-500"
              title={`Student: ${counts.student} คน (${studentPct}%)`}
            />
          </div>

          {/* Detailed Legends */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-rose-500/5 border border-rose-500/15">
              <span className="h-3 w-3 rounded-full bg-rose-500 shrink-0" />
              <div>
                <p className="text-[11px] font-bold text-rose-500">Admin</p>
                <p className="text-xs font-black" style={{ color: tx.primary }}>
                  {counts.admin} <span className="text-[10px] font-normal" style={{ color: tx.muted }}>({adminPct}%)</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/15">
              <span className="h-3 w-3 rounded-full bg-emerald-500 shrink-0" />
              <div>
                <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">Teacher</p>
                <p className="text-xs font-black" style={{ color: tx.primary }}>
                  {counts.teacher} <span className="text-[10px] font-normal" style={{ color: tx.muted }}>({teacherPct}%)</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-purple-500/5 border border-purple-500/15">
              <span className="h-3 w-3 rounded-full bg-purple-500 shrink-0" />
              <div>
                <p className="text-[11px] font-bold text-purple-600 dark:text-purple-400">Student</p>
                <p className="text-xs font-black" style={{ color: tx.primary }}>
                  {counts.student} <span className="text-[10px] font-normal" style={{ color: tx.muted }}>({studentPct}%)</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Hub Navigation Card */}
        <div
          className="rounded-3xl p-6 sm:p-7 border flex flex-col justify-between"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
          }}
        >
          <div>
            <h3 className="font-bold text-base flex items-center gap-2" style={{ color: tx.primary }}>
              <Sparkles className="h-4.5 w-4.5 text-amber-500" />
              ทางลัดการจัดการ
            </h3>
            <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
              เข้าถึงส่วนการทำงานหลักของระบบอย่างรวดเร็ว
            </p>
          </div>

          <div className="space-y-2.5 mt-5">
            {onNavigateTab && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateTab("users")}
                  className="w-full flex items-center justify-between p-3 rounded-2xl transition-all duration-200 text-left border group hover:border-indigo-500/40"
                  style={{ backgroundColor: tx.elevated, borderColor: tx.borderS }}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold" style={{ color: tx.primary }}>
                        จัดการบัญชีผู้ใช้
                      </p>
                      <p className="text-[10px]" style={{ color: tx.muted }}>
                        ค้นหา แก้ไข และปรับเปลี่ยนสิทธิ์
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 group-hover:text-indigo-500 transition-all" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab("requests")}
                  className="w-full flex items-center justify-between p-3 rounded-2xl transition-all duration-200 text-left border group hover:border-amber-500/40"
                  style={{ backgroundColor: tx.elevated, borderColor: tx.borderS }}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold" style={{ color: tx.primary }}>
                        คำขอสมัครสมาชิก
                      </p>
                      <p className="text-[10px]" style={{ color: tx.muted }}>
                        อนุมัติหรือปฏิเสธคำขอใหม่ ({pendingRequestsCount})
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 group-hover:text-amber-500 transition-all" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab("levels")}
                  className="w-full flex items-center justify-between p-3 rounded-2xl transition-all duration-200 text-left border group hover:border-purple-500/40"
                  style={{ backgroundColor: tx.elevated, borderColor: tx.borderS }}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                      <Layers className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold" style={{ color: tx.primary }}>
                        ประเภทและระดับชั้น
                      </p>
                      <p className="text-[10px]" style={{ color: tx.muted }}>
                        ตั้งค่าระดับชั้นเรียนและคอร์ส
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 group-hover:text-purple-500 transition-all" />
                </button>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
