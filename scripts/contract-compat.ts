import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

type Document = Record<string, unknown>;
interface ContractLock {
  repository: string;
  revision: string;
  artifact: string;
  sha256: string;
}
const REPOSITORY = "abnormalhq/abnormalhq";
const ARTIFACT = "docs/onboard-contract.json";
// Extensibility is explicit: e.g. payRequestFields is input, despite its Fields suffix.
const RESPONSE_FIELD_LISTS = new Set([
  "contract.shop.publicOrderFields",
  "contract.shop.seats.planFields",
  "contract.shop.seats.accountFields",
  "contract.shop.quote.fields",
  "contract.shop.quote.priceFields",
  "contract.shop.quote.couponFields",
  "contract.shop.quote.unavailableFields",
  "contract.shop.buyerDomains.domainFields",
  "contract.shop.buyerDomains.ownershipFields",
  "contract.shop.buyerDomains.recordFields",
  "contract.shop.usdt.catalogFields",
  "contract.shop.usdt.catalogChainFields",
  "contract.shop.usdt.orderAnswerFields",
  "contract.shop.usdt.productFields",
  "contract.shop.usdt.seatPlanFields",
  "contract.shop.usdt.payFields",
  "contract.shop.refusalFields",
  "contract.status.fields",
]);

/**
 * Reviewed breaking changes, each made at a contract version. Comparing a provider at that version or later with a consumer
 * from before it, the consumer is first read as if it already had the change: each removed path is dropped from it (or, with
 * values, only those values from its list), and each introduced path is given the value reviewed with the change, which the
 * provider must then publish as it is (so a provider that leaves it out or changes it still fails). Nothing else is relaxed, and
 * a consumer at the version or later is compared as it is. Adding an entry is the explicit compatibility decision the
 * versioning document describes: the consumers that still use what it removes must be retired or deployed first.
 */
interface Retirement {
  version: number;
  reason: string;
  removed: { path: string; values?: unknown[] }[];
  introduced: { path: string; value: unknown }[];
}
export const RETIREMENTS: readonly Retirement[] = [
  {
    version: 4,
    reason: "LDC (Linux DO Credit) is no longer a way of paying; its past orders are published as legacy",
    removed: [
      { path: "contract.shop.routes.notify" },
      { path: "contract.shop.payRedirects", values: ["https://credit.linux.do/paying"] },
      { path: "contract.shop.providers", values: ["ldc"] },
      {
        path: "contract.shop.seats.planFields",
        values: ["unitOriginalPriceCents", "unitPriceCents", "unitRenewPriceCents"],
      },
      { path: "contract.shop.seats.maxTotalCentsUnit.ldc" },
      {
        path: "contract.shop.quote.priceFields",
        values: ["unitOriginalPriceCents", "discountPercent", "planDiscountCents"],
      },
    ],
    introduced: [
      { path: "contract.shop.legacyProvider", value: "legacy" },
      { path: "contract.shop.subscriptionProviders", value: ["manual", "stripe", "usdt"] },
    ],
  },
];

function versionOf(contract: unknown): number {
  const version = (contract as Document | null)?.version;
  return Number.isInteger(version) ? Number(version) : 0;
}
function parentOf(document: unknown, path: string): [Document, string] | null {
  const keys = path.split(".").slice(1);
  const last = keys.pop()!;
  let node = document;
  for (const key of keys) {
    if (!node || typeof node !== "object" || Array.isArray(node)) return null;
    node = (node as Document)[key];
  }
  return node && typeof node === "object" && !Array.isArray(node) ? [node as Document, last] : null;
}

/** The consumer as it reads after the retirements made between its version and the provider's. */
export function retiredConsumer(provider: unknown, consumer: unknown): unknown {
  const due = RETIREMENTS.filter(
    (retirement) => versionOf(provider) >= retirement.version && versionOf(consumer) < retirement.version,
  );
  if (!due.length) return consumer;
  const read = structuredClone(consumer);
  for (const retirement of due) {
    for (const { path, values } of retirement.removed) {
      const found = parentOf(read, path);
      if (!found) continue;
      const [parent, key] = found;
      if (!values) delete parent[key];
      else if (Array.isArray(parent[key])) {
        const gone = values.map((value) => JSON.stringify(value));
        parent[key] = (parent[key] as unknown[]).filter((value) => !gone.includes(JSON.stringify(value)));
      }
    }
    for (const { path, value } of retirement.introduced) {
      const into = parentOf(read, path);
      if (into) into[0][into[1]] = structuredClone(value);
    }
  }
  return read;
}

/**
 * A provider must preserve everything the deployed consumer knows, apart from the reviewed RETIREMENTS. Unknown enum values
 * and input constraints need a migration.
 */
export function compatibilityErrors(provider: unknown, consumer: unknown, path = "contract"): string[] {
  if (path === "contract") return compareContracts(provider, retiredConsumer(provider, consumer), path);
  return compareContracts(provider, consumer, path);
}

function compareContracts(provider: unknown, consumer: unknown, path: string): string[] {
  if (path.endsWith(".$comment")) return [];
  if (path === "contract.version" && Number.isInteger(provider) && Number.isInteger(consumer))
    return Number(provider) >= Number(consumer) ? [] : [`${path}: provider version is older`];
  if (Array.isArray(consumer)) {
    if (!Array.isArray(provider)) return [`${path}: missing array`];
    // Only routes/methods and response field lists are open to additions. Request fields and enums remain closed.
    const extensible = path.endsWith(".routes") || path.includes(".routes.") || RESPONSE_FIELD_LISTS.has(path);
    const wanted = consumer.map((value) => JSON.stringify(value));
    const offered = provider.map((value) => JSON.stringify(value));
    return wanted.every((value) => offered.includes(value)) &&
      (extensible || JSON.stringify(offered) === JSON.stringify(wanted))
      ? []
      : [`${path}: removed or changed values${extensible ? "" : " (closed enum/input list)"}`];
  }
  if (consumer && typeof consumer === "object") {
    if (!provider || typeof provider !== "object" || Array.isArray(provider)) return [`${path}: missing object`];
    // New keys can be a stricter validation rule or a new error enum. Only route maps are open capabilities.
    const added = path.endsWith(".routes")
      ? []
      : Object.keys(provider)
          .filter((key) => key !== "$comment" && !Object.hasOwn(consumer, key))
          .map((key) => `${path}.${key}: new constraint or closed value requires review`);
    return [
      ...added,
      ...Object.entries(consumer).flatMap(([key, value]) =>
        compareContracts((provider as Document)[key], value, `${path}.${key}`),
      ),
    ];
  }
  return provider === consumer ? [] : [`${path}: removed or changed value`];
}

export function verifyArtifact(source: string, lock: ContractLock): Document {
  if (
    lock.repository !== REPOSITORY ||
    lock.artifact !== ARTIFACT ||
    !/^[a-f0-9]{40}$/.test(lock.revision) ||
    !/^[a-f0-9]{64}$/.test(lock.sha256)
  )
    throw new Error("Invalid canonical contract lock");
  if (createHash("sha256").update(source).digest("hex") !== lock.sha256)
    throw new Error("Canonical contract checksum mismatch");
  return JSON.parse(source) as Document;
}
async function remoteContract(revision: string): Promise<string> {
  const response = await fetch(`https://raw.githubusercontent.com/${REPOSITORY}/${revision}/${ARTIFACT}`, {
    signal: AbortSignal.timeout(15_000),
    redirect: "error",
  });
  if (!response.ok) throw new Error(`Cannot read canonical contract (${response.status})`);
  const body = await response.text();
  if (body.length > 128_000) throw new Error("Canonical contract exceeds size limit");
  return body;
}

/** Also used by the private mail repository, from an immutable checkout of this public source. No private-repo token is needed. */
export async function checkContracts(args: string[]): Promise<void> {
  const option = (name: string, fallback: string) => {
    const index = args.indexOf(name);
    // A flag given last, with no value, reads as empty: --baseline reports it below, the file options fail to read "".
    return index < 0 ? fallback : (args[index + 1] ?? "");
  };
  const lock = JSON.parse(readFileSync(option("--lock", "docs/onboard-contract.lock.json"), "utf8")) as ContractLock;
  const provider = JSON.parse(readFileSync(option("--provider", ARTIFACT), "utf8")) as Document;
  const consumerPath = option("--consumer", "");
  const consumer = verifyArtifact(
    consumerPath ? readFileSync(consumerPath, "utf8") : await remoteContract(lock.revision),
    lock,
  );
  const errors = compatibilityErrors(provider, consumer);
  const baselinePath = option("--baseline", "");
  if (args.includes("--baseline") && !baselinePath) throw new Error("Missing baseline contract path");
  if (baselinePath) errors.push(...compatibilityErrors(provider, JSON.parse(readFileSync(baselinePath, "utf8"))));
  if (args.includes("--latest"))
    errors.push(...compatibilityErrors(provider, JSON.parse(await remoteContract("main"))));
  if (errors.length) throw new Error(`Incompatible storefront contract:\n${[...new Set(errors)].join("\n")}`);
  console.log("Canonical storefront contract: compatible");
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await checkContracts(process.argv.slice(2));
}
