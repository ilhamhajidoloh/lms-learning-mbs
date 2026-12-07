import type { Assignment } from "../../context/UserContext";

/** When submissions stop being accepted: `closeAt` if set, otherwise the end of `dueDate`. */
export function getSubmissionDeadlineMs(closeAt?: string, dueDate?: string): number | null {
  if (closeAt) {
    const closeAtMs = new Date(closeAt).getTime();
    if (!Number.isNaN(closeAtMs)) return closeAtMs;
  }
  if (!dueDate) return null;

  const date = dueDate.slice(0, 10);
  const dueAtMs = new Date(`${date}T23:59:59`).getTime();
  return Number.isNaN(dueAtMs) ? null : dueAtMs;
}

/** Same open/closed rule the task list uses. */
export function isAssignmentOpen(a: Assignment, nowMs: number): boolean {
  const openAtMs = a.openAt ? new Date(a.openAt).getTime() : null;
  const deadlineMs = getSubmissionDeadlineMs(a.closeAt, a.dueDate);
  const notOpenYet = openAtMs !== null && nowMs < openAtMs;
  const alreadyClosed = deadlineMs !== null && nowMs > deadlineMs;
  return a.isOpen !== false && !notOpenYet && !alreadyClosed;
}
