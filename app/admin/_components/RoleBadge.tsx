import React from "react";
import { ShieldCheck, GraduationCap, School } from "lucide-react";
import type { Role } from "../../context/UserContext";

export interface RoleConfigItem {
  label: string;
  sublabel: string;
  color: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
}

export const ROLE_CONFIG: Record<Role, RoleConfigItem> = {
  admin: {
    label: "ผู้ดูแลระบบ (Admin)",
    sublabel: "สิทธิ์การเข้าถึงและการจัดการระบบสูงสุด",
    color: "#f43f5e",
    bg: "rgba(244, 63, 94, 0.12)",
    border: "rgba(244, 63, 94, 0.28)",
    icon: <ShieldCheck className="h-3.5 w-3.5" />,
  },
  teacher: {
    label: "ครูผู้สอน (Teacher)",
    sublabel: "สร้างคอร์ส บทเรียน แบบฝึกหัด และการสอนสด",
    color: "#10b981",
    bg: "rgba(16, 185, 129, 0.12)",
    border: "rgba(16, 185, 129, 0.28)",
    icon: <School className="h-3.5 w-3.5" />,
  },
  student: {
    label: "นักเรียน (Student)",
    sublabel: "เข้าเรียน ทำแบบทดสอบ และส่งการบ้าน",
    color: "#8b5cf6",
    bg: "rgba(139, 92, 246, 0.12)",
    border: "rgba(139, 92, 246, 0.28)",
    icon: <GraduationCap className="h-3.5 w-3.5" />,
  },
};

interface RoleBadgeProps {
  role: Role;
  size?: "sm" | "md";
  showIcon?: boolean;
}

export function RoleBadge({ role, size = "sm", showIcon = true }: RoleBadgeProps) {
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.student;
  const isSm = size === "sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold rounded-full transition-all tracking-wide ${
        isSm ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
      }`}
      style={{
        color: cfg.color,
        backgroundColor: cfg.bg,
        border: `1px solid ${cfg.border}`,
      }}
    >
      {showIcon && <span className="shrink-0">{cfg.icon}</span>}
      <span>{role === "admin" ? "Admin" : role === "teacher" ? "Teacher" : "Student"}</span>
    </span>
  );
}
