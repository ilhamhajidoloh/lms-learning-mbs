import type { FormEvent, Dispatch, SetStateAction } from "react";
import { X } from "lucide-react";
import type { AppUser, CourseLevelOption, Role } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";
import { lg, panelStyle, btn, inputClass, inputStyle, RoleGlyph, ROLE_LABEL } from "../../components/ledger";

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

const ROLE_HINT: Record<Role, string> = {
  admin: "จัดการระบบทั้งหมด",
  teacher: "สร้างคอร์สและสอนสด",
  student: "เข้าเรียนและทำแบบฝึก",
};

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
  const roleLocked = editingUser?.role === "admin";

  return (
    <Portal>
      <div className="lg-scope lg-modal-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-form-title"
          className="lg-modal flex max-h-[90vh] w-full max-w-lg flex-col"
          style={{ ...panelStyle, boxShadow: "0 24px 48px rgba(0,0,0,0.18)" }}
        >
          <div
            className="flex shrink-0 items-start justify-between gap-3 px-6 py-4"
            style={{ borderBottom: `1px solid ${lg.ink}` }}
          >
            <div>
              <h3 id="user-form-title" className="m-0 text-xl font-medium">
                {isEditing ? "แก้ไขผู้ใช้งาน" : "เพิ่มผู้ใช้งาน"}
              </h3>
              <p className="num m-0 mt-0.5 text-[13px]" style={{ color: lg.muted }}>
                {isEditing ? `@${editingUser?.username}` : "บัญชีใหม่จะได้รหัสผ่านชั่วคราว"}
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              aria-label="ปิด"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded"
              style={{ color: lg.ink2 }}
            >
              <X className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
            {formError && (
              <p
                role="alert"
                className="m-0 rounded px-3 py-2.5 text-sm"
                style={{ border: `1px solid ${lg.danger}`, color: lg.danger }}
              >
                {formError}
              </p>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="flex justify-between text-[13px]" style={{ color: lg.muted }}>
                <span>Username</span>
                {isEditing && <span className="text-xs">แก้ไขไม่ได้</span>}
              </span>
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
                placeholder="somchai01"
                required
                className={`${inputClass} num ${isEditing ? "cursor-not-allowed" : ""}`}
                style={isEditing ? { ...inputStyle, backgroundColor: lg.track, color: lg.muted } : inputStyle}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-[13px]" style={{ color: lg.muted }}>
                ชื่อแสดงผล
              </span>
              <input
                type="text"
                value={formData.displayName}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, displayName: e.target.value }));
                  setFormError(null);
                }}
                placeholder="สมชัย ใจดี"
                required
                className={inputClass}
                style={inputStyle}
              />
            </label>

            <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
              <legend className="mb-1.5 flex w-full justify-between p-0 text-[13px]" style={{ color: lg.muted }}>
                <span>บทบาท</span>
                {roleLocked ? (
                  <span className="text-xs">เปลี่ยนสิทธิ์ผู้ดูแลไม่ได้</span>
                ) : (
                  hasOtherAdmin && <span className="text-xs">มีผู้ดูแลระบบอยู่แล้ว</span>
                )}
              </legend>
              <div className="flex flex-col" style={{ border: `1px solid ${lg.line}`, borderRadius: 4 }}>
                {(["admin", "teacher", "student"] as Role[]).map((role, i) => {
                  const isSelected = formData.role === role;
                  const isDisabled = roleLocked || (role === "admin" && hasOtherAdmin);
                  return (
                    <label
                      key={role}
                      className={`flex min-h-11 items-center gap-3 px-3 ${
                        isDisabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"
                      }`}
                      style={{
                        borderTop: i ? `1px solid ${lg.lineSoft}` : undefined,
                        backgroundColor: isSelected ? lg.selected : undefined,
                        opacity: isDisabled && isSelected ? 0.9 : undefined,
                      }}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={role}
                        checked={isSelected}
                        disabled={isDisabled}
                        onChange={() => setFormData((p) => ({ ...p, role }))}
                        style={{ accentColor: "var(--lg-accent)" }}
                      />
                      <RoleGlyph role={role} />
                      <span className="text-sm font-normal">{ROLE_LABEL[role]}</span>
                      <span className="ml-auto text-xs" style={{ color: lg.muted }}>
                        {ROLE_HINT[role]}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {formData.role === "student" && (
              <label className="flex flex-col gap-1.5">
                <span className="text-[13px]" style={{ color: lg.muted }}>
                  ระดับชั้น
                </span>
                <select
                  value={formData.studentLevel}
                  onChange={(e) => setFormData((p) => ({ ...p, studentLevel: e.target.value }))}
                  className={`${inputClass} cursor-pointer`}
                  style={inputStyle}
                >
                  <option value="">— ยังไม่กำหนด —</option>
                  {levels.map((lvl) => (
                    <option key={lvl.id} value={lvl.value}>
                      {lvl.label} ({lvl.value})
                    </option>
                  ))}
                </select>
                <span className="text-xs" style={{ color: lg.muted }}>
                  นักเรียนจะเห็นคอร์สและบทเรียนที่ตรงกับระดับชั้นของตนเอง
                </span>
              </label>
            )}

            <div className="flex shrink-0 justify-end gap-2.5 pt-4" style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
              <button type="button" onClick={closeForm} className={btn.base} style={btn.ghost}>
                ยกเลิก
              </button>
              <button type="submit" className={btn.base} style={btn.primary}>
                {isEditing ? "บันทึก" : "สร้างผู้ใช้"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}
