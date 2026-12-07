import React from "react";
import { lg, btn, inputClass, inputStyle } from "../../components/ledger";
import { FormError } from "../../components/LedgerModal";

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
  saving?: boolean;
}

/** Label on the left, field on the right; stacks on small screens. */
function Row({ id, label, children, last }: { id: string; label: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div
      className="flex flex-col gap-1.5 px-6 py-3.5 sm:flex-row sm:items-center sm:gap-5"
      style={last ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
    >
      <label htmlFor={id} className="text-[13px] sm:w-36 sm:shrink-0" style={{ color: lg.muted }}>
        {label}
      </label>
      <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
    </div>
  );
}

function Reveal({ shown, onToggle, controls }: { shown: boolean; onToggle: () => void; controls: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={shown}
      aria-controls={controls}
      aria-label={shown ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
      className="num min-h-11 shrink-0 cursor-pointer px-2 text-xs"
      style={{ color: lg.accent }}
    >
      {shown ? "ซ่อน" : "แสดง"}
    </button>
  );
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
  saving = false,
}: ChangePasswordFormProps) {
  const isLengthValid = newPw.length >= 6;
  const isMatch = Boolean(newPw && cPw && newPw === cPw);
  const field = `${inputClass} lg-focus`;
  const fieldStyle: React.CSSProperties = { ...inputStyle, minHeight: 44, fontSize: 16 };
  const describedBy = pwError ? "profile-password-error" : undefined;

  return (
    <form onSubmit={handleSavePw} noValidate>
      <Row id="profile-old-password" label="รหัสผ่านปัจจุบัน">
        <input
          id="profile-old-password"
          type={showOld ? "text" : "password"}
          value={oldPw}
          onChange={(e) => { setOldPw(e.target.value); setPwError(null); }}
          autoComplete="current-password"
          aria-describedby={describedBy}
          className={field}
          style={fieldStyle}
        />
        <Reveal shown={showOld} onToggle={() => setShowOld((v) => !v)} controls="profile-old-password" />
      </Row>
      <Row id="profile-new-password" label="รหัสผ่านใหม่">
        <input
          id="profile-new-password"
          type={showNew ? "text" : "password"}
          value={newPw}
          onChange={(e) => { setNewPw(e.target.value); setPwError(null); }}
          autoComplete="new-password"
          placeholder="อย่างน้อย 6 ตัวอักษร"
          aria-describedby={describedBy}
          className={field}
          style={fieldStyle}
        />
        <Reveal shown={showNew} onToggle={() => setShowNew((v) => !v)} controls="profile-new-password" />
      </Row>
      <Row id="profile-confirm-password" label="ยืนยันรหัสผ่านใหม่" last>
        <input
          id="profile-confirm-password"
          type={showNew ? "text" : "password"}
          value={cPw}
          onChange={(e) => { setCPw(e.target.value); setPwError(null); }}
          autoComplete="new-password"
          aria-describedby={describedBy}
          className={field}
          style={fieldStyle}
        />
        {/* keeps the two new-password inputs the same width */}
        <span aria-hidden="true" className="num invisible px-2 text-xs">แสดง</span>
      </Row>

      <div
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4"
        style={{ borderTop: `1px solid ${lg.line}`, backgroundColor: lg.track }}
      >
        <ul className="num m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-xs" aria-live="polite">
          <li style={{ color: newPw ? (isLengthValid ? lg.accent : lg.ink2) : lg.muted }}>
            <span aria-hidden="true">{newPw && isLengthValid ? "✓ " : "· "}</span>ยาวอย่างน้อย 6 ตัวอักษร
          </li>
          <li style={{ color: cPw ? (isMatch ? lg.accent : lg.danger) : lg.muted }}>
            <span aria-hidden="true">{cPw ? (isMatch ? "✓ " : "✗ ") : "· "}</span>
            {cPw && !isMatch ? "รหัสผ่านใหม่ยังไม่ตรงกัน" : "รหัสผ่านใหม่ตรงกันทั้งสองช่อง"}
          </li>
        </ul>
        <button type="submit" disabled={saving} className={btn.base} style={btn.primary}>
          {saving ? "กำลังบันทึก…" : "เปลี่ยนรหัสผ่าน"}
        </button>
      </div>

      {pwError && (
        <div id="profile-password-error" className="px-6 pb-4 pt-0" style={{ backgroundColor: lg.track }}>
          <FormError>{pwError}</FormError>
        </div>
      )}
    </form>
  );
}
