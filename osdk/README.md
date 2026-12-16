<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-koke — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-koke-v1`
- **Display Name**: Koke Carbon Registry
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `kokeCarbonRegistryToRepositoryAnchor` -> `gov.RepositoryAnchor`, `kokeCarbonRegistryToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 2 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `CarbonBatch` (PK: `entityId`) — A registered batch of captured CO₂ signal awaiting fixation into glucose vertex.
- `CarbonRelease` (PK: `entityId`) — A record of carbon released back into the environment from a batch.
- `OffsetProject` (PK: `entityId`) — A project that tracks carbon offset activities and their net balance.
- `CarbonOffset` (PK: `entityId`) — An individual offset entry linking a release to a project.
- `KokeCharterGate` (PK: `entityId`) — A governance gate that validates charter compliance before carbon operations proceed.
- `KokeGateReceipt` (PK: `entityId`) — An immutable receipt documenting the outcome of a charter gate evaluation.
