/**
 * Headless 上传器 Hook
 *
 * 通过复用 Uploader 组件并隐藏 UI 部分来提供 headless 上传功能
 * 确保与 Uploader 组件 100% 的配置兼容性和功能一致性
 */

import { TusUploady } from "@rpldy/tus-uploady";
import { useUploady } from "@rpldy/uploady";
import React, { useMemo, useCallback } from "react";

import { UploadProvider, useUpload } from "@/components/uploader/hooks/use-upload";
import type { UploaderProps, ExtendedUploadContextState } from "@/components/uploader/types";
import { convertToUploadyProps, normalizeUploaderProps } from "@/components/uploader/utils";

/**
 * Headless 上传器配置，直接复用 UploaderProps
 */
export type UseManualUploaderConfig = Omit<UploaderProps, "children" | "layout" | "className" | "readonly">;

/**
 * 内部 Hook，必须在 Provider 内部使用
 */
const useManualUploaderInternal = (): ExtendedUploadContextState & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持自定义 metadata
  uploadFiles: (files: File[], metadata?: Record<string, any>) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持自定义 metadata
  uploadFile: (file: File, metadata?: Record<string, any>) => void;
} => {
  const uploadContext = useUpload();
  const uploady = useUploady();

  // 手动上传多个文件
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持自定义 metadata
  const uploadFiles = useCallback((files: File[], metadata?: Record<string, any>) => {
    if (uploady && files.length > 0) {
      uploady.upload(files, {
        userData: metadata,
      });
    }
  }, [uploady]);

  // 手动上传单个文件
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持自定义 metadata
  const uploadFile = useCallback((file: File, metadata?: Record<string, any>) => {
    if (uploady) {
      uploady.upload(file, {
        userData: metadata,
      });
    }
  }, [uploady]);

  return {
    ...uploadContext,
    uploadFiles,
    uploadFile,
  };
};

/**
 * Provider 组件 - 复用 Uploader 的完整功能但隐藏 UI
 */
const createUploaderProvider = (config: UseManualUploaderConfig) => {
  return ({ children }: { children: React.ReactNode }) => {
    const normalizedConfig = normalizeUploaderProps(config);
    const { contextConfig } = normalizedConfig;

    // 转换为 Uploady 配置
    const uploadyProps = convertToUploadyProps(normalizedConfig);

    return (
      <TusUploady {...uploadyProps} webkitdirectory={undefined}>
        <UploadProvider
          {...contextConfig}
          accept={normalizedConfig.accept}
          maxFiles={normalizedConfig.maxFiles}
          maxFileSize={normalizedConfig.maxFileSize}
          minFileSize={normalizedConfig.minFileSize}
        >
          {/* 用户自定义的内容在上传上下文中 */}
          {children}
        </UploadProvider>
      </TusUploady>
    );
  };
};

/**
 * Headless 上传器返回值
 */
export interface UseManualUploaderReturn {
  /** Provider 组件 */
  Provider: React.ComponentType<{ children: React.ReactNode }>;
  /** 内部 Hook，必须在 Provider 内部使用 */
  useUploader: () => ExtendedUploadContextState & {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持自定义 metadata
    uploadFiles: (files: File[], metadata?: Record<string, any>) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 需要支持自定义 metadata
    uploadFile: (file: File, metadata?: Record<string, any>) => void;
  };
}

/**
 * 手动上传器 Hook
 *
 * 这个 Hook 返回一个 Provider 组件和相关方法，使用时需要用 Provider 包装组件
 * 直接复用 Uploader 组件的所有功能，只是隐藏了 UI 部分
 *
 * @param config 上传器配置，与 Uploader 组件完全相同
 * @returns 上传器状态、方法和 Provider 组件
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const uploader = useManualUploader({
 *     destination: { url: "/api/upload" },
 *     accept: "image/*",
 *     maxFiles: 5,
 *     callbacks: {
 *       onSuccess: (files) => console.log("上传成功:", files)
 *     }
 *   });
 *
 *   return (
 *     <uploader.Provider>
 *       <MyUploadLogic />
 *     </uploader.Provider>
 *   );
 * }
 *
 * function MyUploadLogic() {
 *   const uploader = uploader.useUploader();
 *
 *   const handleFileSelect = (event) => {
 *     const files = Array.from(event.target.files);
 *     uploader.uploadFiles(files);
 *   };
 *
 *   return (
 *     <div>
 *       <input type="file" multiple onChange={handleFileSelect} />
 *       {uploader.files.map(file => (
 *         <div key={file.id}>
 *           {file.name} - {file.status} - {file.progress}%
 *         </div>
 *       ))}
 *     </div>
 *   );
 * }
 * ```
 */
export const useManualUploader = (config: UseManualUploaderConfig = {}): UseManualUploaderReturn => {
  // 创建 Provider 组件，复用 Uploader 但隐藏 UI
  const Provider = useMemo(() => createUploaderProvider(config), [config]);

  return {
    Provider,
    useUploader: useManualUploaderInternal,
  };
};
