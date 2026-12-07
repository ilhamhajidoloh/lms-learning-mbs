import React from "react";
import { LedgerModal } from "./LedgerModal";

interface ModalShellProps {
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Compatibility wrapper around LedgerModal. */
export function ModalShell({ onClose, title = "", subtitle, maxWidth = "max-w-3xl", children, footer }: ModalShellProps) {
  return (
    <LedgerModal title={title} subtitle={subtitle} onClose={onClose} maxWidth={maxWidth} footer={footer}>
      <div className="space-y-5">{children}</div>
    </LedgerModal>
  );
}
