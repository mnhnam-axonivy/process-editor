import type { Brand, UnionToIntersection, ValuesAsUnionDeep } from '../utils/type-helper';
import type {
  Cache,
  CacheArtifact,
  Data,
  DbQuery,
  DbSqlStatement,
  ElementProgramInterface,
  ElementWaitEvent,
  ErrorDefinition,
  InscriptionElementContext,
  InscriptionRequest,
  InscriptionSaveRequest,
  InscriptionType,
  JavaEventTimeout,
  JavaTimeout,
  MailHeaders,
  ProcessConfig,
  RestBody,
  RestPayloadMapping,
  RestResponse,
  RestTarget,
  SchemaKey,
  SoapOperation,
  SoapWsProcessException,
  StartPermission,
  WebserviceProcessConfig,
  WfTask
} from './inscription';
import type { GeneralData } from './part-data';

export type ConfigData = UnionToIntersection<Data['config']>;

export type ElementData = GeneralData & { config: ConfigData };

export type InscriptionData = Omit<InscriptionRequest, 'data' | 'defaults'> & {
  data: ElementData;
  defaults: ConfigData;
};

export type InscriptionSaveData = Omit<InscriptionSaveRequest, 'data'> & { data: ElementData };

export type ElementType = InscriptionType['id'];

export type SchemaKeys =
  | ValuesAsUnionDeep<SchemaKey>
  | keyof WfTask
  | keyof WfTask['expiry']
  | keyof WfTask['notification']
  | keyof MailHeaders
  | keyof StartPermission
  | keyof ErrorDefinition
  | keyof DbQuery
  | keyof DbSqlStatement
  | keyof Cache
  | keyof CacheArtifact
  | keyof SoapWsProcessException
  | keyof SoapOperation
  | keyof ProcessConfig
  | keyof WebserviceProcessConfig
  | keyof RestResponse
  | keyof RestPayloadMapping
  | keyof RestTarget
  | keyof RestBody
  | keyof JavaTimeout
  | keyof ElementProgramInterface
  | keyof ElementWaitEvent
  | keyof JavaEventTimeout;
export type SchemaPath = Brand<string, 'SchemaPath'>;

export interface InscriptionActionArgs {
  actionId:
    | 'newHtmlDialog'
    | 'newProcess'
    | 'newProgram'
    | 'newRestClient'
    | 'newWebServiceClient'
    | 'newDatabaseConfig'
    | 'openRestConfig'
    | 'openWsConfig'
    | 'openDatabaseConfig'
    | 'openCustomField'
    | 'openEndPage'
    | 'openCms'
    | 'openPage'
    | 'openProgram'
    | 'extensionAction';
  context: InscriptionElementContext;
  payload: string;
}
export type InscriptionActionArgsPayload = OpenActionPayload | ExtensionActionPayload;
/** A button of a program element mask: the action of an editor extension, e.g. a VS Code command of it. */
export interface ExtensionActionPayload {
  extensionId: string;
  actionId: string;
}
export const isExtensionActionPayload = (obj: unknown): obj is ExtensionActionPayload =>
  typeof obj === 'object' &&
  obj !== null &&
  'extensionId' in obj &&
  typeof obj.extensionId === 'string' &&
  'actionId' in obj &&
  typeof obj.actionId === 'string';
export interface OpenActionPayload {
  project: string;
  selection?: string;
}
export const isOpenActionPayload = (obj: unknown): obj is OpenActionPayload => {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'project' in obj &&
    typeof obj.project === 'string' &&
    ('selection' in obj ? typeof obj.selection === 'string' : true)
  );
};
