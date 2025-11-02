"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Plus } from "lucide-react";
import { useState } from "react";

import { useResource } from "@/app/(admin)/bm/components/use-resource";
import { useMaterial } from "@/app/(admin)/bm/context";
import { Spin } from "@/components/loading";
import { PermissionGuard } from "@/components/permission-guard";
import { BaseSheet } from "@/components/sheet";
import { Uploader, UploadResult } from "@/components/uploader";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { DeleteResourceModal } from "./delete-resource";
import { ResourceTable } from "./resource-table";

export function ResourceDrawer() {
  const { openDrawer, setOpenDrawer, currentMaterial, archived } =
    useMaterial();
  const { handleCreateResource } = useResource();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  const handleUploadDone = async (result: UploadResult) => {
    try {
      if (result.url) {
        await handleCreateResource(result.name || "未命名文件", result.url);
      }
    } catch (error) {
      toast.error("上传资源时发生错误");
    } finally {
      setLoading(false);
    }
  };
  return (
    <BaseSheet
      open={openDrawer === "resource"}
      onOpenChange={() => {
        setOpenDrawer(false);
      }}
      title={`${currentMaterial?.name} 的资源`}
      contentClassName="min-w-[740px]"
    >
      <Spin spinning={loading} tip="添加中...">
        {!archived && (
          <div className="flex items-center justify-start px-4 py-4">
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
                      onSuccess: handleUploadDone,
                      onValidationFailed: (_file, reason) => {
                        toast.error(reason);
                      },
                      onBatchAdd: () => {
                        setLoading(true);
                      },
                    },
                  }}
                />
              </div>
            </PermissionGuard>
          </div>
        )}
        <ResourceTable />
      </Spin>
      <DeleteResourceModal />
    </BaseSheet>
  );
}
