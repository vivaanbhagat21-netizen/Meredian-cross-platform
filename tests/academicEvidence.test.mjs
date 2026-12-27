import test from "node:test";
import assert from "node:assert/strict";
import { assessAcademicEvidence } from "../electron/academicEvidence.mjs";
import { extractTasksFromJson } from "../electron/crawlerScript.mjs";

test("worksheet wording and dates alone do not establish an assignment", () => {
  assert.equal(assessAcademicEvidence({ title: "Worksheet 4", notes: "Posted the worksheet for class", due: "2026-12-28" }), "reject");
  assert.equal(assessAcademicEvidence({ title: "Worksheet 4", notes: "Shared a worksheet for reference. Due 28 Dec. Submit your work." }), "reject");
  assert.equal(assessAcademicEvidence({ title: "Worksheet 4", type: "announcement", assignmentLink: true }), "reject");
  assert.equal(assessAcademicEvidence({ title: "Worksheet 4", collection: "posts", notes: "Submit your work by Friday" }), "reject");
  assert.equal(assessAcademicEvidence({ title: "Worksheet 4", type: "CourseWorkMaterial" }), "reject");
  assert.equal(assessAcademicEvidence({ title: "Worksheet 4", assignmentLink: true }), "accept");
  assert.equal(assessAcademicEvidence({ title: "Problems", notes: "Due 28 Dec. Submit your work." }), "accept");
  assert.equal(assessAcademicEvidence({ title: "Problems", notes: "Solve these questions by Friday", due: "2026-12-28" }), "review");
});

test("planner items distinguish assignments from announcements", () => {
  const tasks = extractTasksFromJson({ items: [
    { plannable_type: "announcement", plannable: { id: 1, title: "Worksheet posted" }, plannable_date: "2026-12-28" },
    { plannable_type: "assignment", plannable: { id: 2, title: "Worksheet 4" }, plannable_date: "2026-12-28" }
  ] });
  assert.deepEqual(tasks.map(t => t.title), ["Worksheet 4"]);
});
