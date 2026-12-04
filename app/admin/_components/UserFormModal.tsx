import type { FormEvent, Dispatch, SetStateAction } from "react";
import {
  UserPlus,
  Pencil,
  X,
  Check,
  AlertTriangle,
  AtSign,
  User,
  GraduationCap,
  ShieldCheck,
  School,
  Lock,
} from "lucide-react";
import { tx } from "../../lib/theme";
import type { AppUser, CourseLevelOption, Role } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";

interface UserFormModalProps {
  editingUser: AppUser | null;
  formData: { username: string; displayName: string; role: Role; studentLevel: string };
  setFormData: Dispatch<SetStateAction<{ username: string; displayName: string; role: Role; studentLevel: string }>>;
  formError: string | null;
  setFormError: (error: string | null) => void;
  closeForm: () => void;
  handleSubmit: (e: FormEvent) => void;
  hasOtherAdmin: boolean;
  levels: CourseLevelOption[];
}

export function UserFormModal({
  editingUser,
  formData,
  setFormData,
  formError,
  setFormError,
  closeForm,
  handleSubmit,
  hasOtherAdmin,
  levels,
}: UserFormModalProps) {
  const isEditing = Boolean(editingUser);

  const roleOptions: {
    role: Role;
    label: string;
    sublabel: string;
    icon: typeof ShieldCheck;
    color: string;
    bg: string;
    border: string;
  }[] = [
    {
      role: "admin",
      label: "Admin",
      sublabel: "ผู้ดูแลระบบ",
      icon: ShieldCheck,
      color: "#f43f5e",
      bg: "rgba(244, 63, 94, 0.12)",
      border: "rgba(244, 63, 94, 0.3)",
    },
    {
      role: "teacher",
      label: "Teacher",
      sublabel: "ครูผู้สอน",
      icon: School,
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.12)",
      border: "rgba(16, 185, 129, 0.3)",
    },
    {
      role: "student",
      label: "Student",
      sublabel: "นักเรียน",
      icon: GraduationCap,
      color: "#8b5cf6",
      bg: "rgba(139, 92, 246, 0.12)",
      border: "rgba(139, 92, 246, 0.3)",
    },
  ];

  return (
    <Portal>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/70 backdrop-blur-md animate-fadeIn">
        <div
          className="w-full max-w-lg rounded-3xl shadow-2xl border overflow-hidden animate-scaleIn flex flex-col max-h-[90vh]"
          style={{
            backgroundColor: tx.surface,
            borderColor: tx.borderS,
            color: tx.primary,
          }}
        >
          {/* ── MODAL HEADER ───────────────────────────────────────── */}
          <div
            className="px-6 py-5 flex items-center justify-between shrink-0"
            style={{ borderBottom: `1px solid ${tx.borderS}` }}
          >
            <div className="flex items-center gap-3">
              <div
                className={`h-10 w-10 rounded-2xl flex items-center justify-center ${
                  isEditing
                    ? "bg-indigo-500/10 text-indigo-500"
                    : "bg-rose-500/10 text-rose-500"
                }`}
              >
                {isEditing ? <Pencil className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />}
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ color: tx.primary }}>
                  {isEditing ? "แก้ไขข้อมูลผู้ใช้งาน" : "เพิ่มผู้ใช้งานใหม่"}
                </h3>
                <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
                  {isEditing
                    ? `แก้ไขรายละเอียดของ @${editingUser?.username}`
                    : "กำหนดข้อมูลบัญชีผู้ใช้และสิทธิ์การเข้าถึง"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeForm}
              className="p-2 rounded-xl hover:bg-slate-500/10 transition-colors cursor-pointer text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* ── MODAL FORM BODY ────────────────────────────────────── */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
            {/* Error Notification */}
            {formError && (
              <div className="p-3.5 rounded-2xl text-xs font-bold bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-start gap-2.5 animate-shake">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider flex items-center justify-between" style={{ color: tx.muted }}>
                <span>Username</span>
                {isEditing && (
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Lock className="h-3 w-3" /> ไม่สามารถแก้ไขได้
                  </span>
                )}
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: tx.faint }}>
                  <AtSign className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={formData.username}
                  readOnly={isEditing}
                  onChange={(e) => {
                    if (!isEditing) {
                      setFormData((p) => ({ ...p, username: e.target.value.toLowerCase() }));
                      setFormError(null);
                    }
                  }}
                  placeholder="เช่น somchai01"
                  required
                  className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    isEditing
                      ? "opacity-60 cursor-not-allowed bg-slate-500/10"
                      : "focus:outline-none focus:ring-2 focus:ring-rose-500"
                  }`}
                  style={{
                    borderColor: tx.border,
                    color: tx.primary,
                  }}
                />
              </div>
            </div>

            {/* Display Name Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                ชื่อแสดงผล (Display Name)
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: tx.faint }}>
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  value={formData.displayName}
                  onChange={(e) => {
                    setFormData((p) => ({ ...p, displayName: e.target.value }));
                    setFormError(null);
                  }}
                  placeholder="เช่น สมชัย ใจดี"
                  required
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                  style={{
                    borderColor: tx.border,
                    color: tx.primary,
                  }}
                />
              </div>
            </div>

            {/* Role Selection Tiles */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                  บทบาท (Role)
                </label>
                {editingUser?.role === "admin" && (
                  <span className="text-[10px] text-rose-500 font-medium">
                    ไม่สามารถเปลี่ยนสิทธิ์ Admin ได้
                  </span>
                )}
                {editingUser?.role !== "admin" && hasOtherAdmin && (
                  <span className="text-[10px] text-amber-500 font-medium">
                    มีผู้ดูแลระบบสูงสุดอยู่แล้ว
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {roleOptions.map(({ role, label, sublabel, icon: Icon, color, bg, border }) => {
                  const isSelected = formData.role === role;
                  const isDisabled =
                    editingUser?.role === "admin" || (role === "admin" && hasOtherAdmin);

                  return (
                    <button
                      key={role}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => setFormData((p) => ({ ...p, role }))}
                      className={`p-3 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between h-24 ${
                        isDisabled
                          ? isSelected
                            ? "opacity-90 cursor-default"
                            : "opacity-40 cursor-not-allowed"
                          : "cursor-pointer hover:scale-[1.02] active:scale-95"
                      }`}
                      style={
                        isSelected
                          ? {
                              backgroundColor: bg,
                              borderColor: color,
                              boxShadow: `0 0 12px ${bg}`,
                            }
                          : {
                              backgroundColor: tx.elevated,
                              borderColor: tx.borderS,
                            }
                      }
                    >
                      <div className="flex items-center justify-between w-full">
                        <div
                          className="h-7 w-7 rounded-lg flex items-center justify-center"
                          style={{
                            backgroundColor: isSelected ? color : "transparent",
                            color: isSelected ? "#ffffff" : color,
                          }}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        {isSelected && (
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                        )}
                      </div>

                      <div>
                        <p
                          className="text-xs font-black leading-tight"
                          style={{ color: isSelected ? color : tx.primary }}
                        >
                          {label}
                        </p>
                        <p className="text-[10px] mt-0.5" style={{ color: tx.muted }}>
                          {sublabel}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Student Level Dropdown (Only shown if role is student) */}
            {formData.role === "student" && (
              <div className="space-y-1.5 animate-fadeIn">
                <label className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5" style={{ color: tx.muted }}>
                  <GraduationCap className="h-4 w-4 text-purple-500" />
                  <span>ระดับชั้นเรียน (Grade Level)</span>
                </label>
                <select
                  value={formData.studentLevel}
                  onChange={(e) => setFormData((p) => ({ ...p, studentLevel: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all cursor-pointer"
                  style={{
                    backgroundColor: tx.elevated,
                    borderColor: tx.border,
                    color: tx.primary,
                  }}
                >
                  <option value="">-- ยังไม่กำหนดระดับชั้น --</option>
                  {levels.map((lvl) => (
                    <option key={lvl.id} value={lvl.value}>
                      {lvl.label} ({lvl.value})
                    </option>
                  ))}
                </select>
                <p className="text-[11px]" style={{ color: tx.faint }}>
                  กำหนดเพื่อให้นักเรียนเห็นคอร์สและบทเรียนที่ตรงกับระดับชั้นของตนเอง
                </p>
              </div>
            )}

            {/* Footer buttons */}
            <div
              className="pt-4 flex items-center justify-end gap-3 shrink-0"
              style={{ borderTop: `1px solid ${tx.borderS}` }}
            >
              <button
                type="button"
                onClick={closeForm}
                className="px-5 py-2.5 rounded-xl text-xs font-bold transition-all border hover:bg-slate-500/10 cursor-pointer"
                style={{
                  backgroundColor: tx.elevated,
                  borderColor: tx.borderS,
                  color: tx.secondary,
                }}
              >
                ยกเลิก
              </button>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-500/25 transition-all duration-200 active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Check className="h-4 w-4" />
                <span>{isEditing ? "บันทึกการแก้ไข" : "สร้างผู้ใช้งาน"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}
