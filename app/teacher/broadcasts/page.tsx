"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useUser } from "@/app/context/UserContext";
import { apiFetch } from "@/lib/api";
import { toast } from "@/lib/swal";
import LoadingScreen from "@/app/components/LoadingScreen";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead } from "@/app/components/ledger";
import { Field } from "@/app/components/LedgerModal";

interface BroadcastLesson {
  lesson_id: string;
  lesson_title: string;
  course_id: string;
  course_title: string;
  is_live: boolean;
}

function getYouTubeVideoId(value: string): string | null {
  const input = value.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;
  try {
    const url = new URL(input);
    const id = url.hostname.includes("youtu.be")
      ? url.pathname.split("/").filter(Boolean)[0]
      : url.searchParams.get("v") ?? url.pathname.match(/\/(?:embed|live)\/([A-Za-z0-9_-]{11})/)?.[1];
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export default function TeacherBroadcastsPage() {
  const { isAuthenticated, loadingData, role } = useUser();
  const [broadcasts, setBroadcasts] = useState<BroadcastLesson[]>([]);
  const [selectedLessonId, setSelectedLessonId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const activeBroadcast = broadcasts.find((broadcast) => broadcast.is_live);
  const selectedLesson = broadcasts.find((broadcast) => broadcast.lesson_id === selectedLessonId);
  const courses = useMemo(
    () => Array.from(new Map(broadcasts.map((item) => [item.course_id, item.course_title])).entries()),
    [broadcasts]
  );
  const [courseId, setCourseId] = useState("");
  const visibleLessons = broadcasts.filter((item) => !courseId || item.course_id === courseId);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await apiFetch<{ broadcasts: BroadcastLesson[] }>("/api/lesson-live");
    if (error) toast.error(error);
    setBroadcasts(data?.broadcasts ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || (role !== "teacher" && role !== "admin")) return;
    const initialLoad = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initialLoad);
  }, [isAuthenticated, load, role]);

  const changeLiveStatus = async (isLive: boolean) => {
    const lessonId = isLive ? selectedLessonId : activeBroadcast?.lesson_id;
    if (!lessonId) return;
    let youtubeVideoId: string | undefined;
    if (isLive) {
      const link = window.prompt("วางลิงก์ Share ของ YouTube Live แบบไม่เป็นสาธารณะ (Unlisted)");
      if (link === null) return;
      youtubeVideoId = getYouTubeVideoId(link) ?? undefined;
      if (!youtubeVideoId) return toast.error("กรุณาวางลิงก์ YouTube Live ที่ถูกต้อง");
    }
    setSaving(true);
    const { error } = await apiFetch("/api/lesson-live", {
      method: "PUT",
      body: JSON.stringify({ lessonId, isLive, youtubeVideoId }),
    });
    setSaving(false);
    if (error) return toast.error(error);
    toast.success(
      isLive
        ? "เปิดสถานะถ่ายทอดสดแล้ว — จากนั้นกด Start Streaming ใน OBS"
        : "ปิดสถานะถ่ายทอดสดแล้ว"
    );
    await load();
  };

  if (loadingData || loading) return <LoadingScreen />;
  if (!isAuthenticated || (role !== "teacher" && role !== "admin")) return null;

  const steps = [
    "เลือกคอร์สและบทเรียนที่ต้องการ แล้วกด “เปิดสถานะไลฟ์สำหรับบทนี้”",
    "นำลิงก์แชร์ของ YouTube Live มาวางในช่องที่ระบบขอ",
    "เปิดโปรแกรม OBS Studio ในคอมพิวเตอร์ แล้วกด Start Streaming",
    "เมื่อสอนจบคาบ ให้กด Stop Streaming ใน OBS และกลับมากด “ปิดสถานะไลฟ์” บนหน้านี้",
  ];

  return (
    <div className="ledger-page min-h-screen antialiased">
      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 text-left sm:px-8">
        <Link href="/teacher" className="num self-start text-xs hover:underline" style={{ color: lg.accent }}>
          ← กลับภาพรวม
        </Link>

        <header>
          <h1 className="m-0 text-2xl font-medium">ถ่ายทอดสดด้วย OBS</h1>
          <p className="m-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
            เลือกบทเรียนก่อนเริ่ม OBS นักเรียนที่เรียนบทนั้นจะเห็นสัญญาณไลฟ์อัตโนมัติ
          </p>
        </header>

        {activeBroadcast ? (
          <section aria-label="กำลังถ่ายทอดสด" style={{ ...panelStyle, borderColor: lg.accent }}>
            <div className="flex items-center gap-3 px-6 py-4" style={{ borderBottom: `1px solid ${lg.ink}` }}>
              <span
                className="num rounded-[3px] px-1.5 text-xs"
                style={{ backgroundColor: lg.accent, color: lg.onAccent }}
              >
                ON AIR
              </span>
              <h2 className="m-0 text-xl font-medium">กำลังถ่ายทอดสด</h2>
            </div>
            <div className="flex flex-col gap-4 p-6">
              <div>
                <div className="text-[13px]" style={{ color: lg.muted }}>
                  {activeBroadcast.course_title}
                </div>
                <div className="text-xl font-medium">{activeBroadcast.lesson_title}</div>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => changeLiveStatus(false)}
                className={`${btn.base} self-start`}
                style={btn.ink}
              >
                ปิดสถานะไลฟ์ของบทเรียนนี้
              </button>
              <p className="m-0 pt-3 text-[13px]" style={{ color: lg.muted, borderTop: `1px solid ${lg.lineSoft}` }}>
                เมื่อสอนเสร็จ อย่าลืมกด Stop Streaming ใน OBS เพื่อหยุดส่งสัญญาณไป YouTube
              </p>
            </div>
          </section>
        ) : (
          <section aria-label="เลือกบทเรียนเพื่อถ่ายทอดสด" style={panelStyle}>
            <SectionHead n={1} title="เลือกบทเรียนเพื่อเริ่มถ่ายทอดสด" />
            <div className="flex flex-col gap-5 p-6">
              <p className="m-0 text-[13px]" style={{ color: lg.muted }}>
                ระบบจะแสดงสัญญาณไลฟ์เฉพาะในบทเรียนที่คุณเลือกเท่านั้น
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="1. คอร์สเรียน" htmlFor="bc-course">
                  <select
                    id="bc-course"
                    value={courseId}
                    onChange={(event) => {
                      setCourseId(event.target.value);
                      setSelectedLessonId("");
                    }}
                    className={`${inputClass} cursor-pointer`}
                    style={inputStyle}
                  >
                    <option value="">เลือกคอร์ส</option>
                    {courses.map(([id, title]) => (
                      <option key={id} value={id}>
                        {title}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="2. บทเรียน" htmlFor="bc-lesson">
                  <select
                    id="bc-lesson"
                    value={selectedLessonId}
                    onChange={(event) => setSelectedLessonId(event.target.value)}
                    disabled={!courseId}
                    className={`${inputClass} cursor-pointer disabled:opacity-40`}
                    style={inputStyle}
                  >
                    <option value="">เลือกบทเรียน</option>
                    {visibleLessons.map((item) => (
                      <option key={item.lesson_id} value={item.lesson_id}>
                        {item.lesson_title}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <button
                type="button"
                disabled={!selectedLesson || saving}
                onClick={() => changeLiveStatus(true)}
                className={`${btn.base} self-start`}
                style={btn.primary}
              >
                เปิดสถานะไลฟ์สำหรับบทนี้
              </button>
            </div>
          </section>
        )}

        <section aria-label="ขั้นตอนการถ่ายทอดสด" style={panelStyle}>
          <SectionHead n={2} title="ขั้นตอนด้วย OBS Studio" />
          <ol className="m-0 list-none p-0">
            {steps.map((step, i) => (
              <li
                key={i}
                className="flex gap-4 px-6 py-3.5 text-[15px]"
                style={i === steps.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
              >
                <span className="num w-6 shrink-0 text-[13px]" style={{ color: lg.accent }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
