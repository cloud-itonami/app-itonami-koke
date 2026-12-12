import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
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

export namespace OffsetProject {
  export type PropertyKeys =
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'offsetCount'
    | 'primaryMethodology'
    | 'projectId'
    | 'projectName'
    | 'totalOffsetCredits'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly projectOffsets: CarbonOffset.ObjectSet;
  }

  export interface Props {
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
     *   display name: 'OffsetCount'
     */
    readonly offsetCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PrimaryMethodology'
     */
    readonly primaryMethodology: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ProjectId'
     */
    readonly projectId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ProjectName'
     */
    readonly projectName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TotalOffsetCredits'
     */
    readonly totalOffsetCredits: $PropType['double'] | undefined;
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

  export interface ObjectSet extends $ObjectSet<OffsetProject, OffsetProject.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof OffsetProject.Props = keyof OffsetProject.Props,
  > = $Osdk.Instance<OffsetProject, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof OffsetProject.Props = keyof OffsetProject.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface OffsetProject extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'OffsetProject';
  primaryKeyApiName: 'projectId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: OffsetProject.ObjectSet;
    props: OffsetProject.Props;
    linksType: OffsetProject.Links;
    strictProps: OffsetProject.StrictProps;
    requiredProps: 'projectId';
    apiName: 'OffsetProject';
    description: 'Offset project ledger aggregating CarbonOffset records filtered by project in listOffsets.';
    displayName: 'Offset Project';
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
      projectOffsets: $ObjectMetadata.Link<CarbonOffset, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'projectId';
    primaryKeyType: 'string';
    properties: {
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
       *   display name: 'OffsetCount'
       */
      offsetCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PrimaryMethodology'
       */
      primaryMethodology: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProjectId'
       */
      projectId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ProjectName'
       */
      projectName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TotalOffsetCredits'
       */
      totalOffsetCredits: $PropertyDef<'double', 'nullable', 'single'>;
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
    rid: 'ri.OffsetProject';
    status: 'ACTIVE';
    titleProperty: 'projectName';
    type: 'object';
    visibility: undefined;
  };
}

export const OffsetProject = {
  type: 'object',
  apiName: 'OffsetProject',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'projectId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.OffsetProject',
  },
} satisfies OffsetProject & { internalDoNotUseMetadata: { rid: string } } as OffsetProject;
