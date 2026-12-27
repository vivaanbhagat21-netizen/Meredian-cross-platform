import test from "node:test";
import assert from "node:assert/strict";
import { ollamaStatus, pullOllamaModel, approvedCandidateIds, reviewCandidates } from "../electron/ollama.mjs";

test("status detects missing services and installed local models", async () => {
  assert.equal((await ollamaStatus("llama3.2:3b", async () => { throw new Error("offline"); })).online, false);
  const status = await ollamaStatus("llama3.2:3b", async () => Response.json({ models: [{ name: "llama3.2:3b" }] }));
  assert.equal(status.installed, true);
  await assert.rejects(() => ollamaStatus("remote:cloud"));
});

test("model downloads consume streamed progress and require success", async () => {
  const progress = [];
  await pullOllamaModel("llama3.2:1b", event => progress.push(event), async () =>
    new Response('{"status":"downloading","total":10,"completed":5}\n{"status":"success"}\n'));
  assert.equal(progress.length, 2);
  await assert.rejects(() => pullOllamaModel("llama3.2:1b", () => {}, async () => new Response('{"status":"downloading"}\n')));
});

test("AI decisions can only select supplied candidates", async () => {
  assert.deepEqual([...approvedCandidateIds('{"decisions":[{"id":0,"assignment":true},{"id":99,"assignment":true}]}', 1)], [0]);
  const candidates = [{ title: "Real task" }, { title: "Class post" }];
  const approved = await reviewCandidates(candidates, "llama3.2:3b", async () =>
    Response.json({ message: { content: '{"decisions":[{"id":0,"assignment":true},{"id":1,"assignment":false}]}' } }));
  assert.deepEqual(approved, [candidates[0]]);
});
