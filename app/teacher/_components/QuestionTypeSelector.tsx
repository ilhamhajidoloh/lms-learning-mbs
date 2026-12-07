"use client";

import React from "react";
import type { QuestionType } from "../../context/UserContext";
import { lg } from "../../components/ledger";

interface QuestionTypeSelectorProps {
  selectedType: QuestionType;
  onSelectType: (type: QuestionType) => void;
}

const TYPES: { value: QuestionType; label: string; subLabel: string }[] = [
  { value: "multiple_choice", label: "ปรนัย", subLabel: "เลือกตอบ 1 หรือหลายข้อ" },
  { value: "fill_blank", label: "เติมคำตอบ", subLabel: "พิมพ์คำตอบที่ถูกต้อง" },
  { value: "matching", label: "จับคู่", subLabel: "จับคู่ซ้าย–ขวา" },
  { value: "essay", label: "อัตนัย", subLabel: "เขียนตอบความเรียง" },
];

export function QuestionTypeSelector({ selectedType, onSelectType }: QuestionTypeSelectorProps) {
  const current = selectedType || "multiple_choice";

  return (
    <div role="radiogroup" aria-label="ประเภทของคำถาม" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {TYPES.map((type) => {
        const selected = current === type.value;
        return (
          <button
            key={type.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onSelectType(type.value)}
            className="flex cursor-pointer flex-col gap-0.5 p-2.5 text-left"
            style={{
              border: `${selected ? 2 : 1}px solid ${selected ? lg.ink : lg.line}`,
              borderRadius: 4,
              backgroundColor: selected ? lg.selected : lg.surface,
              color: lg.ink,
            }}
          >
            <span className="text-[15px]">{type.label}</span>
            <span className="text-xs" style={{ color: lg.muted }}>
              {type.subLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
