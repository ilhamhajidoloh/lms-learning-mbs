"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, Sun, LogOut } from "lucide-react";
import { lg, Initials } from "../../components/ledger";

type AppRouter = ReturnType<typeof useRouter>;
export type TeacherTab = "dashboard" | "courses" | "students" | "availability";

interface TeacherHeaderProps {
  tab: TeacherTab;
  setTab: (tab: TeacherTab) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  displayName: string;
  logout: () => void;
  router: AppRouter;
  /** Live rooms running right now — the Live link only shows a dot when > 0. */
  liveNow?: number;
  /** Things waiting on the teacher (ungraded work + pending private-lesson requests). */
  pendingCount?: number;
  /** Set on pages that are not one of the three tabs, e.g. the live studio. */
  current?: "live" | "profile";
}

export function TeacherHeader({
  tab,
  setTab,
  darkMode,
  toggleDarkMode,
  displayName,
  logout,
  router,
  liveNow = 0,
  pendingCount = 0,
  current,
}: TeacherHeaderProps) {
  const iconBtn =
    "inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer";

  const navItems: { id: TeacherTab; label: string; count?: number; onClick: () => void }[] = [
    {
      id: "dashboard",
      label: "ภาพรวม",
      count: pendingCount,
      onClick: () => {
        if (tab !== "dashboard") router.push("/teacher");
        setTab("dashboard");
      },
    },
    {
      id: "courses",
      label: "คอร์สของฉัน",
      onClick: () => {
        if (tab !== "courses") router.push("/teacher");
        setTab("courses");
      },
    },
    {
      id: "availability",
      label: "เวลาสอนส่วนตัว",
      onClick: () => {
        router.push("/teacher?tab=availability");
        setTab("availability");
      },
    },
  ];

  return (
    <header
      className="lg-scope sticky top-0 z-50"
      style={{ backgroundColor: lg.ground, borderBottom: `1px solid ${lg.ink}` }}
    >
      <div className="mx-auto flex min-h-14 max-w-[1240px] flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-2 sm:px-8 lg:min-h-16 lg:flex-nowrap lg:gap-x-8 lg:pt-0">
        <Link
          href="/teacher"
          title="กลับหน้าหลักครูผู้สอน"
          className="flex shrink-0 items-baseline gap-2 transition-opacity hover:opacity-75"
        >
          <span className="text-[17px] font-semibold tracking-tight sm:text-[19px]">Math by Seng</span>
          <span className="num text-xs" style={{ color: lg.muted }}>
            / teacher
          </span>
        </Link>

        <nav
          aria-label="เมนูครูผู้สอน"
          className="order-last -mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto overflow-y-hidden border-t px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-8 sm:w-[calc(100%+4rem)] sm:px-8 lg:order-none lg:mx-0 lg:w-auto lg:min-w-0 lg:flex-1 lg:border-t-0 lg:px-0"
          style={{ borderColor: lg.lineSoft }}
        >
          {navItems.map((item) => {
            const selected = !current && item.id === tab;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={selected ? "page" : undefined}
                onClick={item.onClick}
                className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 pb-3 pt-2.5 text-[14px] sm:text-[15px] lg:pb-[18px] lg:pt-5"
                style={{
                  color: selected ? lg.ink : lg.ink2,
                  fontWeight: selected ? 500 : 300,
                  borderBottom: `2px solid ${selected ? lg.ink : "transparent"}`,
                }}
              >
                {item.label}
                {typeof item.count === "number" && item.count > 0 && (
                  <span
                    className="num rounded-[3px] text-xs"
                    style={{ backgroundColor: lg.accent, color: lg.onAccent, padding: "1px 6px" }}
                    aria-label={`รอดำเนินการ ${item.count} รายการ`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <Link
            href="/teacher/live-classes"
            aria-current={current === "live" ? "page" : undefined}
            className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 pb-3 pt-2.5 text-[14px] sm:text-[15px] lg:pb-[18px] lg:pt-5"
            style={{
              color: current === "live" ? lg.ink : lg.ink2,
              fontWeight: current === "live" ? 500 : 300,
              borderBottom: `2px solid ${current === "live" ? lg.ink : "transparent"}`,
            }}
          >
            ห้องเรียนสด
            {liveNow > 0 && (
              <span className="num flex items-center gap-1.5 text-xs" style={{ color: lg.accent }}>
                <span
                  aria-hidden="true"
                  className="lg-pulse inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: lg.accent }}
                />
                {liveNow} ห้องเปิดอยู่
              </span>
            )}
          </Link>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-0">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            title={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            className={iconBtn}
            style={{ border: `1px solid ${lg.line}`, backgroundColor: lg.surface, color: lg.ink }}
          >
            {darkMode ? (
              <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} />
            ) : (
              <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} />
            )}
          </button>

          <button
            type="button"
            onClick={() => router.push("/profile")}
            aria-current={current === "profile" ? "page" : undefined}
            title="ดูโปรไฟล์ส่วนตัว"
            className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md py-1 pl-1 pr-2 sm:min-h-11 sm:gap-2.5 sm:pr-3"
            style={
              current === "profile"
                ? { border: `1.5px solid ${lg.ink}`, backgroundColor: lg.selected, color: lg.ink, fontWeight: 500 }
                : { border: `1px solid ${lg.line}`, backgroundColor: lg.surface, color: lg.ink }
            }
          >
            <Initials name={displayName} />
            <span className="hidden text-sm sm:inline">{displayName}</span>
            {current === "profile" && (
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lg.accent }} />
            )}
          </button>

          <button
            type="button"
            onClick={logout}
            aria-label="ออกจากระบบ"
            title="ออกจากระบบ"
            className={iconBtn}
            style={{ color: lg.ink2 }}
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </header>
  );
}
