// Also embedded in the browser crawler. Keep this function self-contained.
export function assessAcademicEvidence({ title = "", notes = "", type = "", collection = "", assignmentLink = false, assignmentId = false, due = null, points = null, submission = false } = {}) {
  const kind = String(type).replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/[_-]/g, " ");
  const group = String(collection).toLowerCase().replace(/[_-]/g, "");
  const heading = String(title).trim();
  const body = String(notes).slice(0, 1500);
  const nonWork = /\b(announcement|announcements|post|posts|message|discussion|material|resource|event|holiday|meeting|notification|reminder|schedule|calendar|topic)\b/i;
  const work = /\b(assignment|coursework|course work|homework|assessment|quiz|exam|submission|task)\b/i;
  if (nonWork.test(kind) || /^(posts|announcements|materials|resources|discussions|events|notifications|topics)$/.test(group) ||
    /^(announcement|announcement post|class announcement|posted by|discussion|resource link)\b/i.test(heading)) return "reject";
  if (!heading || heading.length < 3 || heading.length > 200) return "reject";
  if (assignmentLink || assignmentId || work.test(kind) || /^(assignments|coursework|homework|assessments|quizzes|submissions)$/.test(group)) return "accept";
  if (/\b(?:for (?:your )?reference|optional resource|no (?:submission|work) (?:is )?(?:required|needed)|shared (?:a |the |some )?(?:worksheet|resource|slides|notes)|posted (?:a |the |some )?(?:worksheet|resource|slides|notes))\b/i.test(body)) return "reject";
  const dueLabel = /\b(?:due(?:\s+(?:date|on|by))?|deadline|submit by)\s*[:–-]?\s*(?:\d|today|tomorrow|mon|tue|wed|thu|fri|sat|sun|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(body);
  const action = /\b(?:submit|turn in|hand in|upload|upload your|complete (?:the|this|your)|answer (?:the|these|each)|solve (?:the|these|each)|write (?:a|an|your)|prepare (?:a|an|your))\b/i.test(body);
  const submissionField = submission || /\b(?:turn in|hand in|submission type|submit assignment|your work|add or create)\b/i.test(body);
  if (dueLabel && (submissionField || (action && Number(points) > 0))) return "accept";
  if ((dueLabel || due) && action && !nonWork.test(heading)) return "review";
  return "reject";
}
