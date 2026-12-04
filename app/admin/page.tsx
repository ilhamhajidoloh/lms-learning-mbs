"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Clock,
  Users,
  Layers,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useUser, type AppUser, type Role } from "../context/UserContext";
import { apiFetch } from "../../lib/api";
import { toast, alert as swalAlert } from "../../lib/swal";
import LoadingScreen from "../components/LoadingScreen";
import { tx } from "../lib/theme";
import { AdminHeader } from "./_components/AdminHeader";
import { StatsOverview } from "./_components/StatsOverview";
import { CourseLevelsPanel } from "./_components/CourseLevelsPanel";
import { UserTable } from "./_components/UserTable";
import { UserFormModal } from "./_components/UserFormModal";
import { DeleteConfirmModal } from "./_components/DeleteConfirmModal";
import { SignupRequestsPanel, type SignupRequest } from "./_components/SignupRequestsPanel";

const EMPTY_FORM = { username: "", displayName: "", role: "student" as Role, studentLevel: "" };
type AdminTab = "overview" | "requests" | "users" | "levels";

export default function AdminPage() {
  const {
    role,
    isAuthenticated,
    displayName,
    logout,
    darkMode,
    toggleDarkMode,
    loadingData,
    courses,
    refreshData,
    levels,
    addLevel,
    deleteLevel,
    currentUserId,
  } = useUser();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const [dbUsers, setDbUsers] = useState<AppUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [signupRequests, setSignupRequests] = useState<SignupRequest[]>([]);
  const [loadingSignupRequests, setLoadingSignupRequests] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const fetchUsers = async () => {
    setLoadingUsers(true);
    const { data } = await apiFetch<AppUser[]>("/api/profiles");
    if (data) {
      setDbUsers(data);
    }
    setLoadingUsers(false);
  };

  const fetchSignupRequests = async () => {
    setLoadingSignupRequests(true);
    const { data } = await apiFetch<SignupRequest[]>("/api/admin/signup-requests");
    if (data) setSignupRequests(data);
    setLoadingSignupRequests(false);
  };

  useEffect(() => {
    if (isAuthenticated && role === "admin") {
      queueMicrotask(() => {
        void fetchUsers();
        void fetchSignupRequests();
      });
    }
  }, [isAuthenticated, role]);

  useEffect(() => {
    if (loadingData) return;
    if (!isAuthenticated) router.push("/login");
    else if (role !== "admin") router.push("/");
  }, [isAuthenticated, role, router, loadingData]);

  if (loadingData) return <LoadingScreen />;

  if (!isAuthenticated || role !== "admin") return null;

  // ── Derived data ─────────────────────────────────────────────
  const filtered = dbUsers.filter((u) => {
    const matchSearch =
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.displayName.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const counts = {
    total: dbUsers.length,
    admin: dbUsers.filter((u) => u.role === "admin").length,
    teacher: dbUsers.filter((u) => u.role === "teacher").length,
    student: dbUsers.filter((u) => u.role === "student").length,
  };

  const hasOtherAdmin = dbUsers.some((u) => u.role === "admin" && u.id !== editingUser?.id);

  // ── Form handlers ─────────────────────────────────────────────
  const openCreate = () => {
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setFormError(null);
    setShowForm(true);
  };

  const openEdit = (user: AppUser) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      studentLevel: user.studentLevel || "",
    });
    setFormError(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.displayName.trim() || (!editingUser && !formData.username.trim())) {
      setFormError("กรุณากรอก Username และชื่อแสดงผลให้ครบ");
      return;
    }
    if (!editingUser) {
      const duplicate = dbUsers.find((u) => u.username === formData.username.trim());
      if (duplicate) {
        setFormError("Username นี้มีในระบบแล้ว");
        return;
      }
    }

    if (editingUser) {
      const { error } = await apiFetch("/api/profiles", {
        method: "PUT",
        body: JSON.stringify({
          id: editingUser.id,
          displayName: formData.displayName.trim(),
          role: formData.role,
          studentLevel: formData.studentLevel,
        }),
      });

      if (error) {
        setFormError("อัปเดตข้อมูลไม่สำเร็จ: " + error);
        return;
      }
      toast.success("อัปเดตข้อมูลสำเร็จ!");
      fetchUsers();
    } else {
      // สร้าง user ใหม่จากแอดมิน
      const { data, error } = await apiFetch<{ generatedPassword?: string; message?: string }>(
        "/api/admin/users",
        {
          method: "POST",
          body: JSON.stringify({
            username: formData.username.trim(),
            displayName: formData.displayName.trim(),
            role: formData.role,
            studentLevel: formData.studentLevel,
          }),
        }
      );

      if (error) {
        setFormError("สร้างผู้ใช้งานไม่สำเร็จ: " + error);
        return;
      }

      if (data?.generatedPassword) {
        swalAlert.success(
          "สร้างผู้ใช้งานสำเร็จ",
          `Username: ${formData.username.trim()}\nรหัสผ่านชั่วคราว: ${data.generatedPassword}\n\nกรุณาบอกให้ผู้ใช้งานทราบรหัสผ่านนี้`
        );
      } else {
        toast.success("สร้างผู้ใช้งานสำเร็จ!");
      }
      fetchUsers();
    }
    closeForm();
  };

  const handleDelete = async () => {
    if (deleteId) {
      const loadingToast = toast.loading("กำลังลบผู้ใช้งาน...");
      const { error } = await apiFetch("/api/profiles", {
        method: "DELETE",
        body: JSON.stringify({ id: deleteId }),
      });
      loadingToast.close();
      if (!error) {
        toast.success("ลบผู้ใช้งานสำเร็จ!");
        fetchUsers();
      } else {
        swalAlert.error("ลบข้อมูลไม่สำเร็จ", error);
      }
      setDeleteId(null);
    }
  };

  const handleReviewSignupRequest = async (request: SignupRequest, action: "approve" | "reject") => {
    const approved = action === "approve";
    const confirmed = await swalAlert.confirm(
      approved ? "อนุมัติคำขอสมัครสมาชิก" : "ปฏิเสธคำขอสมัครสมาชิก",
      `${approved ? "อนุมัติ" : "ปฏิเสธ"} ${request.displayName} ให้สมัครเป็น${request.requestedRole === "teacher" ? "ครูผู้สอน" : "นักเรียน"}?`,
      approved ? "อนุมัติ" : "ปฏิเสธ"
    );
    if (!confirmed) return;

    const { error } = await apiFetch("/api/admin/signup-requests", {
      method: "PATCH",
      body: JSON.stringify({ id: request.id, action }),
    });
    if (error) {
      swalAlert.error("ดำเนินการไม่สำเร็จ", error);
      return;
    }
    toast.success(approved ? "อนุมัติคำขอเรียบร้อยแล้ว" : "ปฏิเสธคำขอเรียบร้อยแล้ว");
    void fetchSignupRequests();
    if (approved) void fetchUsers();
  };

  const tabs: {
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
    badgeVariant?: "amber" | "default";
  }[] = [
    { id: "overview", label: "ภาพรวมระบบ", icon: LayoutDashboard },
    {
      id: "requests",
      label: "คำขอสมัครสมาชิก",
      icon: Clock,
      count: signupRequests.length,
      badgeVariant: "amber",
    },
    { id: "users", label: "จัดการผู้ใช้งาน", icon: Users, count: dbUsers.length },
    { id: "levels", label: "ระดับชั้น & คอร์ส", icon: Layers, count: levels.length },
  ];

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-200"
      style={{ backgroundColor: tx.base, color: tx.primary }}
    >
      {/* ── HEADER ──────────────────────────────────────────── */}
      <AdminHeader
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        displayName={displayName}
        onProfileClick={() => router.push("/profile")}
        logout={logout}
      />

      {/* ── MAIN CONTENT ────────────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        
        {/* Modern Segmented Navigation Tabs */}
        <div
          className="p-1.5 rounded-3xl border shadow-sm flex items-center gap-1.5 overflow-x-auto scrollbar-none"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
          }}
          role="tablist"
          aria-label="เมนูผู้ดูแลระบบ"
        >
          {tabs.map(({ id, label, icon: Icon, count, badgeVariant }) => {
            const isSelected = activeTab === id;

            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(id)}
                className={`flex-1 min-w-fit px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  isSelected
                    ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
                    : "hover:bg-slate-500/10"
                }`}
                style={
                  isSelected
                    ? undefined
                    : {
                        color: tx.secondary,
                      }
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>

                {typeof count === "number" && count > 0 && (
                  <span
                    className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-black transition-all ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : badgeVariant === "amber"
                        ? "bg-amber-500 text-white animate-pulse"
                        : "bg-slate-500/15 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── TAB PANELS ──────────────────────────────────────── */}
        {activeTab === "overview" && (
          <StatsOverview
            displayName={displayName}
            counts={counts}
            pendingRequestsCount={signupRequests.length}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onOpenCreateUser={openCreate}
          />
        )}

        {activeTab === "requests" && (
          <SignupRequestsPanel
            requests={signupRequests}
            loading={loadingSignupRequests}
            onReview={handleReviewSignupRequest}
          />
        )}

        {activeTab === "users" && (
          <UserTable
            dbUsers={dbUsers}
            filtered={filtered}
            loadingUsers={loadingUsers}
            search={search}
            setSearch={setSearch}
            roleFilter={roleFilter}
            setRoleFilter={setRoleFilter}
            openCreate={openCreate}
            openEdit={openEdit}
            setDeleteId={setDeleteId}
            currentUserId={currentUserId}
          />
        )}

        {activeTab === "levels" && (
          <CourseLevelsPanel
            courses={courses}
            levels={levels}
            addLevel={addLevel}
            deleteLevel={deleteLevel}
            refreshData={refreshData}
          />
        )}
      </main>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer
        className="py-6 mt-8 border-t text-center text-xs"
        style={{ borderColor: tx.borderS, color: tx.muted }}
      >
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-rose-500" />
            <span className="font-semibold" style={{ color: tx.primary }}>
              Math by Seng LMS
            </span>
            <span>— Admin Management System</span>
          </div>
          <p className="text-[11px]" style={{ color: tx.faint }}>
            © {new Date().getFullYear()} สงวนลิขสิทธิ์ทั้งหมด
          </p>
        </div>
      </footer>

      {/* ── CREATE / EDIT USER MODAL ────────────────────────── */}
      {showForm && (
        <UserFormModal
          editingUser={editingUser}
          formData={formData}
          setFormData={setFormData}
          formError={formError}
          setFormError={setFormError}
          closeForm={closeForm}
          handleSubmit={handleSubmit}
          hasOtherAdmin={hasOtherAdmin}
          levels={levels}
        />
      )}

      {/* ── DELETE CONFIRMATION MODAL ───────────────────────── */}
      {deleteId && (() => {
        const target = dbUsers.find((u) => u.id === deleteId);
        return (
          <DeleteConfirmModal
            target={target}
            onCancel={() => setDeleteId(null)}
            onConfirm={handleDelete}
          />
        );
      })()}
    </div>
  );
}
