import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordCarbonOffset {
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
    offsetCredits: {
      displayName: 'OffsetCredits';
      multiplicity: false;
      nullable: false;
      type: 'double';
    };
    offsetId: {
      displayName: 'OffsetId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    offsetRkey: {
      displayName: 'OffsetRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    offsetUri: {
      displayName: 'OffsetUri';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    project: {
      displayName: 'Project';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    releaseId: {
      displayName: 'ReleaseId';
      multiplicity: false;
      nullable: false;
      type: 'string';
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

    readonly offsetCredits: ActionParam.PrimitiveType<'double'>;

    readonly offsetId: ActionParam.PrimitiveType<'string'>;

    readonly offsetRkey: ActionParam.PrimitiveType<'string'>;

    readonly offsetUri: ActionParam.PrimitiveType<'string'>;

    readonly project: ActionParam.PrimitiveType<'string'>;

    readonly releaseId: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordCarbonOffset.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordCarbonOffset.Params>,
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
 * @param {ActionParam.PrimitiveType<"double">} offsetCredits
 * @param {ActionParam.PrimitiveType<"string">} offsetId
 * @param {ActionParam.PrimitiveType<"string">} offsetRkey
 * @param {ActionParam.PrimitiveType<"string">} offsetUri
 * @param {ActionParam.PrimitiveType<"string">} project
 * @param {ActionParam.PrimitiveType<"string">} releaseId
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordCarbonOffset extends ActionDefinition<recordCarbonOffset.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordCarbonOffset';
    description: '';
    displayName: 'Record Carbon Offset';
    modifiedEntities: {
      CarbonOffset: {
        created: true;
        modified: false;
      };
    };
    parameters: recordCarbonOffset.ParamsDefinition;
    rid: 'ri.action.record-carbon-offset';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-carbon-offset';

    signatures: recordCarbonOffset.Signatures;
  };
  apiName: 'recordCarbonOffset';
  type: 'action';
  unsanitizedApiName: 'record-carbon-offset';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordCarbonOffset: recordCarbonOffset = {
  apiName: 'recordCarbonOffset',
  type: 'action',
  unsanitizedApiName: 'record-carbon-offset',
  osdkMetadata: $osdkMetadata,
};
