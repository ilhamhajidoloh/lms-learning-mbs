import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { useRouter } from "next/navigation";
import { Moon, Sun, LogOut } from "lucide-react";
import { lg, Initials } from "../../components/ledger";
import { JoinLiveClassButton } from "../../components/JoinLiveClassButton";
import { type LiveClassData } from "../../components/LiveClassCard";
import { apiFetch } from "@/lib/api";

type StudentTab = "dashboard" | "courses" | "study" | "profile";

const NAV: { id: StudentTab; label: string }[] = [
  { id: "dashboard", label: "หน้าแรก" },
  { id: "courses", label: "คอร์สทั้งหมด" },
  { id: "study", label: "ห้องเรียน" },
  { id: "profile", label: "ประวัติการเรียน" },
];

interface StudentHeaderProps {
  displayName: string;
  darkMode: boolean;
  toggleDarkMode: () => void;
  logout: () => void;
  tab: StudentTab;
  setTab: (tab: StudentTab) => void;
  router: ReturnType<typeof useRouter>;
  /** Set on pages that are not one of the tabs, e.g. the account page. */
  current?: "profile";
}

export function StudentHeader({
  displayName, darkMode, toggleDarkMode, logout, tab, setTab, router, current,
}: StudentHeaderProps) {
  const [activeLiveClass, setActiveLiveClass] = useState<LiveClassData | null>(null);

  useEffect(() => {
    const checkLive = async () => {
      try {
        const { data } = await apiFetch<{ activeLiveClasses?: LiveClassData[]; activeLiveClass?: LiveClassData }>("/api/live-classes/active");
        const active = data?.activeLiveClasses?.[0] || data?.activeLiveClass || null;
        setActiveLiveClass(active);
      } catch (e) {
        console.warn("Failed to check active live class in header:", e);
      }
    };
    checkLive();
    // Periodically check every 20 seconds
    const interval = setInterval(checkLive, 20000);
    return () => clearInterval(interval);
  }, []);

  const iconBtn =
    "inline-flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer";

  return (
    <header
      className="lg-scope sticky top-0 z-50"
      style={{ backgroundColor: lg.ground, borderBottom: `1px solid ${lg.ink}` }}
    >
      <div className="mx-auto flex min-h-14 max-w-[1240px] flex-wrap items-center gap-x-3 gap-y-2 px-4 pt-2 sm:px-8 lg:min-h-16 lg:flex-nowrap lg:gap-x-8 lg:pt-0">
        <Link
          href="/student"
          title="กลับหน้าหลักผู้เรียน"
          className="flex shrink-0 items-baseline gap-2 transition-opacity hover:opacity-75"
        >
          <span className="text-[17px] font-semibold tracking-tight sm:text-[19px]">Math by Seng</span>
          <span className="num text-xs" style={{ color: lg.muted }}>
            / student
          </span>
        </Link>

        <nav
          aria-label="เมนูนักเรียน"
          className="order-last -mx-4 flex w-[calc(100%+2rem)] items-center gap-1 overflow-x-auto overflow-y-hidden border-t px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-8 sm:w-[calc(100%+4rem)] sm:px-8 lg:order-none lg:mx-0 lg:w-auto lg:min-w-0 lg:flex-1 lg:border-t-0 lg:px-0"
          style={{ borderColor: lg.lineSoft }}
        >
          {NAV.map(({ id, label }) => {
            const selected = !current && tab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={selected ? "page" : undefined}
                onClick={() => setTab(id)}
                className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 pb-3 pt-2.5 text-[14px] sm:text-[15px] lg:pb-[18px] lg:pt-5"
                style={{
                  color: selected ? lg.ink : lg.ink2,
                  fontWeight: selected ? 500 : 300,
                  borderBottom: `2px solid ${selected ? lg.ink : "transparent"}`,
                }}
              >
                {label}
              </button>
            );
          })}

          {activeLiveClass && (
            <span className="ml-2 flex shrink-0 items-center gap-2.5 pb-1.5 pt-2">
              <span className="num flex items-center gap-1.5 text-xs" style={{ color: lg.accent }}>
                <span
                  aria-hidden="true"
                  className="lg-pulse inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: lg.accent }}
                />
                สดอยู่
              </span>
              <JoinLiveClassButton
                liveClassId={activeLiveClass.id}
                roomName={activeLiveClass.room_name}
                displayName={displayName}
                isActive={true}
                variant="ledger"
              >
                เข้าห้องเรียนสด
              </JoinLiveClassButton>
            </span>
          )}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 lg:ml-0">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            aria-pressed={darkMode}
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
