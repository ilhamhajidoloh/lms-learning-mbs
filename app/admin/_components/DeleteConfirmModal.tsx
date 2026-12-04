import React from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { tx } from "../../lib/theme";
import type { AppUser } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";

interface DeleteConfirmModalProps {
  target: AppUser | undefined;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({ target, onCancel, onConfirm }: DeleteConfirmModalProps) {
  return (
    <Portal>
      <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/70 backdrop-blur-md animate-fadeIn">
        <div
          className="w-full max-w-md rounded-3xl p-6 sm:p-7 space-y-6 shadow-2xl border animate-scaleIn text-center relative overflow-hidden"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
            color: tx.primary,
          }}
        >
          {/* Subtle top red glow bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500" />

          {/* Close button */}
          <button
            type="button"
            onClick={onCancel}
            className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-500/10 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Icon Badge */}
          <div className="mx-auto h-16 w-16 rounded-3xl bg-rose-500/10 text-rose-500 flex items-center justify-center ring-8 ring-rose-500/5 shadow-inner">
            <AlertTriangle className="h-8 w-8 animate-bounceSubtle" />
          </div>

          {/* Message Content */}
          <div className="space-y-2">
            <h3 className="text-xl font-black tracking-tight" style={{ color: tx.primary }}>
              ยืนยันการลบบัญชีผู้ใช้
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: tx.muted }}>
              คุณแน่ใจหรือไม่ว่าต้องการลบบัญชีผู้ใช้{" "}
              <strong className="text-rose-500 font-bold">{target?.displayName}</strong>{" "}
              <span className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-slate-500/10">
                @{target?.username}
              </span>{" "}
              ออกจากระบบ?
            </p>

            <div className="mt-3 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center justify-center gap-2 text-left">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>การดำเนินการนี้เป็นการลบถาวร ไม่สามารถกู้คืนข้อมูลหรือสิทธิ์กลับมาได้</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-2.5 px-4 rounded-xl font-bold text-xs border hover:bg-slate-500/10 transition-all cursor-pointer"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
                color: tx.secondary,
              }}
            >
              ยกเลิก
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/30 transition-all duration-200 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              <span>ยืนยันการลบ</span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
