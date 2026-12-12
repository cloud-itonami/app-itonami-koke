import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerOffsetProject {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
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
    offsetCount: {
      displayName: 'OffsetCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    primaryMethodology: {
      displayName: 'PrimaryMethodology';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    projectId: {
      displayName: 'ProjectId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    projectName: {
      displayName: 'ProjectName';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    totalOffsetCredits: {
      displayName: 'TotalOffsetCredits';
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
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly offsetCount: ActionParam.PrimitiveType<'integer'>;

    readonly primaryMethodology: ActionParam.PrimitiveType<'string'>;

    readonly projectId: ActionParam.PrimitiveType<'string'>;

    readonly projectName: ActionParam.PrimitiveType<'string'>;

    readonly totalOffsetCredits: ActionParam.PrimitiveType<'double'>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: registerOffsetProject.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerOffsetProject.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"integer">} offsetCount
 * @param {ActionParam.PrimitiveType<"string">} primaryMethodology
 * @param {ActionParam.PrimitiveType<"string">} projectId
 * @param {ActionParam.PrimitiveType<"string">} projectName
 * @param {ActionParam.PrimitiveType<"double">} totalOffsetCredits
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface registerOffsetProject extends ActionDefinition<registerOffsetProject.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerOffsetProject';
    description: '';
    displayName: 'Register Offset Project';
    modifiedEntities: {
      OffsetProject: {
        created: true;
        modified: false;
      };
    };
    parameters: registerOffsetProject.ParamsDefinition;
    rid: 'ri.action.register-offset-project';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-offset-project';

    signatures: registerOffsetProject.Signatures;
  };
  apiName: 'registerOffsetProject';
  type: 'action';
  unsanitizedApiName: 'register-offset-project';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerOffsetProject: registerOffsetProject = {
  apiName: 'registerOffsetProject',
  type: 'action',
  unsanitizedApiName: 'register-offset-project',
  osdkMetadata: $osdkMetadata,
};
