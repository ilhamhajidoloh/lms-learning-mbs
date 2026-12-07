"use client";

import { useCallback, useEffect, useState } from "react";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead } from "../../components/ledger";
import { Field, FormError } from "../../components/LedgerModal";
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
      <p className="m-0 py-12 text-center text-sm" style={{ color: lg.muted }} role="status">
        กำลังโหลดตารางเวลาสอน…
      </p>
    );
  }

  const openDays = availability.filter((day) => day.isAvailable).length;
  const timeInput = `${inputClass} num !w-32`;

  return (
    <div className="flex flex-col gap-6 text-left">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h1 className="m-0 text-2xl font-medium">เวลาสอนส่วนตัว</h1>
          <p className="m-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
            เวลาว่างรายสัปดาห์สำหรับจองสอนตัวต่อตัว ใช้ร่วมกันทุกวิชาของคุณ
          </p>
        </div>
        <button type="button" onClick={save} disabled={saving} className={btn.base} style={btn.primary}>
          {saving ? "กำลังบันทึก…" : "บันทึกตารางเวลา"}
        </button>
      </div>

      {error && <FormError>{error}</FormError>}

      {/* Quick preset */}
      <section aria-label="ตั้งค่าด่วน" style={panelStyle}>
        <SectionHead n={1} title="ตั้งค่าด่วน">
          <button
            type="button"
            onClick={applyExampleSchedule}
            className="num cursor-pointer text-xs hover:underline"
            style={{ color: lg.accent }}
          >
            ใช้เทมเพลต: จ–ศ เย็น / ส–อา ทั้งวัน →
          </button>
        </SectionHead>
        <div className="flex flex-wrap items-end gap-4 p-6">
          <Field label="ตั้งแต่วัน" htmlFor="avail-from-day">
            <select
              id="avail-from-day"
              value={rangeStartDay}
              onChange={(e) => setRangeStartDay(Number(e.target.value))}
              className={`${inputClass} cursor-pointer !w-40`}
              style={inputStyle}
            >
              {WEEKDAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="ถึงวัน" htmlFor="avail-to-day">
            <select
              id="avail-to-day"
              value={rangeEndDay}
              onChange={(e) => setRangeEndDay(Number(e.target.value))}
              className={`${inputClass} cursor-pointer !w-40`}
              style={inputStyle}
            >
              {WEEKDAYS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="เวลาเริ่ม" htmlFor="avail-quick-start">
            <input
              id="avail-quick-start"
              type="time"
              value={quickStartTime}
              onChange={(e) => setQuickStartTime(e.target.value)}
              className={timeInput}
              style={inputStyle}
            />
          </Field>
          <Field label="เวลาสิ้นสุด" htmlFor="avail-quick-end">
            <input
              id="avail-quick-end"
              type="time"
              value={quickEndTime}
              onChange={(e) => setQuickEndTime(e.target.value)}
              className={timeInput}
              style={inputStyle}
            />
          </Field>
          <button type="button" onClick={applyQuickRange} className={btn.base} style={btn.ghost}>
            ใช้กับช่วงวันนี้
          </button>
        </div>
      </section>

      {/* Weekly table */}
      <section aria-label="เวลาว่างรายสัปดาห์" style={panelStyle}>
        <SectionHead n={2} title="เวลาว่างรายสัปดาห์" meta={`เปิดรับ ${openDays}/7 วัน`} />
        <ul className="m-0 list-none p-0">
          {availability.map((day, i) => {
            const weekdayInfo = WEEKDAYS.find((w) => w.id === day.weekday)!;
            const invalid = day.isAvailable && day.startTime >= day.endTime;

            return (
              <li
                key={day.weekday}
                className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5"
                style={i === availability.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
              >
                <span className="min-w-28 text-[15px]" style={{ color: day.isAvailable ? lg.ink : lg.muted }}>
                  {weekdayInfo.name}
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={day.isAvailable}
                  aria-label={`เปิดรับจอง${weekdayInfo.name}`}
                  onClick={() => updateDay(day.weekday, { isAvailable: !day.isAvailable })}
                  className="num w-20 cursor-pointer px-2.5 py-1 text-xs"
                  style={
                    day.isAvailable
                      ? { backgroundColor: lg.accent, color: lg.onAccent, border: `1px solid ${lg.accent}`, borderRadius: 3 }
                      : { color: lg.muted, border: `1px dashed ${lg.line}`, borderRadius: 3 }
                  }
                >
                  {day.isAvailable ? "เปิดรับ" : "ไม่รับ"}
                </button>

                {day.isAvailable ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="time"
                      aria-label={`${weekdayInfo.name} ตั้งแต่เวลา`}
                      value={day.startTime}
                      onChange={(e) => updateDay(day.weekday, { startTime: e.target.value })}
                      className={timeInput}
                      style={inputStyle}
                    />
                    <span aria-hidden="true" style={{ color: lg.muted }}>
                      –
                    </span>
                    <input
                      type="time"
                      aria-label={`${weekdayInfo.name} ถึงเวลา`}
                      value={day.endTime}
                      onChange={(e) => updateDay(day.weekday, { endTime: e.target.value })}
                      className={timeInput}
                      style={inputStyle}
                    />
                    {invalid && (
                      <span role="alert" className="text-xs" style={{ color: lg.danger }}>
                        เวลาสิ้นสุดต้องหลังเวลาเริ่ม
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-[13px]" style={{ color: lg.muted }}>
                    ไม่รับการจองในวันนี้
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
