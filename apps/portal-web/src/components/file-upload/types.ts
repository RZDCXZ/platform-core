import type { FILE_STATES } from "@rpldy/uploady";
import type { JSX } from "react";

export interface UploadResponse {
  success: boolean;
  data?: {
    name: string;
    key: string;
    url: string;
    hash?: string;
  } | null;
  error?: {
    code: string;
    message: string;
  };
}

export interface UploadFile {
  name?: string;
  nameWithoutExtension?: string;
  url: string;
  mimeType?: string;
  extension?: string;
  size?: number;
  hash?: string;
}
export interface Upload {
  name: string;
  progress: number[];
  url?: string;
  error?: UploadResponse["error"];
  success?: UploadResponse["success"];
  state: FILE_STATES;
  mimeType?: string;
  extension?: string;
  size?: number;
  nameWithoutExtension?: string;
  hash?: string;
}

export type UploadsState = Record<string, Upload>;

export type UploadMode = "button" | "drag" | "media";
export type ListType = "file" | "media";

export interface UploadMediaCustomAction {
  label: string;
  icon: JSX.Element;
  onClick: (appendToList?: (url: string[], download?: boolean) => void) => void;
}
