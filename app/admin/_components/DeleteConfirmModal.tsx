import React from "react";
import type { AppUser } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";
import { lg, panelStyle, btn } from "../../components/ledger";

interface DeleteConfirmModalProps {
  target: AppUser | undefined;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({ target, onCancel, onConfirm }: DeleteConfirmModalProps) {
  return (
    <Portal>
      <div className="lg-scope lg-modal-backdrop fixed inset-0 z-[130] flex items-center justify-center bg-black/50 p-4">
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-user-title"
          aria-describedby="delete-user-desc"
          className="lg-modal w-full max-w-md"
          style={{ ...panelStyle, boxShadow: "0 24px 48px rgba(0,0,0,0.18)" }}
        >
          <div className="px-6 py-4" style={{ borderBottom: `1px solid ${lg.ink}` }}>
            <h3 id="delete-user-title" className="m-0 text-xl font-medium">
              ลบบัญชีผู้ใช้
            </h3>
          </div>
          <div id="delete-user-desc" className="flex flex-col gap-3 px-6 py-5 text-[15px]">
            <p className="m-0">
              <span className="font-normal">{target?.displayName}</span>{" "}
              <span className="num text-xs" style={{ color: lg.muted }}>
                @{target?.username}
              </span>
            </p>
            <p className="m-0 text-sm" style={{ color: lg.danger }}>
              การลบเป็นการลบถาวร กู้คืนข้อมูลหรือสิทธิ์กลับมาไม่ได้
            </p>
          </div>
          <div className="flex justify-end gap-2.5 px-6 pb-5">
            <button type="button" onClick={onCancel} className={btn.base} style={btn.ghost} autoFocus>
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={btn.base}
              style={{ ...btn.primary, backgroundColor: lg.danger, borderColor: lg.danger }}
            >
              ลบถาวร
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
