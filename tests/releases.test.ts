import { test, vi } from "vitest";
import assert from "node:assert/strict";
import { desktopDownloads } from "~/data/site.ts";
import {
  fetchDesktopReleases,
  fileLabel,
  formatSize,
  parseManifest,
  parseReleaseIndex,
  releaseDate,
} from "~/lib/releases.ts";
import { releaseIndex } from "./support/releases.ts";

test("the release index splits into the current version and the previous ones", () => {
  const { current, previous } = parseReleaseIndex(releaseIndex);
  assert.equal(current.version, "0.2.0");
  assert.deepEqual(
    previous.map((release) => release.version),
    ["0.1.0"],
  );
  assert.equal(releaseDate(previous[0]!), "2026-11-07");
  assert.equal(previous[0]!.manifestUrl, "https://downloads.abnormalhq.com/desktop/0.1.0/latest.json");
});

test("only the macOS disk image is listed: the Windows and Linux installers of earlier releases are left out", () => {
  const { current, previous } = parseReleaseIndex(releaseIndex);
  assert.deepEqual(current.files.map(fileLabel), ["macOS"]);
  assert.equal(formatSize(current.files[0]!.size), "20.4 MB");
  assert.deepEqual(
    previous.map((release) => release.files.map((file) => file.platform)),
    [["macos"]],
  );
});

test("separate Apple silicon and Intel builds would be told apart", () => {
  assert.equal(fileLabel({ platform: "macos", arch: "arm64" }), "macOS Apple silicon");
  assert.equal(fileLabel({ platform: "macos", arch: "x64" }), "macOS Intel");
});

test("a version newer than latest (such as a pre-release) is not listed as a previous version", () => {
  const index = { latest: "0.1.0", releases: [releaseIndex.releases[0], releaseIndex.releases[1]] };
  const { current, previous } = parseReleaseIndex(index);
  assert.equal(current.version, "0.1.0");
  assert.deepEqual(previous, []);
});

test("files for any other platform are left out", () => {
  const release = structuredClone(releaseIndex.releases[1]!);
  release.files.push(
    {
      ...release.files[0]!,
      platform: "freebsd",
      arch: "x64",
      kind: "pkg",
      name: "Abnormal-Mail-0.1.0-freebsd-x64.pkg",
    },
    {
      ...release.files[0]!,
      platform: "linux",
      arch: "x64",
      kind: "AppImage",
      name: "Abnormal-Mail-0.1.0-linux.AppImage",
    },
    {
      ...release.files[0]!,
      platform: "linux",
      arch: "riscv64",
      kind: "deb",
      name: "Abnormal-Mail-0.1.0-linux-riscv64.deb",
    },
  );
  assert.equal(parseManifest(release).current.files.length, 1);
});

test("a single latest.json, from before releases.json existed, gives the current version alone", () => {
  const manifest: Record<string, unknown> = { ...releaseIndex.releases[1] };
  delete manifest.manifest_url;
  const { current, previous } = parseManifest({
    ...manifest,
    files: releaseIndex.releases[1]!.files.map((file) => ({
      ...file,
      latest_url: "https://downloads.abnormalhq.com/desktop/latest/x",
    })),
  });
  assert.equal(current.version, "0.1.0");
  assert.equal(current.manifestUrl, "https://downloads.abnormalhq.com/desktop/0.1.0/latest.json");
  assert.deepEqual(previous, []);
});

test("a broken index is an error, not an empty list", () => {
  assert.throws(() => parseReleaseIndex({ releases: [] }), /latest/);
  assert.throws(() => parseReleaseIndex({ latest: "0.3.0", releases: releaseIndex.releases }), /0\.3\.0/);
  assert.throws(() => parseReleaseIndex(null), /releases/);
});

/** Answers fetch with the given response (or error) per URL; any other URL is a test bug. */
function mockFetch(responses: Record<string, unknown>) {
  const requested: string[] = [];
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input: string | URL | Request) => {
    const url = String(input);
    requested.push(url);
    if (!(url in responses)) throw new Error(`unexpected fetch ${url}`);
    const answer = responses[url];
    if (answer instanceof Error) throw answer;
    if (typeof answer === "number") return new Response(null, { status: answer });
    return Response.json(answer);
  });
  return requested;
}

test("the loader reads releases.json and does not need latest.json, which it asks for at the same time", async () => {
  const requested = mockFetch({ [desktopDownloads.releases]: releaseIndex, [desktopDownloads.manifest]: 503 });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const releases = await fetchDesktopReleases();
  assert.equal(releases?.current.version, "0.2.0");
  assert.deepEqual(requested.toSorted(), [desktopDownloads.manifest, desktopDownloads.releases].toSorted());
  assert.equal(warn.mock.calls.length, 0, "an unused fallback that failed is not worth a warning");
});

test("the loader waits for one timeout at most: latest.json is already requested while releases.json is still pending", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const requested: string[] = [];
  let failList: (error: Error) => void = () => {};
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input: string | URL | Request) => {
    const url = String(input);
    requested.push(url);
    if (url === desktopDownloads.manifest) return Response.json(releaseIndex.releases[1]);
    return new Promise<Response>((_, reject) => (failList = reject));
  });
  const pending = fetchDesktopReleases();
  assert.deepEqual(requested.toSorted(), [desktopDownloads.manifest, desktopDownloads.releases].toSorted());
  failList(new DOMException("The operation timed out.", "TimeoutError"));
  assert.equal((await pending)?.current.version, "0.1.0");
});

for (const [why, answer] of [
  ["is missing", 404],
  ["is broken", { latest: "0.9.0", releases: [] }],
  ["cannot be reached", new TypeError("fetch failed")],
] as const) {
  test(`the loader falls back to latest.json when releases.json ${why}`, async () => {
    mockFetch({ [desktopDownloads.releases]: answer, [desktopDownloads.manifest]: releaseIndex.releases[1] });
    const releases = await fetchDesktopReleases();
    assert.equal(releases?.current.version, "0.1.0");
    assert.deepEqual(releases?.previous, []);
  });
}

test("the loader gives no versions, without throwing, when neither file can be read", async () => {
  mockFetch({ [desktopDownloads.releases]: 503, [desktopDownloads.manifest]: new TypeError("fetch failed") });
  assert.equal(await fetchDesktopReleases(), undefined);
});

test("the loader asks again on every call, so a long-lived Worker sees new releases", async () => {
  const requested = mockFetch({ [desktopDownloads.releases]: releaseIndex, [desktopDownloads.manifest]: 503 });
  await fetchDesktopReleases();
  await fetchDesktopReleases();
  assert.equal(requested.filter((url) => url === desktopDownloads.releases).length, 2);
});

test("the loader keeps Next.js from caching the list and lets the edge cache it for a minute", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  const fetch = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json(releaseIndex));
  await fetchDesktopReleases();
  const init = fetch.mock.calls[0]![1] as RequestInit & { cf?: { cacheTtl?: number } };
  assert.equal(init.cache, "no-store");
  assert.equal(init.cf?.cacheTtl, 60);
});
