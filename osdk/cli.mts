import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  KOKE_CHARTER_GATES,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import {
  $Objects,
  createKokeOsdkRuntime,
  getSchemaSummary,
  verifyDomainFixationParity,
} from "./runtime.mts";

function parseArgs(argv: readonly string[]): {
  command: string;
  flags: Record<string, string | boolean>;
} {
  const [command = "validate", ...rest] = argv;
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    }
  }
  return { command, flags };
}

export async function runValidate() {
  const runtime = createKokeOsdkRuntime();
  const artifacts = runtime.repoArtifacts;

  const batches = await runtime.client($Objects.CarbonBatch).fetchPage({ $pageSize: 50 });
  const releases = await runtime.client($Objects.CarbonRelease).fetchPage({ $pageSize: 50 });
  const offsets = await runtime.client($Objects.CarbonOffset).fetchPage({ $pageSize: 50 });
  const projects = await runtime.client($Objects.OffsetProject).fetchPage({ $pageSize: 50 });
  const gates = await runtime.client($Objects.KokeCharterGate).fetchPage({ $pageSize: 50 });
  const receipts = await runtime.client($Objects.KokeGateReceipt).fetchPage({ $pageSize: 50 });

  const allGatesPassed =
    gates.data.length === KOKE_CHARTER_GATES.length &&
    gates.data.every((g) => g.verdict === "passed" && g.egressPermitted === false);

  const fixationSummary = runtime.getFixationSummary();
  const parityCheck = await verifyDomainFixationParity(artifacts.repoRoot);
  const domainParityOk = parityCheck.distAvailable ? parityCheck.parity : false;

  const ok =
    artifacts.errors.length === 0 &&
    batches.data.length >= 1 &&
    releases.data.length >= 1 &&
    offsets.data.length >= 2 &&
    projects.data.length >= 2 &&
    gates.data.length === KOKE_CHARTER_GATES.length &&
    receipts.data.length === KOKE_CHARTER_GATES.length &&
    fixationSummary.totalBatches === batches.data.length &&
    allGatesPassed &&
    domainParityOk;

  return {
    ok,
    command: "validate",
    executionPlane: runtime.executionPlane,
    schema: getSchemaSummary(),
    counts: {
      carbonBatches: batches.data.length,
      carbonReleases: releases.data.length,
      carbonOffsets: offsets.data.length,
      offsetProjects: projects.data.length,
      kokeCharterGates: gates.data.length,
      kokeGateReceipts: receipts.data.length,
    },
    fixationSummary,
    domainParity: {
      distAvailable: parityCheck.distAvailable,
      parity: domainParityOk,
      didPrefix: parityCheck.didPrefix,
      checks: parityCheck.checks,
    },
    guardrails: {
      greenCrossAdr: GREEN_CROSS_ADR,
      egressPermitted: false,
      credentialCardsAdr: CREDENTIAL_CARDS_ADR,
      credentialStoragePlane: GREEN_CROSS_POLICY.credentialStoragePlane,
      reservedYataversePort: RESERVED_YATAVERSE_PORT,
      port8788Touched: false,
    },
    repoInvariants: {
      readmeEdnValid: artifacts.readmeEdnValid,
      kotodamaValid: artifacts.kotodamaValid,
      vendorPinsValid: artifacts.vendorPinsValid,
      vendorPinCount: artifacts.vendorPinCount,
      strictCspValid: artifacts.strictCspValid,
      textNodeUiValid: artifacts.textNodeUiValid,
      hostInfoNoIpcValid: artifacts.hostInfoNoIpcValid,
      tauriReadOnlyCapValid: artifacts.tauriReadOnlyCapValid,
      androidNoInternetValid: artifacts.androidNoInternetValid,
      collectionsValid: artifacts.collectionsValid,
      domainInvariantsValid: artifacts.domainInvariantsValid,
      pnpmOnlyValid: artifacts.pnpmOnlyValid,
      allCharterGatesPassed: allGatesPassed,
    },
    sdkManifest: artifacts.sdkManifest,
    errors: artifacts.errors,
  };
}

export async function runInspect() {
  const runtime = createKokeOsdkRuntime();
  const snapshot = runtime.getSnapshot();
  const batches = Object.values(snapshot.objects.CarbonBatch).map((b) => ({
    batchId: b.batchId,
    totalCredits: b.totalCredits,
    releasedCreditsTotal: b.releasedCreditsTotal,
    remainingCredits: b.remainingCredits,
    vintage: b.vintage,
    methodology: b.methodology,
  }));
  const releases = Object.values(snapshot.objects.CarbonRelease).map((r) => ({
    releaseId: r.releaseId,
    batchId: r.batchId,
    releasedCredits: r.releasedCredits,
    offsetCreditsTotal: r.offsetCreditsTotal,
    remainingReleasedCredits: r.remainingReleasedCredits,
  }));
  const offsets = Object.values(snapshot.objects.CarbonOffset).map((o) => ({
    offsetId: o.offsetId,
    releaseId: o.releaseId,
    batchId: o.batchId,
    offsetCredits: o.offsetCredits,
    project: o.project,
  }));
  const projects = Object.values(snapshot.objects.OffsetProject).map((p) => ({
    projectId: p.projectId,
    projectName: p.projectName,
    primaryMethodology: p.primaryMethodology,
    totalOffsetCredits: p.totalOffsetCredits,
    offsetCount: p.offsetCount,
  }));
  const gates = Object.values(snapshot.objects.KokeCharterGate).map((g) => ({
    gateCode: g.gateCode,
    verdict: g.verdict,
    adrReference: g.adrReference,
  }));

  return {
    ok: runtime.repoArtifacts.errors.length === 0,
    command: "inspect",
    executionPlane: runtime.executionPlane,
    ontology: getSchemaSummary(),
    fixation: {
      summary: runtime.getFixationSummary(),
      batches,
      releases,
      offsets,
      projects,
    },
    charterGates: gates,
    sdkManifest: runtime.repoArtifacts.sdkManifest,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { command } = parseArgs(process.argv.slice(2));
  let output: Record<string, unknown>;
  if (command === "validate") {
    output = await runValidate();
  } else if (command === "inspect") {
    output = await runInspect();
  } else {
    console.error(`Unknown command: ${command}. Expected validate | inspect`);
    process.exit(1);
  }
  console.log(JSON.stringify(output, null, 2));
  if (output.ok !== true) {
    process.exit(1);
  }
}
