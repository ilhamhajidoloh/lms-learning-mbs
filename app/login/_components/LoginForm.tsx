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

interface LoginFormProps {
  username: string;
  setUsername: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  handleLogin: (e: React.FormEvent) => void;
}

export default function LoginForm({
  username,
  setUsername,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  loading,
  error,
  clearError,
  handleLogin,
}: LoginFormProps) {
  const describedBy = error ? "login-error" : undefined;

  return (
    <div className="w-full max-w-[440px]">
      <NotebookLabel title="เข้าสู่ระบบ">
        <form onSubmit={handleLogin} noValidate className="flex flex-col px-5 pb-5 pt-2">
          <LabelLine id="login-username" label="ชื่อผู้ใช้" index={0}>
            <input
              id="login-username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                clearError();
              }}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="username หรืออีเมล"
              aria-invalid={Boolean(error)}
              aria-describedby={describedBy}
              className={labelInputClass}
              style={{ color: lg.ink }}
            />
          </LabelLine>

          <LabelLine id="login-password" label="รหัสผ่าน" index={1}>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearError();
              }}
              autoComplete="current-password"
              aria-invalid={Boolean(error)}
              aria-describedby={describedBy}
              className={labelInputClass}
              style={{ color: lg.ink }}
            />
            <RevealToggle shown={showPassword} onToggle={() => setShowPassword((p) => !p)} controls="login-password" />
          </LabelLine>

          {error && <FormError id="login-error">{error}</FormError>}

          <SubmitButton loading={loading} label="เข้าสู่ระบบ" loadingLabel="กำลังเข้าสู่ระบบ…" />
        </form>
      </NotebookLabel>

      <ul className="m-0 mt-8 flex list-none flex-col gap-2.5 p-0 text-sm" style={{ color: lg.ink2 }}>
        <li className="lg-rise" style={motion(0, 980)}>
          ยังไม่มีบัญชี?{" "}
          <Link href="/signup" className="underline-offset-4 hover:underline" style={{ color: lg.accent }}>
            สมัครสมาชิก
          </Link>
        </li>
        <li className="lg-rise" style={motion(1, 980)}>
          เพิ่งสมัคร? ต้องรอผู้ดูแลระบบอนุมัติก่อน จึงจะเข้าสู่ระบบได้
        </li>
        <li className="lg-rise" style={motion(2, 980)}>
          ลืมรหัสผ่าน? ติดต่อผู้ดูแลระบบ
        </li>
      </ul>
    </div>
  );
}
