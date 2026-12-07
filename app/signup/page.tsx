"use client";

import React, { useState } from "react";
import { useUser } from "../context/UserContext";
import { AuthShell } from "../components/NotebookAuth";
import SignupForm, { SignupReceipt } from "./_components/SignupForm";

export default function SignupPage() {
  const { register } = useUser();

  const [username,    setUsername]    = useState("");
  const [email,       setEmail]       = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password,    setPassword]    = useState("");
  const [confirmPw,   setConfirmPw]   = useState("");
  const [showPw,      setShowPw]      = useState(false);
  const [showCPw,     setShowCPw]     = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState<string | null>(null);
  const [requestedRole, setRequestedRole] = useState<"teacher" | "student">("student");
  const [submitted, setSubmitted] = useState(false);

  const clearError = () => setError(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !displayName.trim() || !password || !confirmPw) {
      setError("กรุณากรอกข้อมูลให้ครบทุกช่อง"); return;
    }
    if (username.trim().length < 3) {
      setError("ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร"); return;
    }
    if (/\s/.test(username.trim())) {
      setError("ชื่อผู้ใช้ต้องไม่มีช่องว่าง"); return;
    }
    if (password.length < 6) {
      setError("รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร"); return;
    }
    if (password !== confirmPw) {
      setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน"); return;
    }

    setLoading(true);

    const result = await register({
      username:    username.trim(),
      email:       email.trim() || undefined,
      password,
      role: requestedRole,
      displayName: displayName.trim(),
    });

    if (!result.success) {
      setLoading(false);
      setError(result.error ?? "เกิดข้อผิดพลาด");
      return;
    }

    setSubmitted(true);
  };

  return (
    <AuthShell>
      {submitted ? (
        <SignupReceipt username={username.trim()} displayName={displayName.trim()} requestedRole={requestedRole} />
      ) : (
        <SignupForm
          username={username}
          setUsername={setUsername}
          email={email}
          setEmail={setEmail}
          displayName={displayName}
          setDisplayName={setDisplayName}
          password={password}
          setPassword={setPassword}
          confirmPw={confirmPw}
          setConfirmPw={setConfirmPw}
          showPw={showPw}
          setShowPw={setShowPw}
          showCPw={showCPw}
          setShowCPw={setShowCPw}
          loading={loading}
          error={error}
          clearError={clearError}
          requestedRole={requestedRole}
          setRequestedRole={setRequestedRole}
          handleSubmit={handleSubmit}
        />
      )}
    </AuthShell>
  );
}
