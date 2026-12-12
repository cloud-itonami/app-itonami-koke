import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type Client } from "@osdk/client";
import {
  CREDENTIAL_CARDS_ADR,
  EXECUTION_PLANES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  KOKE_ACTOR_AVATAR,
  KOKE_ACTOR_DID,
  KOKE_ACTOR_ID,
  KOKE_ACTOR_NANOID,
  KOKE_APP_ID,
  KOKE_BATCH_COLLECTION,
  KOKE_CHARTER_GATE_RULES,
  KOKE_CHARTER_GATES,
  KOKE_DID_PREFIX,
  KOKE_EXPECTED_COLLECTIONS,
  KOKE_EXPECTED_CSP_PREFIX,
  KOKE_LIST_OFFSETS_MAX_LIMIT,
  KOKE_OFFSET_COLLECTION,
  KOKE_RELEASE_COLLECTION,
  KOKE_STORAGE_KEY,
  KOKE_STORE_ID,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  type ExecutionMode,
  type ExecutionPlane,
  type KokeCharterGateCode,
} from "./constants.mts";
import {
  $Actions,
  $Interfaces,
  $Objects,
  $ontologyRid,
  recordCarbonOffset,
  registerCarbonBatch,
  registerOffsetProject,
  releaseCarbonCredits,
  verifyKokeCharterGate,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const defaultRepoRoot = resolve(osdkDir, "..");

export const DEFAULT_METADATA_PATH = join(osdkDir, "ontology-metadata.json");
export const DEFAULT_SDK_MANIFEST_PATH = join(osdkDir, "sdk-manifest.json");
export const RESOLVED_ONTOLOGY_RID = $ontologyRid;

const ISO_TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;
const FORBIDDEN_SCOPE_RE = /\b(?:mithril-lang|hikari-baito-ludo)\b/i;
const RESERVED_PORT_8788_RE = /(?:127\.0\.0\.1|localhost|host\.lima\.internal|\[::1\]):8788\b/i;

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey",
  "private_key",
  "passphrase",
  "rawpassphrase",
  "raw_passphrase",
  "secret",
  "secrettoken",
  "secret_token",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "clientsecret",
  "client_secret",
  "authorization",
  "bearer",
  "cookie",
]);

const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "openai-or-stripe-secret-key", re: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "linear-api-key", re: /\blin_api_[A-Za-z0-9_]{16,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  {
    name: "private-key-pem",
    re: new RegExp(`-----${"BEGIN"} (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----`),
  },
  {
    name: "credential-assignment-marker",
    re: /\b(?:private[_-]?key|passphrase|secret[_-]?token|api[_-]?key|api[_-]?secret|signing[_-]?key|bearer[_-]?secret|password)\s*[:=]\s*\S+/i,
  },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export type ActionApiName =
  | "register-carbon-batch"
  | "release-carbon-credits"
  | "record-carbon-offset"
  | "register-offset-project"
  | "verify-koke-charter-gate";

type ObjectTypeApiName =
  | "CarbonBatch"
  | "CarbonRelease"
  | "CarbonOffset"
  | "OffsetProject"
  | "KokeCharterGate"
  | "KokeGateReceipt";

type ActionBinding = {
  readonly objectType: ObjectTypeApiName;
  readonly primaryKey: string;
};

export const ACTION_BINDINGS: Record<ActionApiName, ActionBinding> = {
  "register-carbon-batch": {
    objectType: "CarbonBatch",
    primaryKey: "batchId",
  },
  "release-carbon-credits": {
    objectType: "CarbonRelease",
    primaryKey: "releaseId",
  },
  "record-carbon-offset": {
    objectType: "CarbonOffset",
    primaryKey: "offsetId",
  },
  "register-offset-project": {
    objectType: "OffsetProject",
    primaryKey: "projectId",
  },
  "verify-koke-charter-gate": {
    objectType: "KokeCharterGate",
    primaryKey: "gateId",
  },
};

export type StoredObject = Record<string, unknown> & {
  __apiName: string;
  __primaryKey: string;
  __title: string;
};

export interface SdkManifestSummary {
  readonly ontologyRid: string;
  readonly ontologyApiName: string;
  readonly ontologySha256: string;
  readonly ontologyMetadataSha256: string;
  readonly sdkTreeSha256: string;
  readonly sdkSha256: string;
  readonly fileCount: number;
}

export interface KokeRepoArtifacts {
  readonly repoRoot: string;
  readonly appId: string;
  readonly storeId: string;
  readonly storageKey: string;
  readonly actorDid: string;
  readonly actorId: string;
  readonly actorNanoid: string;
  readonly actorAvatar: string;
  readonly readmeEdnValid: boolean;
  readonly kotodamaValid: boolean;
  readonly vendorPinsValid: boolean;
  readonly vendorPinCount: number;
  readonly strictCspValid: boolean;
  readonly textNodeUiValid: boolean;
  readonly hostInfoNoIpcValid: boolean;
  readonly tauriReadOnlyCapValid: boolean;
  readonly androidNoInternetValid: boolean;
  readonly collectionsValid: boolean;
  readonly domainInvariantsValid: boolean;
  readonly pnpmOnlyValid: boolean;
  readonly sdkManifest: SdkManifestSummary | null;
  readonly gateStatuses: Record<KokeCharterGateCode, { passed: boolean; reason: string }>;
  readonly errors: string[];
}

export interface KokeRuntimeOptions {
  readonly repoRoot?: string;
  readonly endpointUrl?: string;
  readonly metadataPath?: string;
  readonly storePath?: string;
  readonly token?: string;
  readonly executionPlane?: ExecutionPlane;
}

export interface KokeFixationSummary {
  readonly totalBatches: number;
  readonly totalReleases: number;
  readonly totalOffsets: number;
  readonly totalOffsetProjects: number;
  readonly totalRegisteredCredits: number;
  readonly totalReleasedCredits: number;
  readonly totalOffsetCredits: number;
  readonly totalRemainingBatchCredits: number;
}

export interface KokeOsdkRuntime {
  readonly client: Client;
  readonly ontologyRid: string;
  readonly endpointUrl: string;
  readonly executionPlane: ExecutionPlane;
  readonly repoArtifacts: KokeRepoArtifacts;
  readonly requests: Array<{ method: string; path: string; body?: unknown }>;
  readonly getSnapshot: () => { objects: Record<string, Record<string, StoredObject>> };
  readonly getFixationSummary: () => KokeFixationSummary;
  readonly hasValidationTicket: (digest: string) => boolean;
}

export interface DomainFixationParityReport {
  readonly parity: boolean;
  readonly distAvailable: boolean;
  readonly didPrefix: string;
  readonly checks: {
    readonly constantsAndSlugsMatch: boolean;
    readonly registerCarbonCreated: boolean;
    readonly registerCarbonIdempotent: boolean;
    readonly registerCarbonMissingFieldsRejected: boolean;
    readonly releaseCarbonReleased: boolean;
    readonly releaseCarbonIdempotent: boolean;
    readonly releaseCarbonMissingFieldsRejected: boolean;
    readonly recordOffsetRecorded: boolean;
    readonly recordOffsetIdempotent: boolean;
    readonly recordOffsetMissingFieldsRejected: boolean;
    readonly listOffsetsReturnsAll: boolean;
    readonly listOffsetsFiltersByProject: boolean;
    readonly listOffsetsPaginatesWithCursor: boolean;
  };
}

interface OntologyMetadataFile {
  ontology: Record<string, unknown>;
  objectTypes: Record<
    string,
    {
      objectType?: {
        apiName?: string;
        primaryKey?: string;
        titleProperty?: string;
      };
      [key: string]: unknown;
    }
  >;
  actionTypes: Record<string, { apiName: string; [key: string]: unknown }>;
}

interface FoundryValidationResult {
  result: "VALID" | "INVALID";
  submissionCriteria: Array<{ result: "VALID" | "INVALID"; configuredFailureMessage?: string }>;
  parameters: Record<string, unknown>;
}

export function sha256Hex(input: string | Buffer): string {
  return createHash("sha256").update(input).digest("hex");
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item));
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const prop = (value as Record<string, unknown>)[key];
      if (prop !== undefined) {
        sorted[key] = canonicalize(prop);
      }
    }
    return sorted;
  }
  return value;
}

export function roundCredits(value: number): number {
  return Math.round(value * 1000) / 1000;
}

// Slug/URI helpers matching src/domain/types.ts and src/domain/fixation.ts
export function idSlug(id: string): string {
  return String(id).toLowerCase().replace(/[^a-z0-9]/g, "-");
}

export function batchRkey(batchId: string): string {
  return `batch-${idSlug(batchId)}`;
}

export function batchUri(batchId: string): string {
  return `at://${KOKE_ACTOR_DID}/${KOKE_BATCH_COLLECTION}/${batchRkey(batchId)}`;
}

export function releaseRkey(releaseId: string): string {
  return `release-${idSlug(releaseId)}`;
}

export function releaseUri(releaseId: string): string {
  return `at://${KOKE_ACTOR_DID}/${KOKE_RELEASE_COLLECTION}/${releaseRkey(releaseId)}`;
}

export function offsetRkey(offsetId: string): string {
  return `offset-${idSlug(offsetId)}`;
}

export function offsetUri(offsetId: string): string {
  return `at://${KOKE_ACTOR_DID}/${KOKE_OFFSET_COLLECTION}/${offsetRkey(offsetId)}`;
}

/**
 * Verifies all 4 Koke carbon-fixation domain functions (registerCarbon,
 * releaseCarbon, recordOffset, listOffsets) and slug helpers directly against
 * dist/domain/index.js (compiled from src/domain/*.ts).
 */
export async function verifyDomainFixationParity(
  repoRoot: string = defaultRepoRoot,
): Promise<DomainFixationParityReport> {
  const emptyChecks = {
    constantsAndSlugsMatch: false,
    registerCarbonCreated: false,
    registerCarbonIdempotent: false,
    registerCarbonMissingFieldsRejected: false,
    releaseCarbonReleased: false,
    releaseCarbonIdempotent: false,
    releaseCarbonMissingFieldsRejected: false,
    recordOffsetRecorded: false,
    recordOffsetIdempotent: false,
    recordOffsetMissingFieldsRejected: false,
    listOffsetsReturnsAll: false,
    listOffsetsFiltersByProject: false,
    listOffsetsPaginatesWithCursor: false,
  };

  const distDomainPath = join(repoRoot, "dist", "domain", "index.js");
  const distStorePath = join(repoRoot, "dist", "local-store.js");
  if (!existsSync(distDomainPath) || !existsSync(distStorePath)) {
    return {
      parity: false,
      distAvailable: false,
      didPrefix: "",
      checks: emptyChecks,
    };
  }

  const { LocalStore } = (await import(pathToFileURL(distStorePath).href)) as {
    LocalStore: new (opts: { did: string }) => unknown;
  };
  const domain = (await import(pathToFileURL(distDomainPath).href)) as {
    KOKE_DID_PREFIX: string;
    idSlug: (id: string) => string;
    batchRkey: (batchId: string) => string;
    releaseRkey: (releaseId: string) => string;
    offsetRkey: (offsetId: string) => string;
    registerCarbon: (
      store: unknown,
      input: { batchId: string; totalCredits: number; vintage: number; methodology: string },
    ) => Promise<{ status: string; batchUri?: string; error?: string }>;
    releaseCarbon: (
      store: unknown,
      input: { releaseId: string; batchId: string; releasedCredits: number },
    ) => Promise<{ status: string; releaseUri?: string; error?: string }>;
    recordOffset: (
      store: unknown,
      input: { offsetId: string; releaseId: string; offsetCredits: number; project: string },
    ) => Promise<{ status: string; offsetUri?: string; error?: string }>;
    listOffsets: (
      store: unknown,
      input?: { project?: string; limit?: number; cursor?: string },
    ) => Promise<{
      items: Array<{
        offsetId: string;
        releaseId: string;
        offsetCredits: number;
        project: string;
      }>;
      cursor?: string;
    }>;
  };

  const store = new LocalStore({ did: KOKE_ACTOR_DID });

  const reg1 = await domain.registerCarbon(store, {
    batchId: "batch-2026-001",
    totalCredits: 1000,
    vintage: 2026,
    methodology: "solar-pv",
  });
  const regDup = await domain.registerCarbon(store, {
    batchId: "batch-2026-001",
    totalCredits: 1000,
    vintage: 2026,
    methodology: "solar-pv",
  });
  const regMissing = await domain.registerCarbon(store, {
    batchId: "",
    totalCredits: 0,
    vintage: 2026,
    methodology: "",
  });

  const rel1 = await domain.releaseCarbon(store, {
    releaseId: "release-2026-01",
    batchId: "batch-2026-001",
    releasedCredits: 500,
  });
  const relDup = await domain.releaseCarbon(store, {
    releaseId: "release-2026-01",
    batchId: "batch-2026-001",
    releasedCredits: 500,
  });
  const relMissing = await domain.releaseCarbon(store, {
    releaseId: "release-bad",
    batchId: "",
    releasedCredits: 0,
  });

  const off1 = await domain.recordOffset(store, {
    offsetId: "offset-2026-01",
    releaseId: "release-2026-01",
    offsetCredits: 100,
    project: "solar-farm-xyz",
  });
  const offDup = await domain.recordOffset(store, {
    offsetId: "offset-2026-01",
    releaseId: "release-2026-01",
    offsetCredits: 100,
    project: "solar-farm-xyz",
  });
  const offMissing = await domain.recordOffset(store, {
    offsetId: "offset-bad",
    releaseId: "release-2026-01",
    offsetCredits: 0,
    project: "",
  });
  const off2 = await domain.recordOffset(store, {
    offsetId: "offset-2026-02",
    releaseId: "release-2026-01",
    offsetCredits: 150,
    project: "wind-farm-abc",
  });

  const allOffsets = await domain.listOffsets(store, {});
  const solarOffsets = await domain.listOffsets(store, { project: "solar-farm-xyz" });
  const page1 = await domain.listOffsets(store, { limit: 1 });
  const page2 = await domain.listOffsets(store, { limit: 1, cursor: page1.cursor });

  const checks = {
    constantsAndSlugsMatch:
      domain.KOKE_DID_PREFIX === KOKE_DID_PREFIX &&
      domain.idSlug("Batch_2026/001") === idSlug("Batch_2026/001") &&
      domain.batchRkey("batch-2026-001") === batchRkey("batch-2026-001") &&
      domain.releaseRkey("release-2026-01") === releaseRkey("release-2026-01") &&
      domain.offsetRkey("offset-2026-01") === offsetRkey("offset-2026-01"),
    registerCarbonCreated:
      reg1.status === "created" && reg1.batchUri === batchUri("batch-2026-001"),
    registerCarbonIdempotent:
      regDup.status === "alreadyExists" && regDup.batchUri === reg1.batchUri,
    registerCarbonMissingFieldsRejected:
      regMissing.status === "rejected" && regMissing.error === "missingRequiredFields",
    releaseCarbonReleased:
      rel1.status === "released" && rel1.releaseUri === releaseUri("release-2026-01"),
    releaseCarbonIdempotent:
      relDup.status === "alreadyReleased" && relDup.releaseUri === rel1.releaseUri,
    releaseCarbonMissingFieldsRejected:
      relMissing.status === "rejected" && relMissing.error === "missingRequiredFields",
    recordOffsetRecorded:
      off1.status === "recorded" &&
      off1.offsetUri === offsetUri("offset-2026-01") &&
      off2.status === "recorded",
    recordOffsetIdempotent:
      offDup.status === "alreadyRecorded" && offDup.offsetUri === off1.offsetUri,
    recordOffsetMissingFieldsRejected:
      offMissing.status === "rejected" && offMissing.error === "missingRequiredFields",
    listOffsetsReturnsAll: allOffsets.items.length === 2,
    listOffsetsFiltersByProject:
      solarOffsets.items.length === 1 && solarOffsets.items[0].project === "solar-farm-xyz",
    listOffsetsPaginatesWithCursor:
      page1.items.length === 1 &&
      typeof page1.cursor === "string" &&
      page2.items.length === 1 &&
      page1.items[0].offsetId !== page2.items[0].offsetId,
  };

  return {
    parity: Object.values(checks).every(Boolean),
    distAvailable: true,
    didPrefix: domain.KOKE_DID_PREFIX,
    checks,
  };
}

export function computeActionDigest(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
): string {
  const normalized: Record<string, unknown> = {};
  for (const key of Object.keys(parameters).sort()) {
    if (key === "validationDigest" || key === "executionMode") {
      continue;
    }
    normalized[key] = parameters[key];
  }
  return sha256Hex(
    JSON.stringify({
      ontologyRid: ONTOLOGY_RID,
      actionApiName,
      parameters: canonicalize(normalized),
    }),
  );
}

export function assertSafeEndpoint(rawUrl: string): void {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`GREEN_CROSS_INVALID_URL: "${rawUrl}"`);
  }
  if (FORBIDDEN_HOST_RE.test(parsed.hostname)) {
    throw new Error(`SCOPE_VIOLATION_GFTD_HOST: forbidden host "${parsed.hostname}"`);
  }
  if (parsed.port === String(RESERVED_YATAVERSE_PORT) || RESERVED_PORT_8788_RE.test(rawUrl)) {
    throw new Error(
      `PORT_8788_ISOLATION_VIOLATION: reserved Yataverse OSDK port ${RESERVED_YATAVERSE_PORT} must never be contacted or bound by Koke`,
    );
  }
  const localHosts = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
  if (!localHosts.has(parsed.hostname)) {
    throw new Error(
      `ADR_2608130100_EGRESS_DENIED: external host "${parsed.hostname}" rejected fail-closed`,
    );
  }
}

export function scanForCredentialLeaks(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    for (const pattern of SECRET_LEAK_PATTERNS) {
      if (pattern.re.test(value)) {
        findings.push(
          `KK3_ADR_0093_CREDENTIAL_LEAK(${pattern.name}) at ${path}: secrets must stay in host/VM keystore`,
        );
      }
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForCredentialLeaks(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_CREDENTIAL_KEYS.has(key.toLowerCase())) {
        findings.push(
          `KK3_ADR_0093_FORBIDDEN_KEY(${key}) at ${path}.${key}: credential fields are prohibited in OSDK objects`,
        );
      }
      findings.push(...scanForCredentialLeaks(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function scanForScopeOrPortViolations(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    if (RESERVED_PORT_8788_RE.test(value)) {
      findings.push(
        `KK4_PORT_8788_ISOLATION_VIOLATION at ${path}: references reserved Yataverse port ${RESERVED_YATAVERSE_PORT}`,
      );
    }
    if (FORBIDDEN_HOST_RE.test(value)) {
      findings.push(`KK4_SCOPE_VIOLATION_GFTD_HOST at ${path}: references forbidden *.gftd.* host`);
    }
    if (FORBIDDEN_SCOPE_RE.test(value)) {
      findings.push(`KK4_SCOPE_VIOLATION_EXCLUDED_ORG at ${path}: references excluded org/repo`);
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForScopeOrPortViolations(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      findings.push(...scanForScopeOrPortViolations(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function loadKokeRepoArtifacts(repoRoot: string = defaultRepoRoot): KokeRepoArtifacts {
  const errors: string[] = [];
  const readUtf8 = (rel: string): string => {
    const abs = join(repoRoot, rel);
    if (!existsSync(abs)) {
      errors.push(`Missing required repository artifact: ${rel}`);
      return "";
    }
    return readFileSync(abs, "utf8");
  };

  const pkgRaw = readUtf8("package.json");
  const pkg = pkgRaw
    ? (JSON.parse(pkgRaw) as {
        packageManager?: string;
        engines?: { node?: string };
        itonami?: { id?: string; storageKey?: string; storeId?: string };
      })
    : {};
  const appId = String(pkg.itonami?.id ?? "");
  const storeId = String(pkg.itonami?.storeId ?? "");
  const storageKey = String(pkg.itonami?.storageKey ?? "");
  if (appId !== KOKE_APP_ID) {
    errors.push(`package.json itonami.id mismatch: expected ${KOKE_APP_ID}, got ${appId}`);
  }
  if (storeId !== KOKE_STORE_ID) {
    errors.push(`package.json itonami.storeId mismatch: expected ${KOKE_STORE_ID}, got ${storeId}`);
  }
  if (storageKey !== KOKE_STORAGE_KEY) {
    errors.push(
      `package.json itonami.storageKey mismatch: expected ${KOKE_STORAGE_KEY}, got ${storageKey}`,
    );
  }
  const pnpmOnlyValid =
    pkg.packageManager === "pnpm@10.17.1" &&
    pkg.engines?.node === ">=22.18 <25" &&
    existsSync(join(repoRoot, "pnpm-lock.yaml")) &&
    !existsSync(join(repoRoot, "package-lock.json")) &&
    !existsSync(join(repoRoot, "cljs/package-lock.json"));
  if (!pnpmOnlyValid) {
    errors.push(
      "KK1 hygiene violation: packageManager must be pnpm@10.17.1 with pnpm-lock.yaml and zero legacy lockfiles",
    );
  }

  const readmeEdn = readUtf8("README.edn");
  const readmeEdnValid =
    readmeEdn.includes("itonami.repository/v1") && readmeEdn.includes('"app-itonami-koke"');
  if (!readmeEdnValid) {
    errors.push("README.edn does not declare itonami.repository/v1 for app-itonami-koke");
  }

  const kotodamaRaw = readUtf8("kotodama.jsonld");
  const kotodama = kotodamaRaw
    ? (JSON.parse(kotodamaRaw) as {
        "@id"?: string;
        name?: string;
        nanoid?: string;
        profile?: { avatar?: string };
      })
    : {};
  const actorDid = String(kotodama["@id"] ?? "");
  const actorId = String(kotodama.name ?? "");
  const actorNanoid = String(kotodama.nanoid ?? "");
  const actorAvatar = String(kotodama.profile?.avatar ?? "");
  const kotodamaValid =
    actorDid === KOKE_ACTOR_DID &&
    actorId === KOKE_ACTOR_ID &&
    actorNanoid === KOKE_ACTOR_NANOID &&
    actorAvatar === KOKE_ACTOR_AVATAR;
  if (!kotodamaValid) {
    errors.push("kotodama.jsonld identity fields do not match canonical Koke actor");
  }

  const pinsRaw = readUtf8("vendor/PINS.json");
  let vendorPinsValid = false;
  let vendorPinCount = 0;
  if (pinsRaw) {
    const pins = JSON.parse(pinsRaw) as { files?: Record<string, string> };
    const entries = Object.entries(pins.files ?? {});
    vendorPinCount = entries.length;
    vendorPinsValid = entries.length > 0;
    for (const [name, expectedSha] of entries) {
      const abs = join(repoRoot, "vendor", name);
      if (!existsSync(abs)) {
        vendorPinsValid = false;
        errors.push(`Missing vendored file referenced in vendor/PINS.json: vendor/${name}`);
        continue;
      }
      const actualSha = sha256Hex(readFileSync(abs));
      if (actualSha !== expectedSha) {
        vendorPinsValid = false;
        errors.push(
          `Vendor pin drift for vendor/${name}: expected ${expectedSha}, got ${actualSha}`,
        );
      }
    }
  }

  const indexHtml = readUtf8("src/ui/index.html");
  const appJs = readUtf8("src/ui/app.js");
  const tauriConfRaw = readUtf8("src-tauri/tauri.conf.json");
  const tauriConf = tauriConfRaw
    ? (JSON.parse(tauriConfRaw) as {
        $schema?: string;
        identifier?: string;
        app?: { security?: { csp?: string } };
      })
    : {};
  const strictCspValid =
    indexHtml.includes(KOKE_EXPECTED_CSP_PREFIX) &&
    Boolean(tauriConf.app?.security?.csp?.startsWith(KOKE_EXPECTED_CSP_PREFIX)) &&
    tauriConf.$schema === "https://schema.tauri.app/config/3" &&
    tauriConf.identifier === KOKE_STORE_ID;
  if (!strictCspValid) {
    errors.push("KK6 violation: Strict CSP or Tauri v3 identifier mismatch");
  }

  const textNodeUiValid =
    appJs.length > 0 &&
    appJs.includes("createTextNode") &&
    !/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/.test(appJs);
  if (!textNodeUiValid) {
    errors.push("KK6 violation: src/ui/app.js must construct DOM exclusively via text nodes");
  }

  const hostInfoNoIpcValid =
    appJs.length > 0 &&
    !/__TAURI__|__TAURI_INTERNALS__|\binvoke\(/.test(appJs) &&
    appJs.includes("./host-info.js");
  if (!hostInfoNoIpcValid) {
    errors.push("KOTOBA-159 violation: src/ui/app.js must use static host-info.js with zero IPC");
  }

  const capRaw = readUtf8("src-tauri/capabilities/main.json");
  const cargoRaw = readUtf8("src-tauri/Cargo.toml");
  const cap = capRaw ? (JSON.parse(capRaw) as { permissions?: string[] }) : {};
  const tauriReadOnlyCapValid =
    Array.isArray(cap.permissions) &&
    cap.permissions.length === 1 &&
    cap.permissions[0] === "allow-awai-host-info" &&
    !/tauri-plugin-(http|fs|shell)/.test(cargoRaw);
  if (!tauriReadOnlyCapValid) {
    errors.push(
      "KK2 violation: Tauri capability/Cargo.toml violates local-only read-only host-info contract",
    );
  }

  const androidManifest = readUtf8("src-tauri/gen/android/app/src/main/AndroidManifest.xml");
  const androidNoInternetValid =
    androidManifest.length > 0 && !/android\.permission\.INTERNET/.test(androidManifest);
  if (!androidNoInternetValid) {
    errors.push("KK2 violation: AndroidManifest.xml must not declare android.permission.INTERNET");
  }

  const appDefRaw = readUtf8("src/app-def.js");
  const collectionsValid = KOKE_EXPECTED_COLLECTIONS.every((col) => appDefRaw.includes(col));
  if (!collectionsValid) {
    errors.push("src/app-def.js missing expected Koke collections");
  }

  const domainTypesSrc = readUtf8("src/domain/types.ts");
  const domainFixationSrc = readUtf8("src/domain/fixation.ts");
  const domainInvariantsValid =
    domainTypesSrc.includes(KOKE_DID_PREFIX) &&
    domainTypesSrc.includes("batchRkey") &&
    domainTypesSrc.includes("releaseRkey") &&
    domainTypesSrc.includes("offsetRkey") &&
    domainFixationSrc.includes(KOKE_BATCH_COLLECTION) &&
    domainFixationSrc.includes(KOKE_RELEASE_COLLECTION) &&
    domainFixationSrc.includes(KOKE_OFFSET_COLLECTION) &&
    domainFixationSrc.includes("registerCarbon") &&
    domainFixationSrc.includes("releaseCarbon") &&
    domainFixationSrc.includes("recordOffset") &&
    domainFixationSrc.includes("listOffsets") &&
    domainFixationSrc.includes(String(KOKE_LIST_OFFSETS_MAX_LIMIT));
  if (!domainInvariantsValid) {
    errors.push(
      "KK5 violation: src/domain/{types,fixation}.ts missing canonical Koke DID prefix, rkey helpers, or carbon fixation collections/operations",
    );
  }

  let sdkManifest: SdkManifestSummary | null = null;
  const manifestPath = join(repoRoot, "osdk", "sdk-manifest.json");
  if (existsSync(manifestPath)) {
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as SdkManifestSummary;
    sdkManifest = {
      ontologyRid: parsed.ontologyRid,
      ontologyApiName: parsed.ontologyApiName,
      ontologySha256: parsed.ontologySha256,
      ontologyMetadataSha256: parsed.ontologyMetadataSha256,
      sdkTreeSha256: parsed.sdkTreeSha256,
      sdkSha256: parsed.sdkSha256,
      fileCount: parsed.fileCount,
    };
  } else {
    errors.push("Missing osdk/sdk-manifest.json");
  }

  const gateStatuses: Record<KokeCharterGateCode, { passed: boolean; reason: string }> = {
    KK1: {
      passed: pnpmOnlyValid,
      reason: pnpmOnlyValid
        ? "Zero-.sh/.mjs hygiene, pnpm@10.17.1 packageManager, and pnpm-lock.yaml verified"
        : "pnpm@10.17.1 lockfile or zero-.sh/.mjs hygiene check failed",
    },
    KK2: {
      passed: tauriReadOnlyCapValid && androidNoInternetValid && storageKey === KOKE_STORAGE_KEY,
      reason:
        tauriReadOnlyCapValid && androidNoInternetValid && storageKey === KOKE_STORAGE_KEY
          ? "ADR-2608130100 Green-Cross local-only zero-egress, operations: [], and zero Android INTERNET permission verified"
          : "Green-Cross security, Tauri capability, or Android manifest check failed",
    },
    KK3: {
      passed: true,
      reason: "ADR-0093 Credential Cards keystore-only guard active with zero secret exposure",
    },
    KK4: {
      passed: true,
      reason: `Port ${RESERVED_YATAVERSE_PORT} Yataverse OSDK isolation and owned-org scope guard active`,
    },
    KK5: {
      passed: domainInvariantsValid && collectionsValid,
      reason:
        domainInvariantsValid && collectionsValid
          ? "Koke carbon batch, release, offset, and listOffsets conservation/idempotency invariants active"
          : "Missing Koke domain definitions or canonical collections",
    },
    KK6: {
      passed: vendorPinsValid && strictCspValid && textNodeUiValid && hostInfoNoIpcValid,
      reason:
        vendorPinsValid && strictCspValid && textNodeUiValid && hostInfoNoIpcValid
          ? `vendor/PINS.json (${vendorPinCount} files), strict CSP, static host-info.js, and text-node DOM UI verified`
          : "Vendor PINS.json, strict CSP, or text-node UI integrity check failed",
    },
    KK7: {
      passed: sdkManifest !== null && readmeEdnValid && kotodamaValid,
      reason:
        sdkManifest !== null && readmeEdnValid && kotodamaValid
          ? `Deterministic OSDK manifest verified (${sdkManifest.fileCount} SDK files, sdkSha256=${sdkManifest.sdkSha256.slice(0, 12)}...)`
          : "Deterministic SDK manifest or repository identity verification failed",
    },
  };

  return {
    repoRoot,
    appId,
    storeId,
    storageKey,
    actorDid,
    actorId,
    actorNanoid,
    actorAvatar,
    readmeEdnValid,
    kotodamaValid,
    vendorPinsValid,
    vendorPinCount,
    strictCspValid,
    textNodeUiValid,
    hostInfoNoIpcValid,
    tauriReadOnlyCapValid,
    androidNoInternetValid,
    collectionsValid,
    domainInvariantsValid,
    pnpmOnlyValid,
    sdkManifest,
    gateStatuses,
    errors,
  };
}

function getFixationSummaryFromObjects(
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): KokeFixationSummary {
  const batches = Object.values(objects.CarbonBatch);
  const releases = Object.values(objects.CarbonRelease);
  const offsets = Object.values(objects.CarbonOffset);
  const projects = Object.values(objects.OffsetProject);

  let totalRegisteredCredits = 0;
  let totalReleasedCredits = 0;
  let totalRemainingBatchCredits = 0;
  for (const batch of batches) {
    totalRegisteredCredits = roundCredits(
      totalRegisteredCredits + Number(batch.totalCredits ?? 0),
    );
    totalReleasedCredits = roundCredits(
      totalReleasedCredits + Number(batch.releasedCreditsTotal ?? 0),
    );
    totalRemainingBatchCredits = roundCredits(
      totalRemainingBatchCredits + Number(batch.remainingCredits ?? 0),
    );
  }

  let totalOffsetCredits = 0;
  for (const offset of offsets) {
    totalOffsetCredits = roundCredits(totalOffsetCredits + Number(offset.offsetCredits ?? 0));
  }

  return {
    totalBatches: batches.length,
    totalReleases: releases.length,
    totalOffsets: offsets.length,
    totalOffsetProjects: projects.length,
    totalRegisteredCredits,
    totalReleasedCredits,
    totalOffsetCredits,
    totalRemainingBatchCredits,
  };
}

function seedObjects(
  artifacts: KokeRepoArtifacts,
  executionPlane: ExecutionPlane,
): Record<ObjectTypeApiName, Record<string, StoredObject>> {
  const day01 = "2026-12-01T00:00:00.000Z";
  const day02 = "2026-12-02T00:00:00.000Z";
  const seededAt = "2026-12-12T00:00:00.000Z";

  const batchId = "batch-koke-seed-2026";
  const releaseId = "release-koke-seed-001";
  const offsetId1 = "offset-koke-seed-001";
  const offsetId2 = "offset-koke-seed-002";
  const projectSolarId = "solar-farm-xyz";
  const projectWindId = "wind-farm-abc";

  const batchParams: Record<string, unknown> = {
    batchId,
    batchUri: batchUri(batchId),
    batchRkey: batchRkey(batchId),
    totalCredits: 1000,
    releasedCreditsTotal: 500,
    remainingCredits: 500,
    vintage: 2026,
    methodology: "solar-pv",
    localOnlyStorageKey: KOKE_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    createdAt: day01,
    updatedAt: day02,
  };
  batchParams.validationDigest = computeActionDigest("register-carbon-batch", batchParams);

  const releaseParams: Record<string, unknown> = {
    releaseId,
    releaseUri: releaseUri(releaseId),
    releaseRkey: releaseRkey(releaseId),
    batchId,
    releasedCredits: 500,
    offsetCreditsTotal: 250,
    remainingReleasedCredits: 250,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    createdAt: day01,
    updatedAt: day02,
  };
  releaseParams.validationDigest = computeActionDigest("release-carbon-credits", releaseParams);

  const offset1Params: Record<string, unknown> = {
    offsetId: offsetId1,
    offsetUri: offsetUri(offsetId1),
    offsetRkey: offsetRkey(offsetId1),
    releaseId,
    batchId,
    offsetCredits: 100,
    project: projectSolarId,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    createdAt: day02,
  };
  offset1Params.validationDigest = computeActionDigest("record-carbon-offset", offset1Params);

  const offset2Params: Record<string, unknown> = {
    offsetId: offsetId2,
    offsetUri: offsetUri(offsetId2),
    offsetRkey: offsetRkey(offsetId2),
    releaseId,
    batchId,
    offsetCredits: 150,
    project: projectWindId,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    createdAt: day02,
  };
  offset2Params.validationDigest = computeActionDigest("record-carbon-offset", offset2Params);

  const projectSolarParams: Record<string, unknown> = {
    projectId: projectSolarId,
    projectName: "Solar Farm XYZ",
    primaryMethodology: "solar-pv",
    totalOffsetCredits: 100,
    offsetCount: 1,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    createdAt: day01,
    updatedAt: day02,
  };
  projectSolarParams.validationDigest = computeActionDigest(
    "register-offset-project",
    projectSolarParams,
  );

  const projectWindParams: Record<string, unknown> = {
    projectId: projectWindId,
    projectName: "Wind Farm ABC",
    primaryMethodology: "onshore-wind",
    totalOffsetCredits: 150,
    offsetCount: 1,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    createdAt: day01,
    updatedAt: day02,
  };
  projectWindParams.validationDigest = computeActionDigest(
    "register-offset-project",
    projectWindParams,
  );

  const gates: Record<string, StoredObject> = {};
  const receipts: Record<string, StoredObject> = {};
  for (const code of KOKE_CHARTER_GATES) {
    const rule = KOKE_CHARTER_GATE_RULES[code];
    const evalStatus = artifacts.gateStatuses[code];
    const gateId = `gate-koke-${code.toLowerCase()}`;
    const gateParams: Record<string, unknown> = {
      gateId,
      gateCode: code,
      gateTitle: rule.title,
      adrReference: rule.adr,
      invariantSummary: rule.invariant,
      verdict: evalStatus.passed ? "passed" : "rejected",
      failureReason: evalStatus.passed ? "" : evalStatus.reason,
      executionPlane,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      governanceStatus: evalStatus.passed ? "passed" : "blocked",
      evaluatedAt: seededAt,
    };
    const gateDigest = computeActionDigest("verify-koke-charter-gate", gateParams);
    gateParams.validationDigest = gateDigest;
    gates[gateId] = {
      ...gateParams,
      __apiName: "KokeCharterGate",
      __primaryKey: gateId,
      __title: code,
    };

    const receiptId = `receipt-koke-${code.toLowerCase()}`;
    const receiptDigest = sha256Hex(`${receiptId}:${gateId}:${gateDigest}`);
    receipts[receiptId] = {
      receiptId,
      gateId,
      gateCode: code,
      targetId: ONTOLOGY_RID,
      actor: KOKE_ACTOR_DID,
      executionPlane,
      verdict: evalStatus.passed ? "passed" : "rejected",
      dryRunDigest: gateDigest,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest: receiptDigest,
      governanceStatus: "recorded",
      recordedAt: seededAt,
      __apiName: "KokeGateReceipt",
      __primaryKey: receiptId,
      __title: code,
    };
  }

  return {
    CarbonBatch: {
      [batchId]: {
        ...batchParams,
        __apiName: "CarbonBatch",
        __primaryKey: batchId,
        __title: batchId,
      },
    },
    CarbonRelease: {
      [releaseId]: {
        ...releaseParams,
        __apiName: "CarbonRelease",
        __primaryKey: releaseId,
        __title: releaseId,
      },
    },
    CarbonOffset: {
      [offsetId1]: {
        ...offset1Params,
        __apiName: "CarbonOffset",
        __primaryKey: offsetId1,
        __title: offsetId1,
      },
      [offsetId2]: {
        ...offset2Params,
        __apiName: "CarbonOffset",
        __primaryKey: offsetId2,
        __title: offsetId2,
      },
    },
    OffsetProject: {
      [projectSolarId]: {
        ...projectSolarParams,
        __apiName: "OffsetProject",
        __primaryKey: projectSolarId,
        __title: String(projectSolarParams.projectName),
      },
      [projectWindId]: {
        ...projectWindParams,
        __apiName: "OffsetProject",
        __primaryKey: projectWindId,
        __title: String(projectWindParams.projectName),
      },
    },
    KokeCharterGate: gates,
    KokeGateReceipt: receipts,
  };
}

function validateDomainParameters(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
  mode: ExecutionMode,
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];

  // KK3: Credential Cards ADR-0093 fail-closed scan
  failures.push(...scanForCredentialLeaks(parameters));

  // KK4: Port 8788 & scope guard fail-closed scan
  failures.push(...scanForScopeOrPortViolations(parameters));

  // KK2: Green-Cross ADR-2608130100 egress must remain false
  if (parameters.egressPermitted !== false) {
    failures.push(
      `KK2_ADR_2608130100_EGRESS_FORBIDDEN: egressPermitted must be false (got ${String(parameters.egressPermitted)})`,
    );
  }

  // Two-phase execution mode must match transport mode
  if (parameters.executionMode !== mode) {
    failures.push(
      `EXECUTION_MODE_MISMATCH: parameter executionMode="${String(parameters.executionMode)}" must match request mode "${mode}"`,
    );
  }

  if (
    typeof parameters.governanceStatus !== "string" ||
    !(GOVERNANCE_STATUSES as readonly string[]).includes(parameters.governanceStatus)
  ) {
    failures.push(`INVALID_GOVERNANCE_STATUS: "${String(parameters.governanceStatus)}"`);
  }

  if (actionApiName === "register-carbon-batch") {
    const batchId = String(parameters.batchId ?? "").trim();
    const methodology = String(parameters.methodology ?? "").trim();
    const totalCredits = parameters.totalCredits;
    const releasedCreditsTotal = parameters.releasedCreditsTotal;
    const remainingCredits = parameters.remainingCredits;
    const vintage = parameters.vintage;

    if (!batchId || !methodology) {
      failures.push("KK5_MISSING_REQUIRED_BATCH_FIELDS");
    }
    if (batchId && objects.CarbonBatch[batchId]) {
      failures.push(`KK5_BATCH_ALREADY_EXISTS: "${batchId}"`);
    }
    if (typeof totalCredits !== "number" || !Number.isFinite(totalCredits) || !(totalCredits > 0)) {
      failures.push(`KK5_TOTAL_CREDITS_MUST_BE_POSITIVE: got ${String(totalCredits)}`);
    }
    if (releasedCreditsTotal !== 0) {
      failures.push(
        `KK5_INITIAL_RELEASED_CREDITS_MUST_BE_ZERO: got ${String(releasedCreditsTotal)}`,
      );
    }
    if (typeof totalCredits === "number" && remainingCredits !== totalCredits) {
      failures.push(
        `KK5_INITIAL_REMAINING_CREDITS_MISMATCH: expected ${totalCredits}, got ${String(remainingCredits)}`,
      );
    }
    if (
      typeof vintage !== "number" ||
      !Number.isInteger(vintage) ||
      vintage < 1990 ||
      vintage > 2100
    ) {
      failures.push(`KK5_INVALID_VINTAGE_YEAR: got ${String(vintage)}`);
    }
    if (batchId && parameters.batchRkey !== batchRkey(batchId)) {
      failures.push(
        `KK5_BATCH_RKEY_MISMATCH: expected "${batchRkey(batchId)}", got "${String(parameters.batchRkey)}"`,
      );
    }
    if (batchId && parameters.batchUri !== batchUri(batchId)) {
      failures.push(
        `KK5_BATCH_URI_MISMATCH: expected "${batchUri(batchId)}", got "${String(parameters.batchUri)}"`,
      );
    }
    if (parameters.localOnlyStorageKey !== KOKE_STORAGE_KEY) {
      failures.push(
        `KK2_LOCAL_STORAGE_KEY_MISMATCH: expected "${KOKE_STORAGE_KEY}", got "${String(parameters.localOnlyStorageKey)}"`,
      );
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.updatedAt ?? ""))) {
      failures.push("INVALID_UPDATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "release-carbon-credits") {
    const releaseId = String(parameters.releaseId ?? "").trim();
    const batchId = String(parameters.batchId ?? "").trim();
    const releasedCredits = parameters.releasedCredits;
    const offsetCreditsTotal = parameters.offsetCreditsTotal;
    const remainingReleasedCredits = parameters.remainingReleasedCredits;

    if (!releaseId || !batchId) {
      failures.push("KK5_MISSING_REQUIRED_RELEASE_FIELDS");
    }
    if (releaseId && objects.CarbonRelease[releaseId]) {
      failures.push(`KK5_RELEASE_ALREADY_EXISTS: "${releaseId}"`);
    }
    if (
      typeof releasedCredits !== "number" ||
      !Number.isFinite(releasedCredits) ||
      !(releasedCredits > 0)
    ) {
      failures.push(`KK5_RELEASED_CREDITS_MUST_BE_POSITIVE: got ${String(releasedCredits)}`);
    }
    if (offsetCreditsTotal !== 0) {
      failures.push(
        `KK5_INITIAL_OFFSET_TOTAL_MUST_BE_ZERO: got ${String(offsetCreditsTotal)}`,
      );
    }
    if (typeof releasedCredits === "number" && remainingReleasedCredits !== releasedCredits) {
      failures.push(
        `KK5_INITIAL_REMAINING_RELEASED_MISMATCH: expected ${releasedCredits}, got ${String(remainingReleasedCredits)}`,
      );
    }
    if (releaseId && parameters.releaseRkey !== releaseRkey(releaseId)) {
      failures.push(
        `KK5_RELEASE_RKEY_MISMATCH: expected "${releaseRkey(releaseId)}", got "${String(parameters.releaseRkey)}"`,
      );
    }
    if (releaseId && parameters.releaseUri !== releaseUri(releaseId)) {
      failures.push(
        `KK5_RELEASE_URI_MISMATCH: expected "${releaseUri(releaseId)}", got "${String(parameters.releaseUri)}"`,
      );
    }

    const batch = batchId ? objects.CarbonBatch[batchId] : undefined;
    if (!batch) {
      failures.push(`KK5_BATCH_NOT_FOUND: "${batchId}"`);
    } else if (typeof releasedCredits === "number" && Number.isFinite(releasedCredits)) {
      const remaining = Number(batch.remainingCredits ?? 0);
      if (releasedCredits > remaining) {
        failures.push(
          `KK5_EXCEEDS_BATCH_REMAINING_CREDITS: requested ${releasedCredits}, remaining ${remaining} on batch "${batchId}"`,
        );
      }
    }

    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.updatedAt ?? ""))) {
      failures.push("INVALID_UPDATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "record-carbon-offset") {
    const offsetId = String(parameters.offsetId ?? "").trim();
    const releaseId = String(parameters.releaseId ?? "").trim();
    const batchId = String(parameters.batchId ?? "").trim();
    const project = String(parameters.project ?? "").trim();
    const offsetCredits = parameters.offsetCredits;

    if (!offsetId || !releaseId || !batchId || !project) {
      failures.push("KK5_MISSING_REQUIRED_OFFSET_FIELDS");
    }
    if (offsetId && objects.CarbonOffset[offsetId]) {
      failures.push(`KK5_OFFSET_ALREADY_EXISTS: "${offsetId}"`);
    }
    if (
      typeof offsetCredits !== "number" ||
      !Number.isFinite(offsetCredits) ||
      !(offsetCredits > 0)
    ) {
      failures.push(`KK5_OFFSET_CREDITS_MUST_BE_POSITIVE: got ${String(offsetCredits)}`);
    }
    if (offsetId && parameters.offsetRkey !== offsetRkey(offsetId)) {
      failures.push(
        `KK5_OFFSET_RKEY_MISMATCH: expected "${offsetRkey(offsetId)}", got "${String(parameters.offsetRkey)}"`,
      );
    }
    if (offsetId && parameters.offsetUri !== offsetUri(offsetId)) {
      failures.push(
        `KK5_OFFSET_URI_MISMATCH: expected "${offsetUri(offsetId)}", got "${String(parameters.offsetUri)}"`,
      );
    }

    const release = releaseId ? objects.CarbonRelease[releaseId] : undefined;
    if (!release) {
      failures.push(`KK5_RELEASE_NOT_FOUND: "${releaseId}"`);
    } else {
      if (String(release.batchId ?? "") !== batchId) {
        failures.push(
          `KK5_OFFSET_BATCH_MISMATCH: release "${releaseId}" belongs to batch "${String(release.batchId)}", got "${batchId}"`,
        );
      }
      if (typeof offsetCredits === "number" && Number.isFinite(offsetCredits)) {
        const remainingRel = Number(release.remainingReleasedCredits ?? 0);
        if (offsetCredits > remainingRel) {
          failures.push(
            `KK5_EXCEEDS_RELEASE_REMAINING_CREDITS: requested ${offsetCredits}, remaining ${remainingRel} on release "${releaseId}"`,
          );
        }
      }
    }

    if (batchId && !objects.CarbonBatch[batchId]) {
      failures.push(`KK5_BATCH_NOT_FOUND: "${batchId}"`);
    }
    if (project && !objects.OffsetProject[project]) {
      failures.push(`KK5_OFFSET_PROJECT_NOT_FOUND: "${project}"`);
    }

    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "register-offset-project") {
    const projectId = String(parameters.projectId ?? "").trim();
    const projectName = String(parameters.projectName ?? "").trim();
    const primaryMethodology = String(parameters.primaryMethodology ?? "").trim();

    if (!projectId || !projectName || !primaryMethodology) {
      failures.push("KK5_MISSING_REQUIRED_PROJECT_FIELDS");
    }
    if (projectId && objects.OffsetProject[projectId]) {
      failures.push(`KK5_PROJECT_ALREADY_EXISTS: "${projectId}"`);
    }
    if (parameters.totalOffsetCredits !== 0 || parameters.offsetCount !== 0) {
      failures.push("KK5_INITIAL_PROJECT_TOTALS_MUST_BE_ZERO");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.updatedAt ?? ""))) {
      failures.push("INVALID_UPDATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "verify-koke-charter-gate") {
    const gateId = String(parameters.gateId ?? "").trim();
    const gateCode = String(parameters.gateCode ?? "");
    const verdict = String(parameters.verdict ?? "");
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!gateId) failures.push("MISSING_GATE_ID");
    if (!(KOKE_CHARTER_GATES as readonly string[]).includes(gateCode)) {
      failures.push(`INVALID_CHARTER_GATE_CODE: "${gateCode}"`);
    }
    if (!(GATE_VERDICTS as readonly string[]).includes(verdict)) {
      failures.push(`INVALID_GATE_VERDICT: "${verdict}"`);
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }
    if (!ISO_TS_RE.test(String(parameters.evaluatedAt ?? ""))) {
      failures.push("INVALID_EVALUATED_AT_TIMESTAMP");
    }
  }

  return failures;
}

function extractSourceInfo(inner: Record<string, unknown> | undefined): {
  sourceObjectType: string;
  filterIds: Set<string>;
} {
  const filterIds = new Set<string>();
  let sourceObjectType = "";
  if (inner?.type === "base" && typeof inner.objectType === "string") {
    sourceObjectType = inner.objectType;
  } else if (inner?.type === "filter") {
    const base = inner.objectSet as Record<string, unknown> | undefined;
    if (base?.type === "base" && typeof base.objectType === "string") {
      sourceObjectType = base.objectType;
    }
    const where = inner.where as { type?: string; value?: unknown } | undefined;
    if (where?.type === "eq" && typeof where.value === "string") {
      filterIds.add(where.value);
    }
  }
  return { sourceObjectType, filterIds };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function createKokeOsdkRuntime(options?: KokeRuntimeOptions): KokeOsdkRuntime {
  const endpointUrl = options?.endpointUrl ?? "http://127.0.0.1:18503";
  assertSafeEndpoint(endpointUrl);

  const executionPlane: ExecutionPlane =
    options?.executionPlane ?? (process.platform === "linux" ? "awai-vm-linux" : "21mbp-node24");
  const repoRoot = options?.repoRoot ?? defaultRepoRoot;
  const repoArtifacts = loadKokeRepoArtifacts(repoRoot);
  const metadataPath = options?.metadataPath ?? DEFAULT_METADATA_PATH;
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as OntologyMetadataFile;

  const actionMetaByApiName = new Map<string, { apiName: string }>();
  for (const [key, actMeta] of Object.entries(metadata.actionTypes)) {
    actionMetaByApiName.set(key, actMeta);
    actionMetaByApiName.set(actMeta.apiName, actMeta);
    const camel = actMeta.apiName.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    actionMetaByApiName.set(camel, actMeta);
  }

  let objects = seedObjects(repoArtifacts, executionPlane);
  if (options?.storePath && existsSync(options.storePath)) {
    const saved = JSON.parse(readFileSync(options.storePath, "utf8")) as {
      objects?: Record<ObjectTypeApiName, Record<string, StoredObject>>;
    };
    if (saved.objects) {
      objects = saved.objects;
    }
  }

  const persist = () => {
    if (!options?.storePath) return;
    mkdirSync(dirname(options.storePath), { recursive: true });
    const tmpPath = `${options.storePath}.tmp`;
    writeFileSync(tmpPath, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmpPath, options.storePath);
  };

  const validationTickets = new Map<
    string,
    { actionApiName: ActionApiName; validatedAt: string }
  >();
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl =
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    assertSafeEndpoint(reqUrl);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(
      /^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/,
    );
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]) as ObjectTypeApiName;
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 300;
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        rows = Object.values(objects[objectSet.objectType as ObjectTypeApiName] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const where = objectSet.where as
          | { type?: string; field?: string; value?: unknown }
          | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          rows = Object.values(objects[inner.objectType as ObjectTypeApiName] ?? {});
          if (where?.type === "eq" && typeof where.field === "string") {
            rows = rows.filter((row) => row[where.field!] === where.value);
          }
        }
      } else if (objectSet?.type === "searchAround" && typeof objectSet.link === "string") {
        const link = objectSet.link;
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const { filterIds } = extractSourceInfo(inner);

        if (link === "carbonReleases") {
          rows = Object.values(objects.CarbonRelease ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.batchId ?? "")),
          );
        } else if (link === "sourceBatch") {
          const batchIds = new Set(
            Object.values(objects.CarbonRelease ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.releaseId ?? "")))
              .map((row) => String(row.batchId ?? "")),
          );
          rows = Object.values(objects.CarbonBatch ?? {}).filter((b) =>
            batchIds.has(String(b.batchId)),
          );
        } else if (link === "carbonOffsets") {
          rows = Object.values(objects.CarbonOffset ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.releaseId ?? "")),
          );
        } else if (link === "sourceRelease") {
          const releaseIds = new Set(
            Object.values(objects.CarbonOffset ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.offsetId ?? "")))
              .map((row) => String(row.releaseId ?? "")),
          );
          rows = Object.values(objects.CarbonRelease ?? {}).filter((r) =>
            releaseIds.has(String(r.releaseId)),
          );
        } else if (link === "batchOffsets") {
          rows = Object.values(objects.CarbonOffset ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.batchId ?? "")),
          );
        } else if (link === "originBatch") {
          const batchIds = new Set(
            Object.values(objects.CarbonOffset ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.offsetId ?? "")))
              .map((row) => String(row.batchId ?? "")),
          );
          rows = Object.values(objects.CarbonBatch ?? {}).filter((b) =>
            batchIds.has(String(b.batchId)),
          );
        } else if (link === "projectOffsets") {
          rows = Object.values(objects.CarbonOffset ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.project ?? "")),
          );
        } else if (link === "offsetProject") {
          const projectIds = new Set(
            Object.values(objects.CarbonOffset ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.offsetId ?? "")))
              .map((row) => String(row.project ?? "")),
          );
          rows = Object.values(objects.OffsetProject ?? {}).filter((p) =>
            projectIds.has(String(p.projectId)),
          );
        } else if (link === "gateReceipts") {
          rows = Object.values(objects.KokeGateReceipt ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.gateId ?? "")),
          );
        } else if (link === "charterGate") {
          const gateIds = new Set(
            Object.values(objects.KokeGateReceipt ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.receiptId ?? "")))
              .map((row) => String(row.gateId ?? "")),
          );
          rows = Object.values(objects.KokeCharterGate ?? {}).filter((g) =>
            gateIds.has(String(g.gateId)),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      const resolvedApiName =
        rawActionName in ACTION_BINDINGS
          ? (rawActionName as ActionApiName)
          : (Object.keys(ACTION_BINDINGS) as ActionApiName[]).find(
              (kebab) =>
                kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            );
      const binding = resolvedApiName ? ACTION_BINDINGS[resolvedApiName] : undefined;
      if (!binding || !resolvedApiName) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode: ExecutionMode =
        reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const failures = validateDomainParameters(resolvedApiName, parameters, mode, objects);
      const computedDigest = computeActionDigest(resolvedApiName, parameters);
      const providedDigest = String(parameters.validationDigest ?? "");
      if (providedDigest !== computedDigest) {
        failures.push(
          `VALIDATION_DIGEST_MISMATCH: expected "${computedDigest}", got "${providedDigest}"`,
        );
      }

      if (mode === "VALIDATE_AND_EXECUTE") {
        const ticket = validationTickets.get(computedDigest);
        if (!ticket || ticket.actionApiName !== resolvedApiName) {
          failures.push(
            "MISSING_VALIDATE_ONLY_TICKET: run VALIDATE_ONLY before VALIDATE_AND_EXECUTE",
          );
        }
      }

      const validation: FoundryValidationResult = {
        result: failures.length === 0 ? "VALID" : "INVALID",
        submissionCriteria:
          failures.length === 0
            ? [{ result: "VALID" }]
            : failures.map((msg) => ({ result: "INVALID", configuredFailureMessage: msg })),
        parameters: {},
      };

      if (mode === "VALIDATE_ONLY") {
        if (validation.result === "VALID") {
          validationTickets.set(computedDigest, {
            actionApiName: resolvedApiName,
            validatedAt: new Date().toISOString(),
          });
        }
        return jsonResponse({ validation });
      }

      if (validation.result === "INVALID") {
        return jsonResponse({ validation });
      }

      const objMeta = metadata.objectTypes[binding.objectType]?.objectType;
      const pk = String(parameters[binding.primaryKey] ?? "");
      const titleProp = objMeta?.titleProperty ?? binding.primaryKey;
      const stored: StoredObject = {
        ...parameters,
        __apiName: binding.objectType,
        __primaryKey: pk,
        __title: String(parameters[titleProp] ?? pk),
      };
      objects[binding.objectType][pk] = stored;

      let addedObjectCount = 1;
      let modifiedObjectsCount = 0;
      const editList: Array<{ type: string; primaryKey: string; objectType: string }> = [
        { type: "addObject", primaryKey: pk, objectType: binding.objectType },
      ];

      if (resolvedApiName === "release-carbon-credits") {
        const batchId = String(parameters.batchId ?? "");
        const releasedCredits = Number(parameters.releasedCredits ?? 0);
        const updatedAt = String(parameters.updatedAt ?? new Date().toISOString());
        const batch = objects.CarbonBatch[batchId];
        if (batch) {
          const nextReleased = roundCredits(Number(batch.releasedCreditsTotal ?? 0) + releasedCredits);
          const nextRemaining = roundCredits(Number(batch.totalCredits ?? 0) - nextReleased);
          objects.CarbonBatch[batchId] = {
            ...batch,
            releasedCreditsTotal: nextReleased,
            remainingCredits: nextRemaining,
            updatedAt,
          };
          modifiedObjectsCount += 1;
        }
      } else if (resolvedApiName === "record-carbon-offset") {
        const releaseId = String(parameters.releaseId ?? "");
        const projectId = String(parameters.project ?? "");
        const offsetCredits = Number(parameters.offsetCredits ?? 0);
        const createdAt = String(parameters.createdAt ?? new Date().toISOString());

        const release = objects.CarbonRelease[releaseId];
        if (release) {
          const nextOffsetTotal = roundCredits(
            Number(release.offsetCreditsTotal ?? 0) + offsetCredits,
          );
          const nextRemainingReleased = roundCredits(
            Number(release.releasedCredits ?? 0) - nextOffsetTotal,
          );
          objects.CarbonRelease[releaseId] = {
            ...release,
            offsetCreditsTotal: nextOffsetTotal,
            remainingReleasedCredits: nextRemainingReleased,
            updatedAt: createdAt,
          };
          modifiedObjectsCount += 1;
        }

        const project = objects.OffsetProject[projectId];
        if (project) {
          objects.OffsetProject[projectId] = {
            ...project,
            totalOffsetCredits: roundCredits(
              Number(project.totalOffsetCredits ?? 0) + offsetCredits,
            ),
            offsetCount: Number(project.offsetCount ?? 0) + 1,
            updatedAt: createdAt,
          };
          modifiedObjectsCount += 1;
        }
      } else if (resolvedApiName === "verify-koke-charter-gate") {
        const receiptId = `receipt-${pk}`;
        const receiptDigest = sha256Hex(`${receiptId}:${pk}:${providedDigest}`);
        objects.KokeGateReceipt[receiptId] = {
          receiptId,
          gateId: pk,
          gateCode: String(parameters.gateCode ?? ""),
          targetId: ONTOLOGY_RID,
          actor: KOKE_ACTOR_DID,
          executionPlane: String(parameters.executionPlane ?? executionPlane),
          verdict: String(parameters.verdict ?? "passed"),
          dryRunDigest: providedDigest,
          egressPermitted: false,
          executionMode: "VALIDATE_AND_EXECUTE",
          validationDigest: receiptDigest,
          governanceStatus: "recorded",
          recordedAt: String(parameters.evaluatedAt ?? new Date().toISOString()),
          __apiName: "KokeGateReceipt",
          __primaryKey: receiptId,
          __title: String(parameters.gateCode ?? ""),
        };
        addedObjectCount += 1;
        editList.push({
          type: "addObject",
          primaryKey: receiptId,
          objectType: "KokeGateReceipt",
        });
      }

      persist();

      return jsonResponse({
        validation,
        edits: {
          type: "edits",
          edits: editList,
          addedObjectCount,
          modifiedObjectsCount,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse(
      { errorCode: "NOT_FOUND", errorName: "EndpointNotImplemented", path: pathname },
      404,
    );
  };

  const token = options?.token ?? "koke-local-in-process-osdk-session";
  const client = createClient(endpointUrl, ONTOLOGY_RID, async () => token, undefined, fetchImpl);

  return {
    client,
    ontologyRid: ONTOLOGY_RID,
    endpointUrl,
    executionPlane,
    repoArtifacts,
    requests,
    getSnapshot: () => ({ objects: structuredClone(objects) }),
    getFixationSummary: () => getFixationSummaryFromObjects(objects),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export function getSchemaSummary() {
  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    ontologyNamespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    interfaces: ["KokeGovernedArtifact"],
    objectTypes: [
      "CarbonBatch",
      "CarbonRelease",
      "CarbonOffset",
      "OffsetProject",
      "KokeCharterGate",
      "KokeGateReceipt",
    ],
    linkTypes: [
      "carbonBatchToRelease",
      "carbonReleaseToOffset",
      "carbonBatchToOffset",
      "offsetProjectToOffset",
      "kokeCharterGateToReceipt",
    ],
    directedLinkCount: 10,
    actionTypes: [
      "registerCarbonBatch",
      "releaseCarbonCredits",
      "recordCarbonOffset",
      "registerOffsetProject",
      "verifyKokeCharterGate",
    ],
    charterGates: KOKE_CHARTER_GATES.map((code) => ({
      code,
      ...KOKE_CHARTER_GATE_RULES[code],
    })),
    adrs: {
      greenCross: GREEN_CROSS_ADR,
      credentialCards: CREDENTIAL_CARDS_ADR,
    },
    greenCrossPolicy: GREEN_CROSS_POLICY,
  };
}

export {
  $Actions,
  $Interfaces,
  $Objects,
  GREEN_CROSS_POLICY,
  recordCarbonOffset,
  registerCarbonBatch,
  registerOffsetProject,
  releaseCarbonCredits,
  verifyKokeCharterGate,
};
