"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "../../context/UserContext";
import { TeacherHeader } from "../_components/TeacherHeader";
import { LiveClassCard, type LiveClassData } from "../../components/LiveClassCard";
import { CreateLiveClassModal } from "../../components/CreateLiveClassModal";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead } from "../../components/ledger";
import LoadingScreen from "../../components/LoadingScreen";
import { apiFetch } from "@/lib/api";
import { toast, alert as swalAlert } from "@/lib/swal";

export default function TeacherLiveClassesPage() {
  const router = useRouter();
  const {
    isAuthenticated,
    loadingData,
    role,
    displayName,
    logout,
    darkMode,
    toggleDarkMode,
    courses,
    currentUserId,
  } = useUser();

  const [liveClasses, setLiveClasses] = useState<LiveClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "scheduled">("all");
  const [selectedCourseId, setSelectedCourseId] = useState("all");

  const teacherCourses = courses.filter((c) => c.instructorId === currentUserId);

  const fetchLiveClasses = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      const { data, error } = await apiFetch<{ liveClasses: LiveClassData[] }>("/api/live-classes");
      if (error || !data) {
        console.error("Failed to fetch live classes:", error);
        return;
      }
      setLiveClasses(data.liveClasses || []);
      if (showToast) {
        toast.success("อัปเดตข้อมูลห้องเรียนสดล่าสุดเรียบร้อยแล้ว!");
      }
    } catch (err) {
      console.error("fetchLiveClasses error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (loadingData) return;
    if (!isAuthenticated) {
      router.push("/login");
    } else if (role !== "teacher" && role !== "admin") {
      router.push("/student");
    } else {
      let isCancelled = false;
      apiFetch<{ liveClasses: LiveClassData[] }>("/api/live-classes")
        .then(({ data, error }) => {
          if (isCancelled) return;
          if (error || !data) {
            console.error("Failed to fetch live classes:", error);
            return;
          }
          setLiveClasses(data.liveClasses || []);
        })
        .catch((err) => {
          if (isCancelled) return;
          console.error("fetchLiveClasses error:", err);
        })
        .finally(() => {
          if (!isCancelled) setLoading(false);
        });

      return () => {
        isCancelled = true;
      };
    }
  }, [isAuthenticated, role, loadingData, router]);

  const handleStartClass = async (id: string) => {
    try {
      const { data, error } = await apiFetch<{ liveClass: LiveClassData }>(`/api/live-classes/${id}/start`, {
        method: "POST",
      });
      if (error || !data) {
        toast.error("เริ่มห้องเรียนสดไม่สำเร็จ: " + (error || "Unknown error"));
        return;
      }
      setLiveClasses((prev) => prev.map((lc) => (lc.id === id ? { ...lc, is_active: true } : lc)));
      toast.success("เปิดห้องเรียนสดเรียบร้อยแล้ว! นักเรียนสามารถเข้าเรียนได้ทันที");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
      toast.error("เกิดข้อผิดพลาด: " + msg);
    }
  };

  const handleEndClass = async (id: string) => {
    try {
      const { data, error } = await apiFetch<{ liveClass: LiveClassData }>(`/api/live-classes/${id}/end`, {
        method: "POST",
      });
      if (error || !data) {
        toast.error("ปิดห้องเรียนสดไม่สำเร็จ: " + (error || "Unknown error"));
        return;
      }
      setLiveClasses((prev) => prev.map((lc) => (lc.id === id ? { ...lc, is_active: false } : lc)));
      toast.success("ปิดห้องเรียนสดเรียบร้อยแล้ว");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
      toast.error("เกิดข้อผิดพลาด: " + msg);
    }
  };

  const handleDeleteClass = async (id: string) => {
    const confirmed = await swalAlert.confirm("คุณแน่ใจหรือไม่ว่าต้องการลบห้องเรียนสดนี้?");
    if (!confirmed) return;

    try {
      const { error } = await apiFetch(`/api/live-classes/${id}`, {
        method: "DELETE",
      });
      if (error) {
        toast.error("ลบห้องเรียนสดไม่สำเร็จ: " + error);
        return;
      }
      setLiveClasses((prev) => prev.filter((lc) => lc.id !== id));
      toast.success("ลบห้องเรียนสดเรียบร้อยแล้ว");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
      toast.error("เกิดข้อผิดพลาด: " + msg);
    }
  };

  const handleCreated = (newClass: LiveClassData) => {
    setLiveClasses((prev) => [newClass, ...prev]);
    fetchLiveClasses();
  };

  if (loadingData || loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || (role !== "teacher" && role !== "admin")) {
    return null;
  }

  const activeClasses = liveClasses.filter((c) => c.is_active);
  const scheduledClasses = liveClasses.filter((c) => !c.is_active);

  const classesByStatus =
    filter === "active"
      ? activeClasses
      : filter === "scheduled"
      ? scheduledClasses
      : liveClasses;
  const filteredClasses =
    selectedCourseId === "all"
      ? classesByStatus
      : classesByStatus.filter((liveClass) => liveClass.course_id === selectedCourseId);

  const courseOptions = Array.from(
    new Map(
      liveClasses.map((liveClass) => [
        liveClass.course_id,
        { id: liveClass.course_id, title: liveClass.course_title || "ไม่ระบุรายวิชา" },
      ])
    ).values()
  );

  const groupedClasses = Array.from(
    filteredClasses.reduce((groups, liveClass) => {
      const courseId = liveClass.course_id;
      const group = groups.get(courseId) || {
        id: courseId,
        title: liveClass.course_title || "ไม่ระบุรายวิชา",
        liveClasses: [],
      };
      group.liveClasses.push(liveClass);
      groups.set(courseId, group);
      return groups;
    }, new Map<string, { id: string; title: string; liveClasses: LiveClassData[] }>()).values()
  );

  const FILTERS = [
    { id: "all" as const, label: "ทั้งหมด", count: liveClasses.length },
    { id: "active" as const, label: "กำลังสอนสด", count: activeClasses.length },
    { id: "scheduled" as const, label: "ยังไม่เริ่ม / นัดหมาย", count: scheduledClasses.length },
  ];

  return (
    <div className="ledger-page flex min-h-screen flex-col antialiased">
      <TeacherHeader
        tab="courses"
        current="live"
        liveNow={activeClasses.length}
        setTab={(t) => {
          if (t === "dashboard") router.push("/teacher");
          if (t === "courses") router.push("/teacher");
          if (t === "availability") router.push("/teacher?tab=availability");
        }}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        displayName={displayName}
        logout={logout}
        router={router}
      />

      <main className="mx-auto w-full max-w-[1240px] flex-1 space-y-6 px-4 py-8 text-left sm:px-8">
        <button
          type="button"
          onClick={() => router.push("/teacher")}
          className="num cursor-pointer text-xs hover:underline"
          style={{ color: lg.accent }}
        >
          ← กลับภาพรวม
        </button>

        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <h1 className="m-0 text-2xl font-medium">ห้องเรียนสด</h1>
            <p className="num m-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
              ทั้งหมด {liveClasses.length} · สดอยู่ {activeClasses.length} · ยังไม่เริ่ม {scheduledClasses.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => fetchLiveClasses(true)} disabled={refreshing} className={btn.base} style={btn.ghost}>
              {refreshing ? "กำลังอัปเดต…" : "รีเฟรช"}
            </button>
            <button type="button" onClick={() => setShowCreateModal(true)} className={btn.base} style={btn.primary}>
              + สร้างห้องเรียนสด
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3" style={{ borderBottom: `1px solid ${lg.line}` }}>
          <div role="tablist" aria-label="กรองห้องเรียนสด" className="flex gap-1 overflow-x-auto">
            {FILTERS.map((f) => {
              const selected = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setFilter(f.id)}
                  className="-mb-px flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 pb-3 pt-2 text-[15px]"
                  style={{
                    color: selected ? lg.ink : lg.ink2,
                    fontWeight: selected ? 500 : 300,
                    borderBottom: `2px solid ${selected ? lg.ink : "transparent"}`,
                  }}
                >
                  {f.label}
                  <span className="num text-xs" style={{ color: lg.muted }}>
                    {f.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 pb-2">
            <label htmlFor="live-course-filter" className="text-[13px]" style={{ color: lg.muted }}>
              วิชา
            </label>
            <select
              id="live-course-filter"
              value={selectedCourseId}
              onChange={(event) => setSelectedCourseId(event.target.value)}
              className={`${inputClass} cursor-pointer !w-auto min-w-48`}
              style={inputStyle}
            >
              <option value="all">ทุกวิชา ({courseOptions.length})</option>
              {courseOptions.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredClasses.length === 0 ? (
          <section style={panelStyle} aria-label="ไม่มีห้องเรียนสด">
            <div className="px-6 py-6">
              <p className="m-0 text-[15px]">
                {filter === "active" ? "ไม่มีห้องเรียนที่กำลังสอนสดอยู่ขณะนี้" : "ยังไม่มีรายการห้องเรียนสด"}
              </p>
              <p className="mb-4 mt-1 text-[13px]" style={{ color: lg.muted }}>
                {filter === "active"
                  ? "กดเริ่มสอนสดจากรายการที่ยังไม่เริ่มเพื่อเปิดห้องให้นักเรียนเข้าเรียน"
                  : "สร้างห้องเรียนสดเพื่อสอนแบบเรียลไทม์กับนักเรียนของคุณ"}
              </p>
              <button type="button" onClick={() => setShowCreateModal(true)} className={btn.base} style={btn.primary}>
                + สร้างห้องเรียนสดแรก
              </button>
            </div>
          </section>
        ) : (
          groupedClasses.map((group, groupIndex) => (
            <section key={group.id} aria-label={group.title} style={panelStyle}>
              <SectionHead n={groupIndex + 1} title={group.title} meta={`${group.liveClasses.length} ห้อง`} />
              <ul className="lg-stagger m-0 list-none p-0">
                {group.liveClasses.map((lc, i) => (
                  <LiveClassCard
                    key={lc.id}
                    liveClass={lc}
                    isTeacher={true}
                    displayName={displayName || "อาจารย์"}
                    onStart={handleStartClass}
                    onEnd={handleEndClass}
                    onDelete={handleDeleteClass}
                    last={i === group.liveClasses.length - 1}
                  />
                ))}
              </ul>
            </section>
          ))
        )}
      </main>

      {showCreateModal && (
        <CreateLiveClassModal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          onCreated={handleCreated}
          courses={teacherCourses}
        />
      )}
    </div>
  );
}
