import React from "react";
import { UserCheck, Check, User, Sparkles } from "lucide-react";
import { tx } from "../../lib/theme";

interface EditDisplayNameFormProps {
  displayName: string;
  nameInput: string;
  setNameInput: (v: string) => void;
  setEditingName?: (v: boolean) => void;
  handleSaveName: () => void;
}

export default function EditDisplayNameForm({
  displayName,
  nameInput,
  setNameInput,
  setEditingName,
  handleSaveName,
}: EditDisplayNameFormProps) {
  const isChanged = Boolean(nameInput.trim() && nameInput.trim() !== displayName);

  return (
    <div
      className="rounded-3xl p-6 sm:p-7 border shadow-sm flex flex-col justify-between gap-5 animate-fadeIn"
      style={{
        backgroundColor: tx.surface,
        borderColor: tx.borderS,
      }}
    >
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-base" style={{ color: tx.primary }}>
              แก้ไขชื่อแสดงผล (Display Name)
            </h2>
            <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
              ชื่อที่จะแสดงแก่ครู นักเรียน และรายงานผลการเรียนในระบบ
            </p>
          </div>
        </div>

        {/* Current Name Indicator */}
        <div
          className="p-3 rounded-2xl border text-xs flex items-center justify-between"
          style={{
            backgroundColor: tx.elevated,
            borderColor: tx.borderS,
          }}
        >
          <span style={{ color: tx.muted }}>ชื่อปัจจุบัน:</span>
          <span className="font-bold" style={{ color: tx.primary }}>
            {displayName}
          </span>
        </div>

        {/* Input Field */}
        <div className="space-y-1.5">
          <label
            className="text-xs font-bold uppercase tracking-wider"
            style={{ color: tx.muted }}
          >
            ระบุชื่อแสดงผลใหม่
          </label>
          <div className="relative">
            <div
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: tx.faint }}
            >
              <User className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                if (setEditingName) setEditingName(false);
              }}
              placeholder="เช่น สมศักดิ์ เก่งคณิต"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.border,
                color: tx.primary,
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && isChanged) {
                  handleSaveName();
                }
              }}
            />
          </div>
          <p className="text-[11px]" style={{ color: tx.faint }}>
            ความยาวแนะนำ 2-50 ตัวอักษร
          </p>
        </div>
      </div>

      {/* Action Button */}
      <button
        type="button"
        onClick={handleSaveName}
        disabled={!isChanged}
        className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 shadow-md shadow-indigo-600/20 transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
      >
        <Check className="h-4 w-4" />
        <span>บันทึกชื่อแสดงผล</span>
      </button>
    </div>
  );
}
