import { PushProject } from '../project';
import { Provider } from '../provider';

export type SMSSignature = {
  project: PushProject;
  provider: Provider;
  signatureId: string;
  name: string;
  description?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
};

export interface ListSMSSignaturesQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
  providerId?: string;
  signatureId?: string;
  description?: string;
  id?: Array<string>;
  onlyDeleted?: boolean;
  name?: string;
  projectId?: string;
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

export type CreateSMSSignatureDto = {
  projectId: string;
  providerId: string;
  signatureId: string;
  name: string;
  description?: string;
};

export type UpdateSMSSignatureDto = {
  projectId?: string;
  providerId?: string;
  signatureId?: string;
  name?: string;
  description?: string;
};
