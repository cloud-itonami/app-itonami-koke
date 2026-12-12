import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerCarbonBatch {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    batchId: {
      displayName: 'BatchId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    batchRkey: {
      displayName: 'BatchRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    batchUri: {
      displayName: 'BatchUri';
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
    localOnlyStorageKey: {
      displayName: 'LocalOnlyStorageKey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    methodology: {
      displayName: 'Methodology';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    releasedCreditsTotal: {
      displayName: 'ReleasedCreditsTotal';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    remainingCredits: {
      displayName: 'RemainingCredits';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    totalCredits: {
      displayName: 'TotalCredits';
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
    vintage: {
      displayName: 'Vintage';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
  };

  export interface Params {
    readonly batchId: ActionParam.PrimitiveType<'string'>;

    readonly batchRkey: ActionParam.PrimitiveType<'string'>;

    readonly batchUri: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly localOnlyStorageKey: ActionParam.PrimitiveType<'string'>;

    readonly methodology: ActionParam.PrimitiveType<'string'>;

    readonly releasedCreditsTotal: ActionParam.PrimitiveType<'double'>;

    readonly remainingCredits: ActionParam.PrimitiveType<'double'>;

    readonly totalCredits: ActionParam.PrimitiveType<'double'>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly vintage: ActionParam.PrimitiveType<'integer'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: registerCarbonBatch.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerCarbonBatch.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} batchId
 * @param {ActionParam.PrimitiveType<"string">} batchRkey
 * @param {ActionParam.PrimitiveType<"string">} batchUri
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} localOnlyStorageKey
 * @param {ActionParam.PrimitiveType<"string">} methodology
 * @param {ActionParam.PrimitiveType<"double">} releasedCreditsTotal
 * @param {ActionParam.PrimitiveType<"double">} remainingCredits
 * @param {ActionParam.PrimitiveType<"double">} totalCredits
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"integer">} vintage
 */
export interface registerCarbonBatch extends ActionDefinition<registerCarbonBatch.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerCarbonBatch';
    description: '';
    displayName: 'Register Carbon Batch';
    modifiedEntities: {
      CarbonBatch: {
        created: true;
        modified: false;
      };
    };
    parameters: registerCarbonBatch.ParamsDefinition;
    rid: 'ri.action.register-carbon-batch';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-carbon-batch';

    signatures: registerCarbonBatch.Signatures;
  };
  apiName: 'registerCarbonBatch';
  type: 'action';
  unsanitizedApiName: 'register-carbon-batch';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerCarbonBatch: registerCarbonBatch = {
  apiName: 'registerCarbonBatch',
  type: 'action',
  unsanitizedApiName: 'register-carbon-batch',
  osdkMetadata: $osdkMetadata,
};
