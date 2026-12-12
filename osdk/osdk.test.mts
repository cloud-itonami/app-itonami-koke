import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  KOKE_CHARTER_GATES,
  KOKE_DID_PREFIX,
  KOKE_STORAGE_KEY,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import { runInspect, runValidate } from "./cli.mts";
import {
  $Objects,
  assertSafeEndpoint,
  batchRkey,
  batchUri,
  computeActionDigest,
  createKokeOsdkRuntime,
  getSchemaSummary,
  offsetRkey,
  offsetUri,
  recordCarbonOffset,
  registerCarbonBatch,
  registerOffsetProject,
  releaseCarbonCredits,
  releaseRkey,
  releaseUri,
  verifyDomainFixationParity,
  verifyKokeCharterGate,
} from "./runtime.mts";

const osdkDir = import.meta.dirname;
const repoRoot = resolve(osdkDir, "..");

describe("Koke Palantir OSDK Ontology & Runtime", () => {
  it("matches generated ontology metadata and deterministic SDK manifest", () => {
    const manifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
      ontologyRid: string;
      ontologyApiName: string;
      ontologySha256: string;
      ontologyMetadataSha256: string;
      sdkTreeSha256: string;
      sdkSha256: string;
      fileCount: number;
      files: Array<{ path: string; sha256: string }>;
    };
    const schema = getSchemaSummary();

    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.equal(manifest.ontologyApiName, ONTOLOGY_API_NAME);
    assert.equal(schema.ontologyNamespace, ONTOLOGY_NAMESPACE);
    assert.equal(manifest.fileCount, manifest.files.length);
    assert.equal(manifest.fileCount, 19);
    assert.match(manifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkSha256, /^[0-9a-f]{64}$/);

    assert.equal(schema.interfaces.length, 1);
    assert.deepEqual(schema.interfaces, ["KokeGovernedArtifact"]);
    assert.equal(schema.objectTypes.length, 6);
    assert.equal(schema.linkTypes.length, 5);
    assert.equal(schema.directedLinkCount, 10);
    assert.equal(schema.actionTypes.length, 5);
    assert.equal(schema.charterGates.length, 7);
    assert.deepEqual(
      schema.charterGates.map((g) => g.code),
      [...KOKE_CHARTER_GATES],
    );
    assert.equal(schema.adrs.greenCross, GREEN_CROSS_ADR);
    assert.equal(schema.adrs.credentialCards, CREDENTIAL_CARDS_ADR);
    assert.equal(schema.greenCrossPolicy.reservedYataversePort, RESERVED_YATAVERSE_PORT);
    assert.equal(schema.greenCrossPolicy.port8788Touched, false);
  });

  it("loads seeded fixation objects and traverses all 5 OSDK links via pivotTo", async () => {
    const runtime = createKokeOsdkRuntime({ repoRoot });
    assert.equal(runtime.repoArtifacts.errors.length, 0);

    const batches = await runtime.client($Objects.CarbonBatch).fetchPage({ $pageSize: 20 });
    assert.equal(batches.data.length, 1);

    // 1. carbonBatchToRelease (carbonReleases <-> sourceBatch)
    const batchReleases = await runtime
      .client($Objects.CarbonBatch)
      .where({ batchId: { $eq: "batch-koke-seed-2026" } })
      .pivotTo("carbonReleases")
      .fetchPage({ $pageSize: 20 });
    assert.equal(batchReleases.data.length, 1);
    assert.equal(batchReleases.data[0].releaseId, "release-koke-seed-001");

    const backBatch = await runtime
      .client($Objects.CarbonRelease)
      .where({ releaseId: { $eq: "release-koke-seed-001" } })
      .pivotTo("sourceBatch")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backBatch.data.length, 1);
    assert.equal(backBatch.data[0].batchId, "batch-koke-seed-2026");

    // 2. carbonReleaseToOffset (carbonOffsets <-> sourceRelease)
    const releaseOffsets = await runtime
      .client($Objects.CarbonRelease)
      .where({ releaseId: { $eq: "release-koke-seed-001" } })
      .pivotTo("carbonOffsets")
      .fetchPage({ $pageSize: 20 });
    assert.equal(releaseOffsets.data.length, 2);

    const backRelease = await runtime
      .client($Objects.CarbonOffset)
      .where({ offsetId: { $eq: "offset-koke-seed-001" } })
      .pivotTo("sourceRelease")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backRelease.data.length, 1);
    assert.equal(backRelease.data[0].releaseId, "release-koke-seed-001");

    // 3. carbonBatchToOffset (batchOffsets <-> originBatch)
    const batchOffsets = await runtime
      .client($Objects.CarbonBatch)
      .where({ batchId: { $eq: "batch-koke-seed-2026" } })
      .pivotTo("batchOffsets")
      .fetchPage({ $pageSize: 20 });
    assert.equal(batchOffsets.data.length, 2);

    const backOriginBatch = await runtime
      .client($Objects.CarbonOffset)
      .where({ offsetId: { $eq: "offset-koke-seed-002" } })
      .pivotTo("originBatch")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backOriginBatch.data.length, 1);
    assert.equal(backOriginBatch.data[0].batchId, "batch-koke-seed-2026");

    // 4. offsetProjectToOffset (projectOffsets <-> offsetProject)
    const solarOffsets = await runtime
      .client($Objects.OffsetProject)
      .where({ projectId: { $eq: "solar-farm-xyz" } })
      .pivotTo("projectOffsets")
      .fetchPage({ $pageSize: 20 });
    assert.equal(solarOffsets.data.length, 1);
    assert.equal(solarOffsets.data[0].offsetId, "offset-koke-seed-001");

    const backProject = await runtime
      .client($Objects.CarbonOffset)
      .where({ offsetId: { $eq: "offset-koke-seed-001" } })
      .pivotTo("offsetProject")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backProject.data.length, 1);
    assert.equal(backProject.data[0].projectId, "solar-farm-xyz");

    // 5. kokeCharterGateToReceipt (gateReceipts <-> charterGate)
    const linkedReceipts = await runtime
      .client($Objects.KokeCharterGate)
      .where({ gateId: { $eq: "gate-koke-kk1" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedReceipts.data.length, 1);

    const backGate = await runtime
      .client($Objects.KokeGateReceipt)
      .where({ receiptId: { $eq: "receipt-koke-kk1" } })
      .pivotTo("charterGate")
      .fetchPage({ $pageSize: 20 });
    assert.equal(backGate.data.length, 1);
    assert.equal(backGate.data[0].gateCode, "KK1");
  });

  it("executes VALIDATE_ONLY -> VALIDATE_AND_EXECUTE across all 5 actions", async () => {
    const runtime = createKokeOsdkRuntime({ repoRoot });
    const now = "2026-12-12T06:00:00.000Z";

    // 1. registerOffsetProject
    const projectId = "biochar-basin-c53";
    const projCore = {
      projectId,
      projectName: "Biochar Basin C53",
      primaryMethodology: "biochar-fixation",
      totalOffsetCredits: 0,
      offsetCount: 0,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const projDigest = computeActionDigest("register-offset-project", projCore);
    const projVal = await runtime
      .client(registerOffsetProject)
      .applyAction(
        { ...projCore, executionMode: "VALIDATE_ONLY", validationDigest: projDigest },
        { $validateOnly: true },
      );
    assert.equal(projVal.result, "VALID");
    assert.equal(runtime.hasValidationTicket(projDigest), true);

    await runtime
      .client(registerOffsetProject)
      .applyAction(
        { ...projCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: projDigest },
        { $returnEdits: true },
      );

    // 2. registerCarbonBatch
    const batchId = "batch-c53-001";
    const batchCore = {
      batchId,
      batchUri: batchUri(batchId),
      batchRkey: batchRkey(batchId),
      totalCredits: 1000,
      releasedCreditsTotal: 0,
      remainingCredits: 1000,
      vintage: 2026,
      methodology: "biochar-fixation",
      localOnlyStorageKey: KOKE_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const batchDigest = computeActionDigest("register-carbon-batch", batchCore);
    const batchVal = await runtime
      .client(registerCarbonBatch)
      .applyAction(
        { ...batchCore, executionMode: "VALIDATE_ONLY", validationDigest: batchDigest },
        { $validateOnly: true },
      );
    assert.equal(batchVal.result, "VALID");

    await runtime
      .client(registerCarbonBatch)
      .applyAction(
        { ...batchCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: batchDigest },
        { $returnEdits: true },
      );

    // 3. releaseCarbonCredits (releases 400 from 1000 -> remaining 600)
    const releaseId = "release-c53-001";
    const relCore = {
      releaseId,
      releaseUri: releaseUri(releaseId),
      releaseRkey: releaseRkey(releaseId),
      batchId,
      releasedCredits: 400,
      offsetCreditsTotal: 0,
      remainingReleasedCredits: 400,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      createdAt: now,
      updatedAt: now,
    };
    const relDigest = computeActionDigest("release-carbon-credits", relCore);
    const relVal = await runtime
      .client(releaseCarbonCredits)
      .applyAction(
        { ...relCore, executionMode: "VALIDATE_ONLY", validationDigest: relDigest },
        { $validateOnly: true },
      );
    assert.equal(relVal.result, "VALID");

    await runtime
      .client(releaseCarbonCredits)
      .applyAction(
        { ...relCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: relDigest },
        { $returnEdits: true },
      );

    const updatedBatch = await runtime.client($Objects.CarbonBatch).fetchOne(batchId);
    assert.equal(updatedBatch.releasedCreditsTotal, 400);
    assert.equal(updatedBatch.remainingCredits, 600);

    // 4. recordCarbonOffset (offsets 125 from 400 -> release remaining 275, project total 125)
    const offsetId = "offset-c53-001";
    const offCore = {
      offsetId,
      offsetUri: offsetUri(offsetId),
      offsetRkey: offsetRkey(offsetId),
      releaseId,
      batchId,
      offsetCredits: 125,
      project: projectId,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      createdAt: now,
    };
    const offDigest = computeActionDigest("record-carbon-offset", offCore);
    const offVal = await runtime
      .client(recordCarbonOffset)
      .applyAction(
        { ...offCore, executionMode: "VALIDATE_ONLY", validationDigest: offDigest },
        { $validateOnly: true },
      );
    assert.equal(offVal.result, "VALID");

    await runtime
      .client(recordCarbonOffset)
      .applyAction(
        { ...offCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: offDigest },
        { $returnEdits: true },
      );

    const updatedRelease = await runtime.client($Objects.CarbonRelease).fetchOne(releaseId);
    assert.equal(updatedRelease.offsetCreditsTotal, 125);
    assert.equal(updatedRelease.remainingReleasedCredits, 275);

    const updatedProject = await runtime.client($Objects.OffsetProject).fetchOne(projectId);
    assert.equal(updatedProject.totalOffsetCredits, 125);
    assert.equal(updatedProject.offsetCount, 1);

    // 5. verifyKokeCharterGate (emits linked KokeGateReceipt)
    const gateCore = {
      gateId: "gate-c53-kk5",
      gateCode: "KK5" as const,
      gateTitle: "Carbon Batch, Release & Offset Conservation Invariants",
      adrReference: "AWAI-3079",
      invariantSummary:
        "Verified batch -> release -> offset credit conservation, idempotent rkeys, and project filtering.",
      verdict: "passed" as const,
      failureReason: "",
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      evaluatedAt: now,
    };
    const gateDigest = computeActionDigest("verify-koke-charter-gate", gateCore);
    const gateVal = await runtime
      .client(verifyKokeCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_ONLY", validationDigest: gateDigest },
        { $validateOnly: true },
      );
    assert.equal(gateVal.result, "VALID");

    await runtime
      .client(verifyKokeCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: gateDigest },
        { $returnEdits: true },
      );

    const emittedReceipts = await runtime
      .client($Objects.KokeCharterGate)
      .where({ gateId: { $eq: "gate-c53-kk5" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 10 });
    assert.equal(emittedReceipts.data.length, 1);
    assert.equal(emittedReceipts.data[0].dryRunDigest, gateDigest);
  });

  it("fails closed when VALIDATE_AND_EXECUTE skips VALIDATE_ONLY admission", async () => {
    const runtime = createKokeOsdkRuntime({ repoRoot });
    const now = "2026-12-12T02:00:00.000Z";
    const bid = "batch-skip-validate";
    const core = {
      batchId: bid,
      batchUri: batchUri(bid),
      batchRkey: batchRkey(bid),
      totalCredits: 500,
      releasedCreditsTotal: 0,
      remainingCredits: 500,
      vintage: 2026,
      methodology: "solar-pv",
      localOnlyStorageKey: KOKE_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const digest = computeActionDigest("register-carbon-batch", core);
    await assert.rejects(
      async () =>
        runtime
          .client(registerCarbonBatch)
          .applyAction(
            { ...core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: digest },
            { $returnEdits: true },
          ),
      /ActionValidationError|INVALID|MISSING_VALIDATE_ONLY_TICKET/i,
    );
    assert.equal(runtime.getSnapshot().objects.CarbonBatch[bid], undefined);
  });

  it("enforces KK5 carbon credit conservation, rkey integrity, and duplicate rejection", async () => {
    const runtime = createKokeOsdkRuntime({ repoRoot });
    const now = "2026-12-12T03:00:00.000Z";

    // Over-releasing beyond batch remaining credits (500 left on seeded batch) MUST fail closed
    const overReleaseId = "release-over-limit";
    const overRelCore = {
      releaseId: overReleaseId,
      releaseUri: releaseUri(overReleaseId),
      releaseRkey: releaseRkey(overReleaseId),
      batchId: "batch-koke-seed-2026",
      releasedCredits: 501,
      offsetCreditsTotal: 0,
      remainingReleasedCredits: 501,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      createdAt: now,
      updatedAt: now,
    };
    const overRelVal = await runtime
      .client(releaseCarbonCredits)
      .applyAction(
        {
          ...overRelCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("release-carbon-credits", overRelCore),
        },
        { $validateOnly: true },
      );
    assert.equal(overRelVal.result, "INVALID");
    assert.ok(
      overRelVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KK5_EXCEEDS_BATCH_REMAINING_CREDITS"),
      ),
    );

    // Over-offsetting beyond release remaining credits (250 left on seeded release) MUST fail closed
    const overOffsetId = "offset-over-limit";
    const overOffCore = {
      offsetId: overOffsetId,
      offsetUri: offsetUri(overOffsetId),
      offsetRkey: offsetRkey(overOffsetId),
      releaseId: "release-koke-seed-001",
      batchId: "batch-koke-seed-2026",
      offsetCredits: 251,
      project: "solar-farm-xyz",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      createdAt: now,
    };
    const overOffVal = await runtime
      .client(recordCarbonOffset)
      .applyAction(
        {
          ...overOffCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-carbon-offset", overOffCore),
        },
        { $validateOnly: true },
      );
    assert.equal(overOffVal.result, "INVALID");
    assert.ok(
      overOffVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KK5_EXCEEDS_RELEASE_REMAINING_CREDITS"),
      ),
    );

    // Duplicate batchId + forged rkey + non-positive credits fail closed
    const badBatchCore = {
      batchId: "batch-koke-seed-2026",
      batchUri: "at://did:web:koke.itonami.cloud/cloud.itonami.koke.batch/forged",
      batchRkey: "forged-rkey",
      totalCredits: -10,
      releasedCreditsTotal: 0,
      remainingCredits: -10,
      vintage: 1800,
      methodology: "solar-pv",
      localOnlyStorageKey: KOKE_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const badBatchVal = await runtime
      .client(registerCarbonBatch)
      .applyAction(
        {
          ...badBatchCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("register-carbon-batch", badBatchCore),
        },
        { $validateOnly: true },
      );
    assert.equal(badBatchVal.result, "INVALID");
    assert.ok(
      badBatchVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KK5_BATCH_ALREADY_EXISTS"),
      ),
    );
    assert.ok(
      badBatchVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KK5_TOTAL_CREDITS_MUST_BE_POSITIVE"),
      ),
    );
    assert.ok(
      badBatchVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KK5_BATCH_RKEY_MISMATCH"),
      ),
    );
  });

  it("enforces KK2 (ADR-2608130100 egress), KK3 (ADR-0093 secrets), and KK4 (Port 8788 / scope) fail-closed", async () => {
    assert.throws(
      () => assertSafeEndpoint("http://127.0.0.1:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("http://localhost:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("http://host.lima.internal:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(
      () => assertSafeEndpoint("https://api.gftd.co.jp"),
      /SCOPE_VIOLATION_GFTD_HOST/,
    );
    assert.throws(
      () => assertSafeEndpoint("https://external.example.com"),
      /ADR_2608130100_EGRESS_DENIED/,
    );

    const runtime = createKokeOsdkRuntime({ repoRoot });
    const now = "2026-12-12T04:00:00.000Z";

    // KK2: egressPermitted=true rejected
    const egressId = "batch-egress-blocked";
    const egressCore = {
      batchId: egressId,
      batchUri: batchUri(egressId),
      batchRkey: batchRkey(egressId),
      totalCredits: 100,
      releasedCreditsTotal: 0,
      remainingCredits: 100,
      vintage: 2026,
      methodology: "solar-pv",
      localOnlyStorageKey: KOKE_STORAGE_KEY,
      egressPermitted: true,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const egressVal = await runtime
      .client(registerCarbonBatch)
      .applyAction(
        {
          ...egressCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("register-carbon-batch", egressCore),
        },
        { $validateOnly: true },
      );
    assert.equal(egressVal.result, "INVALID");
    assert.ok(
      egressVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KK2_ADR_2608130100_EGRESS_FORBIDDEN"),
      ),
    );

    // KK3: secret token leak rejected
    const syntheticToken = ["ghp", "1234567890abcdefghij1234567890"].join("_");
    const leakId = "batch-secret-leak";
    const leakCore = {
      batchId: leakId,
      batchUri: batchUri(leakId),
      batchRkey: batchRkey(leakId),
      totalCredits: 100,
      releasedCreditsTotal: 0,
      remainingCredits: 100,
      vintage: 2026,
      methodology: `leaked-${syntheticToken}`,
      localOnlyStorageKey: KOKE_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const leakVal = await runtime
      .client(registerCarbonBatch)
      .applyAction(
        {
          ...leakCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("register-carbon-batch", leakCore),
        },
        { $validateOnly: true },
      );
    assert.equal(leakVal.result, "INVALID");
    assert.ok(
      leakVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KK3_ADR_0093_CREDENTIAL_LEAK"),
      ),
    );

    // KK4: port 8788 reference rejected
    const portId = "batch-port-8788";
    const portCore = {
      batchId: portId,
      batchUri: batchUri(portId),
      batchRkey: batchRkey(portId),
      totalCredits: 100,
      releasedCreditsTotal: 0,
      remainingCredits: 100,
      vintage: 2026,
      methodology: "http://127.0.0.1:8788/api/v2/ontologies",
      localOnlyStorageKey: KOKE_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const portVal = await runtime
      .client(registerCarbonBatch)
      .applyAction(
        {
          ...portCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("register-carbon-batch", portCore),
        },
        { $validateOnly: true },
      );
    assert.equal(portVal.result, "INVALID");
    assert.ok(
      portVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KK4_PORT_8788_ISOLATION_VIOLATION"),
      ),
    );
  });

  it("verifies domain fixation parity and runs CLI validate and inspect cleanly", async () => {
    const parity = await verifyDomainFixationParity(repoRoot);
    assert.equal(parity.distAvailable, true);
    assert.equal(parity.parity, true);
    assert.equal(parity.didPrefix, KOKE_DID_PREFIX);

    const valOut = await runValidate();
    assert.equal(valOut.ok, true);
    assert.equal(valOut.counts.carbonBatches, 1);
    assert.equal(valOut.counts.carbonReleases, 1);
    assert.equal(valOut.counts.carbonOffsets, 2);
    assert.equal(valOut.counts.offsetProjects, 2);
    assert.equal(valOut.counts.kokeCharterGates, 7);
    assert.equal(valOut.counts.kokeGateReceipts, 7);
    assert.equal(valOut.domainParity.parity, true);
    assert.equal(valOut.guardrails.port8788Touched, false);
    assert.equal(valOut.repoInvariants.vendorPinsValid, true);
    assert.equal(valOut.repoInvariants.strictCspValid, true);
    assert.equal(valOut.repoInvariants.textNodeUiValid, true);
    assert.equal(valOut.repoInvariants.androidNoInternetValid, true);
    assert.equal(valOut.repoInvariants.allCharterGatesPassed, true);

    const inspectOut = await runInspect();
    assert.equal(inspectOut.ok, true);
    assert.equal(inspectOut.fixation.batches.length, 1);
    assert.equal(inspectOut.fixation.releases.length, 1);
    assert.equal(inspectOut.fixation.offsets.length, 2);
    assert.equal(inspectOut.fixation.projects.length, 2);
    assert.equal(inspectOut.charterGates.length, 7);
  });
});
