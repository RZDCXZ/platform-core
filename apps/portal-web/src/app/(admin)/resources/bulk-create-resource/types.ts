import type { CreateResourceDto } from "@/features/resource";

export enum ResourceCreationState {
  WAITING = "WAITING",
  UPLOADING = "UPLOADING",
  PROCESSING = "PROCESSING",
  SUCCESS = "SUCCESS",
  FAILED = "FAILED",
  EXISTS = "EXISTS",
}

export type BulkCreateResourceStage = "file-picker" | "creating" | "done";

export interface ResourceWithCreationState
  extends Pick<CreateResourceDto, "contentType" | "key" | "name"> {
  file: File;
  state: ResourceCreationState;
  errors?: Record<string, string | undefined>;
}
