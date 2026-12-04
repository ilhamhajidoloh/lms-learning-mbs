"use client";

import React from "react";
import type { QuestionType } from "../../context/UserContext";
import { CheckCircle2, AlignLeft, ArrowLeftRight, FileText } from "lucide-react";

interface QuestionTypeSelectorProps {
  selectedType: QuestionType;
  onSelectType: (type: QuestionType) => void;
}

export function QuestionTypeSelector({ selectedType, onSelectType }: QuestionTypeSelectorProps) {
  const current = selectedType || "multiple_choice";
  const types: { value: QuestionType; label: string; subLabel: string; icon: React.ReactNode }[] = [
    {
      value: "multiple_choice",
      label: "ปรนัย (Multiple Choice)",
      subLabel: "เลือกตอบ 1 หรือหลายข้อ",
      icon: <CheckCircle2 className="h-4 w-4" />,
    },
    {
      value: "fill_blank",
      label: "เติมคำตอบ (Fill in Blank)",
      subLabel: "พิมพ์คำตอบที่ถูกต้อง",
      icon: <AlignLeft className="h-4 w-4" />,
    },
    {
      value: "matching",
      label: "จับคู่คำตอบ (Matching)",
      subLabel: "จับคู่ความสัมพันธ์ ซ้าย-ขวา",
      icon: <ArrowLeftRight className="h-4 w-4" />,
    },
    {
      value: "essay",
      label: "อัตนัย / บรรยาย (Essay)",
      subLabel: "เขียนตอบความเรียง",
      icon: <FileText className="h-4 w-4" />,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      {types.map((type) => {
        const isSelected = current === type.value;
        return (
          <button
            key={type.value}
            type="button"
            onClick={() => onSelectType(type.value)}
            className={`p-3 rounded-2xl border text-left font-bold text-xs transition-all cursor-pointer flex flex-col justify-between gap-2 ${
              isSelected
                ? "border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 shadow-xs"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850"
            }`}
          >
            <div
              className={`h-7 w-7 rounded-xl flex items-center justify-center shrink-0 ${
                isSelected
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
              }`}
            >
              {type.icon}
            </div>
            <div>
              <span className="block font-extrabold text-xs leading-snug">{type.label}</span>
              <span className="block text-[10px] font-normal text-slate-400 dark:text-slate-500 mt-0.5">
                {type.subLabel}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
