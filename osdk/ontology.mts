import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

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

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objCarbonBatch = defineObject({
  apiName: "CarbonBatch",
  displayName: "Carbon Batch",
  pluralDisplayName: "Carbon Batchs",
  description: "A registered batch of captured CO₂ signal awaiting fixation into glucose vertex.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    co2Concentration: dbl(),
    captureTimestamp: ts(),
    sourceStation: str(),
    isFixed: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCarbonRelease = defineObject({
  apiName: "CarbonRelease",
  displayName: "Carbon Release",
  pluralDisplayName: "Carbon Releases",
  description: "A record of carbon released back into the environment from a batch.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    releasedAmount: dbl(),
    releaseTimestamp: ts(),
    releaseMethod: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objOffsetProject = defineObject({
  apiName: "OffsetProject",
  displayName: "Offset Project",
  pluralDisplayName: "Offset Projects",
  description: "A project that tracks carbon offset activities and their net balance.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    projectName: str(),
    netOffset: dbl(),
    status: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCarbonOffset = defineObject({
  apiName: "CarbonOffset",
  displayName: "Carbon Offset Record",
  pluralDisplayName: "Carbon Offset Records",
  description: "An individual offset entry linking a release to a project.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    offsetAmount: dbl(),
    offsetTimestamp: ts(),
    verificationLevel: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKokeCharterGate = defineObject({
  apiName: "KokeCharterGate",
  displayName: "Koke Charter Gate",
  pluralDisplayName: "Koke Charter Gates",
  description: "A governance gate that validates charter compliance before carbon operations proceed.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    gateVerdict: str(),
    evaluationTimestamp: ts(),
    isBinding: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKokeGateReceipt = defineObject({
  apiName: "KokeGateReceipt",
  displayName: "Koke Gate Receipt",
  pluralDisplayName: "Koke Gate Receipts",
  description: "An immutable receipt documenting the outcome of a charter gate evaluation.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    receiptDigest: str(),
    issuedTimestamp: ts(),
    statusLabel: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkBatchContainsRelease = defineLink({
  apiName: "batchContainsRelease",
  one: {
    object: objCarbonBatch,
    metadata: {
      apiName: "releases",
      displayName: "releases",
      pluralDisplayName: "releases",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCarbonRelease,
    metadata: {
      apiName: "sourceBatch",
      displayName: "sourceBatch",
      pluralDisplayName: "sourceBatch",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkReleaseOffsetProject = defineLink({
  apiName: "releaseOffsetProject",
  one: {
    object: objCarbonRelease,
    metadata: {
      apiName: "offsetProjects",
      displayName: "offsetProjects",
      pluralDisplayName: "offsetProjects",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objOffsetProject,
    metadata: {
      apiName: "sourceRelease",
      displayName: "sourceRelease",
      pluralDisplayName: "sourceRelease",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkProjectContainsOffset = defineLink({
  apiName: "projectContainsOffset",
  one: {
    object: objOffsetProject,
    metadata: {
      apiName: "offsetRecords",
      displayName: "offsetRecords",
      pluralDisplayName: "offsetRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCarbonOffset,
    metadata: {
      apiName: "parentProject",
      displayName: "parentProject",
      pluralDisplayName: "parentProject",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkGateEvaluatesBatch = defineLink({
  apiName: "gateEvaluatesBatch",
  one: {
    object: objKokeCharterGate,
    metadata: {
      apiName: "evaluatedBatches",
      displayName: "evaluatedBatches",
      pluralDisplayName: "evaluatedBatches",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCarbonBatch,
    metadata: {
      apiName: "evaluatingGate",
      displayName: "evaluatingGate",
      pluralDisplayName: "evaluatingGate",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkGateIssuesReceipt = defineLink({
  apiName: "gateIssuesReceipt",
  one: {
    object: objKokeCharterGate,
    metadata: {
      apiName: "receipts",
      displayName: "receipts",
      pluralDisplayName: "receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objKokeGateReceipt,
    metadata: {
      apiName: "issuingGate",
      displayName: "issuingGate",
      pluralDisplayName: "issuingGate",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "kokeCarbonRegistryToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "kokeCarbonRegistryGovernedRecords",
      displayName: "kokeCarbonRegistryGovernedRecords",
      pluralDisplayName: "kokeCarbonRegistryGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCarbonBatch,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "kokeCarbonRegistryToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "kokeCarbonRegistryDomainItems",
      displayName: "kokeCarbonRegistryDomainItems",
      pluralDisplayName: "kokeCarbonRegistryDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCarbonBatch,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRegisterCarbonBatch = defineCreateObjectAction({
  objectType: objCarbonBatch,
  apiName: "register-carbon-batch",
  displayName: "Register Carbon Batch",
  description: "Registers a new CO₂ capture batch into the Koke primary-fixation layer.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    co2Concentration: reqDbl(),
    captureTimestamp: reqTs(),
    sourceStation: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionReleaseCarbonCredits = defineCreateObjectAction({
  objectType: objCarbonRelease,
  apiName: "release-carbon-credits",
  displayName: "Release Carbon Credits",
  description: "Records a carbon release event from a registered batch.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    releasedAmount: reqDbl(),
    releaseTimestamp: reqTs(),
    releaseMethod: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRegisterOffsetProject = defineCreateObjectAction({
  objectType: objOffsetProject,
  apiName: "register-offset-project",
  displayName: "Register Offset Project",
  description: "Creates a new offset project to track carbon offset activities.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    projectName: reqStr(),
    netOffset: reqDbl(),
    status: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionVerifyKokeCharterGate = defineCreateObjectAction({
  objectType: objKokeCharterGate,
  apiName: "verify-koke-charter-gate",
  displayName: "Verify Koke Charter Gate",
  description: "Evaluates charter compliance for a carbon operation and records the verdict.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    gateVerdict: reqStr(),
    evaluationTimestamp: reqTs(),
    isBinding: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordCarbonOffset = defineCreateObjectAction({
  objectType: objCarbonOffset,
  apiName: "record-carbon-offset",
  displayName: "Record Carbon Offset",
  description: "Logs an individual carbon offset entry against a project.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    offsetAmount: reqDbl(),
    offsetTimestamp: reqTs(),
    verificationLevel: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
