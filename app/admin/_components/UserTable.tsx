import React from "react";
import { Search, X } from "lucide-react";
import type { AppUser, CourseLevelOption, Role } from "../../context/UserContext";
import { RoleBadge } from "./RoleBadge";
import { formatThaiDate } from "../../lib/date";
import { lg, panelStyle, btn, SectionHead } from "../../components/ledger";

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
  levels: CourseLevelOption[];
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  onSetSelection: (ids: string[]) => void;
  onBulkDelete: () => void;
  onBulkMoveLevel: (level: string) => void;
}

const levelLabel = (levels: CourseLevelOption[], value?: string) =>
  value ? (levels.find((l) => l.value === value)?.label ?? value) : "—";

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
  levels,
  selectedIds,
  onToggleSelect,
  onSetSelection,
  onBulkDelete,
  onBulkMoveLevel,
}: UserTableProps) {
  const roleTabs: { id: "all" | Role; label: string; count: number }[] = [
    { id: "all", label: "ทั้งหมด", count: dbUsers.length },
    { id: "admin", label: "ผู้ดูแล", count: dbUsers.filter((u) => u.role === "admin").length },
    { id: "teacher", label: "ครู", count: dbUsers.filter((u) => u.role === "teacher").length },
    { id: "student", label: "นักเรียน", count: dbUsers.filter((u) => u.role === "student").length },
  ];

  // The signed-in admin can never be bulk-selected (cannot delete themself).
  const selectable = filtered.filter((u) => u.id !== currentUserId);
  const allSelected = selectable.length > 0 && selectable.every((u) => selectedIds.has(u.id));
  const selectedCount = selectedIds.size;
  const selectedStudents = dbUsers.filter((u) => selectedIds.has(u.id) && u.role === "student").length;

  const th = "px-3 py-2.5 text-xs font-normal";

  return (
    <section style={panelStyle}>
      <SectionHead n={2} title="ผู้ใช้งาน" meta={`${dbUsers.length} บัญชี`}>
        <label
          className="flex min-h-9 flex-[0_1_280px] items-center gap-2 rounded px-2.5"
          style={{ border: `1px solid ${lg.line}` }}
        >
          <Search className="h-[15px] w-[15px] shrink-0" style={{ color: lg.muted }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="ค้นหาผู้ใช้"
            placeholder="ค้นหาชื่อหรือ username"
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: lg.ink }}
          />
        </label>
        <button type="button" onClick={openCreate} className={btn.base} style={btn.ink}>
          + เพิ่มผู้ใช้
        </button>
      </SectionHead>

      {/* Role filter — plain text tabs with counts */}
      <div
        className="flex gap-1 overflow-x-auto px-4"
        style={{ borderBottom: `1px solid ${lg.lineSoft}` }}
        role="tablist"
        aria-label="กรองตามบทบาท"
      >
        {roleTabs.map((t) => {
          const on = roleFilter === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setRoleFilter(t.id)}
              className="flex shrink-0 cursor-pointer items-center gap-1.5 px-2.5 py-2.5 text-sm"
              style={{
                color: on ? lg.ink : lg.ink2,
                fontWeight: on ? 500 : 300,
                borderBottom: `2px solid ${on ? lg.accent : "transparent"}`,
              }}
            >
              {t.label}
              <span className="num text-xs" style={{ color: lg.muted }}>
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {selectedCount > 0 && (
        <div
          className="lg-enter flex flex-wrap items-center gap-3 px-6 py-2.5 text-sm"
          style={{ backgroundColor: lg.ink, color: lg.onInk }}
        >
          <span>
            เลือก <span className="num">{selectedCount}</span> รายการ
          </span>
          <span className="flex-1" />
          {selectedStudents > 0 && levels.length > 0 && (
            <select
              aria-label="ย้ายนักเรียนที่เลือกไปยังระดับชั้น"
              value=""
              onChange={(e) => e.target.value && onBulkMoveLevel(e.target.value)}
              className="min-h-8 cursor-pointer rounded px-2 text-[13px]"
              style={{ backgroundColor: "transparent", color: lg.onInk, border: `1px solid ${lg.muted}` }}
            >
              <option value="" style={{ color: "#16181d" }}>
                ย้ายระดับชั้น ({selectedStudents} นักเรียน)…
              </option>
              {levels.map((l) => (
                <option key={l.id} value={l.value} style={{ color: "#16181d" }}>
                  {l.label}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={onBulkDelete}
            className="min-h-8 cursor-pointer rounded px-3 text-[13px]"
            style={{ border: `1px solid ${lg.muted}`, color: lg.onInk }}
          >
            ลบ
          </button>
          <button
            type="button"
            onClick={() => onSetSelection([])}
            className="min-h-8 cursor-pointer px-2 text-[13px]"
            style={{ color: lg.line }}
          >
            ยกเลิก
          </button>
        </div>
      )}

      {/* Mobile card list */}
      <div className="md:hidden">
        {loadingUsers ? (
          Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="px-5 py-3.5" style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
              <div className="h-4 w-full rounded skeleton-text" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="px-5 py-6 text-[15px]" style={{ borderTop: `1px solid ${lg.lineSoft}`, color: lg.ink2 }}>
            {search ? (
              <>
                ไม่พบบัญชีที่ตรงกับ “{search}”{" "}
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="cursor-pointer text-sm underline"
                  style={{ color: lg.accent }}
                >
                  ล้างคำค้นหา
                </button>
              </>
            ) : (
              "ไม่มีผู้ใช้ในหมวดนี้"
            )}
          </div>
        ) : (
          <>
            {selectable.length > 0 && (
              <label
                className="flex cursor-pointer items-center gap-2.5 px-5 py-2.5 text-xs"
                style={{ borderTop: `1px solid ${lg.lineSoft}`, color: lg.muted }}
              >
                <input
                  type="checkbox"
                  aria-label="เลือกทั้งหมดในหน้านี้"
                  checked={allSelected}
                  onChange={() => onSetSelection(allSelected ? [] : selectable.map((u) => u.id))}
                  className="h-4 w-4 cursor-pointer"
                  style={{ accentColor: "var(--lg-accent)" }}
                />
                <span>เลือกทั้งหมด ({selectable.length})</span>
              </label>
            )}
            {filtered.map((u) => {
              const isSelf = u.id === currentUserId;
              const isSelected = selectedIds.has(u.id);
              return (
                <div
                  key={u.id}
                  className="lg-row flex flex-col gap-2.5 px-5 py-3.5"
                  style={{
                    borderTop: `1px solid ${lg.lineSoft}`,
                    backgroundColor: isSelected ? lg.selected : undefined,
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <input
                        type="checkbox"
                        aria-label={`เลือก ${u.displayName}`}
                        checked={isSelected}
                        disabled={isSelf}
                        onChange={() => onToggleSelect(u.id)}
                        className="mt-1 h-4 w-4 shrink-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
                        style={{ accentColor: "var(--lg-accent)" }}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-[15px] font-normal">
                          {u.displayName}
                          {isSelf && (
                            <span className="num ml-1.5 text-[11px]" style={{ color: lg.accent }}>
                              (คุณ)
                            </span>
                          )}
                        </div>
                        <div className="num truncate text-xs" style={{ color: lg.muted }}>
                          @{u.username}
                        </div>
                      </div>
                    </div>
                    <RoleBadge role={u.role} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pl-6.5">
                    <div className="num text-xs" style={{ color: lg.muted }}>
                      {u.role === "student" ? `${levelLabel(levels, u.studentLevel)} · ` : ""}
                      {formatThaiDate(u.createdAt)}
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="min-h-9 cursor-pointer px-1 text-[13px] hover:underline"
                        style={{ color: lg.accent }}
                        aria-label={`แก้ไข ${u.displayName}`}
                      >
                        แก้ไข
                      </button>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => setDeleteId(u.id)}
                          className="min-h-9 cursor-pointer px-1 text-[13px] hover:underline"
                          style={{ color: lg.danger }}
                          aria-label={`ลบ ${u.displayName}`}
                        >
                          ลบ
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="text-left" style={{ color: lg.muted }}>
              <th className="w-7 py-2.5 pl-6">
                <input
                  type="checkbox"
                  aria-label="เลือกทั้งหมดในหน้านี้"
                  checked={allSelected}
                  disabled={selectable.length === 0}
                  onChange={() => onSetSelection(allSelected ? [] : selectable.map((u) => u.id))}
                  className="h-4 w-4 cursor-pointer"
                  style={{ accentColor: "var(--lg-accent)" }}
                />
              </th>
              <th className={th}>ชื่อ</th>
              <th className={th}>บทบาท</th>
              <th className={th}>ระดับชั้น</th>
              <th className={th}>สร้างเมื่อ</th>
              <th className={`${th} pr-6 text-right`}>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loadingUsers ? (
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
                  <td colSpan={6} className="px-6 py-3.5">
                    <div className="h-4 w-full rounded skeleton-text" />
                  </td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
                <td colSpan={6} className="px-6 py-7 text-[15px]" style={{ color: lg.ink2 }}>
                  {search ? (
                    <>
                      ไม่พบบัญชีที่ตรงกับ “{search}”{" "}
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        className="cursor-pointer text-sm underline"
                        style={{ color: lg.accent }}
                      >
                        ล้างคำค้นหา
                      </button>
                    </>
                  ) : (
                    "ไม่มีผู้ใช้ในหมวดนี้"
                  )}
                </td>
              </tr>
            ) : (
              filtered.map((u) => {
                const isSelf = u.id === currentUserId;
                const isSelected = selectedIds.has(u.id);
                return (
                  <tr
                    key={u.id}
                    className="lg-row"
                    style={{
                      borderTop: `1px solid ${lg.lineSoft}`,
                      backgroundColor: isSelected ? lg.selected : undefined,
                    }}
                  >
                    <td className="py-2.5 pl-6">
                      <input
                        type="checkbox"
                        aria-label={`เลือก ${u.displayName}`}
                        checked={isSelected}
                        disabled={isSelf}
                        onChange={() => onToggleSelect(u.id)}
                        className="h-4 w-4 cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
                        style={{ accentColor: "var(--lg-accent)" }}
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-normal">{u.displayName}</span>{" "}
                      <span className="num text-xs" style={{ color: lg.muted }}>
                        @{u.username}
                      </span>
                      {isSelf && (
                        <span className="num ml-2 text-[11px]" style={{ color: lg.accent }}>
                          (คุณ)
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <RoleBadge role={u.role} />
                    </td>
                    <td className="num px-3 py-2.5 text-[13px]">
                      {u.role === "student" ? levelLabel(levels, u.studentLevel) : "—"}
                    </td>
                    <td className="num px-3 py-2.5 text-xs" style={{ color: lg.muted }}>
                      {formatThaiDate(u.createdAt)}
                    </td>
                    <td className="whitespace-nowrap py-1.5 pl-3 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="min-h-9 cursor-pointer px-2 text-[13px] hover:underline"
                        style={{ color: lg.accent }}
                        aria-label={`แก้ไข ${u.displayName}`}
                      >
                        แก้ไข
                      </button>
                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => setDeleteId(u.id)}
                          className="min-h-9 cursor-pointer px-2 text-[13px] hover:underline"
                          style={{ color: lg.danger }}
                          aria-label={`ลบ ${u.displayName}`}
                        >
                          ลบ
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div
        className="num flex flex-wrap items-center justify-between gap-2 px-6 py-3 text-xs"
        style={{ borderTop: `1px solid ${lg.lineSoft}`, color: lg.muted }}
      >
        <span>
          แสดง {filtered.length} จาก {dbUsers.length}
        </span>
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="inline-flex cursor-pointer items-center gap-1"
            style={{ color: lg.muted }}
          >
            <X className="h-3 w-3" /> ล้างตัวกรอง “{search}”
          </button>
        )}
      </div>
    </section>
  );
}
