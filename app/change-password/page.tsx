"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "../context/UserContext";
import { lg } from "../components/ledger";
import {
  AuthShell,
  NotebookLabel,
  LabelLine,
  RevealToggle,
  FormError,
  SubmitButton,
  labelInputClass,
  motion,
} from "../components/NotebookAuth";
import { alert } from "../../lib/swal";

export default function ChangePasswordPage() {
  const { isAuthenticated, passwordChanged, updatePassword } = useUser();
  const router = useRouter();
  const [newPw, setNewPw] = useState("");
  const [cPw, setCPw] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    } else if (passwordChanged) {
      router.push("/");
    }
  }, [isAuthenticated, passwordChanged, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);

    if (!newPw || !cPw) {
      setPwError("กรุณากรอกให้ครบทุกช่อง");
      return;
    }
    if (newPw.length < 6) {
      setPwError("รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (newPw !== cPw) {
      setPwError("รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน");
      return;
    }

    setLoading(true);
    const result = await updatePassword("", newPw);
    setLoading(false);

    if (!result.success) {
      setPwError(result.error ?? "เกิดข้อผิดพลาด");
      return;
    }

    alert.success("เปลี่ยนรหัสผ่านสำเร็จ", "กำลังเข้าสู่ระบบ...");
    setNewPw("");
    setCPw("");
    router.push("/");
  };

  if (!isAuthenticated || passwordChanged) return null;

  const describedBy = pwError ? "change-password-error" : undefined;

  return (
    <AuthShell>
      <div className="w-full max-w-[440px]">
        <NotebookLabel title="ตั้งรหัสผ่านใหม่">
          <form onSubmit={handleSubmit} noValidate className="flex flex-col px-5 pb-5 pt-2">
            <LabelLine id="new-password" label="รหัสผ่านใหม่" index={0} labelWidth={104}>
              <input
                id="new-password"
                type={showNew ? "text" : "password"}
                value={newPw}
                onChange={(e) => {
                  setNewPw(e.target.value);
                  setPwError(null);
                }}
                autoComplete="new-password"
                placeholder="อย่างน้อย 6 ตัวอักษร"
                aria-invalid={Boolean(pwError)}
                aria-describedby={describedBy}
                className={labelInputClass}
                style={{ color: lg.ink }}
              />
              <RevealToggle shown={showNew} onToggle={() => setShowNew((p) => !p)} controls="new-password" />
            </LabelLine>

            <LabelLine id="confirm-password" label="ยืนยันรหัสผ่าน" index={1} labelWidth={104}>
              <input
                id="confirm-password"
                type={showNew ? "text" : "password"}
                value={cPw}
                onChange={(e) => {
                  setCPw(e.target.value);
                  setPwError(null);
                }}
                autoComplete="new-password"
                aria-invalid={Boolean(pwError)}
                aria-describedby={describedBy}
                className={labelInputClass}
                style={{ color: lg.ink }}
              />
            </LabelLine>

            {pwError && <FormError id="change-password-error">{pwError}</FormError>}

            <SubmitButton loading={loading} label="บันทึกรหัสผ่านใหม่" loadingLabel="กำลังบันทึก…" />
          </form>
        </NotebookLabel>

        <p className="lg-rise m-0 mt-8 text-sm leading-relaxed" style={{ color: lg.ink2, ...motion(0, 980) }}>
          กรุณาตั้งรหัสผ่านใหม่ของคุณเพื่อดำเนินการต่อ เมื่อบันทึกแล้วระบบจะพาเข้าสู่หน้าหลัก
        </p>
      </div>
    </AuthShell>
  );
}
