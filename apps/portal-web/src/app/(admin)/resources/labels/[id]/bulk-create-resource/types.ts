import type { CreateResourceDto } from '@/features/resource';

export enum ResourceCreationState {
  WAITING = 'WAITING',
  PROCESSING = 'PROCESSING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
}

export type BulkCreateResourceStage = 'file-picker' | 'creating' | 'done';

export interface ResourceWithCreationState
  extends Pick<CreateResourceDto, 'contentType' | 'key' | 'name'> {
  file: File;
  state: ResourceCreationState;
  errors?: Record<string, string | undefined>;
}
