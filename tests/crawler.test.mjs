import test from "node:test";
import assert from "node:assert/strict";
import {
  UNIVERSAL_CRAWLER_SCRIPT,
  PREPARE_PAGE_FOR_CRAWL_SCRIPT,
  extractTasksFromJson
} from "../electron/crawlerScript.mjs";

test("UNIVERSAL_CRAWLER_SCRIPT and PREPARE_PAGE_FOR_CRAWL_SCRIPT compile cleanly", () => {
  assert.equal(typeof UNIVERSAL_CRAWLER_SCRIPT, "string");
  assert.equal(typeof PREPARE_PAGE_FOR_CRAWL_SCRIPT, "string");
  assert.doesNotThrow(() => new Function(UNIVERSAL_CRAWLER_SCRIPT));
  assert.doesNotThrow(() => new Function(PREPARE_PAGE_FOR_CRAWL_SCRIPT));
  assert.ok(
    UNIVERSAL_CRAWLER_SCRIPT.includes("/\\d{1,4}[\\/\\-]\\d{1,2}/"),
    "Expected escaped digit regex in crawler script"
  );
  assert.ok(
    !UNIVERSAL_CRAWLER_SCRIPT.includes("/d{1,4}["),
    "Found broken single-escaped regex matching literal 'd'"
  );
  assert.ok(
    !UNIVERSAL_CRAWLER_SCRIPT.includes("â€"),
    "Found mojibake encoding artifact in crawler script"
  );
});

test("extractTasksFromJson handles deep LMS payloads, keeps same title in different subjects, and filters events", () => {
  const payload = {
    data: {
      viewer: {
        dashboard: {
          terms: {
            current: {
              assignments: [
                {
                  id: "a1",
                  title: "Worksheet 1",
                  subject: "IB Mathematics",
                  dueDate: "2026-12-28T16:00:00Z",
                  instructions: "Complete problems 1-10"
                },
                {
                  id: "a2",
                  title: "Worksheet 1",
                  subject: "IB Physics",
                  dueDate: "2026-12-29T16:00:00Z",
                  instructions: "Kinematics graphs"
                },
                {
                  // Duplicate ID should be deduped
                  id: "a1",
                  title: "Worksheet 1",
                  subject: "IB Mathematics",
                  dueDate: "2026-12-28T16:00:00Z"
                },
                {
                  // Calendar holiday event should be ignored
                  type: "holiday",
                  title: "Winter Break",
                  dueDate: "2026-12-20T00:00:00Z"
                }
              ],
              courseWork: [
                {
                  id: "gc-99",
                  title: "Essay Outline",
                  course: { name: "English Literature" },
                  dueDate: { year: 2026, month: 12, day: 30 },
                  maxPoints: 20
                }
              ]
            }
          }
        }
      }
    }
  };

  const tasks = extractTasksFromJson(payload, "Test LMS");
  assert.equal(tasks.length, 3);
  const titles = tasks.map((t) => `${t.subject}:${t.title}`);
  assert.ok(titles.includes("IB Mathematics:Worksheet 1"));
  assert.ok(titles.includes("IB Physics:Worksheet 1"));
  assert.ok(titles.includes("English Literature:Essay Outline"));
  assert.ok(tasks.find((t) => t.id === "gc-99")?.due?.startsWith("2026-12-30"));
});

function makeEl({ tag = "div", text = "", attrs = {}, children = [], parent = null }) {
  const el = {
    tagName: tag.toUpperCase(),
    textContent: text,
    innerText: text,
    children,
    parentElement: parent,
    getAttribute: (k) => attrs[k] ?? null,
    closest: () => null,
    querySelector: () => null,
    contains: (target) => {
      if (target === el) return true;
      return children.some((c) => c.contains(target));
    }
  };
  for (const c of children) c.parentElement = el;
  return el;
}

test("Toddle DOM extractor keeps adjacent sibling tasks separate and merges universal fallback", () => {
  const row1Date = makeEl({ tag: "span", text: "28 Dec" });
  const row1Title = makeEl({ tag: "div", text: "Lab Analysis Draft" });
  const row1Sub = makeEl({ tag: "div", text: "Biology (MYP 5)" });
  const row1 = makeEl({
    tag: "div",
    attrs: { "data-assignment-id": "a1" },
    text: "Lab Analysis Draft\nBiology (MYP 5)\n28 Dec",
    children: [row1Title, row1Sub, row1Date]
  });

  const row2Date = makeEl({ tag: "span", text: "29 Dec" });
  const row2Title = makeEl({ tag: "div", text: "History Source Check" });
  const row2Sub = makeEl({ tag: "div", text: "Individuals & Societies" });
  const row2 = makeEl({
    tag: "div",
    attrs: { "data-assignment-id": "a2" },
    text: "History Source Check\nIndividuals & Societies\n29 Dec",
    children: [row2Title, row2Sub, row2Date]
  });

  // Shared compact parent (< 450 chars) wrapping BOTH tasks
  const listParent = makeEl({
    tag: "div",
    text: `${row1.textContent}\n${row2.textContent}`,
    children: [row1, row2]
  });

  // Extra article that only matches universal fallback
  const fallbackCard = makeEl({
    tag: "article",
    text: "Chemistry Homework Sheet\nDue 30 Dec 2026\nSubmit your answers\n10 points",
    children: []
  });

  const leaves = [row1Date, row1Title, row1Sub, row2Date, row2Title, row2Sub];
  const mockDocument = {
    title: "Toddle - Home",
    querySelectorAll: (selector) => {
      if (selector.includes("article")) return [fallbackCard];
      if (selector.includes("div, span")) return leaves;
      return [];
    }
  };
  const mockWindow = {
    location: { hostname: "web.toddleapp.com", href: "https://web.toddleapp.com/platform/home" }
  };

  const fn = new Function(
    "window",
    "document",
    "localStorage",
    "sessionStorage",
    `return (${UNIVERSAL_CRAWLER_SCRIPT.trim().replace(/;$/, "")});`
  );
  const result = fn(mockWindow, mockDocument, { length: 0 }, { length: 0 });

  assert.ok(result.tasks.length >= 3, `Expected >= 3 tasks, got ${result.tasks.length}: ${JSON.stringify(result.tasks)}`);
  const titles = result.tasks.map((t) => t.title);
  assert.ok(titles.includes("Lab Analysis Draft"), `Missing row1 in ${JSON.stringify(titles)}`);
  assert.ok(titles.includes("History Source Check"), `Missing row2 in ${JSON.stringify(titles)}`);
  assert.ok(titles.includes("Chemistry Homework Sheet"), `Missing universal fallback task in ${JSON.stringify(titles)}`);
  assert.ok(listParent.textContent.length < 450);
});
