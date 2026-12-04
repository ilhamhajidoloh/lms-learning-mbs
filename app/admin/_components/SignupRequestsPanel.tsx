import React, { useState } from "react";
import {
  Check,
  Clock,
  GraduationCap,
  Mail,
  School,
  Search,
  UserCheck,
  X,
  Sparkles,
  Inbox,
} from "lucide-react";
import { tx } from "../../lib/theme";
import { formatThaiDateTime } from "../../lib/date";
import { Avatar } from "../../components/Avatar";

export interface SignupRequest {
  id: string;
  email: string;
  username: string;
  displayName: string;
  requestedRole: "teacher" | "student";
  createdAt: number;
}

interface SignupRequestsPanelProps {
  requests: SignupRequest[];
  loading: boolean;
  onReview: (request: SignupRequest, action: "approve" | "reject") => void;
}

export function SignupRequestsPanel({
  requests,
  loading,
  onReview,
}: SignupRequestsPanelProps) {
  const [filterQuery, setFilterQuery] = useState("");

  const filteredRequests = requests.filter((r) => {
    const q = filterQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      r.displayName.toLowerCase().includes(q) ||
      r.username.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q)
    );
  });

  return (
    <section
      className="rounded-3xl border shadow-sm overflow-hidden animate-fadeIn"
      style={{ backgroundColor: tx.surface, borderColor: tx.borderS }}
    >
      {/* ── HEADER & SEARCH ────────────────────────────────────── */}
      <div
        className="px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        style={{ borderBottom: `1px solid ${tx.borderS}` }}
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold" style={{ color: tx.primary }}>
                คำขอสมัครสมาชิก
              </h2>
              {requests.length > 0 ? (
                <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                  รอพิจารณา {requests.length} รายการ
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  ไม่มีค้าง
                </span>
              )}
            </div>
            <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
              ตรวจสอบและอนุมัติการลงทะเบียนสำหรับผู้ใช้งานใหม่
            </p>
          </div>
        </div>

        {/* Quick Search inside panel */}
        {requests.length > 0 && (
          <div className="relative w-full md:w-72">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none"
              style={{ color: tx.faint }}
            />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="ค้นหาชื่อ, username หรืออีเมล..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
                color: tx.primary,
              }}
            />
          </div>
        )}
      </div>

      {/* ── CONTENT BODY ───────────────────────────────────────── */}
      {loading ? (
        /* Skeleton shimmer states */
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-4 rounded-2xl border flex items-center justify-between gap-4 skeleton"
              style={{ borderColor: tx.borderS }}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full skeleton-avatar" />
                <div className="space-y-2">
                  <div className="w-32 h-4 skeleton-text" />
                  <div className="w-48 h-3 skeleton-text" />
                </div>
              </div>
              <div className="flex gap-2">
                <div className="w-20 h-8 rounded-xl skeleton-text" />
                <div className="w-20 h-8 rounded-xl skeleton-text" />
              </div>
            </div>
          ))}
        </div>
      ) : requests.length === 0 ? (
        /* All clear empty state */
        <div className="py-16 px-6 text-center flex flex-col items-center justify-center">
          <div className="h-16 w-16 rounded-3xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
            <UserCheck className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold" style={{ color: tx.primary }}>
            ยอดเยี่ยม! ไม่มีคำขอสมัครสมาชิกที่รออนุมัติ
          </h3>
          <p className="text-xs max-w-sm mt-1" style={{ color: tx.muted }}>
            ผู้ใช้งานทุกคนได้รับการพิจารณาเรียบร้อยแล้ว เมื่อมีคำขอใหม่จะปรากฏที่นี่ทันที
          </p>
        </div>
      ) : filteredRequests.length === 0 ? (
        /* Filter not found empty state */
        <div className="py-12 px-6 text-center flex flex-col items-center justify-center">
          <Inbox className="h-10 w-10 text-slate-400 mb-2" />
          <p className="text-sm font-bold" style={{ color: tx.primary }}>
            ไม่พบคัดกรองที่ตรงกับคำค้นหา
          </p>
          <p className="text-xs mt-1" style={{ color: tx.muted }}>
            ลองเปลี่ยนคำค้นหาเป็นชื่อผู้ใช้หรืออีเมลอื่น
          </p>
        </div>
      ) : (
        /* Requests Card List */
        <div className="divide-y" style={{ borderColor: tx.borderS }}>
          {filteredRequests.map((request) => {
            const isTeacher = request.requestedRole === "teacher";

            return (
              <div
                key={request.id}
                className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 hover:bg-slate-500/5 transition-colors"
              >
                {/* User Info Column */}
                <div className="flex items-start sm:items-center gap-4">
                  <Avatar name={request.displayName} size="md" />
                  
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-sm sm:text-base leading-tight" style={{ color: tx.primary }}>
                        {request.displayName}
                      </h4>
                      <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-slate-500/10" style={{ color: tx.muted }}>
                        @{request.username}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: tx.muted }}>
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" /> {request.email}
                      </span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" /> ส่งคำขอเมื่อ {formatThaiDateTime(request.createdAt)}
                      </span>
                    </div>

                    <div className="pt-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                          isTeacher
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            : "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
                        }`}
                      >
                        {isTeacher ? (
                          <>
                            <School className="h-3.5 w-3.5" /> ขอสมัครเป็นครูผู้สอน (Teacher)
                          </>
                        ) : (
                          <>
                            <GraduationCap className="h-3.5 w-3.5" /> ขอสมัครเป็นนักเรียน (Student)
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions Column */}
                <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                  <button
                    type="button"
                    onClick={() => onReview(request, "reject")}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 border text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 border-rose-500/20 active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                    <span>ปฏิเสธ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onReview(request, "approve")}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20 transition-all duration-200 active:scale-95 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    <span>อนุมัติคำขอ</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
