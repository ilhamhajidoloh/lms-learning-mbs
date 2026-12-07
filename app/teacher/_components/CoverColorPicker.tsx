"use client";

import React from "react";
import { lg } from "../../components/ledger";

export const COVER_PRESETS = [
  { value: "from-emerald-600 to-teal-600", label: "เขียว", swatch: "bg-gradient-to-r from-emerald-600 to-teal-600" },
  { value: "from-indigo-600 to-purple-600", label: "ม่วงคราม", swatch: "bg-gradient-to-r from-indigo-600 to-purple-600" },
  { value: "from-blue-600 to-cyan-500", label: "ฟ้า", swatch: "bg-gradient-to-r from-blue-600 to-cyan-500" },
  { value: "from-rose-500 to-pink-500", label: "ชมพู", swatch: "bg-gradient-to-r from-rose-500 to-pink-500" },
  { value: "from-amber-500 to-orange-500", label: "ส้ม", swatch: "bg-gradient-to-r from-amber-500 to-orange-500" },
];

/** Students still see this colour on their course cards, so it stays configurable. */
export function CoverColorPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div role="radiogroup" aria-label="สีปกคอร์ส" className="flex flex-wrap gap-2">
      {COVER_PRESETS.map((preset) => {
        const selected = value === preset.value;
        return (
          <button
            key={preset.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(preset.value)}
            className="flex cursor-pointer items-center gap-2 px-2 py-1.5 text-[13px]"
            style={{
              border: `${selected ? 2 : 1}px solid ${selected ? lg.ink : lg.line}`,
              borderRadius: 4,
              color: lg.ink,
              backgroundColor: lg.surface,
            }}
          >
            <span aria-hidden="true" className={`h-4 w-8 rounded-[2px] ${preset.swatch}`} />
            {preset.label}
          </button>
        );
      })}
    </div>
  );
}
