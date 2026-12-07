import React, { useEffect } from "react";
import { lg, btn } from "../../components/ledger";
import { extractYouTubeId } from "../../lib/youtube";
import type { Lesson } from "../../context/UserContext";
import { useUser } from "../../context/UserContext";
import { Check, Lock } from "lucide-react";
import { toast } from "../../../lib/swal";

type StudyTabId = "overview" | "resources" | "tasks" | "scores" | "booking";

interface LessonOverviewPanelProps {
  activeLesson: Lesson;
  studyTab: StudyTabId;
  setStudyTab: React.Dispatch<React.SetStateAction<StudyTabId>>;
  hasTasks?: boolean;
  tasksCompleted?: boolean;
}

interface YTPlayerInstance {
  destroy?: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string,
    config: {
      events?: {
        onStateChange?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function LessonOverviewPanel({ activeLesson, studyTab, setStudyTab, hasTasks = false, tasksCompleted = false }: LessonOverviewPanelProps) {
  const { completedLessonIds, toggleLessonComplete } = useUser();
  const isCompleted = hasTasks ? tasksCompleted : completedLessonIds.includes(activeLesson.id);

  const ytId = activeLesson.videoUrl ? extractYouTubeId(activeLesson.videoUrl) : null;

  useEffect(() => {
    if (!ytId) return;

    // Load the YouTube Iframe API if not loaded
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
    }

    let player: YTPlayerInstance | null = null;

    const initPlayer = () => {
      const playerEl = document.getElementById(`yt-player-${activeLesson.id}`);
      if (!playerEl || !window.YT) return;
      player = new window.YT.Player(`yt-player-${activeLesson.id}`, {
        events: {
          onStateChange: (event: { data: number }) => {
            // YT.PlayerState.ENDED is 0
            if (window.YT && event.data === window.YT.PlayerState.ENDED) {
              if (!isCompleted && !hasTasks) {
                toggleLessonComplete(activeLesson.id, true);
                toast.success("ยินดีด้วย! คุณเรียนจบบทเรียนนี้แล้วและระบบได้บันทึกความคืบหน้าให้แล้วครับ");
              }
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      const previousOnReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (previousOnReady) previousOnReady();
        initPlayer();
      };
    }

    return () => {
      if (player && typeof player.destroy === "function") {
        player.destroy();
      }
    };
  }, [ytId, activeLesson.id, isCompleted, hasTasks, toggleLessonComplete]);

  const tabs: { id: StudyTabId; label: string }[] = [
    { id: "overview", label: "รายละเอียดบทเรียน" },
    { id: "tasks", label: "งานและแบบทดสอบ" },
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-3">
        <h2 className="m-0 min-w-0 flex-1 basis-64 text-xl font-medium leading-snug">{activeLesson.title}</h2>
        {hasTasks ? (
          <span
            className="num flex items-center gap-1.5 text-[13px]"
            style={{ color: isCompleted ? lg.accent : lg.muted }}
            title={isCompleted ? "ส่งงานเรียบร้อยแล้ว" : "ต้องส่งงานหรือทำควิซในบทเรียนนี้ก่อน"}
          >
            {isCompleted ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2} /> เรียนแล้ว (ส่งงานครบ)
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" strokeWidth={1.6} /> ต้องส่งงานในบทนี้ก่อน
              </>
            )}
          </span>
        ) : (
          <button
            type="button"
            aria-pressed={isCompleted}
            onClick={() => {
              toggleLessonComplete(activeLesson.id, !isCompleted);
              if (!isCompleted) {
                toast.success("บันทึกว่าเรียนบทเรียนนี้แล้ว!");
              }
            }}
            className={btn.base}
            style={isCompleted
              ? { ...btn.ghost, color: lg.accent, borderColor: lg.accent }
              : btn.ghost}
          >
            {isCompleted ? <Check className="h-4 w-4" strokeWidth={2} /> : null}
            {isCompleted ? "เรียนแล้ว" : "ทำเครื่องหมายว่าเรียนแล้ว"}
          </button>
        )}
      </div>

      {/* Video */}
      {ytId ? (
        <div
          className="relative aspect-video w-full overflow-hidden"
          style={{ border: `1px solid ${lg.line}`, borderRadius: 4, backgroundColor: lg.ink }}
        >
          <iframe
            id={`yt-player-${activeLesson.id}`}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube.com/embed/${ytId}?enablejsapi=1&rel=0`}
            title={activeLesson.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        activeLesson.videoUrl && (
          <p className="m-0 px-3 py-2.5 text-sm" style={{ border: `1px solid ${lg.line}`, borderRadius: 4, color: lg.ink2 }}>
            ลิงก์ภายนอก:{" "}
            <a
              href={activeLesson.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all underline"
              style={{ color: lg.accent }}
            >
              {activeLesson.videoUrl}
            </a>
          </p>
        )
      )}

      {/* Sub tabs */}
      <div role="tablist" aria-label="เนื้อหาในบทเรียน" className="-mb-2 flex gap-1 overflow-x-auto" style={{ borderBottom: `1px solid ${lg.line}` }}>
        {tabs.map(({ id, label }) => {
          const selected = studyTab === id || (id === "overview" && studyTab !== "tasks");
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setStudyTab(id)}
              className="shrink-0 cursor-pointer whitespace-nowrap px-3 pb-2.5 pt-1 text-[15px]"
              style={{
                color: selected ? lg.ink : lg.ink2,
                fontWeight: selected ? 500 : 300,
                borderBottom: `2px solid ${selected ? lg.ink : "transparent"}`,
                marginBottom: -1,
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {studyTab !== "tasks" && (
        <div className="lg-enter pt-2">
          <p className="num m-0 text-xs" style={{ color: lg.muted }}>คำชี้แจง / รายละเอียด</p>
          <p className="mb-0 mt-1.5 whitespace-pre-line text-[15px] leading-relaxed" style={{ color: lg.ink2 }}>
            {activeLesson.description || "ไม่มีรายละเอียดประกอบบทเรียนนี้"}
          </p>
        </div>
      )}
    </>
  );
}
