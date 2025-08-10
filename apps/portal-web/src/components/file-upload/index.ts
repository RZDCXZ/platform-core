import FileUpload from "./file-upload";

import type { FileUploadProps } from "./file-upload";
import type { UploadFile } from "./types";
import type { BatchItem } from "@rpldy/uploady";

export { FileUpload };
export { UrlFileInfoResolver } from "./url-resolver";
export { MIME_TYPE_MAP } from "./constants";

type FileLike = BatchItem["file"];

export type { FileUploadProps, UploadFile, FileLike };
export type { ResolveOptions } from "./url-resolver";
