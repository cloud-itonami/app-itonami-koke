import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";
import {
  EXECUTION_MODES,
  EXECUTION_PLANES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  KOKE_CHARTER_GATES,
} from "./constants.mts";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const requiredStr = () => ({ customParameterType: "string" as const, required: true });
const requiredInt = () => ({ customParameterType: "integer" as const, required: true });
const requiredDbl = () => ({ customParameterType: "double" as const, required: true });
const requiredBool = () => ({ customParameterType: "boolean" as const, required: true });
const requiredTs = () => ({ customParameterType: "timestamp" as const, required: true });
const requiredChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description:
    "Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});

export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description:
    "Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).",
});

export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description:
    "Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero network egress).",
});

export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance status.",
});

// 1 Interface: KokeGovernedArtifact
export const kokeGovernedArtifact = defineInterface({
  apiName: "KokeGovernedArtifact",
  displayName: "Koke Governed Artifact",
  description:
    "Common interface for cloud-itonami/app-itonami-koke (Koke Carbon Fixation & Offset) objects governed under charter gates KK1-KK7, Green-Cross (ADR-2608130100), and Credential Cards (ADR-0093).",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: kokeGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

// 1/6: CarbonBatch (cloud.itonami.koke.batch)
export const carbonBatch = defineObject({
  apiName: "CarbonBatch",
  displayName: "Carbon Batch",
  pluralDisplayName: "Carbon Batches",
  description:
    "Primary carbon fixation batch (cloud.itonami.koke.batch) registered via registerCarbon with totalCredits, vintage, methodology, and idempotent rkey batch-{slug}.",
  primaryKeyPropertyApiName: "batchId",
  titlePropertyApiName: "batchId",
  implementsInterfaces: interfaceMapping,
  properties: {
    batchId: str(),
    batchUri: str(),
    batchRkey: str(),
    totalCredits: dbl(),
    releasedCreditsTotal: dbl(),
    remainingCredits: dbl(),
    vintage: int(),
    methodology: str(),
    localOnlyStorageKey: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

// 2/6: CarbonRelease (cloud.itonami.koke.release)
export const carbonRelease = defineObject({
  apiName: "CarbonRelease",
  displayName: "Carbon Release",
  pluralDisplayName: "Carbon Releases",
  description:
    "Carbon credit release record (cloud.itonami.koke.release) drawn from a registered CarbonBatch via releaseCarbon with idempotent rkey release-{slug}.",
  primaryKeyPropertyApiName: "releaseId",
  titlePropertyApiName: "releaseId",
  implementsInterfaces: interfaceMapping,
  properties: {
    releaseId: str(),
    releaseUri: str(),
    releaseRkey: str(),
    batchId: str(),
    releasedCredits: dbl(),
    offsetCreditsTotal: dbl(),
    remainingReleasedCredits: dbl(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

// 3/6: CarbonOffset (cloud.itonami.koke.offset)
export const carbonOffset = defineObject({
  apiName: "CarbonOffset",
  displayName: "Carbon Offset",
  pluralDisplayName: "Carbon Offsets",
  description:
    "Carbon credit offset record (cloud.itonami.koke.offset) recorded against a CarbonRelease and OffsetProject via recordOffset with idempotent rkey offset-{slug}.",
  primaryKeyPropertyApiName: "offsetId",
  titlePropertyApiName: "offsetId",
  implementsInterfaces: interfaceMapping,
  properties: {
    offsetId: str(),
    offsetUri: str(),
    offsetRkey: str(),
    releaseId: str(),
    batchId: str(),
    offsetCredits: dbl(),
    project: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    createdAt: ts(),
  },
});

// 4/6: OffsetProject (project filter dimension for listOffsets)
export const offsetProject = defineObject({
  apiName: "OffsetProject",
  displayName: "Offset Project",
  pluralDisplayName: "Offset Projects",
  description:
    "Offset project ledger aggregating CarbonOffset records filtered by project in listOffsets.",
  primaryKeyPropertyApiName: "projectId",
  titlePropertyApiName: "projectName",
  implementsInterfaces: interfaceMapping,
  properties: {
    projectId: str(),
    projectName: str(),
    primaryMethodology: str(),
    totalOffsetCredits: dbl(),
    offsetCount: int(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

// 5/6: KokeCharterGate (KK1-KK7)
export const kokeCharterGate = defineObject({
  apiName: "KokeCharterGate",
  displayName: "Koke Charter Gate",
  pluralDisplayName: "Koke Charter Gates",
  description:
    "Fail-closed Koke charter gate (KK1-KK7) enforcing zero-.sh/.mjs hygiene, ADR-2608130100 Green-Cross zero-egress, ADR-0093 Credential Cards, port 8788 isolation, carbon fixation/offset invariants, vendor pins & CSP UI integrity, and dual-host deterministic SDK parity.",
  primaryKeyPropertyApiName: "gateId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    gateId: str(),
    gateCode: str(),
    gateTitle: str(),
    adrReference: str(),
    invariantSummary: str(),
    verdict: str(),
    failureReason: str(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    evaluatedAt: ts(),
  },
});

// 6/6: KokeGateReceipt
export const kokeGateReceipt = defineObject({
  apiName: "KokeGateReceipt",
  displayName: "Koke Gate Receipt",
  pluralDisplayName: "Koke Gate Receipts",
  description:
    "Verifiable admission and execution receipt for a Koke charter gate under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    receiptId: str(),
    gateId: str(),
    gateCode: str(),
    targetId: str(),
    actor: str(),
    executionPlane: str(),
    verdict: str(),
    dryRunDigest: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    recordedAt: ts(),
  },
});

// 5 LinkTypes (10 directed links)
export const linkCarbonBatchToRelease = defineLink({
  apiName: "carbonBatchToRelease",
  one: {
    object: carbonBatch,
    metadata: {
      apiName: "carbonReleases",
      displayName: "Carbon Release",
      pluralDisplayName: "Carbon Releases",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: carbonRelease,
    metadata: {
      apiName: "sourceBatch",
      displayName: "Source Carbon Batch",
      pluralDisplayName: "Source Carbon Batches",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "batchId",
});

export const linkCarbonReleaseToOffset = defineLink({
  apiName: "carbonReleaseToOffset",
  one: {
    object: carbonRelease,
    metadata: {
      apiName: "carbonOffsets",
      displayName: "Carbon Offset",
      pluralDisplayName: "Carbon Offsets",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: carbonOffset,
    metadata: {
      apiName: "sourceRelease",
      displayName: "Source Carbon Release",
      pluralDisplayName: "Source Carbon Releases",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "releaseId",
});

export const linkCarbonBatchToOffset = defineLink({
  apiName: "carbonBatchToOffset",
  one: {
    object: carbonBatch,
    metadata: {
      apiName: "batchOffsets",
      displayName: "Batch Carbon Offset",
      pluralDisplayName: "Batch Carbon Offsets",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: carbonOffset,
    metadata: {
      apiName: "originBatch",
      displayName: "Origin Carbon Batch",
      pluralDisplayName: "Origin Carbon Batches",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "batchId",
});

export const linkOffsetProjectToOffset = defineLink({
  apiName: "offsetProjectToOffset",
  one: {
    object: offsetProject,
    metadata: {
      apiName: "projectOffsets",
      displayName: "Project Carbon Offset",
      pluralDisplayName: "Project Carbon Offsets",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: carbonOffset,
    metadata: {
      apiName: "offsetProject",
      displayName: "Offset Project",
      pluralDisplayName: "Offset Projects",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "project",
});

export const linkKokeCharterGateToReceipt = defineLink({
  apiName: "kokeCharterGateToReceipt",
  one: {
    object: kokeCharterGate,
    metadata: {
      apiName: "gateReceipts",
      displayName: "Koke Gate Receipt",
      pluralDisplayName: "Koke Gate Receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: kokeGateReceipt,
    metadata: {
      apiName: "charterGate",
      displayName: "Koke Charter Gate",
      pluralDisplayName: "Koke Charter Gates",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "gateId",
});

// 5 ActionTypes (all enforcing VALIDATE_ONLY -> VALIDATE_AND_EXECUTE with SHA-256 ticket binding)
export const actionRegisterCarbonBatch = defineCreateObjectAction({
  objectType: carbonBatch,
  apiName: "register-carbon-batch",
  displayName: "Register Carbon Batch",
  status: "active",
  parameterConfiguration: {
    batchId: requiredStr(),
    batchUri: requiredStr(),
    batchRkey: requiredStr(),
    totalCredits: requiredDbl(),
    releasedCreditsTotal: requiredDbl(),
    remainingCredits: requiredDbl(),
    vintage: requiredInt(),
    methodology: requiredStr(),
    localOnlyStorageKey: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    createdAt: requiredTs(),
    updatedAt: requiredTs(),
  },
});

export const actionReleaseCarbonCredits = defineCreateObjectAction({
  objectType: carbonRelease,
  apiName: "release-carbon-credits",
  displayName: "Release Carbon Credits",
  status: "active",
  parameterConfiguration: {
    releaseId: requiredStr(),
    releaseUri: requiredStr(),
    releaseRkey: requiredStr(),
    batchId: requiredStr(),
    releasedCredits: requiredDbl(),
    offsetCreditsTotal: requiredDbl(),
    remainingReleasedCredits: requiredDbl(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    createdAt: requiredTs(),
    updatedAt: requiredTs(),
  },
});

export const actionRecordCarbonOffset = defineCreateObjectAction({
  objectType: carbonOffset,
  apiName: "record-carbon-offset",
  displayName: "Record Carbon Offset",
  status: "active",
  parameterConfiguration: {
    offsetId: requiredStr(),
    offsetUri: requiredStr(),
    offsetRkey: requiredStr(),
    releaseId: requiredStr(),
    batchId: requiredStr(),
    offsetCredits: requiredDbl(),
    project: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    createdAt: requiredTs(),
  },
});

export const actionRegisterOffsetProject = defineCreateObjectAction({
  objectType: offsetProject,
  apiName: "register-offset-project",
  displayName: "Register Offset Project",
  status: "active",
  parameterConfiguration: {
    projectId: requiredStr(),
    projectName: requiredStr(),
    primaryMethodology: requiredStr(),
    totalOffsetCredits: requiredDbl(),
    offsetCount: requiredInt(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    createdAt: requiredTs(),
    updatedAt: requiredTs(),
  },
});

export const actionVerifyKokeCharterGate = defineCreateObjectAction({
  objectType: kokeCharterGate,
  apiName: "verify-koke-charter-gate",
  displayName: "Verify Koke Charter Gate",
  status: "active",
  parameterConfiguration: {
    gateId: requiredStr(),
    gateCode: requiredChoice(KOKE_CHARTER_GATES),
    gateTitle: requiredStr(),
    adrReference: requiredStr(),
    invariantSummary: requiredStr(),
    verdict: requiredChoice(GATE_VERDICTS),
    failureReason: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    evaluatedAt: requiredTs(),
  },
});
