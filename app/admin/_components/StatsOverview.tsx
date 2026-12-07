import React, { useState } from "react";
import type { AppUser, Course, CourseLevelOption } from "../../context/UserContext";
import { formatThaiDate } from "../../lib/date";
import type { AdminTab } from "./AdminHeader";
import { RoleBadge } from "./RoleBadge";
import { RequestRow, RequestSkeleton, type SignupRequest } from "./SignupRequestsPanel";
import { lg, panelStyle, btn, SectionHead, RoleGlyph } from "../../components/ledger";

const DAY_MS = 24 * 60 * 60 * 1000;
const PREVIEW_ROWS = 5;

interface StatsOverviewProps {
  counts: { total: number; admin: number; teacher: number; student: number };
  users: AppUser[];
  loadingUsers: boolean;
  requests: SignupRequest[];
  loadingRequests: boolean;
  onReview: (request: SignupRequest, action: "approve" | "reject") => void;
  levels: CourseLevelOption[];
  courses: Course[];
  onNavigateTab: (tab: AdminTab) => void;
  onOpenCreateUser: () => void;
}

const pct = (n: number, total: number) => (total ? (n / total) * 100 : 0);
const fmtPct = (n: number, total: number) => `${pct(n, total).toFixed(1)}%`;

function StatCell({
  label,
  value,
  note,
  glyph,
  last,
}: {
  label: string;
  value: number;
  note: React.ReactNode;
  glyph?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className="px-6 py-5"
      style={last ? undefined : { borderRight: `1px solid ${lg.lineSoft}` }}
    >
      <div className="flex items-center gap-2 text-[13px]" style={{ color: lg.muted }}>
        {glyph}
        {label}
      </div>
      <div className="num mt-1 text-4xl font-medium leading-tight">{value.toLocaleString()}</div>
      <div className="num mt-0.5 text-xs">{note}</div>
    </div>
  );
}

export function StatsOverview({
  counts,
  users,
  loadingUsers,
  requests,
  loadingRequests,
  onReview,
  levels,
  courses,
  onNavigateTab,
  onOpenCreateUser,
}: StatsOverviewProps) {
  // Captured once per mount so render stays pure.
  const [now] = useState(() => Date.now());
  const newIn30Days = users.filter((u) => now - u.createdAt <= 30 * DAY_MS).length;

  const recentUsers = [...users].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);

  const levelRows = levels.map((l) => ({
    ...l,
    students: users.filter((u) => u.role === "student" && u.studentLevel === l.value).length,
    courses: courses.filter((c) => c.level === l.value).length,
  }));
  const maxStudents = Math.max(1, ...levelRows.map((l) => l.students));

  const seeAll = (tab: AdminTab, label: string) => (
    <button
      type="button"
      onClick={() => onNavigateTab(tab)}
      className="num cursor-pointer text-xs hover:underline"
      style={{ color: lg.accent }}
    >
      {label} →
    </button>
  );

  return (
    <div className="lg-stagger flex flex-col gap-8">
      {/* ── Totals strip ─────────────────────────────────────── */}
      <section aria-label="สรุปจำนวนผู้ใช้" style={panelStyle}>
        <div className="lg-stagger grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
          <StatCell
            label="ผู้ใช้ทั้งหมด"
            value={counts.total}
            note={<span style={{ color: lg.accent }}>+{newIn30Days} ใน 30 วัน</span>}
          />
          <StatCell
            label="ผู้ดูแลระบบ"
            glyph={<RoleGlyph role="admin" size={18} />}
            value={counts.admin}
            note={<span style={{ color: lg.muted }}>{fmtPct(counts.admin, counts.total)}</span>}
          />
          <StatCell
            label="ครูผู้สอน"
            glyph={<RoleGlyph role="teacher" size={18} />}
            value={counts.teacher}
            note={<span style={{ color: lg.muted }}>{fmtPct(counts.teacher, counts.total)}</span>}
          />
          <StatCell
            label="นักเรียน"
            glyph={<RoleGlyph role="student" size={18} />}
            value={counts.student}
            note={<span style={{ color: lg.muted }}>{fmtPct(counts.student, counts.total)}</span>}
            last
          />
        </div>
        <div className="px-6 pb-4 pt-3.5" style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
          <div
            className="flex h-2.5 gap-0.5"
            role="img"
            aria-label={`สัดส่วน: ผู้ดูแล ${counts.admin}, ครู ${counts.teacher}, นักเรียน ${counts.student}`}
          >
            {counts.admin > 0 && (
              <div className="lg-draw transition-[width] duration-500 ease-out" style={{ width: `${pct(counts.admin, counts.total)}%`, minWidth: 4, backgroundColor: lg.ink }} />
            )}
            {counts.teacher > 0 && (
              <div className="lg-draw transition-[width] duration-500 ease-out" style={{ width: `${pct(counts.teacher, counts.total)}%`, minWidth: 4, backgroundColor: lg.muted }} />
            )}
            {counts.student > 0 && (
              <div
                className="lg-draw flex-1"
                style={{
                  background: `repeating-linear-gradient(90deg, ${lg.line} 0 1px, ${lg.lineSoft} 1px 8px)`,
                }}
              />
            )}
          </div>
          <div className="num mt-1.5 flex justify-between text-[11px]" style={{ color: lg.muted }} aria-hidden="true">
            <span>0</span>
            <span>¼</span>
            <span>½</span>
            <span>¾</span>
            <span>1</span>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-start gap-8">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-8">
          {/* ── 1. Pending requests ───────────────────────────── */}
          <section style={panelStyle}>
            <SectionHead n={1} title="คำขอสมัครที่รออนุมัติ" meta={`${requests.length} รายการ`} />
            {loadingRequests ? (
              <RequestSkeleton />
            ) : requests.length === 0 ? (
              <p className="m-0 px-6 py-7 text-[15px]" style={{ color: lg.ink2 }}>
                ไม่มีคำขอค้าง{" "}
                <span className="num text-xs" style={{ color: lg.muted }}>
                  · ∅
                </span>
              </p>
            ) : (
              <>
                {requests.slice(0, PREVIEW_ROWS).map((r, i) => (
                  <RequestRow key={r.id} request={r} index={i} onReview={onReview} />
                ))}
                {requests.length > PREVIEW_ROWS && (
                  <div className="px-6 py-3">{seeAll("requests", `ดูอีก ${requests.length - PREVIEW_ROWS} รายการ`)}</div>
                )}
              </>
            )}
          </section>

          {/* ── 2. Newest users ───────────────────────────────── */}
          <section style={panelStyle}>
            <SectionHead n={2} title="ผู้ใช้ล่าสุด" meta={`${counts.total} บัญชี`}>
              <button type="button" onClick={onOpenCreateUser} className={btn.base} style={btn.ink}>
                + เพิ่มผู้ใช้
              </button>
            </SectionHead>
            <div className="md:hidden">
              {loadingUsers
                ? Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="px-5 py-3.5" style={{ borderTop: i ? `1px solid ${lg.lineSoft}` : undefined }}>
                      <div className="h-4 w-full rounded skeleton-text" />
                    </div>
                  ))
                : recentUsers.map((u, i) => (
                    <div
                      key={u.id}
                      className="lg-row flex items-center justify-between gap-3 px-5 py-3"
                      style={{ borderTop: i ? `1px solid ${lg.lineSoft}` : undefined }}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-normal">{u.displayName}</div>
                        <div className="num truncate text-xs" style={{ color: lg.muted }}>
                          @{u.username} · {formatThaiDate(u.createdAt)}
                        </div>
                      </div>
                      <RoleBadge role={u.role} />
                    </div>
                  ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[520px] border-collapse text-sm">
                <tbody>
                  {loadingUsers
                    ? Array.from({ length: 4 }, (_, i) => (
                        <tr key={i} style={{ borderTop: i ? `1px solid ${lg.lineSoft}` : undefined }}>
                          <td className="px-6 py-3.5">
                            <div className="h-4 w-full rounded skeleton-text" />
                          </td>
                        </tr>
                      ))
                    : recentUsers.map((u, i) => (
                        <tr
                          key={u.id}
                          className="lg-row"
                          style={{ borderTop: i ? `1px solid ${lg.lineSoft}` : undefined }}
                        >
                          <td className="py-2.5 pl-6 pr-3">
                            <span className="font-normal">{u.displayName}</span>{" "}
                            <span className="num text-xs" style={{ color: lg.muted }}>
                              @{u.username}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <RoleBadge role={u.role} />
                          </td>
                          <td className="num py-2.5 pl-3 pr-6 text-right text-xs" style={{ color: lg.muted }}>
                            {formatThaiDate(u.createdAt)}
                          </td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
            <div
              className="num flex justify-between px-6 py-3 text-xs"
              style={{ borderTop: `1px solid ${lg.lineSoft}`, color: lg.muted }}
            >
              <span>
                แสดง {recentUsers.length} จาก {counts.total}
              </span>
              {seeAll("users", "ดูทั้งหมด")}
            </div>
          </section>
        </div>

        {/* ── 3. Levels ────────────────────────────────────────── */}
        <aside className="min-w-0 flex-[1_1_300px]" style={panelStyle}>
          <SectionHead n={3} title="ระดับชั้น" as="h2" />
          <div
            className="num grid grid-cols-[1fr_64px_56px] px-6 pb-1 pt-2.5 text-[11px]"
            style={{ color: lg.muted }}
          >
            <span>ชั้น</span>
            <span className="text-right">นักเรียน</span>
            <span className="text-right">คอร์ส</span>
          </div>
          {levelRows.length === 0 ? (
            <p className="m-0 px-6 py-5 text-sm" style={{ color: lg.ink2 }}>
              ยังไม่มีระดับชั้น
            </p>
          ) : (
            levelRows.map((l) => (
              <div key={l.id} className="px-6 py-2.5" style={{ borderBottom: `1px solid ${lg.lineSoft}` }}>
                <div className="grid grid-cols-[1fr_64px_56px] items-baseline text-sm">
                  <span className="truncate font-normal">{l.label}</span>
                  <span className="num text-right">{l.students}</span>
                  <span className="num text-right" style={{ color: lg.muted }}>
                    {l.courses}
                  </span>
                </div>
                <div className="mt-2 h-1" style={{ backgroundColor: lg.track }} aria-hidden="true">
                  <div className="lg-draw h-1 transition-[width] duration-500 ease-out" style={{ width: `${(l.students / maxStudents) * 100}%`, backgroundColor: lg.ink }} />
                </div>
              </div>
            ))
          )}
          <div className="px-6 py-3.5">
            <button
              type="button"
              onClick={() => onNavigateTab("levels")}
              className="min-h-10 w-full cursor-pointer rounded text-sm"
              style={{ border: `1px dashed ${lg.muted}`, color: lg.ink2 }}
            >
              จัดการระดับชั้น
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
