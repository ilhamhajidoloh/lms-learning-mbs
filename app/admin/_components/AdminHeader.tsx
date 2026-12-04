import React from "react";
import { Moon, Sun, LogOut, ShieldCheck, Activity, User } from "lucide-react";
import { tx } from "../../lib/theme";
import { Avatar } from "../../components/Avatar";

interface AdminHeaderProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  displayName: string;
  onProfileClick: () => void;
  logout: () => void;
}

export function AdminHeader({
  darkMode,
  toggleDarkMode,
  displayName,
  onProfileClick,
  logout,
}: AdminHeaderProps) {
  return (
    <header
      className="sticky top-0 z-50 glass-panel shadow-sm transition-colors duration-200"
      style={{ borderBottom: `1px solid ${tx.borderS}` }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          
          {/* Logo & Platform Info */}
          <div className="flex items-center gap-3">
            <div className="relative group cursor-pointer" onClick={onProfileClick}>
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-rose-600 via-pink-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-rose-500/20 group-hover:scale-105 transition-transform duration-200">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
              </span>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 bg-clip-text text-transparent text-lg font-black tracking-tight">
                  Math by Seng
                </span>
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/10 text-rose-500 border border-rose-500/20 hidden sm:inline-block">
                  Admin
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium" style={{ color: tx.muted }}>
                  ระบบจัดการผู้ดูแลระบบ
                </span>
                <span className="hidden md:inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                  <Activity className="h-3 w-3" /> ออนไลน์
                </span>
              </div>
            </div>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleDarkMode}
              aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              title={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              className="p-2.5 rounded-xl transition-all duration-200 active:scale-95 border"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
                color: tx.secondary,
              }}
            >
              {darkMode ? (
                <Sun className="h-4.5 w-4.5 text-amber-400 animate-spin-once" />
              ) : (
                <Moon className="h-4.5 w-4.5 text-rose-500" />
              )}
            </button>

            <div className="h-6 w-px" style={{ backgroundColor: tx.borderS }} />

            {/* Profile Pill */}
            <button
              onClick={onProfileClick}
              className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl transition-all duration-200 border hover:border-rose-500/40 active:scale-95 group"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
              }}
              title="ดูโปรไฟล์ส่วนตัว"
            >
              <div className="relative">
                <Avatar name={displayName} size="sm" />
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold leading-tight group-hover:text-rose-500 transition-colors" style={{ color: tx.primary }}>
                  {displayName}
                </p>
                <p className="text-[10px] font-medium" style={{ color: tx.muted }}>
                  System Administrator
                </p>
              </div>
            </button>

            {/* Logout Button */}
            <button
              onClick={logout}
              className="p-2.5 rounded-xl text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all duration-200 active:scale-95"
              title="ออกจากระบบ"
              aria-label="ออกจากระบบ"
            >
              <LogOut className="h-4.5 w-4.5" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
