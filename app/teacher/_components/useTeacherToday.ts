"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../../lib/api";
import { useUser, type Assignment, type Course, type StudentSubmission } from "../../context/UserContext";
import type { LiveClassData } from "../../components/LiveClassCard";
import type { PrivateLessonRequest } from "../../components/PrivateLessonBookingCard";

export interface UngradedGroup {
  assignment: Assignment;
  course: Course;
  count: number;
}

export interface CourseTally {
  course: Course;
  students: number;
  assignments: number;
  /** Distinct assignment×student pairs handed in. */
  submitted: number;
  /** Pairs expected = enrolled students × assignments. */
  expected: number;
  ungraded: number;
}

export interface TeacherToday {
  loading: boolean;
  liveClasses: LiveClassData[];
  liveNow: LiveClassData[];
  upcomingLive: LiveClassData[];
  pendingRequests: PrivateLessonRequest[];
  acceptedRequests: PrivateLessonRequest[];
  ungraded: UngradedGroup[];
  ungradedTotal: number;
  /** Everything waiting on the teacher — drives the badge in the header. */
  pendingTotal: number;
  tallies: CourseTally[];
  totals: { students: number; courses: number; assignments: number; submitted: number; expected: number };
}

const hasScore = (submission: StudentSubmission) =>
  submission.score !== undefined && submission.score !== null && Number.isFinite(Number(submission.score));

export function useTeacherToday(teacherCourses: Course[]): TeacherToday {
  const { assignments, submissions, enrollments } = useUser();
  const [liveClasses, setLiveClasses] = useState<LiveClassData[]>([]);
  const [requests, setRequests] = useState<PrivateLessonRequest[]>([]);
  const [loading, setLoading] = useState(true);
  // Captured once per mount so render stays pure.
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      apiFetch<{ liveClasses: LiveClassData[] }>("/api/live-classes"),
      apiFetch<{ privateLessonRequests: PrivateLessonRequest[] }>("/api/private-lesson-requests"),
    ]).then(([live, plr]) => {
      if (cancelled) return;
      setLiveClasses(live.data?.liveClasses ?? []);
      setRequests(plr.data?.privateLessonRequests ?? []);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const derived = useMemo(() => {
    const courseIds = new Set(teacherCourses.map((course) => course.id));

    // A resubmission replaces the earlier one, so only the latest per assignment×student counts.
    const latest = new Map<string, StudentSubmission>();
    for (const submission of submissions) {
      const key = `${submission.assignmentId}:${submission.studentId}`;
      const current = latest.get(key);
      if (!current || submission.submittedAt > current.submittedAt) latest.set(key, submission);
    }

    const tallies: CourseTally[] = teacherCourses.map((course) => {
      const courseAssignments = assignments.filter((assignment) => assignment.courseId === course.id);
      const ids = new Set(courseAssignments.map((assignment) => assignment.id));
      const students = new Set(
        enrollments.filter((enrollment) => enrollment.courseId === course.id).map((enrollment) => enrollment.studentId)
      ).size;
      let submitted = 0;
      let ungraded = 0;
      for (const submission of latest.values()) {
        if (!ids.has(submission.assignmentId)) continue;
        submitted += 1;
        if (!hasScore(submission)) ungraded += 1;
      }
      return {
        course,
        students,
        assignments: courseAssignments.length,
        submitted,
        expected: students * courseAssignments.length,
        ungraded,
      };
    });

    const ungraded: UngradedGroup[] = [];
    for (const assignment of assignments) {
      if (!courseIds.has(assignment.courseId)) continue;
      const course = teacherCourses.find((item) => item.id === assignment.courseId);
      if (!course) continue;
      let count = 0;
      for (const submission of latest.values()) {
        if (submission.assignmentId === assignment.id && !hasScore(submission)) count += 1;
      }
      if (count > 0) ungraded.push({ assignment, course, count });
    }
    ungraded.sort((a, b) => b.count - a.count);

    const allStudents = new Set(
      enrollments.filter((enrollment) => courseIds.has(enrollment.courseId)).map((enrollment) => enrollment.studentId)
    ).size;

    return {
      tallies,
      ungraded,
      ungradedTotal: ungraded.reduce((sum, group) => sum + group.count, 0),
      totals: {
        students: allStudents,
        courses: teacherCourses.length,
        assignments: tallies.reduce((sum, tally) => sum + tally.assignments, 0),
        submitted: tallies.reduce((sum, tally) => sum + tally.submitted, 0),
        expected: tallies.reduce((sum, tally) => sum + tally.expected, 0),
      },
    };
  }, [teacherCourses, assignments, submissions, enrollments]);

  const liveNow = useMemo(() => liveClasses.filter((item) => item.is_active), [liveClasses]);
  const upcomingLive = useMemo(
    () =>
      liveClasses
        .filter((item) => !item.is_active && item.scheduled_at && new Date(item.scheduled_at).getTime() >= now)
        .sort((a, b) => new Date(a.scheduled_at!).getTime() - new Date(b.scheduled_at!).getTime()),
    [liveClasses, now]
  );
  const pendingRequests = useMemo(() => requests.filter((request) => request.status === "pending"), [requests]);
  const acceptedRequests = useMemo(
    () =>
      requests
        .filter((request) => request.status === "accepted" && new Date(request.confirmed_at ?? request.requested_at).getTime() >= now)
        .sort(
          (a, b) =>
            new Date(a.confirmed_at ?? a.requested_at).getTime() - new Date(b.confirmed_at ?? b.requested_at).getTime()
        ),
    [requests, now]
  );

  return {
    loading,
    liveClasses,
    liveNow,
    upcomingLive,
    pendingRequests,
    acceptedRequests,
    ...derived,
    pendingTotal: derived.ungradedTotal + pendingRequests.length,
  };
}
