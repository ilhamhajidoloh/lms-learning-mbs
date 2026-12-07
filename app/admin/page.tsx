"use client";

import { Suspense, useState, useEffect, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser, type AppUser, type Role } from "../context/UserContext";
import { apiFetch } from "../../lib/api";
import { toast, alert as swalAlert } from "../../lib/swal";
import LoadingScreen from "../components/LoadingScreen";
import { AdminHeader, type AdminTab, type AdminNavItem } from "./_components/AdminHeader";
import { StatsOverview } from "./_components/StatsOverview";
import { CourseLevelsPanel } from "./_components/CourseLevelsPanel";
import { UserTable } from "./_components/UserTable";
import { UserFormModal } from "./_components/UserFormModal";
import { DeleteConfirmModal } from "./_components/DeleteConfirmModal";
import { SignupRequestsPanel, type SignupRequest } from "./_components/SignupRequestsPanel";

const EMPTY_FORM = { username: "", displayName: "", role: "student" as Role, studentLevel: "" };

const ADMIN_TABS: AdminTab[] = ["overview", "requests", "users", "levels"];

function AdminPageContent() {
  const searchParams = useSearchParams();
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
  // Other pages (e.g. /profile) link back with ?tab=…
  const [activeTab, setActiveTab] = useState<AdminTab>(() => {
    const requested = searchParams.get("tab") as AdminTab | null;
    return requested && ADMIN_TABS.includes(requested) ? requested : "overview";
  });
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const fetchUsers = async () => {
    setLoadingUsers(true);
    const { data } = await apiFetch<AppUser[]>("/api/profiles");
    if (data) {
      setDbUsers(data);
      setSelectedIds((prev) => new Set(data.filter((u) => prev.has(u.id)).map((u) => u.id)));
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

  if (loadingData) return <LoadingScreen variant="page" />;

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

  // ── Bulk selection ────────────────────────────────────────────
  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selectedUsers = dbUsers.filter((u) => selectedIds.has(u.id) && u.id !== currentUserId);

  const handleBulkDelete = async () => {
    if (selectedUsers.length === 0) return;
    const confirmed = await swalAlert.confirm(
      `ลบผู้ใช้ ${selectedUsers.length} บัญชี?`,
      "การลบเป็นการลบถาวร กู้คืนข้อมูลหรือสิทธิ์กลับมาไม่ได้",
      "ลบถาวร"
    );
    if (!confirmed) return;

    const loadingToast = toast.loading(`กำลังลบ ${selectedUsers.length} บัญชี...`);
    const failed: string[] = [];
    for (const u of selectedUsers) {
      const { error } = await apiFetch("/api/profiles", {
        method: "DELETE",
        body: JSON.stringify({ id: u.id }),
      });
      if (error) failed.push(`${u.displayName}: ${error}`);
    }
    loadingToast.close();

    if (failed.length) {
      swalAlert.error(`ลบไม่สำเร็จ ${failed.length} บัญชี`, failed.join("\n"));
    } else {
      toast.success(`ลบ ${selectedUsers.length} บัญชีเรียบร้อยแล้ว`);
    }
    setSelectedIds(new Set());
    void fetchUsers();
  };

  const handleBulkMoveLevel = async (level: string) => {
    const students = selectedUsers.filter((u) => u.role === "student");
    if (students.length === 0) return;
    const label = levels.find((l) => l.value === level)?.label ?? level;
    const confirmed = await swalAlert.confirm(
      "ย้ายระดับชั้น",
      `ย้ายนักเรียน ${students.length} คนไปที่ ${label}?`,
      "ย้าย"
    );
    if (!confirmed) return;

    const loadingToast = toast.loading("กำลังย้ายระดับชั้น...");
    const failed: string[] = [];
    for (const u of students) {
      const { error } = await apiFetch("/api/profiles", {
        method: "PUT",
        body: JSON.stringify({
          id: u.id,
          displayName: u.displayName,
          role: u.role,
          studentLevel: level,
        }),
      });
      if (error) failed.push(`${u.displayName}: ${error}`);
    }
    loadingToast.close();

    if (failed.length) {
      swalAlert.error(`ย้ายไม่สำเร็จ ${failed.length} คน`, failed.join("\n"));
    } else {
      toast.success(`ย้าย ${students.length} คนไปที่ ${label} แล้ว`);
    }
    setSelectedIds(new Set());
    void fetchUsers();
  };

  const tabs: AdminNavItem[] = [
    { id: "overview", label: "ภาพรวม" },
    { id: "requests", label: "คำขอสมัคร", count: signupRequests.length, urgent: true },
    { id: "users", label: "ผู้ใช้งาน", count: dbUsers.length },
    { id: "levels", label: "ระดับชั้น", count: levels.length },
  ];

  return (
    <div className="admin-ledger flex min-h-screen flex-col">
      <AdminHeader
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        displayName={displayName}
        onProfileClick={() => router.push("/profile")}
        logout={logout}
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col gap-8 px-4 pb-16 pt-8 sm:px-8">
        <div key={activeTab} className="lg-enter flex flex-col gap-8">
          {activeTab === "overview" && (
          <StatsOverview
            counts={counts}
            users={dbUsers}
            loadingUsers={loadingUsers}
            requests={signupRequests}
            loadingRequests={loadingSignupRequests}
            onReview={handleReviewSignupRequest}
            levels={levels}
            courses={courses}
            onNavigateTab={setActiveTab}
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
            levels={levels}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onSetSelection={(ids) => setSelectedIds(new Set(ids))}
            onBulkDelete={handleBulkDelete}
            onBulkMoveLevel={handleBulkMoveLevel}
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
        </div>
      </main>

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

      {deleteId && (
        <DeleteConfirmModal
          target={dbUsers.find((u) => u.id === deleteId)}
          onCancel={() => setDeleteId(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<LoadingScreen variant="page" />}>
      <AdminPageContent />
    </Suspense>
  );
}
