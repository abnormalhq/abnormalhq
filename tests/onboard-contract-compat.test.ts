import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { onTestFinished, test } from "vitest";
import { checkContracts, compatibilityErrors, verifyArtifact } from "../scripts/contract-compat.ts";

const published = JSON.parse(readFileSync("docs/onboard-contract.json", "utf8"));
test("additive routes and response fields preserve a deployed consumer", () => {
  const next = structuredClone(published);
  next.version++;
  next.shop.routes["future-optional-feature"] = ["GET"];
  next.shop.publicOrderFields.push("optionalFutureField");
  assert.deepEqual(compatibilityErrors(next, published), []);
});
test("route removal, changed validation, new required input and unknown enums require migration", () => {
  for (const change of [
    (next: typeof published) => {
      delete next.shop.routes.checkout;
    },
    (next: typeof published) => {
      next.redeem.password.minLength++;
    },
    (next: typeof published) => {
      next.shop.quote.requestFields.push("requiredFutureInput");
    },
    (next: typeof published) => {
      next.shop.providers.push("future-provider");
    },
  ]) {
    const next = structuredClone(published);
    change(next);
    assert.ok(compatibilityErrors(next, published).length);
  }
});
test("USDT payment request fields remain closed to new required inputs", () => {
  const next = structuredClone(published);
  next.shop.usdt.payRequestFields.push("requiredNetworkSignature");
  assert.ok(compatibilityErrors(next, published).length);
});
test("new validation constraints and unknown error enums require migration", () => {
  for (const change of [
    (next: typeof published) => {
      next.redeem.username.minLength = 2;
    },
    (next: typeof published) => {
      next.redeem.errorKinds.new_error = { status: 400, field: null };
    },
    (next: typeof published) => {
      next.shop.refusalCodes.new_refusal = { status: 400, details: [] };
    },
  ]) {
    const next = structuredClone(published);
    change(next);
    assert.ok(compatibilityErrors(next, published).length);
  }
});
test("a version bump cannot authorize removal, while versioned replacement routes allow staged migration", () => {
  const next = structuredClone(published);
  next.version++;
  next.shop.routes["v4/checkout"] = ["POST"];
  assert.deepEqual(compatibilityErrors(next, published), []);
  delete next.shop.routes.checkout;
  assert.ok(compatibilityErrors(next, published).length);
});
test("a substituted snapshot fails its pinned checksum", () => {
  const lock = JSON.parse(readFileSync("docs/onboard-contract.lock.json", "utf8"));
  const snapshot = '{"version":3}';
  lock.sha256 = createHash("sha256").update(snapshot).digest("hex");
  assert.equal(verifyArtifact(snapshot, lock).version, 3);
  assert.throws(() => verifyArtifact("{}", lock), /checksum/);
});

test("the PR base protects later additions even when the pinned snapshot still passes", async () => {
  const directory = mkdtempSync(join(tmpdir(), "storefront-contract-"));
  onTestFinished(() => rmSync(directory, { recursive: true, force: true }));
  const source = JSON.stringify(published);
  const lock = JSON.parse(readFileSync("docs/onboard-contract.lock.json", "utf8"));
  lock.sha256 = createHash("sha256").update(source).digest("hex");
  const baseline = structuredClone(published);
  baseline.shop.routes["published-later"] = ["GET"];
  baseline.shop.publicOrderFields.push("publishedLaterField");
  const lockPath = join(directory, "lock.json");
  const consumerPath = join(directory, "consumer.json");
  const providerPath = join(directory, "provider.json");
  const baselinePath = join(directory, "base.json");
  writeFileSync(lockPath, JSON.stringify(lock));
  writeFileSync(consumerPath, source);
  writeFileSync(providerPath, source);
  writeFileSync(baselinePath, JSON.stringify(baseline));
  const args = ["--lock", lockPath, "--consumer", consumerPath, "--provider", providerPath];

  await checkContracts(args);
  await assert.rejects(checkContracts([...args, "--baseline", baselinePath]), (error: Error) => {
    assert.match(error.message, /contract.shop.routes.published-later/);
    assert.match(error.message, /contract.shop.publicOrderFields/);
    return true;
  });
  writeFileSync(providerPath, JSON.stringify(baseline));
  await checkContracts([...args, "--baseline", baselinePath]);
  await assert.rejects(checkContracts([...args, "--baseline", join(directory, "missing.json")]), /ENOENT/);
  await assert.rejects(checkContracts([...args, "--baseline"]), /Missing baseline contract path/);
});

/** The published contract as a version 3 consumer read it, while LDC was still a way of paying. */
function beforeLdcRetirement() {
  const consumer = structuredClone(published);
  consumer.version = 3;
  consumer.shop.routes.notify = ["GET"];
  consumer.shop.payRedirects.unshift("https://credit.linux.do/paying");
  consumer.shop.providers.unshift("ldc");
  consumer.shop.seats.planFields.push("unitOriginalPriceCents", "unitPriceCents", "unitRenewPriceCents");
  consumer.shop.seats.maxTotalCentsUnit.ldc = "hundredths of an LDC";
  consumer.shop.quote.priceFields.push("unitOriginalPriceCents", "discountPercent", "planDiscountCents");
  delete consumer.shop.legacyProvider;
  delete consumer.shop.subscriptionProviders;
  return consumer;
}
test("the LDC retirement at version 4 passes a version 3 consumer, and only what it lists", () => {
  assert.equal(published.version, 4);
  const consumer = beforeLdcRetirement();
  assert.deepEqual(compatibilityErrors(published, consumer), []);
  assert.equal(consumer.shop.routes.notify[0], "GET", "the consumer itself is left as it was");
  for (const change of [
    (next: typeof published) => {
      delete next.shop.routes.checkout;
    },
    (next: typeof published) => {
      next.shop.providers.push("future-provider");
    },
    (next: typeof published) => {
      next.shop.seats.planFields = next.shop.seats.planFields.filter((field: string) => field !== "unitFiatPriceMinor");
    },
    (next: typeof published) => {
      next.shop.newConstraint = true;
    },
    // What the retirement introduced is held to the values reviewed with it: left out, changed or extended, it fails.
    (next: typeof published) => {
      delete next.shop.legacyProvider;
    },
    (next: typeof published) => {
      next.shop.legacyProvider = "retired";
    },
    (next: typeof published) => {
      delete next.shop.subscriptionProviders;
    },
    (next: typeof published) => {
      next.shop.subscriptionProviders.push("future-provider");
    },
  ]) {
    const next = structuredClone(published);
    change(next);
    assert.ok(compatibilityErrors(next, consumer).length);
  }
});
test("a retirement needs the provider at its version, and a consumer at that version is compared as it is", () => {
  const unversioned = structuredClone(published);
  unversioned.version = 3;
  assert.ok(compatibilityErrors(unversioned, beforeLdcRetirement()).length);
  // A provider bringing LDC back is held to the version 4 contract, which no longer lists it.
  const restored = beforeLdcRetirement();
  restored.version = 5;
  assert.ok(compatibilityErrors(restored, published).length);
});
