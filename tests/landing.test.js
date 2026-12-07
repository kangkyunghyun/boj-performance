const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

// 랜딩과 Firefox 게시(scripts/publish-firefox.js)가 같은 함수를 쓴다
const { stripInternalSection, parseReleaseBody } = require("../landing/landing.js");

const NOTES = path.join(__dirname, "..", "docs", "releases");

test("BOJP-QA-044 Internal 절만 뺌", () => {
  const notes = "### Features\n\n- a\n\n### Internal\n\n- x\n- y\n\n### Fixes\n\n- b\n";
  assert.equal(stripInternalSection(notes), "### Features\n\n- a\n\n### Fixes\n\n- b\n");
  assert.equal(stripInternalSection("### Internal\n- x\n"), "\n");
  assert.equal(stripInternalSection("### Fixes\r\n- b\r\n"), "### Fixes\n- b\n");
});

test("BOJP-QA-044 docs/releases의 모든 노트에서 Internal이 남지 않음", () => {
  const files = fs.readdirSync(NOTES).filter((f) => /^v\d+\.\d+\.\d+\.md$/.test(f));
  assert.ok(files.length > 0);
  for (const f of files) {
    const notes = fs.readFileSync(path.join(NOTES, f), "utf8");
    assert.doesNotMatch(stripInternalSection(notes), /^#+ Internal/m, f);
  }
});

test("BOJP-QA-045 노트를 제목·목록·문단 글자로 나눔", () => {
  const body = [
    "## v1.0.1",
    "### Fixes",
    "- 첫째 `acmicpc.net`",
    "* 둘째",
    "",
    "**Full Changelog**: https://example.com",
    "<img src=x onerror=alert(1)>",
    "### Internal",
    "- 숨김",
  ].join("\n");
  assert.deepEqual(parseReleaseBody(body), [
    { type: "heading", text: "v1.0.1" },
    { type: "heading", text: "Fixes" },
    { type: "list", items: ["첫째 `acmicpc.net`", "둘째"] },
    { type: "paragraph", text: "**Full Changelog**: https://example.com" },
    { type: "paragraph", text: "<img src=x onerror=alert(1)>" },
  ]);
  assert.deepEqual(parseReleaseBody(""), []);
});

const { readStarCount, initStars } = require("../landing/landing.js");

test("BOJP-QA-046 Star 수는 0 이상의 정수만 받음", () => {
  assert.equal(readStarCount(0), 0);
  assert.equal(readStarCount(12), 12);
  assert.equal(readStarCount("12"), 12);
  for (const bad of [-1, 1.5, "", " 3", "x", null, undefined, {}]) {
    assert.equal(readStarCount(bad), null, JSON.stringify(bad));
  }
});

function starsPage(cached) {
  const link = { label: "GitHub 저장소", setAttribute(_, v) { this.label = v; } };
  const count = { textContent: "", hidden: true };
  const stored = new Map(cached === undefined ? [] : [["boj-performance-landing:stars", cached]]);
  const doc = { querySelector: (s) => ({ "[data-github-link]": link, "[data-github-stars]": count })[s] || null };
  const storage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, v) };
  return { doc, link, count, stored, storage };
}

const okJson = (body) => async () => ({ ok: true, json: async () => body });

test("BOJP-QA-046 Star 수를 받으면 숫자와 이름에 넣고 탭에 둠", async () => {
  const page = starsPage();
  await initStars(page.doc, okJson({ stargazers_count: 12 }), page.storage);
  assert.equal(page.count.hidden, false);
  assert.equal(page.count.textContent, "12");
  assert.equal(page.link.label, "GitHub 저장소, Star 12개");
  assert.equal(page.stored.get("boj-performance-landing:stars"), "12");
});

test("BOJP-QA-046 탭에 Star 수가 있으면 다시 요청하지 않음", async () => {
  const page = starsPage("7");
  let called = false;
  await initStars(page.doc, async () => { called = true; }, page.storage);
  assert.equal(called, false);
  assert.equal(page.count.textContent, "7");
});

for (const [name, fetchFn] of [
  ["요청 실패", async () => { throw new Error("down"); }],
  ["HTTP 오류", async () => ({ ok: false, status: 403 })],
  ["정수가 아닌 값", okJson({ stargazers_count: "many" })],
]) {
  test(`BOJP-QA-046 ${name}면 마크만 남음`, async () => {
    const page = starsPage();
    await initStars(page.doc, fetchFn, page.storage);
    assert.equal(page.count.hidden, true);
    assert.equal(page.link.label, "GitHub 저장소");
    assert.equal(page.stored.has("boj-performance-landing:stars"), false);
  });
}
