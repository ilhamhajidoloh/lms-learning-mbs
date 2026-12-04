import React from "react";
import {
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { tx } from "../../lib/theme";

interface ChangePasswordFormProps {
  oldPw: string;
  setOldPw: (v: string) => void;
  newPw: string;
  setNewPw: (v: string) => void;
  cPw: string;
  setCPw: (v: string) => void;
  showOld: boolean;
  setShowOld: React.Dispatch<React.SetStateAction<boolean>>;
  showNew: boolean;
  setShowNew: React.Dispatch<React.SetStateAction<boolean>>;
  pwError: string | null;
  setPwError: (v: string | null) => void;
  handleSavePw: (e: React.FormEvent) => void;
}

export default function ChangePasswordForm({
  oldPw,
  setOldPw,
  newPw,
  setNewPw,
  cPw,
  setCPw,
  showOld,
  setShowOld,
  showNew,
  setShowNew,
  pwError,
  setPwError,
  handleSavePw,
}: ChangePasswordFormProps) {
  const isLengthValid = newPw.length >= 6;
  const isMatch = Boolean(newPw && cPw && newPw === cPw);

  return (
    <div
      className="rounded-3xl p-6 sm:p-7 border shadow-sm space-y-5 animate-fadeIn"
      style={{
        backgroundColor: tx.surface,
        borderColor: tx.borderS,
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
          <KeyRound className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-bold text-base" style={{ color: tx.primary }}>
            เปลี่ยนรหัสผ่าน (Security)
          </h2>
          <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
            เพื่อความปลอดภัยของบัญชี กรุณาตั้งรหัสผ่านอย่างน้อย 6 ตัวอักษร
          </p>
        </div>
      </div>

      <form onSubmit={handleSavePw} className="space-y-3.5">
        {/* Old Password */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
            รหัสผ่านเดิม
          </label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: tx.faint }}>
              <Lock className="h-4 w-4" />
            </div>
            <input
              type={showOld ? "text" : "password"}
              value={oldPw}
              onChange={(e) => {
                setOldPw(e.target.value);
                setPwError(null);
              }}
              placeholder="กรอกรหัสผ่านปัจจุบัน"
              required
              className="w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.border,
                color: tx.primary,
              }}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowOld((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              {showOld ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* New Password */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
            รหัสผ่านใหม่
          </label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: tx.faint }}>
              <Lock className="h-4 w-4" />
            </div>
            <input
              type={showNew ? "text" : "password"}
              value={newPw}
              onChange={(e) => {
                setNewPw(e.target.value);
                setPwError(null);
              }}
              placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)"
              required
              className="w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.border,
                color: tx.primary,
              }}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowNew((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
            ยืนยันรหัสผ่านใหม่
          </label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: tx.faint }}>
              <Lock className="h-4 w-4" />
            </div>
            <input
              type="password"
              value={cPw}
              onChange={(e) => {
                setCPw(e.target.value);
                setPwError(null);
              }}
              placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
              required
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all font-medium"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.border,
                color: tx.primary,
              }}
            />
          </div>
        </div>

        {/* Real-time Checklist */}
        {newPw && (
          <div className="p-3 rounded-2xl bg-slate-500/5 border border-slate-500/10 space-y-1.5 text-xs animate-fadeIn">
            <div className="flex items-center gap-2">
              {isLengthValid ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              ) : (
                <XCircle className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              )}
              <span className={isLengthValid ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-slate-500"}>
                ความยาวอย่างน้อย 6 ตัวอักษร
              </span>
            </div>

            {cPw && (
              <div className="flex items-center gap-2">
                {isMatch ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                ) : (
                  <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                )}
                <span className={isMatch ? "text-emerald-600 dark:text-emerald-400 font-semibold" : "text-rose-500 font-semibold"}>
                  {isMatch ? "รหัสผ่านทั้งสองช่องตรงกัน" : "รหัสผ่านยังไม่ตรงกัน"}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Error Banner */}
        {pwError && (
          <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2 animate-shake">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{pwError}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 shadow-md shadow-purple-600/20 transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          <Lock className="h-4 w-4" />
          <span>เปลี่ยนรหัสผ่าน</span>
        </button>
      </form>
    </div>
  );
}
