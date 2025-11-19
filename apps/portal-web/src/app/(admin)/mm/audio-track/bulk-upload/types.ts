import { CreateAudioTrackDto } from "@/features/audio-track/type";

export enum AudioTrackCreationState {
  WAITING = "waiting",
  PROCESSING = "processing",
  SUCCESS = "success",
  FAILED = "failed",
}

export interface AudioTrackToBeCreated extends CreateAudioTrackDto {
  file: File;
  coverBlob?: Blob;
  state: AudioTrackCreationState;
  errors?: Record<string, string>;
}

export type BulkUploadStage = "file-picker" | "creating" | "done";
