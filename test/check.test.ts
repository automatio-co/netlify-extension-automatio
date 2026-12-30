import assert from "node:assert/strict";
import { test } from "node:test";
import { automatio } from "../src/lib/automatio.js";
import { checkDeploy, goalFor, logLines, reportFor } from "../src/lib/check.js";

const KEY = "aut_madeUp_for_this_test"; // gitleaks:allow
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

const run = (answers: Array<() => Response>, waitMinutes = 1) => {
  const calls: Array<{ url: string; body: any; auth: string | null }> = [];
  const lines: string[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    calls.push({
      url,
      body: init.body ? JSON.parse(String(init.body)) : null,
      auth: new Headers(init.headers).get("authorization"),
    });
    return (answers.shift() ?? (() => json(200, { jobId: "j1", status: "running" })))();
  }) as unknown as typeof fetch;
  const report = checkDeploy({
    apiKey: KEY,
    url: "https://abc--shop.netlify.app",
    deployId: "abc",
    waitMinutes,
    fetcher,
    sleep: async () => {},
    log: (line) => lines.push(line),
  });
  return { report, calls, lines };
};

const started = () => json(202, { jobId: "j1", status: "running" });

test("the log has the whole answer, or the summary when there is none", () => {
  assert.equal(logLines({ title: "T", summary: "s", text: "s\nmore" }), "T\ns\nmore");
  assert.equal(logLines({ title: "T", summary: "s" }), "T\ns");
});

test("the answer becomes the deploy summary", async () => {
  const { report, calls, lines } = run([
    started,
    () => json(200, { jobId: "j1", status: "running" }),
    () => json(200, { jobId: "j1", status: "completed", result: "**No problem found.**\nI opened 4 pages." }),
  ]);
  assert.deepEqual(await report, {
    title: "Automatio checked this deploy",
    summary: "No problem found.",
    text: "**No problem found.**\nI opened 4 pages.",
  });
  assert.equal(calls[0]!.url, "https://automatio.ai/api/v1/agent");
  assert.equal(calls[0]!.auth, `Bearer ${KEY}`);
  assert.equal(calls[0]!.body.idempotencyKey, "netlify-abc");
  assert.ok(!lines.join().includes(KEY));
});

test("a missed look does not end the check", async () => {
  const { report } = run([
    started,
    () => {
      throw new Error("network");
    },
    () => json(502, {}),
    () => json(200, { jobId: "j1", status: "completed", result: "Fine." }),
  ]);
  assert.equal((await report).summary, "Fine.");
});

test("it stops waiting after the time the owner set", async () => {
  const { report, calls } = run([started], 1);
  assert.match((await report).summary, /longer than 1 min/);
  assert.equal(calls.length, 1 + 6);
});

test("with no waiting it only starts the task", async () => {
  const { report, calls } = run([started], 0);
  assert.match((await report).summary, /has started/);
  assert.equal(calls.length, 1);
});

test("a refused key is said in words, and nothing is thrown", async () => {
  const { report } = run([() => json(401, { error: "Send it in the header" })]);
  const { title, summary } = await report;
  assert.equal(title, "Automatio could not check this deploy");
  assert.equal(summary, "Automatio does not know this API key. Check it, or make a new one.");
});

test("a task that waits, fails or says nothing is not shown as a check", () => {
  assert.match(reportFor({ jobId: "j", status: "awaiting_input" }).title, /question/);
  assert.match(reportFor({ jobId: "j", status: "failed" }).title, /did not finish/);
  assert.match(reportFor({ jobId: "j", status: "completed", result: " " }).summary, /no text/);
});

test("the owner's words are in the task only when there are any", () => {
  assert.match(goalFor("https://a.example", "shop", "The price is 5."), /asked by the site's owner:\nThe price is 5\./);
  assert.doesNotMatch(goalFor("https://a.example"), /owner:/);
});

test("another refusal keeps Automatio's words and what to do", async () => {
  const { report } = run([() => json(402, { error: "Out of credits.", remedy: { action: "Add credits." } })]);
  assert.equal((await report).summary, "Automatio (402): Out of credits. Add credits.");
});

test("a key without agent runs is noticed", async () => {
  const answer = (granted: boolean) => (async () => json(200, { capabilities: { agent: { granted } } })) as unknown as typeof fetch;
  assert.equal(await automatio(KEY, answer(true)).mayRunTasks(), true);
  assert.equal(await automatio(KEY, answer(false)).mayRunTasks(), false);
});
