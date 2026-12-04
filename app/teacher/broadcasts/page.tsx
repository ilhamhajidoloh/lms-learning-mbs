"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Radio, Square, Video, ArrowLeft, Layers, Sparkles, AlertCircle, PlayCircle, Info } from "lucide-react";
import { useUser } from "@/app/context/UserContext";
import { apiFetch } from "@/lib/api";
import { toast } from "@/lib/swal";
import LoadingScreen from "@/app/components/LoadingScreen";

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

  return (
    <main className="mx-auto min-h-screen max-w-4xl space-y-6 p-4 sm:p-8 antialiased text-left">
      {/* Back button */}
      <Link
        href="/teacher"
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>กลับหน้าคอนโซลผู้สอน</span>
      </Link>

      {/* Header */}
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center shrink-0">
            <Video className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              OBS ถ่ายทอดสดตามบทเรียน
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              เลือกบทเรียนก่อนเริ่ม OBS นักเรียนที่เรียนในบทเรียนนั้นจะเห็นสัญญาณไลฟ์อัตโนมัติ
            </p>
          </div>
        </div>
      </header>

      {/* Broadcast Status Card */}
      {activeBroadcast ? (
        <section className="rounded-3xl border border-rose-300 dark:border-rose-900/60 bg-gradient-to-br from-rose-50/70 to-white dark:from-rose-950/30 dark:to-slate-900 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold bg-rose-600 text-white shadow-xs">
              <Radio className="h-4 w-4 animate-pulse" />
              <span>ON AIR — กำลังถ่ายทอดสด</span>
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {activeBroadcast.course_title}
            </p>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              {activeBroadcast.lesson_title}
            </h2>
          </div>

          <button
            disabled={saving}
            onClick={() => changeLiveStatus(false)}
            className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 hover:bg-rose-500 px-6 py-3 text-xs font-extrabold text-white shadow-md shadow-rose-600/30 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <Square className="h-4 w-4" />
            <span>ปิดสถานะไลฟ์ของบทเรียนนี้</span>
          </button>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-rose-200/60 dark:border-rose-900/40">
            * เมื่อสอนเสร็จ อย่าลืมกด <strong>Stop Streaming</strong> ในโปรแกรม OBS เพื่อหยุดส่งสัญญาณไป YouTube
          </p>
        </section>
      ) : (
        <section className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xs space-y-5">
          <div>
            <h2 className="font-black text-base text-slate-900 dark:text-white">
              เลือกบทเรียนเพื่อเริ่มถ่ายทอดสด
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              ระบบจะแสดงสัญญาณไลฟ์เฉพาะในบทเรียนที่คุณเลือกเท่านั้น
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                1. เลือกคอร์สเรียน
              </label>
              <select
                value={courseId}
                onChange={(event) => {
                  setCourseId(event.target.value);
                  setSelectedLessonId("");
                }}
                className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="">-- เลือกคอร์ส --</option>
                {courses.map(([id, title]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                2. เลือกบทเรียน
              </label>
              <select
                value={selectedLessonId}
                onChange={(event) => setSelectedLessonId(event.target.value)}
                disabled={!courseId}
                className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs font-bold text-slate-900 dark:text-white disabled:opacity-40"
              >
                <option value="">-- เลือกบทเรียน --</option>
                {visibleLessons.map((item) => (
                  <option key={item.lesson_id} value={item.lesson_id}>
                    {item.lesson_title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            disabled={!selectedLesson || saving}
            onClick={() => changeLiveStatus(true)}
            className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 hover:bg-rose-500 px-6 py-3 text-xs font-extrabold text-white shadow-md shadow-rose-600/30 active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Radio className="h-4 w-4" />
            <span>เปิดสถานะไลฟ์สำหรับบทนี้</span>
          </button>
        </section>
      )}

      {/* Guide Steps Card */}
      <div className="p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/60 space-y-3">
        <div className="flex items-center gap-2 text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
          <Info className="h-4 w-4 text-indigo-500" />
          <span>ขั้นตอนการถ่ายทอดสดด้วย OBS Studio</span>
        </div>
        <ol className="list-decimal space-y-2 pl-5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
          <li>เลือกคอร์สและบทเรียนที่ต้องการ แล้วกด <strong>&ldquo;เปิดสถานะไลฟ์สำหรับบทนี้&rdquo;</strong></li>
          <li>นำลิงก์แชร์ของ YouTube Live มาวางในช่องที่ระบบขอ</li>
          <li>เปิดโปรแกรม OBS Studio ในคอมพิวเตอร์ แล้วกด <strong>Start Streaming</strong></li>
          <li>เมื่อสอนจบคาบ ให้กด <strong>Stop Streaming</strong> ใน OBS และกลับมากด <strong>&ldquo;ปิดสถานะไลฟ์&rdquo;</strong> บนหน้านี้</li>
        </ol>
      </div>
    </main>
  );
}
