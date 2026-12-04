import React from "react";
import {
  Users,
  Search,
  UserPlus,
  Pencil,
  Trash2,
  Calendar,
  X,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { tx } from "../../lib/theme";
import type { AppUser, Role } from "../../context/UserContext";
import { RoleBadge } from "./RoleBadge";
import { EmptyState } from "../../components/EmptyState";
import { formatThaiDate } from "../../lib/date";
import { Avatar } from "../../components/Avatar";

interface UserTableProps {
  dbUsers: AppUser[];
  filtered: AppUser[];
  loadingUsers: boolean;
  search: string;
  setSearch: (value: string) => void;
  roleFilter: "all" | Role;
  setRoleFilter: (value: "all" | Role) => void;
  openCreate: () => void;
  openEdit: (user: AppUser) => void;
  setDeleteId: (id: string | null) => void;
  currentUserId: string | null;
}

export function UserTable({
  dbUsers,
  filtered,
  loadingUsers,
  search,
  setSearch,
  roleFilter,
  setRoleFilter,
  openCreate,
  openEdit,
  setDeleteId,
  currentUserId,
}: UserTableProps) {
  // Counts by role
  const adminCount = dbUsers.filter((u) => u.role === "admin").length;
  const teacherCount = dbUsers.filter((u) => u.role === "teacher").length;
  const studentCount = dbUsers.filter((u) => u.role === "student").length;

  return (
    <div
      className="rounded-3xl border shadow-sm overflow-hidden animate-fadeIn"
      style={{ backgroundColor: tx.surface, borderColor: tx.borderS }}
    >
      {/* ── TABLE TOOLBAR & HEADER ─────────────────────────────── */}
      <div
        className="px-6 py-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4"
        style={{ borderBottom: `1px solid ${tx.borderS}` }}
      >
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold" style={{ color: tx.primary }}>
                จัดการผู้ใช้งาน
              </h2>
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                style={{ backgroundColor: tx.elevated, color: tx.secondary }}
              >
                ทั้งหมด {dbUsers.length} บัญชี
              </span>
            </div>
            <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
              ค้นหา ดูรายละเอียด สิทธิ์ และแก้ไขข้อมูลสมาชิกในระบบ
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 shadow-md shadow-rose-500/20 transition-all duration-200 active:scale-95 flex items-center gap-2 cursor-pointer self-stretch sm:self-auto justify-center"
        >
          <UserPlus className="h-4 w-4" />
          <span>เพิ่มผู้ใช้ใหม่</span>
        </button>
      </div>

      {/* ── SEARCH & FILTER CONTROLS ───────────────────────────── */}
      <div
        className="px-6 py-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4"
        style={{ borderBottom: `1px solid ${tx.borderS}`, backgroundColor: tx.elevated }}
      >
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none"
            style={{ color: tx.faint }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อ, username หรือบทบาท..."
            className="w-full pl-9 pr-9 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
            style={{
              backgroundColor: tx.surface,
              borderColor: tx.borderS,
              color: tx.primary,
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Role Segmented Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            { id: "all", label: "ทั้งหมด", count: dbUsers.length },
            { id: "admin", label: "Admin", count: adminCount },
            { id: "teacher", label: "Teacher", count: teacherCount },
            { id: "student", label: "Student", count: studentCount },
          ].map((item) => {
            const isSelected = roleFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoleFilter(item.id as typeof roleFilter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? "bg-rose-500 text-white shadow-sm"
                    : "hover:bg-slate-500/10"
                }`}
                style={
                  isSelected
                    ? undefined
                    : {
                        color: tx.secondary,
                        backgroundColor: tx.surface,
                        border: `1px solid ${tx.borderS}`,
                      }
                }
              >
                <span>{item.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-slate-500/10 text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── TABLE VIEW ─────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead>
            <tr
              style={{
                borderBottom: `1px solid ${tx.borderS}`,
                backgroundColor: tx.surface,
              }}
            >
              <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-center w-12" style={{ color: tx.muted }}>
                #
              </th>
              <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                ชื่อผู้ใช้งาน
              </th>
              <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                บทบาท (Role)
              </th>
              <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                ระดับชั้น
              </th>
              <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                วันที่สร้าง
              </th>
              <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-right" style={{ color: tx.muted }}>
                จัดการ
              </th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: tx.borderS }}>
            {loadingUsers ? (
              /* Loading Skeletons */
              [1, 2, 3, 4, 5].map((idx) => (
                <tr key={idx} className="skeleton">
                  <td colSpan={6} className="px-6 py-4">
                    <div className="h-4 skeleton-text w-full" />
                  </td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              /* Empty state */
              <tr>
                <td colSpan={6} className="py-12">
                  <EmptyState
                    illustration="users"
                    variant="compact"
                    accent="slate"
                    title="ไม่พบผู้ใช้งานที่ตรงกับเงื่อนไข"
                    description={
                      search
                        ? `ไม่พบบัญชีที่ตรงกับคำว่า "${search}"`
                        : "ไม่มีข้อมูลผู้ใช้ในหมวดหมู่นี้"
                    }
                  />
                  {search && (
                    <div className="text-center mt-3">
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        className="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
                      >
                        ล้างคำค้นหา
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              filtered.map((u, idx) => {
                const isCurrentUser = u.id === currentUserId;

                return (
                  <tr
                    key={u.id}
                    className="hover:bg-slate-500/5 transition-colors group"
                  >
                    {/* Index */}
                    <td className="px-6 py-4 text-xs font-mono text-center" style={{ color: tx.faint }}>
                      {idx + 1}
                    </td>

                    {/* User display & username */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.displayName} size="sm" />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm leading-tight" style={{ color: tx.primary }}>
                              {u.displayName}
                            </span>
                            {isCurrentUser && (
                              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-rose-500/10 text-rose-500 border border-rose-500/20">
                                คุณ
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-xs mt-0.5" style={{ color: tx.muted }}>
                            @{u.username}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-6 py-4">
                      <RoleBadge role={u.role} />
                    </td>

                    {/* Student Level */}
                    <td className="px-6 py-4 text-xs">
                      {u.role === "student" && u.studentLevel ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                          <GraduationCap className="h-3 w-3" />
                          {u.studentLevel}
                        </span>
                      ) : (
                        <span style={{ color: tx.faint }}>-</span>
                      )}
                    </td>

                    {/* Created Date */}
                    <td className="px-6 py-4 text-xs" style={{ color: tx.muted }}>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {formatThaiDate(u.createdAt)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="p-2 rounded-xl text-indigo-500 hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/20 transition-all active:scale-95 cursor-pointer"
                          title="แก้ไขข้อมูลผู้ใช้"
                          aria-label={`แก้ไข ${u.displayName}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        {!isCurrentUser ? (
                          <button
                            type="button"
                            onClick={() => setDeleteId(u.id)}
                            className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all active:scale-95 cursor-pointer"
                            title="ลบบัญชีผู้ใช้"
                            aria-label={`ลบ ${u.displayName}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        ) : (
                          <span
                            className="p-2 text-slate-300 dark:text-slate-700 cursor-not-allowed"
                            title="ไม่สามารถลบบัญชีของตัวเองได้"
                          >
                            <Trash2 className="h-4 w-4 opacity-30" />
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── FOOTER SUMMARY ─────────────────────────────────────── */}
      <div
        className="px-6 py-3.5 text-xs flex flex-col sm:flex-row items-center justify-between gap-2"
        style={{
          borderTop: `1px solid ${tx.borderS}`,
          backgroundColor: tx.elevated,
          color: tx.muted,
        }}
      >
        <span>
          แสดงผล <strong style={{ color: tx.primary }}>{filtered.length}</strong> จากทั้งหมด{" "}
          <strong style={{ color: tx.primary }}>{dbUsers.length}</strong> บัญชี
        </span>
        {search && (
          <span className="text-[11px] font-medium" style={{ color: tx.faint }}>
            ผลการกรองสำหรับ: &ldquo;{search}&rdquo;
          </span>
        )}
      </div>
    </div>
  );
}
