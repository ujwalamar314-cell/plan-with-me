import type { CritiqueIssue, EventInput, Schedule } from "../schemas";

const MIN_SLOT_MINUTES = 5;
const MAX_SLOT_MINUTES = 360;
const MAX_GAP_MINUTES = 120;
const MAX_SINGLE_DAY_SPAN_MINUTES = 960;
const MULTI_DAY_EVENT_PATTERN =
  /fest|retreat|camp|hackathon|conference|festival|multi-?day|overnight/i;

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function validateSchedule(
  schedule: Schedule,
  input: EventInput
): CritiqueIssue[] {
  const issues: CritiqueIssue[] = [];

  if (schedule.length === 0) {
    return issues;
  }

  const parsed = schedule.map((slot, index) => ({
    slot,
    index,
    start: toMinutes(slot.startTime),
    end: toMinutes(slot.endTime),
  }));

  for (const item of parsed) {
    const { slot, start, end } = item;
    if (start >= end) {
      issues.push({
        id: `schedule-invalid-range-${slot.id}`,
        severity: "critical",
        deliverable: "schedule",
        problem: `Slot "${slot.title}" (${slot.startTime}-${slot.endTime}) does not end after it starts.`,
        fix: `Set endTime after startTime for "${slot.title}".`,
      });
      continue;
    }

    const duration = end - start;
    if (duration < MIN_SLOT_MINUTES) {
      issues.push({
        id: `schedule-too-short-${slot.id}`,
        severity: "major",
        deliverable: "schedule",
        problem: `Slot "${slot.title}" is only ${duration} minutes long.`,
        fix: `Extend "${slot.title}" to at least ${MIN_SLOT_MINUTES} minutes or merge it with an adjacent slot.`,
      });
    } else if (duration > MAX_SLOT_MINUTES) {
      issues.push({
        id: `schedule-too-long-${slot.id}`,
        severity: "minor",
        deliverable: "schedule",
        problem: `Slot "${slot.title}" spans ${Math.round(duration / 60)} hours without a break.`,
        fix: `Split "${slot.title}" into smaller segments with breaks.`,
      });
    }
  }

  for (let i = 1; i < parsed.length; i++) {
    if (parsed[i].start < parsed[i - 1].start) {
      issues.push({
        id: "schedule-unsorted",
        severity: "major",
        deliverable: "schedule",
        problem: `Schedule is not sorted chronologically ("${parsed[i].slot.title}" at ${parsed[i].slot.startTime} follows ${parsed[i - 1].slot.startTime}).`,
        fix: "Sort all schedule slots in ascending chronological order by startTime.",
      });
      break;
    }
  }

  const sorted = [...parsed].sort((a, b) => a.start - b.start);

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];

    if (curr.start < prev.end) {
      issues.push({
        id: `schedule-overlap-${prev.slot.id}-${curr.slot.id}`,
        severity: "critical",
        deliverable: "schedule",
        problem: `Slots "${prev.slot.title}" (${prev.slot.startTime}-${prev.slot.endTime}) and "${curr.slot.title}" (${curr.slot.startTime}-${curr.slot.endTime}) overlap.`,
        fix: `Adjust times so "${curr.slot.title}" starts at or after ${prev.slot.endTime}.`,
      });
    } else {
      const gap = curr.start - prev.end;
      if (gap > MAX_GAP_MINUTES) {
        issues.push({
          id: `schedule-large-gap-${prev.slot.id}-${curr.slot.id}`,
          severity: "minor",
          deliverable: "schedule",
          problem: `There is a ${gap}-minute unscheduled gap between "${prev.slot.title}" and "${curr.slot.title}".`,
          fix: `Fill or tighten the gap between ${prev.slot.endTime} and ${curr.slot.startTime}.`,
        });
      }
    }
  }

  const minStart = Math.min(...sorted.map((s) => s.start));
  const maxEnd = Math.max(...sorted.map((s) => s.end));
  const totalSpan = maxEnd - minStart;

  if (
    totalSpan > MAX_SINGLE_DAY_SPAN_MINUTES &&
    !MULTI_DAY_EVENT_PATTERN.test(input.eventType)
  ) {
    issues.push({
      id: "schedule-span-too-long",
      severity: "major",
      deliverable: "schedule",
      problem: `Total schedule span (${Math.round(totalSpan / 60)} hours) is unrealistic for a single-day ${input.eventType}.`,
      fix: "Condense the schedule into a realistic single-day window.",
    });
  }

  return issues;
}
