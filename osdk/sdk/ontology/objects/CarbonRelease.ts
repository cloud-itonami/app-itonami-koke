import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { CarbonBatch } from './CarbonBatch.js';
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

export namespace CarbonRelease {
  export type PropertyKeys =
    | 'batchId'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'offsetCreditsTotal'
    | 'releasedCredits'
    | 'releaseId'
    | 'releaseRkey'
    | 'releaseUri'
    | 'remainingReleasedCredits'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly carbonOffsets: CarbonOffset.ObjectSet;
    readonly sourceBatch: $SingleLinkAccessor<CarbonBatch>;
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
     *   display name: 'OffsetCreditsTotal'
     */
    readonly offsetCreditsTotal: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReleasedCredits'
     */
    readonly releasedCredits: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReleaseId'
     */
    readonly releaseId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ReleaseRkey'
     */
    readonly releaseRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReleaseUri'
     */
    readonly releaseUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RemainingReleasedCredits'
     */
    readonly remainingReleasedCredits: $PropType['double'] | undefined;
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
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<CarbonRelease, CarbonRelease.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CarbonRelease.Props = keyof CarbonRelease.Props,
  > = $Osdk.Instance<CarbonRelease, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof CarbonRelease.Props = keyof CarbonRelease.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface CarbonRelease extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'CarbonRelease';
  primaryKeyApiName: 'releaseId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: CarbonRelease.ObjectSet;
    props: CarbonRelease.Props;
    linksType: CarbonRelease.Links;
    strictProps: CarbonRelease.StrictProps;
    requiredProps: 'releaseId';
    apiName: 'CarbonRelease';
    description: 'Carbon credit release record (cloud.itonami.koke.release) drawn from a registered CarbonBatch via releaseCarbon with idempotent rkey release-{slug}.';
    displayName: 'Carbon Release';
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
      carbonOffsets: $ObjectMetadata.Link<CarbonOffset, true>;
      sourceBatch: $ObjectMetadata.Link<CarbonBatch, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'releaseId';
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
       *   display name: 'OffsetCreditsTotal'
       */
      offsetCreditsTotal: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReleasedCredits'
       */
      releasedCredits: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReleaseId'
       */
      releaseId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReleaseRkey'
       */
      releaseRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReleaseUri'
       */
      releaseUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RemainingReleasedCredits'
       */
      remainingReleasedCredits: $PropertyDef<'double', 'nullable', 'single'>;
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
    };
    rid: 'ri.CarbonRelease';
    status: 'ACTIVE';
    titleProperty: 'releaseId';
    type: 'object';
    visibility: undefined;
  };
}

export const CarbonRelease = {
  type: 'object',
  apiName: 'CarbonRelease',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'releaseId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.CarbonRelease',
  },
} satisfies CarbonRelease & { internalDoNotUseMetadata: { rid: string } } as CarbonRelease;
