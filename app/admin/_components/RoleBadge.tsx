import React from "react";
import type { Role } from "../../context/UserContext";
import { RoleGlyph, ROLE_LABEL, lg } from "../../components/ledger";

interface RoleBadgeProps {
  role: Role;
}

/** Glyph + plain label. Roles differ by glyph shape, not by colour. */
export function RoleBadge({ role }: RoleBadgeProps) {
  return (
    <span className="inline-flex items-center gap-2 text-sm" style={{ color: lg.ink }}>
      <RoleGlyph role={role} />
      {ROLE_LABEL[role] ?? ROLE_LABEL.student}
    </span>
  );
}
