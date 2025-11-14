"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Plus } from "lucide-react";
import { useState, useRef } from "react";

import { useResource } from "@/app/(admin)/bm/components/use-resource";
import { useMaterial } from "@/app/(admin)/bm/context";
import { Spin } from "@/components/loading";
import { PermissionGuard } from "@/components/permission-guard";
import { BaseSheet } from "@/components/sheet";
import { Uploader, UploadFileInfo } from "@/components/uploader";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { ResourceTable } from "./resource-table";

export function ResourceDrawer() {
  const { openDrawer, setOpenDrawer, currentMaterial, archived } =
    useMaterial();
  const { handleCreateResource } = useResource();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const processingUrls = useRef<Set<string>>(new Set());

  const handleSingleFileSuccess = async (fileInfo: UploadFileInfo) => {
    try {
      if (!fileInfo.url || processingUrls.current.has(fileInfo.url)) {
        return;
      }

      // 标记正在处理
      processingUrls.current.add(fileInfo.url);

      try {
        await handleCreateResource(fileInfo.name || "未命名文件", fileInfo.url);
      } finally {
        // 处理完成后移除标记
        processingUrls.current.delete(fileInfo.url);
      }
    } catch (error) {
      toast.error("创建资源时发生错误");
    }
  };

  const handleUploadStart = () => {
    setLoading(true);
  };

  const handleUploadComplete = () => {
    setLoading(false);
  };
  return (
    <BaseSheet
      open={openDrawer === "resource"}
      onOpenChange={() => {
        setOpenDrawer(false);
      }}
      title={`${currentMaterial?.name} 的资源`}
      contentClassName="min-w-[740px] !gap-0 !pb-0 flex flex-col"
    >
      <Spin spinning={loading} tip="添加中..." className="flex flex-col flex-1 min-h-0">
        {!archived && (
          <div className="flex items-center justify-start px-4 py-4 flex-shrink-0">
            <PermissionGuard
              requiredPermissions={[permissions.bm.material.edit]}
            >
              <div className="flex items-center gap-3">
                <Uploader
                  multiple
                  maxFileSize={40 * 1024 * 1024}
                  layout={{
                    showList: false,
                    selectorConfigs: {
                      button: {
                        text: "添加",
                        icon: <Plus />,
                        help: "文件大小不超过40M",
                      },
                    },
                  }}
                  upload={{
                    uploadDir: uploadPaths.material.resource(
                      currentMaterial?.id,
                    ),
                  }}
                  context={{
                    callbacks: {
                      onSuccess: handleSingleFileSuccess,
                      onValidationFailed: (_file, reason) => {
                        toast.error(reason);
                      },
                      onBatchAdd: handleUploadStart,
                      onBatchSuccess: handleUploadComplete,
                    },
                  }}
                />
              </div>
            </PermissionGuard>
          </div>
        )}
        <div className="flex-1 min-h-0">
          <ResourceTable />
        </div>
      </Spin>
    </BaseSheet>
  );
}
