import React from "react";
import { ArrowLeft, Moon, Sun, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import { tx } from "../../lib/theme";

interface ProfileHeaderProps {
  onBack: () => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  onLogout: () => void;
  role?: string;
}

export default function ProfileHeader({
  onBack,
  darkMode,
  toggleDarkMode,
  onLogout,
}: ProfileHeaderProps) {
  return (
    <header
      className="sticky top-0 z-50 glass-panel shadow-sm transition-colors duration-200"
      style={{ borderBottom: `1px solid ${tx.borderS}` }}
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          
          {/* Back button & Title */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border font-bold text-xs sm:text-sm transition-all duration-200 hover:scale-[1.02] active:scale-95 group cursor-pointer"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
                color: tx.primary,
              }}
              title="กลับไปยังหน้าหลัก"
            >
              <ArrowLeft className="h-4 w-4 text-slate-400 group-hover:text-rose-500 group-hover:-translate-x-0.5 transition-all" />
              <span>กลับหน้าหลัก</span>
            </button>

            <div className="h-4 w-px hidden sm:block" style={{ backgroundColor: tx.borderS }} />

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-medium" style={{ color: tx.muted }}>
              <ShieldCheck className="h-4 w-4 text-rose-500" />
              <span>การตั้งค่าบัญชี & โปรไฟล์</span>
            </div>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              title={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              className="p-2.5 rounded-xl transition-all duration-200 active:scale-95 border cursor-pointer"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
                color: tx.secondary,
              }}
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-500" />
              )}
            </button>

            <div className="h-5 w-px" style={{ backgroundColor: tx.borderS }} />

            {/* Logout Button */}
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all duration-200 active:scale-95 cursor-pointer"
              title="ออกจากระบบ"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">ออกจากระบบ</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
