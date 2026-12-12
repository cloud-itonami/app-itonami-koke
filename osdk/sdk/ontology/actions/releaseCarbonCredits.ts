import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace releaseCarbonCredits {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    batchId: {
      displayName: 'BatchId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    offsetCreditsTotal: {
      displayName: 'OffsetCreditsTotal';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    releasedCredits: {
      displayName: 'ReleasedCredits';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    releaseId: {
      displayName: 'ReleaseId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    releaseRkey: {
      displayName: 'ReleaseRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    releaseUri: {
      displayName: 'ReleaseUri';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    remainingReleasedCredits: {
      displayName: 'RemainingReleasedCredits';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly batchId: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly offsetCreditsTotal: ActionParam.PrimitiveType<'double'>;

    readonly releasedCredits: ActionParam.PrimitiveType<'double'>;

    readonly releaseId: ActionParam.PrimitiveType<'string'>;

    readonly releaseRkey: ActionParam.PrimitiveType<'string'>;

    readonly releaseUri: ActionParam.PrimitiveType<'string'>;

    readonly remainingReleasedCredits: ActionParam.PrimitiveType<'double'>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: releaseCarbonCredits.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<releaseCarbonCredits.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} batchId
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"double">} offsetCreditsTotal
 * @param {ActionParam.PrimitiveType<"double">} releasedCredits
 * @param {ActionParam.PrimitiveType<"string">} releaseId
 * @param {ActionParam.PrimitiveType<"string">} releaseRkey
 * @param {ActionParam.PrimitiveType<"string">} releaseUri
 * @param {ActionParam.PrimitiveType<"double">} remainingReleasedCredits
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface releaseCarbonCredits extends ActionDefinition<releaseCarbonCredits.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'releaseCarbonCredits';
    description: '';
    displayName: 'Release Carbon Credits';
    modifiedEntities: {
      CarbonRelease: {
        created: true;
        modified: false;
      };
    };
    parameters: releaseCarbonCredits.ParamsDefinition;
    rid: 'ri.action.release-carbon-credits';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'release-carbon-credits';

    signatures: releaseCarbonCredits.Signatures;
  };
  apiName: 'releaseCarbonCredits';
  type: 'action';
  unsanitizedApiName: 'release-carbon-credits';
  osdkMetadata: typeof $osdkMetadata;
}

export const releaseCarbonCredits: releaseCarbonCredits = {
  apiName: 'releaseCarbonCredits',
  type: 'action',
  unsanitizedApiName: 'release-carbon-credits',
  osdkMetadata: $osdkMetadata,
};
