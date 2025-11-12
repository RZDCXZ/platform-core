/**
 * 上传组件基础类型定义
 */

/**
 * 文件选择交互方式
 */
export type SelectorType = "button" | "drag-drop" | "media";

/**
 * 文件列表展示方式
 */
export type ListType = "text-list" | "media-list";

/**
 * 文件上传状态枚举
 */
export enum FileUploadStatus {
  /** 等待上传 */
  PENDING = "pending",
  /** 上传中 */
  UPLOADING = "uploading",
  /** 上传完成，等待处理 */
  UPLOADED_PENDING_PROCESS = "uploaded_pending_process",
  /** 处理中 */
  PROCESSING = "processing",
  /** 上传成功 */
  SUCCESS = "success",
  /** 上传失败 */
  ERROR = "error",
  /** 已取消 */
  CANCELLED = "cancelled",
}

/**
 * 文件类型别名枚举
 */
export enum FileTypeAlias {
  /** 所有图片类型 */
  IMAGE = "image",
  /** 所有视频类型 */
  VIDEO = "video",
  /** 所有音频类型 */
  AUDIO = "audio",
  /** 文档类型 */
  DOCUMENT = "document",
  /** PDF 文件 */
  PDF = "pdf",
  /** Microsoft Office 文档 */
  OFFICE = "office",
  /** Microsoft Excel 表格 */
  EXCEL = "excel",
  /** 文本文件 */
  TEXT = "text",
  /** 代码文件 */
  CODE = "code",
  /** 压缩文件 */
  ARCHIVE = "archive",
  /** Rive 动画 */
  RIVE = "rive",
}

/**
 * 接受的文件类型，支持 MIME 类型、文件扩展名或预定义别名
 */
export type AcceptType = string | FileTypeAlias | (string | FileTypeAlias)[];

/**
 * 上传文件信息
 */
export interface UploadFileInfo {
  /** 文件唯一标识 */
  id: string;
  /** 原始文件对象 (已上传的文件为 null) */
  file: File | null;
  /** 文件名 */
  name: string;
  /** 文件名（不带扩展名） */
  nameWithoutExtension: string;
  /** 文件扩展名 */
  extension: string;
  /** 文件大小 (字节) */
  size: number;
  /** 文件类型 */
  type: string;
  /** 上传状态 */
  status: FileUploadStatus;
  /** 上传进度 (0-100) */
  progress: number;
  /** 错误信息 */
  error?: string;
  /** 上传结果 URL */
  url?: string;
  /** 文件处理进度 (0-100) */
  processingProgress?: number;
  /** 当前正在执行的处理器名称 */
  currentProcessor?: string;
  /** 处理器执行状态 */
  processingStatus?: "idle" | "processing" | "completed" | "error";
  /** 处理器执行消息 */
  processingMessage?: string;
  /** 处理器执行结果数据 */
  processingData?: Record<string, unknown>;
  /** 额外数据 */
  metadata?: Record<string, unknown>;
}

/**
 * 上传结果
 */
export interface UploadResult {
  /** 文件唯一标识 */
  id: string;
  /** 是否成功 */
  success: boolean;
  /** 上传结果 URL */
  url?: string;
  /** 文件名 */
  name?: string;
  /** 文件大小 (字节) */
  size?: number;
  /** 文件类型 */
  type?: string;
  /** 错误信息 */
  error?: string;
  /** 处理器执行结果数据 */
  processingData?: Record<string, unknown>;
  /** 额外数据 */
  metadata?: Record<string, unknown>;
}

/**
 * 初始文件信息 (基于已上传的文件 URL)
 * 可以是完整的文件信息对象，也可以是简单的 URL 字符串
 */
export interface InitialFileInfo {
  /** 文件唯一标识 */
  id?: string;
  /** 文件名 */
  name?: string;
  /** 文件大小 (字节) */
  size?: number;
  /** 文件类型 */
  type?: string;
  /** 文件 URL */
  url: string;
  /** 额外数据 */
  metadata?: Record<string, unknown>;
}

/**
 * 文件校验结果
 */
export interface FileValidationResult {
  /** 是否通过校验 */
  valid: boolean;
  /** 错误信息（校验失败时） */
  error?: string;
}

/**
 * 文件校验函数类型
 */
export type FileValidator = (
  file: File
) => FileValidationResult | Promise<FileValidationResult>;

/**
 * 上传事件回调
 */
export interface UploadCallbacks {
  /** 文件添加回调 */
  onAdd?: (fileInfo: UploadFileInfo) => void;
  /** 批量文件添加回调 */
  onBatchAdd?: (fileInfos: UploadFileInfo[]) => void;
  /** 上传开始回调 */
  onStart?: (fileInfo: UploadFileInfo) => void;
  /** 上传进度回调 */
  onProgress?: (fileInfo: UploadFileInfo) => void;
  /** 上传成功回调 */
  onSuccess?: (result: UploadResult) => void;
  /** 批量上传成功回调 */
  onBatchSuccess?: (results: UploadResult[]) => void;
  /** 上传失败回调 */
  onError?: (result: UploadResult) => void;
  /** 上传完成回调 (无论成功还是失败) */
  onFinish?: (result: UploadResult) => void;
  /** 批量上传完成回调 */
  onBatchFinish?: (results: UploadResult[]) => void;
  /** 文件校验失败回调 */
  onValidationFailed?: (fileInfo: UploadFileInfo, error: string) => void;
  /** 文件删除回调 */
  onRemove?: (fileInfo: UploadFileInfo) => void;
  /** URL 输入文件添加回调 */
  onUrlAdd?: (result: UploadResult) => void;
  /** 文件处理开始回调 */
  onProcessStart?: (fileInfo: UploadFileInfo) => void;
  /** 文件处理完成回调 */
  onProcessCompleted?: (fileInfo: UploadFileInfo, data: Record<string, unknown>) => void;
  /** 文件处理失败回调 */
  onProcessError?: (fileInfo: UploadFileInfo, error: string) => void;
}
