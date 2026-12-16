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
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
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
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    releasedAmount: {
      displayName: 'ReleasedAmount';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    releaseMethod: {
      displayName: 'ReleaseMethod';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    releaseTimestamp: {
      displayName: 'ReleaseTimestamp';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Records a carbon release event from a registered batch.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly releasedAmount: ActionParam.PrimitiveType<'double'>;

    readonly releaseMethod: ActionParam.PrimitiveType<'string'>;

    readonly releaseTimestamp: ActionParam.PrimitiveType<'timestamp'>;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Records a carbon release event from a registered batch.
     */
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
 * Records a carbon release event from a registered batch.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"double">} releasedAmount
 * @param {ActionParam.PrimitiveType<"string">} releaseMethod
 * @param {ActionParam.PrimitiveType<"timestamp">} releaseTimestamp
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface releaseCarbonCredits extends ActionDefinition<releaseCarbonCredits.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'releaseCarbonCredits';
    description: 'Records a carbon release event from a registered batch.';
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
