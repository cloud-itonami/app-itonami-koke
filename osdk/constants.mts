export const REPO_FULL_NAME = "cloud-itonami/app-itonami-koke" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-koke-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.koke" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiKoke" as const;
export const ONTOLOGY_DISPLAY_NAME = "Koke Carbon Fixation & Offset Ontology" as const;

export const KOKE_ACTOR_DID = "did:web:koke.itonami.cloud" as const;
export const KOKE_DID_PREFIX = "did:web:koke.itonami.cloud:" as const;
export const KOKE_ACTOR_ID = "koke" as const;
export const KOKE_ACTOR_NANOID = "k0k3m001" as const;
export const KOKE_ACTOR_AVATAR = "苔" as const;
export const KOKE_APP_ID = "cloud.itonami.koke" as const;
export const KOKE_STORE_ID = "network.itonami.koke" as const;
export const KOKE_STORAGE_KEY = "itonami.koke.v1" as const;

export const KOKE_BATCH_COLLECTION = "cloud.itonami.koke.batch" as const;
export const KOKE_RELEASE_COLLECTION = "cloud.itonami.koke.release" as const;
export const KOKE_OFFSET_COLLECTION = "cloud.itonami.koke.offset" as const;

export const KOKE_LIST_OFFSETS_DEFAULT_LIMIT = 50 as const;
export const KOKE_LIST_OFFSETS_MAX_LIMIT = 100 as const;

export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const GREEN_CROSS_POLICY = {
  adr: GREEN_CROSS_ADR,
  credentialCardsAdr: CREDENTIAL_CARDS_ADR,
  failClosed: true,
  egressPermittedByDefault: false,
  zeroUnreviewedFallback: true,
  credentialStoragePlane: "host-or-vm-keystore-only",
  credentialsNeverInPromptsOrLogs: true,
  reservedYataversePort: RESERVED_YATAVERSE_PORT,
  port8788Touched: false,
  allowedOrgs: ["kotoba-lang", "com-junkawasaki", "cloud-itonami", "network-awai"] as const,
  excludedOrgs: ["mithril-lang"] as const,
  excludedRepos: ["kotoba-lang/hikari-baito-ludo"] as const,
} as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const EXECUTION_PLANES = ["awai-vm-linux", "21mbp-node24"] as const;
export type ExecutionPlane = (typeof EXECUTION_PLANES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const GATE_VERDICTS = ["passed", "rejected"] as const;
export type GateVerdict = (typeof GATE_VERDICTS)[number];

export const KOKE_CHARTER_GATES = ["KK1", "KK2", "KK3", "KK4", "KK5", "KK6", "KK7"] as const;
export type KokeCharterGateCode = (typeof KOKE_CHARTER_GATES)[number];

export const KOKE_CHARTER_GATE_RULES: Record<
  KokeCharterGateCode,
  {
    readonly title: string;
    readonly adr: string;
    readonly invariant: string;
  }
> = {
  KK1: {
    title: "Zero-.sh/.mjs & pnpm@10.17.1 Lockfile Hygiene",
    adr: "AWAI-4352",
    invariant:
      "Zero tracked .sh or .mjs files, zero legacy npm/yarn/bun lockfiles, packageManager pinned to pnpm@10.17.1, pnpm-lock.yaml present, and osdk/sdk/dist excluded from version control.",
  },
  KK2: {
    title: "Green-Cross Security Local-Only Zero-Egress Boundary",
    adr: GREEN_CROSS_ADR,
    invariant:
      "Fail-closed ADR-2608130100 policy: egressPermitted=false, descriptor operations: [] and workers: [], localStorage storageKey itonami.koke.v1, read-only allow-awai-host-info capability, and zero Android INTERNET permission.",
  },
  KK3: {
    title: "Credential Cards Keystore Isolation",
    adr: CREDENTIAL_CARDS_ADR,
    invariant:
      "ADR-0093 keystore-only policy: secrets, tokens, private keys, and passphrases never appear in OSDK objects, action parameters, prompts, or receipts.",
  },
  KK4: {
    title: "Port 8788 Yataverse OSDK Server Isolation",
    adr: "AWAI-4352",
    invariant:
      "Reserved Yataverse OSDK port 8788 is never contacted or bound (port8788Touched=false), and *.gftd.* hosts and excluded orgs/repos fail closed.",
  },
  KK5: {
    title: "Carbon Batch, Release & Offset Conservation Invariants",
    adr: "AWAI-3079",
    invariant:
      "Idempotent batch-{slug}, release-{slug}, and offset-{slug} rkeys across cloud.itonami.koke.{batch,release,offset}, positive credit conservation (offset <= released <= total), required-field fail-closed validation, and cursor/project-filtered listOffsets capped at 100.",
  },
  KK6: {
    title: "Vendor PINS.json Digest Verification & Text-Node CSP UI Integrity",
    adr: "AWAI-3079",
    invariant:
      "All vendor/PINS.json SHA-256 digests match, strict CSP is enforced in HTML and Tauri v3 config, static host-info.js avoids Tauri IPC, and src/ui/app.js constructs DOM exclusively via text nodes.",
  },
  KK7: {
    title: "Dual-Host Deterministic OSDK SDK Parity",
    adr: "AWAI-4352",
    invariant:
      "Byte-for-byte deterministic OSDK ontology, metadata, SDK sources, and sdk-manifest.json digests across 21mbp macOS and Awai VM Linux aarch64.",
  },
};

export const KOKE_EXPECTED_COLLECTIONS = [
  KOKE_BATCH_COLLECTION,
  KOKE_RELEASE_COLLECTION,
  KOKE_OFFSET_COLLECTION,
] as const;

export const KOKE_EXPECTED_CSP_PREFIX =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src ipc: http://ipc.localhost" as const;
