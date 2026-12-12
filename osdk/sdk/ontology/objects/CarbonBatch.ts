import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { CarbonRelease } from './CarbonRelease.js';
import type { CarbonOffset } from './CarbonOffset.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace CarbonBatch {
  export type PropertyKeys =
    | 'batchId'
    | 'batchRkey'
    | 'batchUri'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'localOnlyStorageKey'
    | 'methodology'
    | 'releasedCreditsTotal'
    | 'remainingCredits'
    | 'totalCredits'
    | 'updatedAt'
    | 'validationDigest'
    | 'vintage';

  export interface Links {
    readonly batchOffsets: CarbonOffset.ObjectSet;
    readonly carbonReleases: CarbonRelease.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BatchId'
     */
    readonly batchId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'BatchRkey'
     */
    readonly batchRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BatchUri'
     */
    readonly batchUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LocalOnlyStorageKey'
     */
    readonly localOnlyStorageKey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Methodology'
     */
    readonly methodology: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReleasedCreditsTotal'
     */
    readonly releasedCreditsTotal: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RemainingCredits'
     */
    readonly remainingCredits: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TotalCredits'
     */
    readonly totalCredits: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Vintage'
     */
    readonly vintage: $PropType['integer'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CarbonBatch, CarbonBatch.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CarbonBatch.Props = keyof CarbonBatch.Props,
  > = $Osdk.Instance<CarbonBatch, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CarbonBatch.Props = keyof CarbonBatch.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CarbonBatch extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CarbonBatch';
  primaryKeyApiName: 'batchId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CarbonBatch.ObjectSet;
    props: CarbonBatch.Props;
    linksType: CarbonBatch.Links;
    strictProps: CarbonBatch.StrictProps;
    requiredProps: 'batchId';
    apiName: 'CarbonBatch';
    description: 'Primary carbon fixation batch (cloud.itonami.koke.batch) registered via registerCarbon with totalCredits, vintage, methodology, and idempotent rkey batch-{slug}.';
    displayName: 'Carbon Batch';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      KokeGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      KokeGovernedArtifact: {};
    };
    links: {
      batchOffsets: $ObjectMetadata.Link<CarbonOffset, true>;
      carbonReleases: $ObjectMetadata.Link<CarbonRelease, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'batchId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BatchId'
       */
      batchId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BatchRkey'
       */
      batchRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BatchUri'
       */
      batchUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LocalOnlyStorageKey'
       */
      localOnlyStorageKey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Methodology'
       */
      methodology: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReleasedCreditsTotal'
       */
      releasedCreditsTotal: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RemainingCredits'
       */
      remainingCredits: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TotalCredits'
       */
      totalCredits: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Vintage'
       */
      vintage: $PropertyDef<'integer', 'nullable', 'single'>;
    };
    rid: 'ri.CarbonBatch';
    status: 'ACTIVE';
    titleProperty: 'batchId';
    type: 'object';
    visibility: undefined;
  };
}

export const CarbonBatch = {
  type: 'object',
  apiName: 'CarbonBatch',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'batchId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CarbonBatch',
  },
} satisfies CarbonBatch & { internalDoNotUseMetadata: { rid: string } } as CarbonBatch;
