import FileUpload from "./file-upload";

import type { FileUploadProps } from "./file-upload";
import type { UploadFile } from "./types";
import type { BatchItem } from "@rpldy/uploady";

export { FileUpload };

type FileLike = BatchItem["file"];

export type { FileUploadProps, UploadFile, FileLike };
