import React from "react";
import Link from "next/link";
import { Moon, Sun, LogOut } from "lucide-react";
import { lg, Initials } from "../../components/ledger";

export type AdminTab = "overview" | "requests" | "users" | "levels";

export interface AdminNavItem {
  id: AdminTab;
  label: string;
  count?: number;
  /** Highlight the count (used for items waiting on the admin). */
  urgent?: boolean;
}

interface AdminHeaderProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  displayName: string;
  onProfileClick: () => void;
  logout: () => void;
  tabs: AdminNavItem[];
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  /** Set on pages that are not one of the tabs, e.g. the account page. */
  current?: "profile";
}

export function AdminHeader({
  darkMode,
  toggleDarkMode,
  displayName,
  onProfileClick,
  logout,
  tabs,
  activeTab,
  onTabChange,
  current,
}: AdminHeaderProps) {
  const iconBtn =
    "inline-flex h-11 w-11 items-center justify-center rounded-md transition-colors cursor-pointer";

  return (
    <header
      className="sticky top-0 z-50"
      style={{ backgroundColor: lg.ground, borderBottom: `1px solid ${lg.ink}` }}
    >
      <div className="mx-auto flex min-h-16 max-w-[1240px] flex-wrap items-center gap-x-8 gap-y-2 px-4 sm:px-8">
        <Link
          href="/admin"
          title="กลับหน้าหลักผู้ดูแลระบบ"
          className="flex items-baseline gap-2.5 transition-opacity hover:opacity-75"
        >
          <span className="text-[19px] font-semibold tracking-tight">Math by Seng</span>
          <span className="num text-xs" style={{ color: lg.muted }}>
            / admin
          </span>
        </Link>

        <nav
          role="tablist"
          aria-label="เมนูผู้ดูแลระบบ"
          className="order-last -mx-3 flex w-full gap-1 overflow-x-auto overflow-y-hidden md:order-none md:mx-0 md:w-auto md:flex-1"
        >
          {tabs.map((t) => {
            const selected = !current && t.id === activeTab;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onTabChange(t.id)}
                className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 pb-[18px] pt-5 text-[15px]"
                style={{
                  color: selected ? lg.ink : lg.ink2,
                  fontWeight: selected ? 500 : 300,
                  borderBottom: `2px solid ${selected ? lg.ink : "transparent"}`,
                }}
              >
                {t.label}
                {typeof t.count === "number" && (t.count > 0 || !t.urgent) && (
                  <span
                    className={`num rounded-[3px] text-xs ${t.urgent ? "lg-pulse" : ""}`}
                    style={
                      t.urgent
                        ? { backgroundColor: lg.accent, color: lg.onAccent, padding: "1px 6px" }
                        : { color: lg.muted }
                    }
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            title={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
            className={iconBtn}
            style={{ border: `1px solid ${lg.line}`, backgroundColor: lg.surface, color: lg.ink }}
          >
            {darkMode ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} />}
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-current={current === "profile" ? "page" : undefined}
            title="ดูโปรไฟล์ส่วนตัว"
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-md py-1 pl-1 pr-3"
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
