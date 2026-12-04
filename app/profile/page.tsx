"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  BookOpen,
  GraduationCap,
  Users,
  FileText,
  Trophy,
  CheckCircle,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import { tx } from "../lib/theme";
import ProfileHeader from "./_components/ProfileHeader";
import ProfileCard from "./_components/ProfileCard";
import StatsGrid from "./_components/StatsGrid";
import EditDisplayNameForm from "./_components/EditDisplayNameForm";
import ChangePasswordForm from "./_components/ChangePasswordForm";

const ROLE_META = {
  admin: {
    label: "Admin",
    gradient: "from-rose-500 via-pink-500 to-amber-400",
    icon: <ShieldCheck className="h-4 w-4" />,
    desc: "System Administrator ผู้ดูแลระบบสูงสุด",
  },
  teacher: {
    label: "Teacher",
    gradient: "from-emerald-500 via-teal-500 to-indigo-600",
    icon: <BookOpen className="h-4 w-4" />,
    desc: "Instructor ครูผู้สอนประจำรายวิชา",
  },
  student: {
    label: "Student",
    gradient: "from-purple-500 via-indigo-500 to-pink-500",
    icon: <GraduationCap className="h-4 w-4" />,
    desc: "Student นักเรียนในระบบการเรียนรู้",
  },
};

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
    assignments,
    submissions,
    courses,
    appUsers,
  } = useUser();
  const router = useRouter();

  const backPath = role === "admin" ? "/admin" : role === "teacher" ? "/teacher" : "/student";

  useEffect(() => {
    if (!isAuthenticated) router.push("/login");
  }, [isAuthenticated, router]);

  // ── Edit display name ──────────────────────────────────────
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(displayName);

  // Sync nameInput if displayName changes externally
  useEffect(() => {
    setNameInput(displayName);
  }, [displayName]);

  const handleSaveName = () => {
    if (!nameInput.trim()) return;
    updateDisplayName(nameInput.trim());
    setEditingName(false);
  };

  // ── Change password ────────────────────────────────────────
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [cPw, setCPw] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  if (!isAuthenticated) return null;

  const meta = ROLE_META[role] || ROLE_META.student;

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
    const result = await updatePassword(oldPw, newPw);
    if (!result.success) {
      setPwError(result.error ?? "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน");
      return;
    }
    setOldPw("");
    setNewPw("");
    setCPw("");
  };

  // Find current user profile from appUsers
  const currentAppUser = appUsers.find(
    (u) => u.username === currentUsername || (currentUserId && u.id === currentUserId)
  );

  // ── Role-specific stats ────────────────────────────────────
  const stats =
    role === "student"
      ? [
          {
            label: "คอร์สที่ลงทะเบียน",
            value: courses.length,
            icon: <BookOpen className="h-5 w-5" />,
            accent: "indigo",
          },
          {
            label: "งานที่ส่งแล้ว",
            value: submissions.filter((s) => s.studentId === "std-current" || (currentUserId && s.studentId === currentUserId)).length,
            icon: <FileText className="h-5 w-5" />,
            accent: "purple",
          },
          {
            label: "ควิซที่ทำเสร็จ",
            value: submissions.filter(
              (s) =>
                (s.studentId === "std-current" || (currentUserId && s.studentId === currentUserId)) &&
                s.type === "quiz"
            ).length,
            icon: <Trophy className="h-5 w-5" />,
            accent: "emerald",
          },
        ]
      : role === "teacher"
      ? [
          {
            label: "คอร์สที่สอน",
            value: courses.filter((c) => c.instructor === displayName || (currentUserId && c.instructorId === currentUserId)).length || courses.length,
            icon: <BookOpen className="h-5 w-5" />,
            accent: "indigo",
          },
          {
            label: "งานที่มอบหมาย",
            value: assignments.length,
            icon: <FileText className="h-5 w-5" />,
            accent: "purple",
          },
          {
            label: "นักเรียนทั้งหมด",
            value: appUsers.filter((u) => u.role === "student").length || 261,
            icon: <Users className="h-5 w-5" />,
            accent: "amber",
          },
        ]
      : [
          {
            label: "ผู้ใช้ทั้งหมด",
            value: appUsers.length,
            icon: <Users className="h-5 w-5" />,
            accent: "rose",
          },
          {
            label: "ครูผู้สอน",
            value: appUsers.filter((u) => u.role === "teacher").length,
            icon: <BookOpen className="h-5 w-5" />,
            accent: "emerald",
          },
          {
            label: "นักเรียน",
            value: appUsers.filter((u) => u.role === "student").length,
            icon: <GraduationCap className="h-5 w-5" />,
            accent: "purple",
          },
        ];

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-200"
      style={{ backgroundColor: tx.base, color: tx.primary }}
    >
      {/* ── HEADER ──────────────────────────────────────────── */}
      <ProfileHeader
        onBack={() => router.push(backPath)}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        onLogout={() => {
          logout();
          router.push("/login");
        }}
        role={role}
      />

      {/* ── MAIN CONTENT ────────────────────────────────────── */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        
        {/* Profile Card with Cover Banner */}
        <ProfileCard
          meta={meta}
          displayName={displayName}
          currentUsername={currentUsername}
          editingName={editingName}
          setEditingName={setEditingName}
          nameInput={nameInput}
          setNameInput={setNameInput}
          handleSaveName={handleSaveName}
          createdAt={currentAppUser?.createdAt}
          studentLevel={currentAppUser?.studentLevel}
        />

        {/* Dynamic Metric Stats Grid */}
        <StatsGrid stats={stats} />

        {/* Dual Form Section: Edit Display Name & Change Password */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <EditDisplayNameForm
            displayName={displayName}
            nameInput={nameInput}
            setNameInput={setNameInput}
            setEditingName={setEditingName}
            handleSaveName={handleSaveName}
          />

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
          />
        </div>
      </main>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer
        className="py-6 mt-8 border-t text-center text-xs"
        style={{ borderColor: tx.borderS, color: tx.muted }}
      >
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-semibold" style={{ color: tx.primary }}>
            Math by Seng LMS — การจัดการโปรไฟล์และบัญชีผู้ใช้งาน
          </p>
          <p className="text-[11px]" style={{ color: tx.faint }}>
            © {new Date().getFullYear()} Math by Seng. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
