import React from "react";
import Link from "next/link";
import { lg } from "../../components/ledger";
import {
  FormError,
  LabelLine,
  NotebookLabel,
  RevealToggle,
  SubmitButton,
  labelInputClass,
  motion,
} from "../../components/NotebookAuth";

type RequestedRole = "teacher" | "student";

interface SignupFormProps {
  username: string;
  setUsername: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  displayName: string;
  setDisplayName: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  confirmPw: string;
  setConfirmPw: (v: string) => void;
  showPw: boolean;
  setShowPw: React.Dispatch<React.SetStateAction<boolean>>;
  showCPw: boolean;
  setShowCPw: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  requestedRole: RequestedRole;
  setRequestedRole: (role: RequestedRole) => void;
  handleSubmit: (e: React.FormEvent) => void;
}

const LABEL_W = 104;

export default function SignupForm({
  username,
  setUsername,
  email,
  setEmail,
  displayName,
  setDisplayName,
  password,
  setPassword,
  confirmPw,
  setConfirmPw,
  showPw,
  setShowPw,
  showCPw,
  setShowCPw,
  loading,
  error,
  clearError,
  requestedRole,
  setRequestedRole,
  handleSubmit,
}: SignupFormProps) {
  const errId = error ? "signup-error" : "";
  const describe = (hintId?: string) => [hintId, errId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="w-full max-w-[480px]">
      <NotebookLabel title="สมัครสมาชิก">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-1 px-5 pb-5 pt-2">
          <LabelLine id="signup-username" label="ชื่อผู้ใช้" index={0} labelWidth={LABEL_W} hint="อย่างน้อย 3 ตัวอักษร ไม่มีช่องว่าง">
            <input
              id="signup-username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                clearError();
              }}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              aria-describedby={describe("signup-username-hint")}
              className={labelInputClass}
              style={{ color: lg.ink }}
            />
          </LabelLine>

          <LabelLine id="signup-name" label="ชื่อที่แสดง" index={1} labelWidth={LABEL_W}>
            <input
              id="signup-name"
              type="text"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                clearError();
              }}
              autoComplete="name"
              placeholder="สมศรี ใจดี"
              aria-describedby={describe()}
              className={labelInputClass}
              style={{ color: lg.ink }}
            />
          </LabelLine>

          <LabelLine
            id="signup-email"
            label={
              <>
                อีเมล <span className="text-xs">(ไม่บังคับ)</span>
              </>
            }
            index={2}
            labelWidth={LABEL_W}
          >
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearError();
              }}
              autoComplete="email"
              inputMode="email"
              placeholder="name@example.com"
              aria-describedby={describe()}
              className={labelInputClass}
              style={{ color: lg.ink }}
            />
          </LabelLine>

          <LabelLine id="signup-password" label="รหัสผ่าน" index={3} labelWidth={LABEL_W} hint="อย่างน้อย 6 ตัวอักษร">
            <input
              id="signup-password"
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError();
              }}
              autoComplete="new-password"
              aria-describedby={describe("signup-password-hint")}
              className={labelInputClass}
              style={{ color: lg.ink }}
            />
            <RevealToggle shown={showPw} onToggle={() => setShowPw((p) => !p)} controls="signup-password" />
          </LabelLine>

          <LabelLine id="signup-confirm" label="ยืนยันรหัสผ่าน" index={4} labelWidth={LABEL_W}>
            <input
              id="signup-confirm"
              type={showCPw ? "text" : "password"}
              value={confirmPw}
              onChange={(e) => {
                setConfirmPw(e.target.value);
                clearError();
              }}
              autoComplete="new-password"
              aria-describedby={describe()}
              className={labelInputClass}
              style={{ color: lg.ink }}
            />
            <RevealToggle shown={showCPw} onToggle={() => setShowCPw((p) => !p)} controls="signup-confirm" />
          </LabelLine>

          {/* Requested role — tick boxes, as on a paper form */}
          <fieldset className="lg-rise m-0 mt-3 border-0 p-0" style={motion(5, 640)}>
            <legend
              className="float-left mr-3.5 flex min-h-11 items-center p-0 text-sm"
              style={{ width: LABEL_W, color: lg.muted }}
            >
              สมัครเป็น
            </legend>
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
              {(["student", "teacher"] as const).map((role) => {
                const on = requestedRole === role;
                return (
                  <label key={role} className="inline-flex min-h-11 cursor-pointer items-center gap-2 pr-3 text-base">
                    <input
                      type="radio"
                      name="requested-role"
                      value={role}
                      checked={on}
                      onChange={() => {
                        setRequestedRole(role);
                        clearError();
                      }}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="num inline-flex h-5 w-5 items-center justify-center rounded-[3px] text-[13px] leading-none peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
                      style={{
                        border: `1.5px solid ${lg.ink}`,
                        backgroundColor: on ? lg.ink : "transparent",
                        color: lg.onInk,
                        outlineColor: lg.accent,
                      }}
                    >
                      {on ? "✓" : ""}
                    </span>
                    {role === "student" ? "นักเรียน" : "ครูผู้สอน"}
                  </label>
                );
              })}
            </div>
          </fieldset>

          {error && <FormError id="signup-error">{error}</FormError>}

          <SubmitButton loading={loading} label="ส่งคำขอสมัคร" loadingLabel="กำลังส่งคำขอ…" delayMs={940} />
          <p className="lg-rise m-0 mt-3 text-xs" style={{ color: lg.muted, ...motion(0, 1000) }}>
            ผู้ดูแลระบบจะตรวจคำขอก่อน เมื่ออนุมัติแล้วจึงจะเข้าสู่ระบบได้
          </p>
        </form>
      </NotebookLabel>

      <p className="lg-rise m-0 mt-8 text-sm" style={{ color: lg.ink2, ...motion(0, 1060) }}>
        มีบัญชีอยู่แล้ว?{" "}
        <Link href="/login" className="underline-offset-4 hover:underline" style={{ color: lg.accent }}>
          เข้าสู่ระบบ
        </Link>
      </p>
    </div>
  );
}

/** Shown in place of the form once the request has been filed. */
export function SignupReceipt({
  username,
  displayName,
  requestedRole,
}: {
  username: string;
  displayName: string;
  requestedRole: RequestedRole;
}) {
  const rows = [
    { k: "ชื่อผู้ใช้", v: <span className="num">{username}</span> },
    { k: "ชื่อที่แสดง", v: displayName },
    { k: "สมัครเป็น", v: requestedRole === "teacher" ? "ครูผู้สอน" : "นักเรียน" },
    {
      k: "สถานะ",
      v: (
        <span style={{ color: lg.accent }}>
          รอผู้ดูแลอนุมัติ
          <span aria-hidden="true" className="lg-caret" />
        </span>
      ),
    },
  ];

  return (
    <div className="w-full max-w-[480px]">
      <NotebookLabel title="ส่งคำขอแล้ว">
        <div role="status" className="px-5 pb-5 pt-2">
          <dl className="m-0">
            {rows.map((row, i) => (
              <div key={row.k} className="relative flex items-baseline gap-3.5 py-3">
                <dt className="lg-rise shrink-0 text-sm" style={{ width: LABEL_W, color: lg.muted, ...motion(i, 620) }}>
                  {row.k}
                </dt>
                <dd className="lg-rise m-0 flex-1 text-base" style={motion(i, 680)}>
                  {row.v}
                </dd>
                <span
                  aria-hidden="true"
                  className="lg-draw absolute inset-x-0 bottom-0"
                  style={{ borderBottom: `1px dotted ${lg.muted}`, ...motion(i, 560) }}
                />
              </div>
            ))}
          </dl>
          <p className="lg-rise m-0 mt-4 text-sm leading-relaxed" style={{ color: lg.ink2, ...motion(0, 900) }}>
            เมื่อผู้ดูแลระบบอนุมัติแล้ว เข้าสู่ระบบด้วยชื่อผู้ใช้และรหัสผ่านที่ตั้งไว้ ระบบจะพาไปหน้าของ
            {requestedRole === "teacher" ? "ครู" : "นักเรียน"}ให้เอง
          </p>
          <Link
            href="/login"
            className="lg-rise mt-5 inline-flex min-h-[46px] w-full items-center justify-center rounded text-[15px] font-medium"
            style={{ backgroundColor: lg.accent, color: lg.onAccent, ...motion(0, 960) }}
          >
            ไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </NotebookLabel>
    </div>
  );
}
