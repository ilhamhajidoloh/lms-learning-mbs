"use client";

import React from "react";
import { Trash2, Plus, Check, CheckSquare, Square, HelpCircle, ArrowLeftRight, X } from "lucide-react";
import type { QuizQuestion, QuestionType } from "../../context/UserContext";
import { QuestionTypeSelector } from "./QuestionTypeSelector";

interface QuestionEditorProps {
  question: QuizQuestion;
  index: number;
  canRemove: boolean;
  onRemove: (index: number) => void;
  onUpdateQuestion: (index: number, question: QuizQuestion) => void;
}

export function QuestionEditor({
  question,
  index,
  canRemove,
  onRemove,
  onUpdateQuestion,
}: QuestionEditorProps) {
  const currentOptions =
    question.options && question.options.length >= 2 ? question.options : ["", "", "", ""];

  const currentCorrectIndices: number[] =
    question.correctIndices && Array.isArray(question.correctIndices) && question.correctIndices.length > 0
      ? question.correctIndices
      : question.correctIndex !== undefined && question.correctIndex !== null
      ? [question.correctIndex]
      : [0];

  const handleTypeChange = (type: QuestionType) => {
    let updatedQuestion: QuizQuestion = {
      ...question,
      questionType: type,
      explanation: question.explanation || "",
      points: question.points !== undefined ? question.points : 1,
    };

    if (type === "multiple_choice") {
      updatedQuestion = {
        ...updatedQuestion,
        options: currentOptions,
        correctIndex: currentCorrectIndices[0] ?? 0,
        correctIndices: currentCorrectIndices,
        correctAnswer: undefined,
        matchingPairs: undefined,
      };
    } else if (type === "fill_blank") {
      updatedQuestion = {
        ...updatedQuestion,
        correctAnswer: question.correctAnswer || "",
        options: undefined,
        correctIndex: undefined,
        correctIndices: undefined,
        matchingPairs: undefined,
      };
    } else if (type === "matching") {
      updatedQuestion = {
        ...updatedQuestion,
        matchingPairs: question.matchingPairs || [
          { left: "", right: "" },
          { left: "", right: "" },
        ],
        options: undefined,
        correctIndex: undefined,
        correctIndices: undefined,
        correctAnswer: undefined,
      };
    } else if (type === "essay") {
      updatedQuestion = {
        ...updatedQuestion,
        correctAnswer: question.correctAnswer || "",
        options: undefined,
        correctIndex: undefined,
        correctIndices: undefined,
        matchingPairs: undefined,
      };
    }

    onUpdateQuestion(index, updatedQuestion);
  };

  const handlePointsChange = (pts: number) => {
    onUpdateQuestion(index, { ...question, points: isNaN(pts) ? 1 : pts });
  };

  const handleQuestionTextChange = (text: string) => {
    onUpdateQuestion(index, { ...question, question: text });
  };

  const handleExplanationChange = (text: string) => {
    onUpdateQuestion(index, { ...question, explanation: text });
  };

  const handleOptionChange = (optIndex: number, value: string) => {
    const newOptions = [...currentOptions];
    newOptions[optIndex] = value;
    onUpdateQuestion(index, { ...question, options: newOptions });
  };

  const handleAddOption = () => {
    const newOptions = [...currentOptions, ""];
    onUpdateQuestion(index, { ...question, options: newOptions });
  };

  const handleRemoveOption = (optIndex: number) => {
    if (currentOptions.length <= 2) return;
    const newOptions = currentOptions.filter((_, idx) => idx !== optIndex);
    const adjustedCorrectIndices = currentCorrectIndices
      .filter((cIdx) => cIdx !== optIndex)
      .map((cIdx) => (cIdx > optIndex ? cIdx - 1 : cIdx));

    const finalCorrectIndices = adjustedCorrectIndices.length > 0 ? adjustedCorrectIndices : [0];
    onUpdateQuestion(index, {
      ...question,
      options: newOptions,
      correctIndices: finalCorrectIndices,
      correctIndex: finalCorrectIndices[0] ?? 0,
    });
  };

  const handleToggleCorrectOption = (optIndex: number) => {
    let nextCorrect: number[];
    if (currentCorrectIndices.includes(optIndex)) {
      if (currentCorrectIndices.length > 1) {
        nextCorrect = currentCorrectIndices.filter((i) => i !== optIndex);
      } else {
        return;
      }
    } else {
      nextCorrect = [...currentCorrectIndices, optIndex].sort((a, b) => a - b);
    }

    onUpdateQuestion(index, {
      ...question,
      correctIndices: nextCorrect,
      correctIndex: nextCorrect[0] ?? 0,
    });
  };

  const handleFillBlankAnswerChange = (val: string) => {
    onUpdateQuestion(index, { ...question, correctAnswer: val });
  };

  const handleMatchingPairChange = (pairIndex: number, side: "left" | "right", value: string) => {
    const pairs = [...(question.matchingPairs || [])];
    if (!pairs[pairIndex]) pairs[pairIndex] = { left: "", right: "" };
    pairs[pairIndex] = { ...pairs[pairIndex], [side]: value };
    onUpdateQuestion(index, { ...question, matchingPairs: pairs });
  };

  const handleAddMatchingPair = () => {
    const pairs = [...(question.matchingPairs || []), { left: "", right: "" }];
    onUpdateQuestion(index, { ...question, matchingPairs: pairs });
  };

  const handleRemoveMatchingPair = (pairIndex: number) => {
    const pairs = (question.matchingPairs || []).filter((_, i) => i !== pairIndex);
    onUpdateQuestion(index, { ...question, matchingPairs: pairs });
  };

  const currentType = question.questionType || "multiple_choice";

  return (
    <div className="space-y-6 text-left">
      {/* Top Header: Question number & Type selector & Points */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0">
              {index + 1}
            </span>
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                คำถามข้อที่ {index + 1}
              </h3>
              <p className="text-[11px] text-slate-400">
                เลือกรูปแบบโจทย์ กำหนดคำตอบที่ถูกต้อง และคะแนน
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <label htmlFor={`pts-${index}`} className="text-xs font-bold text-slate-500">
                คะแนน:
              </label>
              <input
                id={`pts-${index}`}
                type="number"
                min="0.5"
                step="0.5"
                value={question.points ?? 1}
                onChange={(e) => handlePointsChange(parseFloat(e.target.value))}
                className="w-16 px-2 py-0.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold text-center font-mono"
              />
            </div>

            {canRemove && (
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                title="ลบคำถามข้อนี้"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Question Type Selector */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            ประเภทของคำถาม (Question Format)
          </label>
          <QuestionTypeSelector
            selectedType={currentType}
            onSelectType={(newType) => handleTypeChange(newType)}
          />
        </div>
      </div>

      {/* Question Prompt Textarea */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
          <span>โจทย์คำถาม *</span>
          <span className="text-[10px] text-slate-400 font-normal">
            รองรับข้อความและสมการทางคณิตศาสตร์
          </span>
        </label>
        <textarea
          rows={3}
          value={question.question}
          onChange={(e) => handleQuestionTextChange(e.target.value)}
          placeholder="พิมพ์ข้อความคำถามที่ต้องการถามนักเรียนที่นี่..."
          required
          className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      {/* Options Body based on Question Type */}
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/60 space-y-4">
        {/* MULTIPLE CHOICE */}
        {currentType === "multiple_choice" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                ตัวเลือกคำตอบ (ติ๊กถูกหน้าข้อที่เป็นคำตอบที่ถูกต้อง)
              </label>
              <button
                type="button"
                onClick={handleAddOption}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>เพิ่มตัวเลือก</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {currentOptions.map((opt, optIdx) => {
                const isCorrect = currentCorrectIndices.includes(optIdx);
                const letter = String.fromCharCode(65 + optIdx); // A, B, C, D...

                return (
                  <div key={optIdx} className="flex items-center gap-2.5">
                    {/* Toggle Correct Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleCorrectOption(optIdx)}
                      className={`h-9 w-9 rounded-xl flex items-center justify-center font-extrabold text-xs transition-all cursor-pointer shrink-0 ${
                        isCorrect
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-500 hover:border-emerald-500"
                      }`}
                      title={isCorrect ? "คำตอบที่ถูกต้อง (คลิกเพื่อยกเลิก)" : "คลิกเพื่อให้เป็นคำตอบที่ถูกต้อง"}
                    >
                      {isCorrect ? <Check className="h-4 w-4" /> : letter}
                    </button>

                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => handleOptionChange(optIdx, e.target.value)}
                      placeholder={`ตัวเลือก ${letter}...`}
                      className={`flex-1 px-4 py-2.5 rounded-xl border text-xs sm:text-sm bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                        isCorrect
                          ? "border-emerald-500 text-emerald-950 dark:text-emerald-200 font-bold"
                          : "border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                      }`}
                    />

                    {currentOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(optIdx)}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors cursor-pointer"
                        title="ลบตัวเลือกนี้"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FILL IN THE BLANK */}
        {currentType === "fill_blank" && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              คำตอบที่ถูกต้อง (พิมพ์คำตอบตรงตัว ระบบจะตรวจตรงกับข้อความนี้)
            </label>
            <input
              type="text"
              value={question.correctAnswer || ""}
              onChange={(e) => handleFillBlankAnswerChange(e.target.value)}
              placeholder="ระบุคำตอบที่ถูกต้อง เช่น 42 หรือ x^2+1"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        )}

        {/* MATCHING */}
        {currentType === "matching" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                คู่จับคู่คำตอบ (ฝั่งซ้าย - ฝั่งขวา)
              </label>
              <button
                type="button"
                onClick={handleAddMatchingPair}
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>เพิ่มคู่จับคู่</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {(question.matchingPairs || []).map((pair, pIdx) => (
                <div key={pIdx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={pair.left}
                    onChange={(e) => handleMatchingPairChange(pIdx, "left", e.target.value)}
                    placeholder={`คำถามคู่ที่ ${pIdx + 1} (ซ้าย)`}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                  />
                  <ArrowLeftRight className="h-4 w-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={pair.right}
                    onChange={(e) => handleMatchingPairChange(pIdx, "right", e.target.value)}
                    placeholder={`คำตอบคู่ที่ ${pIdx + 1} (ขวา)`}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                  />
                  {(question.matchingPairs || []).length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMatchingPair(pIdx)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ESSAY */}
        {currentType === "essay" && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              แนวคำตอบ / เกณฑ์การให้คะแนน (สำหรับครูตรวจเอง)
            </label>
            <textarea
              rows={3}
              value={question.correctAnswer || ""}
              onChange={(e) => handleFillBlankAnswerChange(e.target.value)}
              placeholder="ระบุจุดสำคัญที่นักเรียนต้องตอบ หรือเฉลยละเอียดสำหรับครูนำไปตรวจ..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
            />
          </div>
        )}

        {/* Explanation / Solution Details */}
        <div className="space-y-1.5 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          <label className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5 text-indigo-500" />
            <span>คำอธิบายเฉลยละเอียด (Explanation — แสดงเมื่อเฉลยข้อสอบ)</span>
          </label>
          <textarea
            rows={2}
            value={question.explanation || ""}
            onChange={(e) => handleExplanationChange(e.target.value)}
            placeholder="อธิบายวิธีคิดหรือที่มาของคำตอบ เพื่อให้นักเรียนเข้าใจเมื่อเปิดดูเฉลย..."
            className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>
    </div>
  );
}
