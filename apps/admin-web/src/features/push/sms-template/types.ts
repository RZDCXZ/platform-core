import { PushProject } from '../project';
import { Provider } from '../provider';
import { SMSSignature } from '../sms-signature';

export type SMSTemplateType = 'VERIFICATION' | 'NOTIFICATION' | 'MARKETING';
export type SMSTemplate = {
  type: SMSTemplateType;
  project: PushProject;
  provider: Provider;
  smsSignature?: SMSSignature;
  providerTemplateId: string;
  name: string;
  description: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
};

export interface ListSMSTemplatesQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
  providerId?: string;
  providerTemplateId?: string;
  type?: Array<SMSTemplateType>;
  description?: string;
  id?: Array<string>;
  onlyDeleted?: boolean;
  name?: string;
  projectId?: string;
  smsSignatureId?: string;
  withDeleted?: boolean;
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lt?: string;
  createAt_lte?: string;
  updateAt_gt?: string;
  updateAt_gte?: string;
  updateAt_lt?: string;
  updateAt_lte?: string;
  deleteAt_gt?: string;
  deleteAt_gte?: string;
  deleteAt_lt?: string;
  deleteAt_lte?: string;
}

export type CreateSMSTemplateDto = {
  type: SMSTemplateType;
  projectId: string;
  providerId: string;
  providerTemplateId: string;
  name: string;
  description: string;
  smsSignatureId?: string;
};

export type UpdateSMSTemplateDto = {
  type?: SMSTemplateType;
  projectId?: string;
  providerId?: string;
  providerTemplateId?: string;
  name?: string;
  description?: string;
  smsSignatureId?: string;
};
