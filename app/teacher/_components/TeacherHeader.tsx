"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  BarChart3,
  BookOpen,
  CalendarClock,
  Moon,
  Sun,
  LogOut,
  Menu,
  X,
  Radio,
  User,
} from "lucide-react";
import { tx } from "../../lib/theme";
import { Avatar } from "../../components/Avatar";

type AppRouter = ReturnType<typeof useRouter>;
type TeacherTab = "dashboard" | "courses" | "students" | "availability";

interface TeacherHeaderProps {
  tab: TeacherTab;
  setTab: (tab: TeacherTab) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  displayName: string;
  logout: () => void;
  router: AppRouter;
}

export function TeacherHeader({
  tab,
  setTab,
  mobileOpen,
  setMobileOpen,
  darkMode,
  toggleDarkMode,
  displayName,
  logout,
  router,
}: TeacherHeaderProps) {
  const navItems = [
    {
      id: "dashboard" as TeacherTab,
      label: "แดชบอร์ดหลัก",
      icon: BarChart3,
      onClick: () => {
        if (tab !== "dashboard") router.push("/teacher");
        setTab("dashboard");
      },
    },
    {
      id: "courses" as TeacherTab,
      label: "คอร์สที่ฉันสอน",
      icon: BookOpen,
      onClick: () => {
        if (tab !== "courses") router.push("/teacher");
        setTab("courses");
      },
    },
    {
      id: "availability" as TeacherTab,
      label: "เวลาสอนส่วนตัว",
      icon: CalendarClock,
      onClick: () => {
        router.push("/teacher?tab=availability");
        setTab("availability");
      },
    },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/85 dark:bg-slate-900/85 border-b border-slate-200/80 dark:border-slate-800/80 transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          {/* Logo & Brand Identity */}
          <div
            onClick={() => {
              if (tab !== "dashboard") router.push("/teacher");
              setTab("dashboard");
            }}
            className="flex items-center gap-3 cursor-pointer group select-none shrink-0"
          >
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-all duration-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  Math by Seng
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/50">
                  Teacher
                </span>
              </div>
              <span className="block text-[10px] font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500 -mt-0.5">
                Instructor Console
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 bg-slate-100/70 dark:bg-slate-800/60 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={item.onClick}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-slate-750"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? "text-emerald-600 dark:text-emerald-400" : "opacity-70"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              onClick={() => router.push("/teacher/live-classes")}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all duration-200 cursor-pointer"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              <span>ห้องเรียนสด (Live)</span>
            </button>
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleDarkMode}
              aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 cursor-pointer active:scale-95"
            >
              {darkMode ? (
                <Sun className="h-4.5 w-4.5 text-amber-400" />
              ) : (
                <Moon className="h-4.5 w-4.5 text-slate-600" />
              )}
            </button>

            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800" />

            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push("/profile")}
                className="flex items-center gap-2.5 px-2 py-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group cursor-pointer text-left"
                title="ดูโปรไฟล์ของฉัน"
              >
                <div className="ring-2 ring-emerald-500/30 rounded-full p-0.5 group-hover:ring-emerald-500 transition-all">
                  <Avatar name={displayName} size="sm" />
                </div>
                <div className="hidden lg:block">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {displayName}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                    อาจารย์ผู้สอน
                  </p>
                </div>
              </button>

              <button
                onClick={logout}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer active:scale-95"
                title="ออกจากระบบ"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl px-4 py-3 space-y-1.5 animate-fadeIn">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  item.onClick();
                  setMobileOpen(false);
                }}
                className={`flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? "text-emerald-600 dark:text-emerald-400" : "opacity-70"}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            onClick={() => {
              router.push("/teacher/live-classes");
              setMobileOpen(false);
            }}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
          >
            <Radio className="h-4.5 w-4.5" />
            <span>ห้องเรียนสด (Live Classes)</span>
          </button>
        </div>
      )}
    </header>
  );
}
