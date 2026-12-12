import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { CarbonRelease } from './CarbonRelease.js';
import type { CarbonBatch } from './CarbonBatch.js';
import type { OffsetProject } from './OffsetProject.js';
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

export namespace CarbonOffset {
  export type PropertyKeys =
    | 'batchId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'offsetCredits'
    | 'offsetId'
    | 'offsetRkey'
    | 'offsetUri'
    | 'project'
    | 'releaseId'
    | 'validationDigest';

  export interface Links {
    readonly offsetProject: $SingleLinkAccessor<OffsetProject>;
    readonly originBatch: $SingleLinkAccessor<CarbonBatch>;
    readonly sourceRelease: $SingleLinkAccessor<CarbonRelease>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BatchId'
     */
    readonly batchId: $PropType['string'] | undefined;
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
     *   display name: 'OffsetCredits'
     */
    readonly offsetCredits: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OffsetId'
     */
    readonly offsetId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'OffsetRkey'
     */
    readonly offsetRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OffsetUri'
     */
    readonly offsetUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Project'
     */
    readonly project: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReleaseId'
     */
    readonly releaseId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CarbonOffset, CarbonOffset.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CarbonOffset.Props = keyof CarbonOffset.Props,
  > = $Osdk.Instance<CarbonOffset, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CarbonOffset.Props = keyof CarbonOffset.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CarbonOffset extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CarbonOffset';
  primaryKeyApiName: 'offsetId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CarbonOffset.ObjectSet;
    props: CarbonOffset.Props;
    linksType: CarbonOffset.Links;
    strictProps: CarbonOffset.StrictProps;
    requiredProps: 'offsetId';
    apiName: 'CarbonOffset';
    description: 'Carbon credit offset record (cloud.itonami.koke.offset) recorded against a CarbonRelease and OffsetProject via recordOffset with idempotent rkey offset-{slug}.';
    displayName: 'Carbon Offset';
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
      offsetProject: $ObjectMetadata.Link<OffsetProject, false>;
      originBatch: $ObjectMetadata.Link<CarbonBatch, false>;
      sourceRelease: $ObjectMetadata.Link<CarbonRelease, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'offsetId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BatchId'
       */
      batchId: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'OffsetCredits'
       */
      offsetCredits: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OffsetId'
       */
      offsetId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OffsetRkey'
       */
      offsetRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OffsetUri'
       */
      offsetUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Project'
       */
      project: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReleaseId'
       */
      releaseId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.CarbonOffset';
    status: 'ACTIVE';
    titleProperty: 'offsetId';
    type: 'object';
    visibility: undefined;
  };
}

export const CarbonOffset = {
  type: 'object',
  apiName: 'CarbonOffset',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'offsetId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CarbonOffset',
  },
} satisfies CarbonOffset & { internalDoNotUseMetadata: { rid: string } } as CarbonOffset;
