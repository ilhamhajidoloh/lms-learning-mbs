"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  CalendarClock,
  CalendarRange,
  Loader2,
  Wand2,
  Clock,
  CheckCircle2,
  Save,
  Check,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/lib/swal";

type AvailabilityDay = {
  weekday: number;
  isAvailable: boolean;
  startTime: string;
  endTime: string;
};

const WEEKDAYS = [
  { id: 0, name: "วันอาทิตย์", short: "อา." },
  { id: 1, name: "วันจันทร์", short: "จ." },
  { id: 2, name: "วันอังคาร", short: "อ." },
  { id: 3, name: "วันพุธ", short: "พ." },
  { id: 4, name: "วันพฤหัสบดี", short: "พฤ." },
  { id: 5, name: "วันศุกร์", short: "ศ." },
  { id: 6, name: "วันเสาร์", short: "ส." },
];

const defaultAvailability = (): AvailabilityDay[] =>
  WEEKDAYS.map((day) => ({
    weekday: day.id,
    isAvailable: false,
    startTime: "08:00",
    endTime: "20:00",
  }));

const weekdaysInRange = (start: number, end: number) => {
  const days: number[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const weekday = (start + offset) % 7;
    days.push(weekday);
    if (weekday === end) break;
  }
  return days;
};

export function TeacherPrivateLessonAvailabilityPanel() {
  const [availability, setAvailability] = useState<AvailabilityDay[]>(defaultAvailability);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rangeStartDay, setRangeStartDay] = useState(1); // Monday default
  const [rangeEndDay, setRangeEndDay] = useState(5); // Friday default
  const [quickStartTime, setQuickStartTime] = useState("09:00");
  const [quickEndTime, setQuickEndTime] = useState("20:00");

  const loadAvailability = useCallback(async () => {
    const { data, error: fetchError } = await apiFetch<{ availability: AvailabilityDay[] }>(
      "/api/private-lesson-availability"
    );
    if (fetchError) setError(fetchError);
    else {
      const byWeekday = new Map((data?.availability || []).map((day) => [day.weekday, day]));
      setAvailability(
        WEEKDAYS.map((day) => byWeekday.get(day.id) || {
          weekday: day.id,
          isAvailable: false,
          startTime: "08:00",
          endTime: "20:00",
        })
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAvailability();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAvailability]);

  const updateDay = (weekday: number, patch: Partial<AvailabilityDay>) => {
    setAvailability((current) =>
      current.map((day) => (day.weekday === weekday ? { ...day, ...patch } : day))
    );
  };

  const applyQuickRange = () => {
    const selectedDays = new Set(weekdaysInRange(rangeStartDay, rangeEndDay));
    setAvailability((current) =>
      current.map((day) =>
        selectedDays.has(day.weekday)
          ? { ...day, isAvailable: true, startTime: quickStartTime, endTime: quickEndTime }
          : day
      )
    );
    toast.success("นำช่วงเวลาไปใช้กับวันที่เลือกเรียบร้อยแล้ว");
  };

  const applyExampleSchedule = () => {
    const mondayToFriday = new Set([1, 2, 3, 4, 5]);
    const weekends = new Set([0, 6]);
    setAvailability((current) =>
      current.map((day) => {
        if (mondayToFriday.has(day.weekday)) {
          return { ...day, isAvailable: true, startTime: "17:00", endTime: "21:00" };
        }
        if (weekends.has(day.weekday)) {
          return { ...day, isAvailable: true, startTime: "09:00", endTime: "18:00" };
        }
        return day;
      })
    );
    toast.success("ใช้ตารางแนะนำ (เย็น จ-ศ & เต็มวัน ส-อา) เรียบร้อยแล้ว");
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    const { error: saveError } = await apiFetch("/api/private-lesson-availability", {
      method: "PUT",
      body: JSON.stringify({ availability }),
    });
    setSaving(false);
    if (saveError) {
      setError(saveError);
      toast.error(saveError);
    } else {
      toast.success("บันทึกตารางเวลาสอนส่วนตัวเรียบร้อยแล้ว!");
      await loadAvailability();
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400">
        <Loader2 className="h-6 w-6 animate-spin mx-auto text-emerald-500" />
        <p className="text-xs font-bold mt-2">กำลังโหลดตารางเวลาสอน...</p>
      </div>
    );
  }

  return (
    <section className="space-y-6 animate-fadeIn text-left">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CalendarClock className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-white">
              ตารางเวลาสอนส่วนตัว (Private Lesson Availability)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              กำหนดเวลาว่างรายสัปดาห์สำหรับการจองสอนตัวต่อตัว ตารางนี้จะใช้ร่วมกันทุกวิชาของคุณ
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50 self-start sm:self-center shrink-0"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>{saving ? "กำลังบันทึก..." : "บันทึกตารางเวลา"}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-rose-50 text-rose-600 text-xs font-bold">
          {error}
        </div>
      )}

      {/* Quick Setup Toolbar */}
      <div className="p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-850 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wand2 className="h-4 w-4 text-emerald-500" />
            <h3 className="font-extrabold text-xs text-slate-900 dark:text-white uppercase tracking-wider">
              ตั้งค่าด่วนเป็นช่วงวัน (Quick Preset)
            </h3>
          </div>

          <button
            type="button"
            onClick={applyExampleSchedule}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            ใช้เทมเพลตแนะนำ (จ-ศ เย็น / ส-อา ทั้งวัน)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500">ตั้งแต่วัน</label>
            <select
              value={rangeStartDay}
              onChange={(e) => setRangeStartDay(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
            >
              {WEEKDAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500">ถึงวัน</label>
            <select
              value={rangeEndDay}
              onChange={(e) => setRangeEndDay(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
            >
              {WEEKDAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500">เวลาเริ่ม</label>
            <input
              type="time"
              value={quickStartTime}
              onChange={(e) => setQuickStartTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500">เวลาสิ้นสุด</label>
            <input
              type="time"
              value={quickEndTime}
              onChange={(e) => setQuickEndTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold font-mono"
            />
          </div>

          <button
            type="button"
            onClick={applyQuickRange}
            className="w-full px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-750 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            นำไปใช้กับช่วงวันนี้
          </button>
        </div>
      </div>

      {/* Weekday Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {availability.map((day) => {
          const weekdayInfo = WEEKDAYS.find((w) => w.id === day.weekday)!;

          return (
            <div
              key={day.weekday}
              className={`p-5 rounded-3xl border transition-all ${
                day.isAvailable
                  ? "border-emerald-300/80 dark:border-emerald-800/80 bg-white dark:bg-slate-900 shadow-xs"
                  : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 opacity-75"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center font-extrabold text-xs ${
                      day.isAvailable
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                    }`}
                  >
                    {weekdayInfo.short}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      {weekdayInfo.name}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      {day.isAvailable ? "เปิดรับการจองสอน" : "ไม่รับการจองในวันนี้"}
                    </p>
                  </div>
                </div>

                {/* Day Available Toggle Switch */}
                <button
                  type="button"
                  onClick={() => updateDay(day.weekday, { isAvailable: !day.isAvailable })}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    day.isAvailable ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      day.isAvailable ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {day.isAvailable && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 gap-3 animate-fadeIn">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">ตั้งแต่เวลา</label>
                    <input
                      type="time"
                      value={day.startTime}
                      onChange={(e) => updateDay(day.weekday, { startTime: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500">ถึงเวลา</label>
                    <input
                      type="time"
                      value={day.endTime}
                      onChange={(e) => updateDay(day.weekday, { endTime: e.target.value })}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold font-mono"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
