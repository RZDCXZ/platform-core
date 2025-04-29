import { PushProject } from '../project';
import { Provider } from '../provider';

export type ChannelStatus = 'ACTIVE' | 'INACTIVE';
export type MessageChannel = 'APP_PUSH' | 'SMS' | 'EMAIL' | 'INBOX';
export interface Channel {
  type: MessageChannel;
  status: ChannelStatus;
  project: PushProject;
  name: string;
  providers: Array<Provider>;
  statusMessage?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
}

export interface ListChannelQuery {
  id?: Array<string>;
  name_like?: string;
  onlyDeleted?: boolean;
  projectId?: string;
  providerIds?: Array<string>;
  status?: ChannelStatus;
  statusMessage?: string;
  type?: MessageChannel;
  withDeleted?: boolean;
  limit?: number;
  offset?: number;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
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

export type CreateChannelDto = {
  type: MessageChannel;
  status: ChannelStatus;
  providerIds?: Array<string>;
  projectId: string;
  name: string;
  statusMessage?: string;
};

export type UpdateChannelDto = {
  type?: MessageChannel;
  status?: ChannelStatus;
  projectId?: string;
  name?: string;
  statusMessage?: string;
  providerIds?: Array<string>;
};
