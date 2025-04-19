import type { BatchItem } from "@rpldy/uploady";

import type { FileUploadProps } from "./file-upload";
import FileUpload from "./file-upload";
import type { UploadFile } from "./types";

export { FileUpload };

type FileLike = BatchItem["file"];

export type { FileUploadProps, UploadFile, FileLike };
