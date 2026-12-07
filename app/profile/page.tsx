"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "../context/UserContext";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead, Initials, RoleGlyph, ROLE_LABEL } from "../components/ledger";
import { formatThaiDate } from "../lib/date";
import { StudentHeader } from "../student/_components/StudentHeader";
import { TeacherHeader } from "../teacher/_components/TeacherHeader";
import { AdminHeader, type AdminNavItem } from "../admin/_components/AdminHeader";
import ChangePasswordForm from "./_components/ChangePasswordForm";
import { ProfileIdCard } from "./_components/ProfileIdCard";

const ADMIN_NAV: AdminNavItem[] = [
  { id: "overview", label: "ภาพรวม" },
  { id: "requests", label: "คำขอสมัคร" },
  { id: "users", label: "ผู้ใช้งาน" },
  { id: "levels", label: "ระดับชั้น" },
];

/** One "label | value | action" line of the account sheet. */
function InfoRow({ label, children, action, last }: {
  label: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className="flex flex-col gap-1 px-6 py-3.5 sm:flex-row sm:items-center sm:gap-5"
      style={last ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
    >
      <dt className="text-[13px] sm:w-36 sm:shrink-0" style={{ color: lg.muted }}>{label}</dt>
      <dd className="m-0 flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2 text-[15px]">
        <div className="min-w-0 flex-1">{children}</div>
        {action}
      </dd>
    </div>
  );
}

export default function ProfilePage() {
  const {
    role,
    isAuthenticated,
    displayName,
    currentUsername,
    currentUserId,
    darkMode,
    toggleDarkMode,
    logout,
    updateDisplayName,
    updatePassword,
    appUsers,
    courses,
    completedLessonIds,
    levels,
  } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated, router]);

  // ── Display name ───────────────────────────────────────────
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);

  const startEditName = () => {
    setNameInput(displayName);
    setEditingName(true);
  };

  const handleSaveName = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const next = nameInput.trim();
    if (!next || next === displayName) {
      setEditingName(false);
      return;
    }
    setSavingName(true);
    await updateDisplayName(next);
    setSavingName(false);
    setEditingName(false);
  };

  // ── Password ───────────────────────────────────────────────
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [cPw, setCPw] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  if (!isAuthenticated) return null;

  const handleSavePw = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (!oldPw || !newPw || !cPw) {
      setPwError("กรุณากรอกข้อมูลให้ครบทุกช่อง");
      return;
    }
    if (newPw.length < 6) {
      setPwError("รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (newPw !== cPw) {
      setPwError("รหัสผ่านใหม่ทั้งสองช่องไม่ตรงกัน");
      return;
    }
    setSavingPw(true);
    const result = await updatePassword(oldPw, newPw);
    setSavingPw(false);
    if (!result.success) {
      setPwError(result.error ?? "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน");
      return;
    }
    setOldPw("");
    setNewPw("");
    setCPw("");
  };

  // Only shown when the record is actually available — no placeholders.
  const me = appUsers.find((u) => (currentUserId && u.id === currentUserId) || u.username === currentUsername);
  const createdAt = me?.createdAt;
  const studentLevel = me?.studentLevel;
  const studentLevelLabel = studentLevel
    ? (levels.find((l) => l.value === studentLevel)?.label ?? studentLevel)
    : undefined;

  const header =
    role === "student" ? (
      <StudentHeader
        displayName={displayName}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        logout={logout}
        tab="dashboard"
        setTab={(t) => router.push(t === "dashboard" ? "/student" : `/student?tab=${t}`)}
        router={router}
        current="profile"
      />
    ) : role === "teacher" ? (
      <TeacherHeader
        tab="dashboard"
        current="profile"
        setTab={(t) => router.push(t === "dashboard" ? "/teacher" : `/teacher?tab=${t}`)}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        displayName={displayName}
        logout={logout}
        router={router}
      />
    ) : (
      <AdminHeader
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        displayName={displayName}
        onProfileClick={() => router.push("/profile")}
        logout={logout}
        tabs={ADMIN_NAV}
        activeTab="overview"
        onTabChange={(t) => router.push(t === "overview" ? "/admin" : `/admin?tab=${t}`)}
        current="profile"
      />
    );

  const teacherCourseCount = courses.filter((c) => c.instructorId === currentUserId).length;

  const linkCls = "num min-h-9 cursor-pointer px-1 text-xs hover:underline";

  return (
    <div className="ledger-page flex min-h-screen flex-col antialiased">
      {header}

      <main className="lg-stagger mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 sm:px-8">
        {/* Who: Teacher / Student ID Card, or compact Admin header */}
        {role === "teacher" || role === "student" ? (
          <ProfileIdCard
            role={role}
            displayName={displayName}
            username={currentUsername}
            userId={currentUserId}
            studentLevel={studentLevelLabel}
            createdAt={createdAt}
            coursesCount={teacherCourseCount}
            completedLessonsCount={completedLessonIds.length}
          />
        ) : (
          <section aria-label="บัญชีของฉัน" className="flex items-center gap-4">
            <Initials name={displayName} size={56} />
            <div className="min-w-0">
              <h1 className="m-0 truncate text-2xl font-medium">{displayName}</h1>
              <p className="num mb-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
                @{currentUsername || "—"} · {ROLE_LABEL[role] ?? role}
              </p>
            </div>
          </section>
        )}

        {/* 01 Account */}
        <section aria-label="ข้อมูลบัญชี" style={panelStyle}>
          <SectionHead n={1} title="ข้อมูลบัญชี" />
          <dl className="m-0">
            <InfoRow
              label="ชื่อที่แสดง"
              action={
                !editingName && (
                  <button type="button" onClick={startEditName} className={linkCls} style={{ color: lg.accent }}>
                    แก้ไข
                  </button>
                )
              }
            >
              {editingName ? (
                <form onSubmit={handleSaveName} className="flex flex-wrap items-center gap-2">
                  <label htmlFor="profile-display-name" className="sr-only">ชื่อที่แสดง</label>
                  <input
                    id="profile-display-name"
                    autoFocus
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Escape") setEditingName(false); }}
                    maxLength={100}
                    className={`${inputClass} lg-focus min-w-0 flex-1 basis-52`}
                    style={{ ...inputStyle, minHeight: 44, fontSize: 16 }}
                  />
                  <button type="submit" disabled={savingName || !nameInput.trim()} className={btn.base} style={btn.primary}>
                    {savingName ? "กำลังบันทึก…" : "บันทึก"}
                  </button>
                  <button type="button" onClick={() => setEditingName(false)} disabled={savingName} className={btn.base} style={btn.ghost}>
                    ยกเลิก
                  </button>
                </form>
              ) : (
                <span>{displayName}</span>
              )}
            </InfoRow>
            <InfoRow label="ชื่อผู้ใช้" action={<span className="num text-xs" style={{ color: lg.muted }}>ใช้เข้าสู่ระบบ · แก้ไขไม่ได้</span>}>
              <span className="num">{currentUsername || "—"}</span>
            </InfoRow>
            <InfoRow label="บทบาท" last={!studentLevel && !createdAt}>
              <span className="inline-flex items-center gap-2">
                <RoleGlyph role={role} />
                {ROLE_LABEL[role] ?? role}
              </span>
            </InfoRow>
            {studentLevelLabel && (
              <InfoRow label="ระดับชั้น" last={!createdAt}>
                {studentLevelLabel}
              </InfoRow>
            )}
            {createdAt ? (
              <InfoRow label="สมัครเมื่อ" last>
                <span className="num">{formatThaiDate(createdAt)}</span>
              </InfoRow>
            ) : null}
          </dl>
        </section>

        {/* 02 Password */}
        <section aria-label="เปลี่ยนรหัสผ่าน" style={panelStyle}>
          <SectionHead n={2} title="เปลี่ยนรหัสผ่าน" />
          <ChangePasswordForm
            oldPw={oldPw}
            setOldPw={setOldPw}
            newPw={newPw}
            setNewPw={setNewPw}
            cPw={cPw}
            setCPw={setCPw}
            showOld={showOld}
            setShowOld={setShowOld}
            showNew={showNew}
            setShowNew={setShowNew}
            pwError={pwError}
            setPwError={setPwError}
            handleSavePw={handleSavePw}
            saving={savingPw}
          />
        </section>
      </main>

      <footer className="num mt-12 py-8 text-center text-xs" style={{ borderTop: `1px solid ${lg.line}`, color: lg.muted }}>
        <p>© {new Date().getFullYear()} Math by Seng</p>
      </footer>
    </div>
  );
}
